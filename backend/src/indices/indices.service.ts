import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { AuditService } from '../audit/audit.service';
import { CreateIndexDto } from './dto/create-index.dto';
import { UpdateIndexDto } from './dto/update-index.dto';
import { AdjustmentIndexType } from '@prisma/client';

@Injectable()
export class IndicesService {
  constructor(
    private prisma: PrismaService,
    private auditService: AuditService,
  ) {}

  async findAll(type?: AdjustmentIndexType) {
    return this.prisma.historicalIndex.findMany({
      where: type ? { indexType: type } : undefined,
      orderBy: { yearMonth: 'desc' },
    });
  }

  async findByMonthAndType(indexType: AdjustmentIndexType, yearMonth: string) {
    return this.prisma.historicalIndex.findUnique({
      where: {
        indexType_yearMonth: {
          indexType,
          yearMonth,
        },
      },
    });
  }

  async create(dto: CreateIndexDto, userId: string) {
    const existing = await this.prisma.historicalIndex.findUnique({
      where: {
        indexType_yearMonth: {
          indexType: dto.indexType,
          yearMonth: dto.yearMonth,
        },
      },
    });

    if (existing) {
      throw new ConflictException(`Ya existe un índice registrado para ${dto.indexType} en ${dto.yearMonth}`);
    }

    const created = await this.prisma.historicalIndex.create({
      data: {
        indexType: dto.indexType,
        yearMonth: dto.yearMonth,
        value: dto.value,
        notes: dto.notes,
        publishedDate: new Date(),
      },
    });

    await this.auditService.log({
      userId,
      action: 'CREATE_INDEX',
      entityType: 'HistoricalIndex',
      entityId: created.id,
      details: dto,
    });

    return created;
  }

  async update(id: string, dto: UpdateIndexDto, userId: string) {
    const existing = await this.prisma.historicalIndex.findUnique({ where: { id } });
    if (!existing) {
      throw new NotFoundException('Índice no encontrado');
    }

    const updated = await this.prisma.historicalIndex.update({
      where: { id },
      data: {
        value: dto.value !== undefined ? dto.value : existing.value,
        notes: dto.notes !== undefined ? dto.notes : existing.notes,
      },
    });

    await this.auditService.log({
      userId,
      action: 'UPDATE_INDEX',
      entityType: 'HistoricalIndex',
      entityId: id,
      details: dto,
    });

    return updated;
  }

  async remove(id: string, userId: string) {
    const existing = await this.prisma.historicalIndex.findUnique({ where: { id } });
    if (!existing) {
      throw new NotFoundException('Índice no encontrado');
    }

    await this.prisma.historicalIndex.delete({ where: { id } });

    await this.auditService.log({
      userId,
      action: 'DELETE_INDEX',
      entityType: 'HistoricalIndex',
      entityId: id,
    });

    return { message: 'Índice eliminado correctamente' };
  }
}
