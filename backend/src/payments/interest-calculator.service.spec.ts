import { Test, TestingModule } from '@nestjs/testing';
import { InterestCalculatorService } from './interest-calculator.service';
import { PaymentStatus } from '@prisma/client';

describe('InterestCalculatorService', () => {
  let service: InterestCalculatorService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [InterestCalculatorService],
    }).compile();

    service = module.get<InterestCalculatorService>(InterestCalculatorService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('Cálculo de mora e interés simple según regla de negocio', () => {
    const baseRent = 100000;
    const defaultRate = 0.02; // 2% diario

    it('Día 5: Pago a tiempo, sin mora ni interés', () => {
      const result = service.calculateForDate(baseRent, 2026, 8, 5, defaultRate, false);
      expect(result.status).toBe(PaymentStatus.PAGADO_A_TIEMPO);
      expect(result.isLate).toBe(false);
      expect(result.daysLate).toBe(0);
      expect(result.interestPercentage).toBe(0);
      expect(result.interestAmount).toBe(0);
      expect(result.totalAmount).toBe(baseRent);
    });

    it('Día 10 (último día del plazo regular): Pago a tiempo, sin mora', () => {
      const result = service.calculateForDate(baseRent, 2026, 8, 10, defaultRate, false);
      expect(result.status).toBe(PaymentStatus.PAGADO_A_TIEMPO);
      expect(result.isLate).toBe(false);
      expect(result.daysLate).toBe(0);
      expect(result.interestPercentage).toBe(0);
      expect(result.interestAmount).toBe(0);
      expect(result.totalAmount).toBe(baseRent);
    });

    it('Día 11: Primer día con mora (11 días x 2% = 22% de interés)', () => {
      const result = service.calculateForDate(baseRent, 2026, 8, 11, defaultRate, false);
      expect(result.status).toBe(PaymentStatus.PAGADO_CON_MORA);
      expect(result.isLate).toBe(true);
      expect(result.daysLate).toBe(11);
      expect(result.interestPercentage).toBe(22);
      expect(result.interestAmount).toBe(22000);
      expect(result.totalAmount).toBe(122000);
    });

    it('Día 15 (Ejemplo específico de requerimiento): 15 días x 2% = 30% de interés', () => {
      const result = service.calculateForDate(baseRent, 2026, 8, 15, defaultRate, false);
      expect(result.status).toBe(PaymentStatus.PAGADO_CON_MORA);
      expect(result.isLate).toBe(true);
      expect(result.daysLate).toBe(15);
      expect(result.interestPercentage).toBe(30);
      expect(result.interestAmount).toBe(30000);
      expect(result.totalAmount).toBe(130000);
    });

    it('Día 25: 25 días x 2% = 50% de interés', () => {
      const result = service.calculateForDate(baseRent, 2026, 8, 25, defaultRate, false);
      expect(result.status).toBe(PaymentStatus.PAGADO_CON_MORA);
      expect(result.daysLate).toBe(25);
      expect(result.interestPercentage).toBe(50);
      expect(result.interestAmount).toBe(50000);
      expect(result.totalAmount).toBe(150000);
    });

    it('Tasa configurable: Día 15 con tasa del 1.5% diario (15 x 1.5% = 22.5%)', () => {
      const customRate = 0.015;
      const result = service.calculateForDate(baseRent, 2026, 8, 15, customRate, false);
      expect(result.status).toBe(PaymentStatus.PAGADO_CON_MORA);
      expect(result.daysLate).toBe(15);
      expect(result.interestPercentage).toBe(22.5);
      expect(result.interestAmount).toBe(22500);
      expect(result.totalAmount).toBe(122500);
    });

    it('Mes pendiente consultado el día 18: calcula interés proyectado manteniendo status PENDIENTE', () => {
      const result = service.calculateForDate(baseRent, 2026, 8, 18, defaultRate, true);
      expect(result.status).toBe(PaymentStatus.PENDIENTE);
      expect(result.isLate).toBe(true);
      expect(result.daysLate).toBe(18);
      expect(result.interestPercentage).toBe(36);
      expect(result.interestAmount).toBe(36000);
      expect(result.totalAmount).toBe(136000);
      expect(result.explanation).toContain('Pendiente — mora desde el día 11');
    });

    it('Mes pendiente consultado el día 3: status PENDIENTE sin mora', () => {
      const result = service.calculateForDate(baseRent, 2026, 8, 3, defaultRate, true);
      expect(result.status).toBe(PaymentStatus.PENDIENTE);
      expect(result.isLate).toBe(false);
      expect(result.interestAmount).toBe(0);
      expect(result.totalAmount).toBe(baseRent);
    });
  });
});
