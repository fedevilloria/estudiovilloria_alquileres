import {
  Injectable,
  NotFoundException,
  ConflictException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { AuditService } from '../audit/audit.service';
import { SettingsService } from '../settings/settings.service';
import { InterestCalculatorService } from './interest-calculator.service';
import { CreatePaymentDto } from './dto/create-payment.dto';
import { UpdatePaymentDto } from './dto/update-payment.dto';
import { CalculateInterestDto } from './dto/calculate-interest.dto';
import { PaymentStatus } from '@prisma/client';
import { parseLocalDate } from '../common/utils/date.util';

@Injectable()
export class PaymentsService {
  constructor(
    private prisma: PrismaService,
    private auditService: AuditService,
    private settingsService: SettingsService,
    private interestCalculator: InterestCalculatorService,
  ) {}

  async findAll(unitId?: string) {
    const settings = await this.settingsService.getSettings();
    const defaultRate = settings.defaultDailyInterestRate;

    const payments = await this.prisma.paymentVoucher.findMany({
      where: unitId ? { unitId } : undefined,
      include: {
        unit: {
          include: { complex: true },
        },
        registeredByUser: {
          select: { id: true, name: true, email: true },
        },
      },
      orderBy: { yearMonth: 'desc' },
    });

    // Enriquecer registros pendientes con cálculo dinámico a hoy
    return payments.map((p) => {
      if (p.status === PaymentStatus.PENDIENTE) {
        const liveCalc = this.interestCalculator.calculate(
          p.rentAmount,
          new Date(),
          p.dailyInterestRateApplied || defaultRate,
          true,
        );
        return {
          ...p,
          liveCalculation: liveCalc,
        };
      }
      return p;
    });
  }

  async findOne(id: string) {
    const payment = await this.prisma.paymentVoucher.findUnique({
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

    if (!payment) {
      throw new NotFoundException(`Comprobante de pago con ID ${id} no encontrado`);
    }

    if (payment.status === PaymentStatus.PENDIENTE) {
      const settings = await this.settingsService.getSettings();
      const liveCalc = this.interestCalculator.calculate(
        payment.rentAmount,
        new Date(),
        payment.dailyInterestRateApplied || settings.defaultDailyInterestRate,
        true,
      );
      return { ...payment, liveCalculation: liveCalc };
    }

    return payment;
  }

  async calculateInterest(dto: CalculateInterestDto) {
    const settings = await this.settingsService.getSettings();
    const rate = dto.dailyRate !== undefined ? dto.dailyRate : settings.defaultDailyInterestRate;
    const date = dto.paymentDate ? parseLocalDate(dto.paymentDate) : new Date();

    return this.interestCalculator.calculate(dto.baseAmount, date, rate, dto.isPending);
  }

  async create(dto: CreatePaymentDto, userId: string) {
    const unit = await this.prisma.unit.findUnique({
      where: { id: dto.unitId },
      include: { complex: true },
    });

    if (!unit) {
      throw new NotFoundException('La unidad especificada no existe');
    }

    const existing = await this.prisma.paymentVoucher.findUnique({
      where: {
        unitId_yearMonth: {
          unitId: dto.unitId,
          yearMonth: dto.yearMonth,
        },
      },
    });

    if (existing) {
      throw new ConflictException(
        `Ya existe un registro de pago para el período ${dto.yearMonth} en esta unidad`,
      );
    }

    const settings = await this.settingsService.getSettings();
    const dailyRate = dto.dailyInterestRateApplied !== undefined
      ? dto.dailyInterestRateApplied
      : settings.defaultDailyInterestRate;

    let calculatedStatus = dto.status || PaymentStatus.PENDIENTE;
    let daysLate = 0;
    let interestAmount = 0;
    let totalPaid = dto.rentAmount;
    let paymentDateObj: Date | null = null;

    if (dto.paymentDate) {
      paymentDateObj = parseLocalDate(dto.paymentDate);
      const calc = this.interestCalculator.calculate(
        dto.rentAmount,
        paymentDateObj,
        dailyRate,
        false,
      );
      calculatedStatus = calc.status;
      daysLate = calc.daysLate;
      interestAmount = calc.interestAmount;
      totalPaid = calc.totalAmount;
    } else if (dto.status && dto.status !== PaymentStatus.PENDIENTE) {
      // Si se marcó pagado sin fecha, asumir hoy
      paymentDateObj = new Date();
      const calc = this.interestCalculator.calculate(
        dto.rentAmount,
        paymentDateObj,
        dailyRate,
        false,
      );
      calculatedStatus = calc.status;
      daysLate = calc.daysLate;
      interestAmount = calc.interestAmount;
      totalPaid = calc.totalAmount;
    }

    const payment = await this.prisma.paymentVoucher.create({
      data: {
        unitId: dto.unitId,
        yearMonth: dto.yearMonth,
        rentAmount: dto.rentAmount,
        status: calculatedStatus,
        paymentDate: paymentDateObj,
        voucherFileUrl: dto.voucherFileUrl,
        voucherOriginalName: dto.voucherOriginalName,
        dailyInterestRateApplied: dailyRate,
        daysLateApplied: daysLate,
        interestAmountCalculated: interestAmount,
        totalPaidAmount: calculatedStatus === PaymentStatus.PENDIENTE ? null : totalPaid,
        registeredByUserId: userId,
        notes: dto.notes,
      },
      include: {
        unit: { include: { complex: true } },
        registeredByUser: { select: { id: true, name: true, email: true } },
      },
    });

    await this.auditService.log({
      userId,
      action: 'CREATE_PAYMENT_VOUCHER',
      entityType: 'PaymentVoucher',
      entityId: payment.id,
      details: {
        unit: unit.identifier,
        period: dto.yearMonth,
        status: calculatedStatus,
        totalPaid,
      },
    });

    return payment;
  }

  async update(id: string, dto: UpdatePaymentDto, userId: string) {
    const existing = await this.prisma.paymentVoucher.findUnique({
      where: { id },
      include: { unit: true },
    });

    if (!existing) {
      throw new NotFoundException('Comprobante de pago no encontrado');
    }

    const settings = await this.settingsService.getSettings();
    const dailyRate = dto.dailyInterestRateApplied !== undefined
      ? dto.dailyInterestRateApplied
      : (existing.dailyInterestRateApplied || settings.defaultDailyInterestRate);

    const rentAmount = dto.rentAmount !== undefined ? dto.rentAmount : existing.rentAmount;

    let calculatedStatus = dto.status !== undefined ? dto.status : existing.status;
    let paymentDateObj: Date | null = dto.paymentDate !== undefined
      ? (dto.paymentDate ? new Date(dto.paymentDate) : null)
      : existing.paymentDate;
    let daysLate = existing.daysLateApplied || 0;
    let interestAmount = existing.interestAmountCalculated || 0;
    let totalPaid = existing.totalPaidAmount || rentAmount;

    if (calculatedStatus !== PaymentStatus.PENDIENTE && paymentDateObj) {
      const calc = this.interestCalculator.calculate(
        rentAmount,
        paymentDateObj,
        dailyRate,
        false,
      );
      calculatedStatus = calc.status;
      daysLate = calc.daysLate;
      interestAmount = calc.interestAmount;
      totalPaid = calc.totalAmount;
    } else if (calculatedStatus === PaymentStatus.PENDIENTE) {
      daysLate = 0;
      interestAmount = 0;
      totalPaid = null;
      paymentDateObj = null;
    }

    const updated = await this.prisma.paymentVoucher.update({
      where: { id },
      data: {
        rentAmount,
        status: calculatedStatus,
        paymentDate: paymentDateObj,
        voucherFileUrl: dto.voucherFileUrl !== undefined ? dto.voucherFileUrl : existing.voucherFileUrl,
        voucherOriginalName: dto.voucherOriginalName !== undefined ? dto.voucherOriginalName : existing.voucherOriginalName,
        dailyInterestRateApplied: dailyRate,
        daysLateApplied: daysLate,
        interestAmountCalculated: interestAmount,
        totalPaidAmount: totalPaid,
        notes: dto.notes !== undefined ? dto.notes : existing.notes,
      },
      include: {
        unit: { include: { complex: true } },
        registeredByUser: { select: { id: true, name: true, email: true } },
      },
    });

    await this.auditService.log({
      userId,
      action: 'UPDATE_PAYMENT_VOUCHER',
      entityType: 'PaymentVoucher',
      entityId: id,
      details: dto,
    });

    return updated;
  }

  async remove(id: string, userId: string) {
    const existing = await this.prisma.paymentVoucher.findUnique({ where: { id } });
    if (!existing) {
      throw new NotFoundException('Comprobante de pago no encontrado');
    }

    await this.prisma.paymentVoucher.delete({ where: { id } });

    await this.auditService.log({
      userId,
      action: 'DELETE_PAYMENT_VOUCHER',
      entityType: 'PaymentVoucher',
      entityId: id,
      details: { period: existing.yearMonth },
    });

    return { message: 'Comprobante de pago eliminado correctamente' };
  }
}
