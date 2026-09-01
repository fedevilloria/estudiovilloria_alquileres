import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { AuditService } from '../audit/audit.service';
import { CreateContractDto } from './dto/create-contract.dto';
import { UpdateContractDto } from './dto/update-contract.dto';
import { ApplyAdjustmentDto } from './dto/apply-adjustment.dto';

@Injectable()
export class ContractsService {
  constructor(
    private prisma: PrismaService,
    private auditService: AuditService,
  ) {}

  async findAll(unitId?: string) {
    return this.prisma.contract.findMany({
      where: unitId ? { unitId } : undefined,
      include: {
        unit: {
          include: { complex: true },
        },
      },
      orderBy: { startDate: 'desc' },
    });
  }

  async findOne(id: string) {
    const contract = await this.prisma.contract.findUnique({
      where: { id },
      include: {
        unit: {
          include: { complex: true },
        },
      },
    });

    if (!contract) {
      throw new NotFoundException(`Contrato con ID ${id} no encontrado`);
    }

    return contract;
  }

  async create(dto: CreateContractDto, userId: string) {
    const unit = await this.prisma.unit.findUnique({
      where: { id: dto.unitId },
      include: { complex: true },
    });

    if (!unit) {
      throw new NotFoundException('La unidad especificada no existe');
    }

    // Si se crea como activo, desactivar cualquier contrato anterior activo para esa unidad
    if (dto.isActive !== false) {
      await this.prisma.contract.updateMany({
        where: { unitId: dto.unitId, isActive: true },
        data: { isActive: false },
      });
    }

    const currentRentAmount = dto.currentRentAmount || dto.initialRentAmount;

    const contract = await this.prisma.contract.create({
      data: {
        unitId: dto.unitId,
        initialRentAmount: dto.initialRentAmount,
        currentRentAmount,
        startDate: new Date(dto.startDate),
        endDate: new Date(dto.endDate),
        adjustmentFrequency: dto.adjustmentFrequency,
        adjustmentIndexType: dto.adjustmentIndexType,
        lastAdjustmentDate: dto.lastAdjustmentDate ? new Date(dto.lastAdjustmentDate) : new Date(dto.startDate),
        lastAdjustmentPercentage: dto.lastAdjustmentPercentage || 0,
        pdfUrl: dto.pdfUrl,
        pdfOriginalName: dto.pdfOriginalName,
        isActive: dto.isActive !== false,
        notes: dto.notes,
      },
      include: {
        unit: { include: { complex: true } },
      },
    });

    await this.auditService.log({
      userId,
      action: 'CREATE_CONTRACT',
      entityType: 'Contract',
      entityId: contract.id,
      details: {
        unit: unit.identifier,
        complex: unit.complex.alias,
        rent: currentRentAmount,
      },
    });

    return contract;
  }

  async update(id: string, dto: UpdateContractDto, userId: string) {
    const contract = await this.prisma.contract.findUnique({ where: { id } });
    if (!contract) {
      throw new NotFoundException('Contrato no encontrado');
    }

    const dataToUpdate: any = { ...dto };
    if (dto.startDate) dataToUpdate.startDate = new Date(dto.startDate);
    if (dto.endDate) dataToUpdate.endDate = new Date(dto.endDate);
    if (dto.lastAdjustmentDate) dataToUpdate.lastAdjustmentDate = new Date(dto.lastAdjustmentDate);

    const updated = await this.prisma.contract.update({
      where: { id },
      data: dataToUpdate,
      include: {
        unit: { include: { complex: true } },
      },
    });

    await this.auditService.log({
      userId,
      action: 'UPDATE_CONTRACT',
      entityType: 'Contract',
      entityId: id,
      details: dto,
    });

    return updated;
  }

  async applyAdjustment(id: string, dto: ApplyAdjustmentDto, userId: string) {
    const contract = await this.prisma.contract.findUnique({
      where: { id },
      include: { unit: true },
    });

    if (!contract) {
      throw new NotFoundException('Contrato no encontrado');
    }

    const previousRent = contract.currentRentAmount;
    const newRent = dto.newRentAmount || Math.round(previousRent * (1 + dto.percentage / 100));
    const adjustmentDate = dto.adjustmentDate ? new Date(dto.adjustmentDate) : new Date();

    const updated = await this.prisma.contract.update({
      where: { id },
      data: {
        currentRentAmount: newRent,
        lastAdjustmentDate: adjustmentDate,
        lastAdjustmentPercentage: dto.percentage,
        notes: dto.notes
          ? `${contract.notes || ''}\n[${adjustmentDate.toISOString().split('T')[0]}] Ajuste: ${dto.percentage}% ($${previousRent} -> $${newRent}). ${dto.notes}`.trim()
          : contract.notes,
      },
      include: {
        unit: { include: { complex: true } },
      },
    });

    await this.auditService.log({
      userId,
      action: 'APPLY_RENT_ADJUSTMENT',
      entityType: 'Contract',
      entityId: id,
      details: {
        previousRent,
        newRent,
        percentage: dto.percentage,
        adjustmentDate,
      },
    });

    return {
      contract: updated,
      previousRent,
      newRent,
      percentage: dto.percentage,
      difference: newRent - previousRent,
    };
  }

  async remove(id: string, userId: string) {
    const contract = await this.prisma.contract.findUnique({ where: { id } });
    if (!contract) {
      throw new NotFoundException('Contrato no encontrado');
    }

    await this.prisma.contract.delete({ where: { id } });

    await this.auditService.log({
      userId,
      action: 'DELETE_CONTRACT',
      entityType: 'Contract',
      entityId: id,
    });

    return { message: 'Contrato eliminado correctamente' };
  }
}
