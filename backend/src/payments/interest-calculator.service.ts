import { Injectable } from '@nestjs/common';
import { PaymentStatus } from '@prisma/client';

export interface InterestCalculationResult {
  status: PaymentStatus;
  isLate: boolean;
  daysLate: number;
  dailyRate: number;
  interestPercentage: number;
  interestAmount: number;
  baseAmount: number;
  totalAmount: number;
  explanation: string;
}

@Injectable()
export class InterestCalculatorService {
  /**
   * Calcula el estado de pago, días de mora e interés acumulado
   * @param baseAmount Monto del alquiler del mes
   * @param paymentDate Fecha efectiva de pago o fecha de consulta (para pendientes)
   * @param dailyRate Tasa de interés diario (ej. 0.02 para 2% diario)
   * @param isPending Indica si el pago aún está pendiente de realizarse
   */
  calculate(
    baseAmount: number,
    paymentDate: Date = new Date(),
    dailyRate: number = 0.02,
    isPending: boolean = false,
  ): InterestCalculationResult {
    const day = paymentDate.getDate();

    // Días 1 al 10: Dentro del plazo regular (sin mora)
    if (day <= 10) {
      return {
        status: isPending ? PaymentStatus.PENDIENTE : PaymentStatus.PAGADO_A_TIEMPO,
        isLate: false,
        daysLate: 0,
        dailyRate,
        interestPercentage: 0,
        interestAmount: 0,
        baseAmount,
        totalAmount: baseAmount,
        explanation: isPending
          ? `Mes pendiente dentro del plazo legal (días 1 al 10)`
          : `Pago realizado a tiempo el día ${day}`,
      };
    }

    // A partir del día 11: Se considera con mora
    // Conteo inclusivo desde el día 1 hasta el día de pago: dias = paymentDate.getDate()
    const daysLate = day;
    const interestPercentage = Number((daysLate * dailyRate * 100).toFixed(4)); // Ej: 15 * 0.02 * 100 = 30%
    const interestAmount = Math.round(daysLate * dailyRate * baseAmount);
    const totalAmount = baseAmount + interestAmount;

    return {
      status: isPending ? PaymentStatus.PENDIENTE : PaymentStatus.PAGADO_CON_MORA,
      isLate: true,
      daysLate,
      dailyRate,
      interestPercentage,
      interestAmount,
      baseAmount,
      totalAmount,
      explanation: isPending
        ? `Pendiente — mora desde el día 11. Interés acumulado a hoy (día ${day}): ${interestPercentage}% ($${interestAmount.toLocaleString('es-AR')})`
        : `Pago con mora registrado el día ${day}. Se aplicó ${interestPercentage}% de interés simple por ${daysLate} días (${daysLate} días × ${dailyRate * 100}% diario)`,
    };
  }

  /**
   * Helper para calcular de forma explícita pasando año, mes y día
   */
  calculateForDate(
    baseAmount: number,
    year: number,
    month: number, // 1-12
    day: number,
    dailyRate: number = 0.02,
    isPending: boolean = false,
  ): InterestCalculationResult {
    const date = new Date(year, month - 1, day);
    return this.calculate(baseAmount, date, dailyRate, isPending);
  }
}
