import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { AuditService } from '../audit/audit.service';
import { CreateRepairDto } from './dto/create-repair.dto';
import { UpdateRepairDto } from './dto/update-repair.dto';

@Injectable()
export class RepairsService {
  constructor(
    private prisma: PrismaService,
    private auditService: AuditService,
  ) {}

  async findAll(params: {
    unitId?: string;
    year?: number;
    dateFrom?: string;
    dateTo?: string;
  }) {
    const where: any = {};

    if (params.unitId) {
      where.unitId = params.unitId;
    }

    if (params.year) {
      const start = new Date(params.year, 0, 1);
      const end = new Date(params.year, 11, 31, 23, 59, 59);
      where.date = { gte: start, lte: end };
    } else if (params.dateFrom || params.dateTo) {
      where.date = {};
      if (params.dateFrom) where.date.gte = new Date(params.dateFrom);
      if (params.dateTo) where.date.lte = new Date(params.dateTo);
    }

    const repairs = await this.prisma.repair.findMany({
      where,
      include: {
        unit: {
          include: { complex: true },
        },
        registeredByUser: {
          select: { id: true, name: true, email: true },
        },
      },
      orderBy: [{ date: 'desc' }, { createdAt: 'desc' }],
    });

    const totalCost = repairs.reduce((sum, r) => sum + r.cost, 0);

    return {
      repairs,
      totalCost,
      count: repairs.length,
    };
  }

  async getSummary() {
    const allRepairs = await this.prisma.repair.findMany({
      include: {
        unit: {
          include: { complex: true },
        },
      },
    });

    const totalSpent = allRepairs.reduce((sum, r) => sum + r.cost, 0);

    // Agrupado por complejo
    const byComplex: Record<string, { complexId: string; alias: string; totalCost: number; count: number }> = {};
    for (const r of allRepairs) {
      const c = r.unit.complex;
      if (!byComplex[c.id]) {
        byComplex[c.id] = {
          complexId: c.id,
          alias: c.alias,
          totalCost: 0,
          count: 0,
        };
      }
      byComplex[c.id].totalCost += r.cost;
      byComplex[c.id].count += 1;
    }

    return {
      totalSpent,
      repairsCount: allRepairs.length,
      byComplex: Object.values(byComplex),
    };
  }

  async findOne(id: string) {
    const repair = await this.prisma.repair.findUnique({
      where: { id },
      include: {
        unit: {
          include: { complex: true },
        },
        registeredByUser: {
          select: { id: true, name: true, email: true },
        },
      },
    });

    if (!repair) {
      throw new NotFoundException(`Reparación con ID ${id} no encontrada`);
    }

    return repair;
  }

  async create(dto: CreateRepairDto, userId: string) {
    const unit = await this.prisma.unit.findUnique({
      where: { id: dto.unitId },
      include: { complex: true },
    });

    if (!unit) {
      throw new NotFoundException('La unidad especificada no existe');
    }

    const repair = await this.prisma.repair.create({
      data: {
        unitId: dto.unitId,
        date: new Date(dto.date),
        description: dto.description,
        cost: dto.cost,
        notes: dto.notes,
        receiptFileUrl: dto.receiptFileUrl,
        registeredByUserId: userId,
      },
      include: {
        unit: { include: { complex: true } },
        registeredByUser: { select: { id: true, name: true, email: true } },
      },
    });

    await this.auditService.log({
      userId,
      action: 'CREATE_REPAIR',
      entityType: 'Repair',
      entityId: repair.id,
      details: {
        unit: unit.identifier,
        complex: unit.complex.alias,
        cost: dto.cost,
        description: dto.description,
      },
    });

    return repair;
  }

  async update(id: string, dto: UpdateRepairDto, userId: string) {
    const existing = await this.prisma.repair.findUnique({ where: { id } });
    if (!existing) {
      throw new NotFoundException('Reparación no encontrada');
    }

    const dataToUpdate: any = { ...dto };
    if (dto.date) dataToUpdate.date = new Date(dto.date);

    const updated = await this.prisma.repair.update({
      where: { id },
      data: dataToUpdate,
      include: {
        unit: { include: { complex: true } },
        registeredByUser: { select: { id: true, name: true, email: true } },
      },
    });

    await this.auditService.log({
      userId,
      action: 'UPDATE_REPAIR',
      entityType: 'Repair',
      entityId: id,
      details: dto,
    });

    return updated;
  }

  async remove(id: string, userId: string) {
    const existing = await this.prisma.repair.findUnique({ where: { id } });
    if (!existing) {
      throw new NotFoundException('Reparación no encontrada');
    }

    await this.prisma.repair.delete({ where: { id } });

    await this.auditService.log({
      userId,
      action: 'DELETE_REPAIR',
      entityType: 'Repair',
      entityId: id,
      details: { description: existing.description, cost: existing.cost },
    });

    return { message: 'Reparación eliminada correctamente' };
  }
}
