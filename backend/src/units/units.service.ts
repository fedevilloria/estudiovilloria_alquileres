import {
  Injectable,
  NotFoundException,
  ConflictException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { AuditService } from '../audit/audit.service';
import { CreateUnitDto } from './dto/create-unit.dto';
import { UpdateUnitDto } from './dto/update-unit.dto';
import { ChangeTenantDto } from './dto/change-tenant.dto';
import { UnitStatus } from '@prisma/client';

@Injectable()
export class UnitsService {
  constructor(
    private prisma: PrismaService,
    private auditService: AuditService,
  ) {}

  async findAll(complexId?: string) {
    return this.prisma.unit.findMany({
      where: complexId ? { complexId } : undefined,
      include: {
        complex: {
          select: { id: true, alias: true, address: true, city: true },
        },
        contracts: {
          where: { isActive: true },
          take: 1,
        },
        payments: {
          orderBy: { yearMonth: 'desc' },
          take: 1,
        },
      },
      orderBy: [{ complexId: 'asc' }, { identifier: 'asc' }],
    });
  }

  async findOne(id: string) {
    const unit = await this.prisma.unit.findUnique({
      where: { id },
      include: {
        complex: true,
        contracts: {
          orderBy: { startDate: 'desc' },
        },
        payments: {
          orderBy: { yearMonth: 'desc' },
        },
        repairs: {
          orderBy: [{ date: 'desc' }, { createdAt: 'desc' }],
        },
        receipts: {
          orderBy: { createdAt: 'desc' },
        },
        tenantHistory: {
          orderBy: { startDate: 'desc' },
        },
      },
    });

    if (!unit) {
      throw new NotFoundException(`Unidad con ID ${id} no encontrada`);
    }

    // Calcular totales para la unidad
    const totalRepairsCost = unit.repairs.reduce((sum, r) => sum + r.cost, 0);
    const activeContract = unit.contracts.find((c) => c.isActive) || unit.contracts[0] || null;

    return {
      ...unit,
      activeContract,
      metrics: {
        totalRepairsCost,
        totalPaymentsCount: unit.payments.length,
        totalReceiptsCount: unit.receipts.length,
      },
    };
  }

  async create(dto: CreateUnitDto, userId: string) {
    const complex = await this.prisma.complex.findUnique({
      where: { id: dto.complexId },
    });

    if (!complex) {
      throw new NotFoundException('El complejo especificado no existe');
    }

    const existing = await this.prisma.unit.findUnique({
      where: {
        complexId_identifier: {
          complexId: dto.complexId,
          identifier: dto.identifier.trim(),
        },
      },
    });

    if (existing) {
      throw new ConflictException(
        `Ya existe una unidad con el identificador "${dto.identifier}" en este complejo`,
      );
    }

    const unit = await this.prisma.unit.create({
      data: {
        complexId: dto.complexId,
        identifier: dto.identifier.trim(),
        bedrooms: dto.bedrooms !== undefined ? dto.bedrooms : 1,
        bathrooms: dto.bathrooms !== undefined ? dto.bathrooms : 1,
        coveredAreaSqm: dto.coveredAreaSqm,
        features: dto.features,
        status: dto.status || UnitStatus.VACANT,
        currentTenantName: dto.currentTenantName,
        currentTenantPhone: dto.currentTenantPhone,
        currentTenantEmail: dto.currentTenantEmail,
        rentalStartDate: dto.rentalStartDate ? new Date(dto.rentalStartDate) : null,
        notes: dto.notes,
      },
      include: {
        complex: true,
      },
    });

    await this.auditService.log({
      userId,
      action: 'CREATE_UNIT',
      entityType: 'Unit',
      entityId: unit.id,
      details: { complexAlias: complex.alias, identifier: unit.identifier },
    });

    return unit;
  }

  async update(id: string, dto: UpdateUnitDto, userId: string) {
    const unit = await this.prisma.unit.findUnique({ where: { id } });
    if (!unit) {
      throw new NotFoundException('Unidad no encontrada');
    }

    if (dto.identifier && dto.identifier.trim() !== unit.identifier) {
      const existing = await this.prisma.unit.findUnique({
        where: {
          complexId_identifier: {
            complexId: unit.complexId,
            identifier: dto.identifier.trim(),
          },
        },
      });
      if (existing) {
        throw new ConflictException(
          `Ya existe una unidad con el identificador "${dto.identifier}" en este complejo`,
        );
      }
    }

    const dataToUpdate: any = { ...dto };
    if (dto.identifier) dataToUpdate.identifier = dto.identifier.trim();
    if (dto.rentalStartDate) dataToUpdate.rentalStartDate = new Date(dto.rentalStartDate);

    const updated = await this.prisma.unit.update({
      where: { id },
      data: dataToUpdate,
      include: { complex: true },
    });

    await this.auditService.log({
      userId,
      action: 'UPDATE_UNIT',
      entityType: 'Unit',
      entityId: id,
      details: dto,
    });

    return updated;
  }

  async changeTenant(id: string, dto: ChangeTenantDto, userId: string) {
    const unit = await this.prisma.unit.findUnique({ where: { id } });
    if (!unit) {
      throw new NotFoundException('Unidad no encontrada');
    }

    // Si había un inquilino anterior registrado, guardar en historial
    if (unit.currentTenantName) {
      await this.prisma.tenantHistory.create({
        data: {
          unitId: id,
          tenantName: unit.currentTenantName,
          tenantPhone: unit.currentTenantPhone,
          tenantEmail: unit.currentTenantEmail,
          startDate: unit.rentalStartDate || new Date(),
          endDate: dto.previousTenantEndDate ? new Date(dto.previousTenantEndDate) : new Date(),
          reasonForLeaving: dto.reasonForLeaving || 'Cambio de inquilino registrado en el sistema',
        },
      });
    }

    // Actualizar a nuevo inquilino
    const updated = await this.prisma.unit.update({
      where: { id },
      data: {
        currentTenantName: dto.newTenantName,
        currentTenantPhone: dto.newTenantPhone,
        currentTenantEmail: dto.newTenantEmail,
        rentalStartDate: new Date(dto.newRentalStartDate),
        status: UnitStatus.RENTED,
      },
      include: {
        tenantHistory: {
          orderBy: { startDate: 'desc' },
        },
      },
    });

    await this.auditService.log({
      userId,
      action: 'CHANGE_TENANT',
      entityType: 'Unit',
      entityId: id,
      details: {
        previousTenant: unit.currentTenantName,
        newTenant: dto.newTenantName,
      },
    });

    return updated;
  }

  async remove(id: string, userId: string) {
    const unit = await this.prisma.unit.findUnique({
      where: { id },
      include: { complex: true },
    });
    if (!unit) {
      throw new NotFoundException('Unidad no encontrada');
    }

    await this.prisma.unit.delete({ where: { id } });

    await this.auditService.log({
      userId,
      action: 'DELETE_UNIT',
      entityType: 'Unit',
      entityId: id,
      details: { identifier: unit.identifier, complex: unit.complex.alias },
    });

    return { message: 'Unidad eliminada correctamente' };
  }
}
