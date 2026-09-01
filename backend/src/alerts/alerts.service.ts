import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { SettingsService } from '../settings/settings.service';
import { InterestCalculatorService } from '../payments/interest-calculator.service';
import { MailService } from '../mail/mail.service';
import { AdjustmentFrequency, PaymentStatus, Role } from '@prisma/client';

@Injectable()
export class AlertsService {
  private readonly logger = new Logger(AlertsService.name);

  constructor(
    private prisma: PrismaService,
    private settingsService: SettingsService,
    private interestCalculator: InterestCalculatorService,
    private mailService: MailService,
  ) {}

  async getAlerts() {
    const settings = await this.settingsService.getSettings();
    const thresholdDays = settings.alertExpiringDaysThreshold || 30;
    const now = new Date();

    // 1. Contratos próximos a vencer
    const expirationThresholdDate = new Date();
    expirationThresholdDate.setDate(expirationThresholdDate.getDate() + thresholdDays);

    const activeContracts = await this.prisma.contract.findMany({
      where: {
        isActive: true,
        endDate: {
          gte: now,
          lte: expirationThresholdDate,
        },
      },
      include: {
        unit: {
          include: { complex: true },
        },
      },
      orderBy: { endDate: 'asc' },
    });

    const expiringContracts = activeContracts.map((c) => {
      const daysUntilExpiration = Math.ceil((c.endDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
      return {
        contractId: c.id,
        unitId: c.unitId,
        identifier: c.unit.identifier,
        complexAlias: c.unit.complex.alias,
        complexAddress: c.unit.complex.address,
        currentTenantName: c.unit.currentTenantName,
        currentTenantPhone: c.unit.currentTenantPhone,
        currentTenantEmail: c.unit.currentTenantEmail,
        currentRent: c.currentRentAmount,
        endDate: c.endDate,
        daysUntilExpiration,
        urgency: daysUntilExpiration <= 15 ? 'HIGH' : 'MEDIUM',
      };
    });

    // 2. Unidades a las que les corresponde ajuste de alquiler
    const allActiveContracts = await this.prisma.contract.findMany({
      where: { isActive: true },
      include: {
        unit: {
          include: { complex: true },
        },
      },
    });

    const pendingAdjustments: any[] = [];

    for (const contract of allActiveContracts) {
      const freqMonths = contract.adjustmentFrequency === AdjustmentFrequency.EVERY_4_MONTHS ? 4 : 3;
      const lastAdj = contract.lastAdjustmentDate ? new Date(contract.lastAdjustmentDate) : new Date(contract.startDate);

      const monthsDiff = (now.getFullYear() - lastAdj.getFullYear()) * 12 + (now.getMonth() - lastAdj.getMonth());

      if (monthsDiff >= freqMonths) {
        pendingAdjustments.push({
          contractId: contract.id,
          unitId: contract.unitId,
          identifier: contract.unit.identifier,
          complexAlias: contract.unit.complex.alias,
          currentTenantName: contract.unit.currentTenantName,
          currentRent: contract.currentRentAmount,
          adjustmentFrequency: contract.adjustmentFrequency,
          adjustmentIndexType: contract.adjustmentIndexType,
          lastAdjustmentDate: contract.lastAdjustmentDate,
          monthsSinceLastAdjustment: monthsDiff,
          requiredFrequencyMonths: freqMonths,
        });
      }
    }

    // 3. Meses pendientes de pago y morosos
    const overduePayments = await this.prisma.paymentVoucher.findMany({
      where: {
        OR: [
          { status: PaymentStatus.PENDIENTE },
          { status: PaymentStatus.PAGADO_CON_MORA },
        ],
      },
      include: {
        unit: {
          include: { complex: true },
        },
      },
      orderBy: { yearMonth: 'desc' },
    });

    const overdueList = overduePayments.map((p) => {
      const liveCalc = p.status === PaymentStatus.PENDIENTE
        ? this.interestCalculator.calculate(
            p.rentAmount,
            now,
            p.dailyInterestRateApplied || settings.defaultDailyInterestRate,
            true,
          )
        : null;

      return {
        paymentId: p.id,
        unitId: p.unitId,
        identifier: p.unit.identifier,
        complexAlias: p.unit.complex.alias,
        currentTenantName: p.unit.currentTenantName,
        currentTenantPhone: p.unit.currentTenantPhone,
        yearMonth: p.yearMonth,
        rentAmount: p.rentAmount,
        status: p.status,
        paymentDate: p.paymentDate,
        interestAmountCalculated: p.status === PaymentStatus.PENDIENTE
          ? (liveCalc ? liveCalc.interestAmount : 0)
          : (p.interestAmountCalculated || 0),
        totalOwed: p.status === PaymentStatus.PENDIENTE
          ? (liveCalc ? liveCalc.totalAmount : p.rentAmount)
          : (p.totalPaidAmount || p.rentAmount),
        liveExplanation: liveCalc ? liveCalc.explanation : null,
      };
    });

    const pendingOnly = overdueList.filter((o) => o.status === PaymentStatus.PENDIENTE);
    const totalPendingDebt = pendingOnly.reduce((sum, o) => sum + o.totalOwed, 0);

    return {
      summary: {
        expiringContractsCount: expiringContracts.length,
        pendingAdjustmentsCount: pendingAdjustments.length,
        pendingPaymentsCount: pendingOnly.length,
        totalPendingDebt,
        totalAlertsCount: expiringContracts.length + pendingAdjustments.length + pendingOnly.length,
      },
      expiringContracts,
      pendingAdjustments,
      overduePayments: overdueList,
    };
  }

  async sendWeeklyDigestEmail() {
    const adminPrincipal = await this.prisma.user.findFirst({
      where: { role: Role.ADMIN_PRINCIPAL, status: 'ACTIVE' },
    });

    if (!adminPrincipal) return { message: 'No se encontró un Administrador Principal activo.' };

    const alerts = await this.getAlerts();

    const html = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e2e8f0; border-radius: 8px;">
        <h2 style="color: #1e293b;">Resumen Periódico de Alertas Inmobiliarias</h2>
        <p style="color: #475569;">Hola ${adminPrincipal.name}, este es el resumen del estado de tus inmuebles:</p>
        
        <div style="background-color: #f8fafc; padding: 15px; border-radius: 6px; margin: 15px 0;">
          <p>⏳ <strong>Contratos por vencer:</strong> ${alerts.summary.expiringContractsCount}</p>
          <p>📈 <strong>Ajustes de alquiler pendientes:</strong> ${alerts.summary.pendingAdjustmentsCount}</p>
          <p>⚠️ <strong>Meses pendientes de cobro:</strong> ${alerts.summary.pendingPaymentsCount}</p>
          <p>💰 <strong>Total deuda adeudada:</strong> $${alerts.summary.totalPendingDebt.toLocaleString('es-AR')}</p>
        </div>

        <p style="color: #64748b; font-size: 13px;">Accede al sistema para gestionar estas alertas en detalle.</p>
      </div>
    `;

    // Enviar correo de resumen real con el template de alertas
    await this.mailService.sendDigestEmail(adminPrincipal.email, adminPrincipal.name, alerts);

    return { message: `Resumen enviado a ${adminPrincipal.email}` };
  }
}
