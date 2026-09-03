import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { SettingsService } from '../settings/settings.service';
import { AuditService } from '../audit/audit.service';
import { InterestCalculatorService } from '../payments/interest-calculator.service';
import { ReceiptPreviewDto } from './dto/receipt-preview.dto';
import { GenerateReceiptDto } from './dto/generate-receipt.dto';
import { AdjustmentFrequency, AdjustmentIndexType, PaymentStatus } from '@prisma/client';
import { parseLocalDate } from '../common/utils/date.util';

@Injectable()
export class ReceiptsService {
  constructor(
    private prisma: PrismaService,
    private settingsService: SettingsService,
    private auditService: AuditService,
    private interestCalculator: InterestCalculatorService,
  ) {}

  async findAll(unitId?: string) {
    return this.prisma.paymentReceipt.findMany({
      where: unitId ? { unitId } : undefined,
      include: {
        unit: {
          include: { complex: true },
        },
        generatedByUser: {
          select: { id: true, name: true, email: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(id: string) {
    const receipt = await this.prisma.paymentReceipt.findUnique({
      where: { id },
      include: {
        unit: {
          include: { complex: true },
        },
        generatedByUser: {
          select: { id: true, name: true, email: true },
        },
      },
    });

    if (!receipt) {
      throw new NotFoundException(`Recibo con ID ${id} no encontrado`);
    }

    const agency = await this.settingsService.getSettings();

    return {
      ...receipt,
      agency,
    };
  }

  /**
   * Previsualización dinámica de los cálculos del recibo antes de emitir
   */
  async previewReceipt(dto: ReceiptPreviewDto) {
    const unit = await this.prisma.unit.findUnique({
      where: { id: dto.unitId },
      include: {
        complex: true,
        contracts: {
          where: { isActive: true },
          take: 1,
        },
      },
    });

    if (!unit) {
      throw new NotFoundException('Unidad no encontrada');
    }

    const contract = unit.contracts[0] || null;
    const agency = await this.settingsService.getSettings();

    const issueDate = parseLocalDate(dto.issueDate);
    const formattedAddress = `${unit.complex.address} — ${unit.identifier}`;

    // Monto base del alquiler vigente
    let baseRent = contract ? contract.currentRentAmount : 100000;
    let previousRent = contract ? contract.initialRentAmount : baseRent;
    let isAdjustmentDue = false;
    let adjustmentPercentage = 0;
    let adjustmentAmount = 0;
    let adjustedRent = baseRent;

    // Verificar si corresponde ajuste según periodicidad (3 o 4 meses)
    if (contract && dto.checkAdjustment !== false) {
      const freqMonths = contract.adjustmentFrequency === AdjustmentFrequency.EVERY_4_MONTHS ? 4 : 3;
      const lastAdj = contract.lastAdjustmentDate ? new Date(contract.lastAdjustmentDate) : new Date(contract.startDate);

      const monthsDiff = (issueDate.getFullYear() - lastAdj.getFullYear()) * 12 + (issueDate.getMonth() - lastAdj.getMonth());

      if (monthsDiff >= freqMonths || dto.manualAdjustmentPercentage) {
        isAdjustmentDue = true;

        if (dto.manualAdjustmentPercentage !== undefined) {
          adjustmentPercentage = dto.manualAdjustmentPercentage;
        } else {
          // Buscar último índice disponible para ese tipo de ajuste
          const currentYearMonth = `${issueDate.getFullYear()}-${String(issueDate.getMonth() + 1).padStart(2, '0')}`;
          const indexRecord = await this.prisma.historicalIndex.findFirst({
            where: { indexType: contract.adjustmentIndexType },
            orderBy: { yearMonth: 'desc' },
          });

          adjustmentPercentage = indexRecord ? indexRecord.value : (contract.adjustmentIndexType === AdjustmentIndexType.ICL ? 15.0 : 12.0);
        }

        previousRent = baseRent;
        adjustmentAmount = Math.round(baseRent * (adjustmentPercentage / 100));
        adjustedRent = baseRent + adjustmentAmount;
      }
    }

    // Calcular mora si la fecha de emisión/pago es posterior al día 10
    const dailyRate = dto.dailyInterestRate !== undefined ? dto.dailyInterestRate : agency.defaultDailyInterestRate;
    let daysLate = 0;
    let interestAmount = 0;
    let totalAmount = adjustedRent;
    let isLate = false;

    if (dto.checkMora !== false) {
      const moraCalc = this.interestCalculator.calculate(adjustedRent, issueDate, dailyRate, false);
      if (moraCalc.isLate) {
        isLate = true;
        daysLate = moraCalc.daysLate;
        interestAmount = moraCalc.interestAmount;
        totalAmount = moraCalc.totalAmount;
      }
    }

    const monthNames = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
    const defaultPeriod = `${monthNames[issueDate.getMonth()]} ${issueDate.getFullYear()}`;

    // Calcular próximo correlativo de recibo para esta unidad: REC-YYYY-XXXX
    const currentYear = issueDate.getFullYear();
    const lastReceipt = await this.prisma.paymentReceipt.findFirst({
      where: {
        unitId: unit.id,
        receiptNumber: { startsWith: `REC-${currentYear}` },
      },
      orderBy: { receiptNumber: 'desc' },
      select: { receiptNumber: true },
    });

    let nextSeq = 1;
    if (lastReceipt?.receiptNumber) {
      const parts = lastReceipt.receiptNumber.split('-');
      const lastNum = parseInt(parts[parts.length - 1], 10);
      if (!isNaN(lastNum)) {
        nextSeq = lastNum + 1;
      }
    }
    const nextNumber = String(nextSeq).padStart(4, '0');
    const nextReceiptNumber = `REC-${currentYear}-${nextNumber}`;

    return {
      agency,
      unit: {
        id: unit.id,
        identifier: unit.identifier,
        complexAlias: unit.complex.alias,
        complexAddress: unit.complex.address,
        formattedAddress,
        currentTenantName: unit.currentTenantName || 'Inquilino no especificado',
        currentTenantPhone: unit.currentTenantPhone,
        currentTenantEmail: unit.currentTenantEmail,
      },
      contract: contract ? {
        id: contract.id,
        initialRentAmount: contract.initialRentAmount,
        currentRentAmount: contract.currentRentAmount,
        adjustmentFrequency: contract.adjustmentFrequency,
        adjustmentIndexType: contract.adjustmentIndexType,
        lastAdjustmentDate: contract.lastAdjustmentDate,
      } : null,
      receiptDetails: {
        receiptNumber: nextReceiptNumber,
        periodMonthYear: dto.periodMonthYear || defaultPeriod,
        issueDate: issueDate.toISOString().split('T')[0],
        baseRentAmount: baseRent,
        previousRentAmount: previousRent,
        isAdjustmentDue,
        adjustmentPercentage,
        adjustmentAmount,
        adjustedRent,
        isLate,
        daysLate,
        dailyInterestRate: dailyRate,
        interestAmount,
        totalAmount,
      },
    };
  }

  /**
   * Generar y guardar recibo en la base de datos
   */
  async generateReceipt(dto: GenerateReceiptDto, userId: string) {
    const unit = await this.prisma.unit.findUnique({
      where: { id: dto.unitId },
      include: { complex: true },
    });

    if (!unit) {
      throw new NotFoundException('Unidad no encontrada');
    }

    const issueDateObj = parseLocalDate(dto.issueDate);
    const currentYear = issueDateObj.getFullYear();

    // Generar correlativo de recibo único para esta unidad: REC-YYYY-XXXX
    const lastReceipt = await this.prisma.paymentReceipt.findFirst({
      where: {
        unitId: unit.id,
        receiptNumber: { startsWith: `REC-${currentYear}` },
      },
      orderBy: { receiptNumber: 'desc' },
      select: { receiptNumber: true },
    });

    let nextSeq = 1;
    if (lastReceipt?.receiptNumber) {
      const parts = lastReceipt.receiptNumber.split('-');
      const lastNum = parseInt(parts[parts.length - 1], 10);
      if (!isNaN(lastNum)) {
        nextSeq = lastNum + 1;
      }
    }
    const nextNumber = String(nextSeq).padStart(4, '0');
    const receiptNumber = `REC-${currentYear}-${nextNumber}`;

    const propertyAddress = dto.propertyAddress || `${unit.complex.address} — ${unit.identifier}`;
    const tenantName = dto.tenantName || unit.currentTenantName || 'Sin Inquilino';
    const unitIdentifier = dto.unitIdentifier || unit.identifier;

    const receipt = await this.prisma.paymentReceipt.create({
      data: {
        receiptNumber,
        unitId: dto.unitId,
        periodMonthYear: dto.periodMonthYear || `Mes ${new Date().getMonth() + 1}/${currentYear}`,
        issueDate: issueDateObj,
        tenantName,
        propertyAddress,
        unitIdentifier,
        baseRentAmount: dto.baseRentAmount,
        previousRentAmount: dto.previousRentAmount,
        adjustmentPercentage: dto.adjustmentPercentage || 0,
        adjustmentAmount: dto.adjustmentAmount || 0,
        daysLate: dto.daysLate || 0,
        dailyInterestRate: dto.dailyInterestRate || 0.02,
        interestAmount: dto.interestAmount || 0,
        totalAmount: dto.totalAmount,
        notes: dto.notes,
        customManualFields: dto.customManualFields,
        generatedByUserId: userId,
      },
      include: {
        unit: { include: { complex: true } },
        generatedByUser: { select: { id: true, name: true, email: true } },
      },
    });

    // Parse period to standard YYYY-MM
    const targetYearMonth = this.parsePeriodToYearMonth(
      dto.periodMonthYear,
      issueDateObj,
    );

    // Determinar estado de pago correspondiente (PAGADO_CON_MORA si hubo días de mora > 0, sino PAGADO_A_TIEMPO)
    const paymentStatus =
      dto.daysLate && dto.daysLate > 0
        ? PaymentStatus.PAGADO_CON_MORA
        : PaymentStatus.PAGADO_A_TIEMPO;

    // Actualizar o crear registro de pago para este período
    const existingVoucher = await this.prisma.paymentVoucher.findUnique({
      where: {
        unitId_yearMonth: {
          unitId: dto.unitId,
          yearMonth: targetYearMonth,
        },
      },
    });

    if (existingVoucher) {
      await this.prisma.paymentVoucher.update({
        where: { id: existingVoucher.id },
        data: {
          status: paymentStatus,
          paymentDate: issueDateObj,
          dailyInterestRateApplied: dto.dailyInterestRate || 0.02,
          daysLateApplied: dto.daysLate || 0,
          interestAmountCalculated: dto.interestAmount || 0,
          totalPaidAmount: dto.totalAmount,
          notes: `Abonado según Recibo ${receiptNumber}`,
        },
      });
    } else {
      await this.prisma.paymentVoucher.create({
        data: {
          unitId: dto.unitId,
          yearMonth: targetYearMonth,
          rentAmount: dto.baseRentAmount || dto.totalAmount,
          status: paymentStatus,
          paymentDate: issueDateObj,
          dailyInterestRateApplied: dto.dailyInterestRate || 0.02,
          daysLateApplied: dto.daysLate || 0,
          interestAmountCalculated: dto.interestAmount || 0,
          totalPaidAmount: dto.totalAmount,
          registeredByUserId: userId,
          notes: `Generado automáticamente por emisión de Recibo ${receiptNumber}`,
        },
      });
    }

    const agency = await this.settingsService.getSettings();

    await this.auditService.log({
      userId,
      action: 'GENERATE_RECEIPT',
      entityType: 'PaymentReceipt',
      entityId: receipt.id,
      details: {
        receiptNumber,
        unit: unitIdentifier,
        totalAmount: dto.totalAmount,
        tenantName,
        paymentStatus,
        period: targetYearMonth,
      },
    });

    return {
      ...receipt,
      agency,
    };
  }

  private parsePeriodToYearMonth(period?: string, issueDate?: Date): string {
    if (!period) {
      const d = issueDate || new Date();
      return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    }

    const isoMatch = period.match(/^(\d{4})-(\d{2})$/);
    if (isoMatch) return `${isoMatch[1]}-${isoMatch[2]}`;

    const slashMatch = period.match(/^(\d{4})[\/\s-](\d{1,2})$/);
    if (slashMatch) return `${slashMatch[1]}-${String(slashMatch[2]).padStart(2, '0')}`;

    const monthMap: Record<string, string> = {
      enero: '01',
      febrero: '02',
      marzo: '03',
      abril: '04',
      mayo: '05',
      junio: '06',
      julio: '07',
      agosto: '08',
      septiembre: '09',
      setiembre: '09',
      octubre: '10',
      noviembre: '11',
      diciembre: '12',
    };

    const lower = period.toLowerCase();
    for (const [mName, mNum] of Object.entries(monthMap)) {
      if (lower.includes(mName)) {
        const yMatch = period.match(/\b(20\d{2})\b/);
        const year = yMatch ? yMatch[1] : String((issueDate || new Date()).getFullYear());
        return `${year}-${mNum}`;
      }
    }

    const d = issueDate || new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
  }

  async remove(id: string, userId: string) {
    const existing = await this.prisma.paymentReceipt.findUnique({ where: { id } });
    if (!existing) {
      throw new NotFoundException('Recibo no encontrado');
    }

    await this.prisma.paymentReceipt.delete({ where: { id } });

    await this.auditService.log({
      userId,
      action: 'DELETE_RECEIPT',
      entityType: 'PaymentReceipt',
      entityId: id,
      details: { receiptNumber: existing.receiptNumber },
    });

    return { message: 'Recibo eliminado correctamente' };
  }
}
