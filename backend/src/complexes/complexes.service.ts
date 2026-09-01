import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { AuditService } from '../audit/audit.service';
import { CreateComplexDto } from './dto/create-complex.dto';
import { UpdateComplexDto } from './dto/update-complex.dto';
import { UnitStatus } from '@prisma/client';

@Injectable()
export class ComplexesService {
  constructor(
    private prisma: PrismaService,
    private auditService: AuditService,
  ) {}

  async findAll() {
    const complexes = await this.prisma.complex.findMany({
      include: {
        units: {
          select: {
            id: true,
            identifier: true,
            status: true,
            bedrooms: true,
            bathrooms: true,
            coveredAreaSqm: true,
            currentTenantName: true,
            currentTenantPhone: true,
          },
        },
      },
      orderBy: { alias: 'asc' },
    });

    return complexes.map((c) => {
      const totalUnits = c.units.length;
      const rentedUnits = c.units.filter((u) => u.status === UnitStatus.RENTED).length;
      const vacantUnits = c.units.filter((u) => u.status === UnitStatus.VACANT).length;

      return {
        ...c,
        metrics: {
          totalUnits,
          rentedUnits,
          vacantUnits,
          occupancyRate: totalUnits > 0 ? Math.round((rentedUnits / totalUnits) * 100) : 0,
        },
      };
    });
  }

  async findOne(id: string) {
    const complex = await this.prisma.complex.findUnique({
      where: { id },
      include: {
        units: {
          include: {
            contracts: {
              where: { isActive: true },
              take: 1,
            },
            payments: {
              orderBy: { yearMonth: 'desc' },
              take: 3,
            },
          },
          orderBy: { identifier: 'asc' },
        },
      },
    });

    if (!complex) {
      throw new NotFoundException(`Complejo con ID ${id} no encontrado`);
    }

    const totalUnits = complex.units.length;
    const rentedUnits = complex.units.filter((u) => u.status === UnitStatus.RENTED).length;
    const vacantUnits = complex.units.filter((u) => u.status === UnitStatus.VACANT).length;

    return {
      ...complex,
      metrics: {
        totalUnits,
        rentedUnits,
        vacantUnits,
        occupancyRate: totalUnits > 0 ? Math.round((rentedUnits / totalUnits) * 100) : 0,
      },
    };
  }

  async create(dto: CreateComplexDto, userId: string) {
    const complex = await this.prisma.complex.create({
      data: {
        alias: dto.alias,
        address: dto.address,
        city: dto.city || 'Buenos Aires',
        totalUnitsDeclared: dto.totalUnitsDeclared || 1,
        notes: dto.notes,
      },
    });

    await this.auditService.log({
      userId,
      action: 'CREATE_COMPLEX',
      entityType: 'Complex',
      entityId: complex.id,
      details: dto,
    });

    return complex;
  }

  async update(id: string, dto: UpdateComplexDto, userId: string) {
    const existing = await this.prisma.complex.findUnique({ where: { id } });
    if (!existing) {
      throw new NotFoundException('Complejo no encontrado');
    }

    const updated = await this.prisma.complex.update({
      where: { id },
      data: dto,
    });

    await this.auditService.log({
      userId,
      action: 'UPDATE_COMPLEX',
      entityType: 'Complex',
      entityId: id,
      details: dto,
    });

    return updated;
  }

  async remove(id: string, userId: string) {
    const existing = await this.prisma.complex.findUnique({ where: { id } });
    if (!existing) {
      throw new NotFoundException('Complejo no encontrado');
    }

    await this.prisma.complex.delete({ where: { id } });

    await this.auditService.log({
      userId,
      action: 'DELETE_COMPLEX',
      entityType: 'Complex',
      entityId: id,
      details: { alias: existing.alias, address: existing.address },
    });

    return { message: 'Complejo y sus unidades asociadas eliminados correctamente' };
  }
}
