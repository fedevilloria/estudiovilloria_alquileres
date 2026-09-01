import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { PaymentStatus, UnitStatus } from '@prisma/client';

@Injectable()
export class DashboardService {
  constructor(private prisma: PrismaService) {}

  async getMetrics() {
    const now = new Date();
    const currentYear = now.getFullYear();
    const currentMonth = now.getMonth() + 1;
    const currentPeriod = `${currentYear}-${String(currentMonth).padStart(2, '0')}`;

    // 1. Unidades y Ocupación
    const allUnits = await this.prisma.unit.findMany({
      include: {
        complex: true,
      },
    });

    const totalUnits = allUnits.length;
    const rentedUnits = allUnits.filter((u) => u.status === UnitStatus.RENTED).length;
    const vacantUnits = allUnits.filter((u) => u.status === UnitStatus.VACANT).length;
    const occupancyRate = totalUnits > 0 ? Math.round((rentedUnits / totalUnits) * 100) : 0;

    // Desglose por complejo
    const complexMap: Record<string, { id: string; alias: string; total: number; rented: number; vacant: number }> = {};
    for (const unit of allUnits) {
      const c = unit.complex;
      if (!complexMap[c.id]) {
        complexMap[c.id] = { id: c.id, alias: c.alias, total: 0, rented: 0, vacant: 0 };
      }
      complexMap[c.id].total += 1;
      if (unit.status === UnitStatus.RENTED) complexMap[c.id].rented += 1;
      else complexMap[c.id].vacant += 1;
    }

    // 2. Facturación y Recaudación (mes actual y últimos 6 meses)
    const allPayments = await this.prisma.paymentVoucher.findMany({
      orderBy: { yearMonth: 'desc' },
    });

    const currentMonthPayments = allPayments.filter((p) => p.yearMonth === currentPeriod);
    const totalBilledCurrentMonth = currentMonthPayments.reduce((sum, p) => sum + p.rentAmount, 0);
    const totalCollectedCurrentMonth = currentMonthPayments
      .filter((p) => p.status !== PaymentStatus.PENDIENTE)
      .reduce((sum, p) => sum + (p.totalPaidAmount || p.rentAmount), 0);
    const pendingAmountCurrentMonth = currentMonthPayments
      .filter((p) => p.status === PaymentStatus.PENDIENTE)
      .reduce((sum, p) => sum + p.rentAmount, 0);

    // Comparativo histórico mensual (últimos 6 meses)
    const monthlyComparisonMap: Record<string, { period: string; billed: number; collected: number; pending: number }> = {};
    for (const p of allPayments) {
      if (!monthlyComparisonMap[p.yearMonth]) {
        monthlyComparisonMap[p.yearMonth] = {
          period: p.yearMonth,
          billed: 0,
          collected: 0,
          pending: 0,
        };
      }
      monthlyComparisonMap[p.yearMonth].billed += p.rentAmount;
      if (p.status === PaymentStatus.PENDIENTE) {
        monthlyComparisonMap[p.yearMonth].pending += p.rentAmount;
      } else {
        monthlyComparisonMap[p.yearMonth].collected += p.totalPaidAmount || p.rentAmount;
      }
    }

    const monthlyRevenueComparison = Object.values(monthlyComparisonMap)
      .sort((a, b) => a.period.localeCompare(b.period))
      .slice(-6);

    // 3. Gastos en Reparaciones
    const allRepairs = await this.prisma.repair.findMany({
      include: {
        unit: { include: { complex: true } },
      },
    });

    const totalRepairsSpend = allRepairs.reduce((sum, r) => sum + r.cost, 0);

    // 4. Conteo de morosidad
    const totalPendingCount = allPayments.filter((p) => p.status === PaymentStatus.PENDIENTE).length;
    const totalMoraCount = allPayments.filter((p) => p.status === PaymentStatus.PAGADO_CON_MORA).length;

    // 5. Total de complejos dados de alta
    const totalComplexes = await this.prisma.complex.count();

    return {
      occupancy: {
        totalComplexes,
        totalUnits,
        rentedUnits,
        vacantUnits,
        occupancyRate,
        byComplex: Object.values(complexMap),
      },
      financial: {
        currentPeriod,
        totalBilledCurrentMonth,
        totalCollectedCurrentMonth,
        pendingAmountCurrentMonth,
        collectionRate: totalBilledCurrentMonth > 0
          ? Math.round((totalCollectedCurrentMonth / totalBilledCurrentMonth) * 100)
          : 0,
        monthlyRevenueComparison,
      },
      repairs: {
        totalRepairsSpend,
        repairsCount: allRepairs.length,
      },
      debtStatus: {
        totalPendingCount,
        totalMoraCount,
      },
    };
  }
}
