import { PrismaClient, Role, UserStatus, UnitStatus, AdjustmentFrequency, AdjustmentIndexType, PaymentStatus } from '@prisma/client';
import * as bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Iniciando Seed de datos...');

  // 1. Limpiar datos existentes (en orden inverso de relaciones)
  await prisma.auditLog.deleteMany();
  await prisma.paymentReceipt.deleteMany();
  await prisma.repair.deleteMany();
  await prisma.paymentVoucher.deleteMany();
  await prisma.contract.deleteMany();
  await prisma.tenantHistory.deleteMany();
  await prisma.unit.deleteMany();
  await prisma.complex.deleteMany();
  await prisma.historicalIndex.deleteMany();
  await prisma.agencySettings.deleteMany();
  await prisma.refreshToken.deleteMany();
  await prisma.user.deleteMany();

  console.log('🧹 Tablas limpiadas.');

  // 2. Crear Usuarios
  const adminEmail = process.env.ADMIN_EMAIL || 'admin@inmobiliaria.com';
  const adminPassword = process.env.ADMIN_PASSWORD || 'Admin123!';
  const adminName = process.env.ADMIN_NAME || 'Federico Administrador';

  const passwordHash = await bcrypt.hash(adminPassword, 10);
  const consultaPasswordHash = await bcrypt.hash('Consulta123!', 10);
  const gestorPasswordHash = await bcrypt.hash('Gestor123!', 10);

  const adminUser = await prisma.user.create({
    data: {
      email: adminEmail.toLowerCase().trim(),
      name: adminName,
      passwordHash,
      role: Role.ADMIN_PRINCIPAL,
      status: UserStatus.ACTIVE,
    },
  });

  const consultaUser = await prisma.user.create({
    data: {
      email: 'consulta@inmobiliaria.com',
      name: 'Lucía Consulta',
      passwordHash: consultaPasswordHash,
      role: Role.CONSULTA,
      status: UserStatus.ACTIVE,
    },
  });

  const gestorUser = await prisma.user.create({
    data: {
      email: 'gestor@inmobiliaria.com',
      name: 'Martín Gestor',
      passwordHash: gestorPasswordHash,
      role: Role.GESTOR,
      status: UserStatus.ACTIVE,
    },
  });

  console.log('👤 Usuarios creados: Admin Principal, Gestor y Consulta.');

  // 3. Configuración de Inmobiliaria
  await prisma.agencySettings.create({
    data: {
      id: 'default',
      agencyName: 'Inmobiliaria Del Plata',
      cuit: '30-71234567-8',
      address: 'Av. Corrientes 1500, CABA',
      phone: '+54 11 4321-9876',
      email: 'contacto@inmobiliariadelplata.com',
      defaultDailyInterestRate: 0.02, // 2% diario
      alertExpiringDaysThreshold: 30,
    },
  });

  // 4. Índices Históricos (ICL e IPC)
  const indicesData = [
    { indexType: AdjustmentIndexType.ICL, yearMonth: '2026-03', value: 12.5, notes: 'ICL acumulado trimestral' },
    { indexType: AdjustmentIndexType.ICL, yearMonth: '2026-04', value: 14.1, notes: 'ICL mensual' },
    { indexType: AdjustmentIndexType.ICL, yearMonth: '2026-05', value: 13.8, notes: 'ICL mensual' },
    { indexType: AdjustmentIndexType.ICL, yearMonth: '2026-06', value: 15.2, notes: 'ICL trimestral' },
    { indexType: AdjustmentIndexType.ICL, yearMonth: '2026-07', value: 14.9, notes: 'ICL mensual' },
    { indexType: AdjustmentIndexType.ICL, yearMonth: '2026-08', value: 16.0, notes: 'ICL mensual proyectado' },
    { indexType: AdjustmentIndexType.IPC, yearMonth: '2026-03', value: 4.2, notes: 'IPC INDEC' },
    { indexType: AdjustmentIndexType.IPC, yearMonth: '2026-04', value: 3.8, notes: 'IPC INDEC' },
    { indexType: AdjustmentIndexType.IPC, yearMonth: '2026-05', value: 4.0, notes: 'IPC INDEC' },
    { indexType: AdjustmentIndexType.IPC, yearMonth: '2026-06', value: 3.9, notes: 'IPC INDEC' },
    { indexType: AdjustmentIndexType.IPC, yearMonth: '2026-07', value: 3.7, notes: 'IPC INDEC' },
    { indexType: AdjustmentIndexType.IPC, yearMonth: '2026-08', value: 3.5, notes: 'IPC INDEC preliminar' },
  ];

  for (const idx of indicesData) {
    await prisma.historicalIndex.create({ data: idx });
  }
  console.log('📈 Índices históricos ICL/IPC insertados.');

  // 5. Complejo 1: Casa (1 sola unidad)
  const complejoCasa = await prisma.complex.create({
    data: {
      alias: 'Casa Los Álamos',
      address: 'Av. del Libertador 4500',
      city: 'Vicente López',
      totalUnitsDeclared: 1,
      notes: 'Casa estilo chalet con jardín y cochera',
    },
  });

  const unidadCasa = await prisma.unit.create({
    data: {
      complexId: complejoCasa.id,
      identifier: 'Casa Principal',
      bedrooms: 3,
      bathrooms: 2,
      coveredAreaSqm: 180,
      features: 'Parque, parrilla, garaje para 2 autos, alarma',
      status: UnitStatus.RENTED,
      currentTenantName: 'Carlos Rodríguez',
      currentTenantPhone: '+54 9 11 5555-1234',
      currentTenantEmail: 'carlos.rodriguez@email.com',
      rentalStartDate: new Date('2026-01-01'),
      notes: 'Contrato a 24 meses firmado en enero 2026',
    },
  });

  // Contrato Casa
  await prisma.contract.create({
    data: {
      unitId: unidadCasa.id,
      initialRentAmount: 350000,
      currentRentAmount: 350000,
      startDate: new Date('2026-01-01'),
      endDate: new Date('2027-12-31'),
      adjustmentFrequency: AdjustmentFrequency.EVERY_3_MONTHS,
      adjustmentIndexType: AdjustmentIndexType.ICL,
      lastAdjustmentDate: new Date('2026-07-01'),
      lastAdjustmentPercentage: 15.2,
      isActive: true,
      notes: 'Ajuste trimestral por ICL',
    },
  });

  // Comprobantes Casa:
  // 1. Pagado a tiempo (Día 5)
  await prisma.paymentVoucher.create({
    data: {
      unitId: unidadCasa.id,
      yearMonth: '2026-06',
      rentAmount: 350000,
      status: PaymentStatus.PAGADO_A_TIEMPO,
      paymentDate: new Date('2026-06-05T14:30:00Z'),
      dailyInterestRateApplied: 0.02,
      daysLateApplied: 0,
      interestAmountCalculated: 0,
      totalPaidAmount: 350000,
      registeredByUserId: adminUser.id,
      notes: 'Transferencia bancaria Banco Galicia',
    },
  });

  // 2. Pagado con mora (Día 15) -> 15 días x 2% = 30% = $105.000 interés, total $455.000
  await prisma.paymentVoucher.create({
    data: {
      unitId: unidadCasa.id,
      yearMonth: '2026-07',
      rentAmount: 350000,
      status: PaymentStatus.PAGADO_CON_MORA,
      paymentDate: new Date('2026-07-15T18:20:00Z'),
      dailyInterestRateApplied: 0.02,
      daysLateApplied: 15,
      interestAmountCalculated: 105000,
      totalPaidAmount: 455000,
      registeredByUserId: adminUser.id,
      notes: 'Pago realizado el día 15. Se aplicó 30% de interés por 15 días de mora (15 x 2%).',
    },
  });

  // 3. Pendiente mes actual (2026-08) -> genera alerta
  await prisma.paymentVoucher.create({
    data: {
      unitId: unidadCasa.id,
      yearMonth: '2026-08',
      rentAmount: 350000,
      status: PaymentStatus.PENDIENTE,
      dailyInterestRateApplied: 0.02,
      daysLateApplied: 0,
      interestAmountCalculated: 0,
      notes: 'Pendiente de cobro mes de Agosto',
    },
  });

  // Refacciones Casa
  await prisma.repair.create({
    data: {
      unitId: unidadCasa.id,
      date: new Date('2026-04-10'),
      description: 'Reparación de cañería en cocina y reemplazo de sifón',
      cost: 45000,
      notes: 'Factura B provista por plomero matriculado',
      registeredByUserId: adminUser.id,
    },
  });

  await prisma.repair.create({
    data: {
      unitId: unidadCasa.id,
      date: new Date('2026-07-20'),
      description: 'Impermeabilización de techo exterior y zinguería',
      cost: 85000,
      notes: 'Mantenimiento preventivo de invierno',
      registeredByUserId: gestorUser.id,
    },
  });

  // 6. Complejo 2: Edificio con varias unidades
  const complejoEdificio = await prisma.complex.create({
    data: {
      alias: 'Edificio Belgrano',
      address: 'Av. Colón 1234',
      city: 'Mar del Plata',
      totalUnitsDeclared: 3,
      notes: 'Edificio de 3 pisos con ascensor y cocheras subterráneas',
    },
  });

  // Unidad 1: Depto 1A (1 dormitorio)
  const depto1A = await prisma.unit.create({
    data: {
      complexId: complejoEdificio.id,
      identifier: 'Depto 1A',
      bedrooms: 1,
      bathrooms: 1,
      coveredAreaSqm: 45,
      features: 'Balcón al frente, cocina integrada, aire acondicionado',
      status: UnitStatus.RENTED,
      currentTenantName: 'Juan Pérez',
      currentTenantPhone: '+54 9 223 512-3456',
      currentTenantEmail: 'juan.perez@email.com',
      rentalStartDate: new Date('2025-10-01'),
    },
  });

  // Historial inquilino anterior Depto 1A
  await prisma.tenantHistory.create({
    data: {
      unitId: depto1A.id,
      tenantName: 'Ana Martínez',
      tenantPhone: '+54 9 223 444-9988',
      tenantEmail: 'ana.martinez@email.com',
      startDate: new Date('2024-03-01'),
      endDate: new Date('2025-09-30'),
      reasonForLeaving: 'Finalización de contrato de común acuerdo',
    },
  });

  // Contrato Depto 1A
  await prisma.contract.create({
    data: {
      unitId: depto1A.id,
      initialRentAmount: 180000,
      currentRentAmount: 216000,
      startDate: new Date('2025-10-01'),
      endDate: new Date('2027-09-30'),
      adjustmentFrequency: AdjustmentFrequency.EVERY_4_MONTHS,
      adjustmentIndexType: AdjustmentIndexType.IPC,
      lastAdjustmentDate: new Date('2026-06-01'),
      lastAdjustmentPercentage: 20.0,
      isActive: true,
      notes: 'Ajuste cuatrimestral por IPC',
    },
  });

  // Pagos Depto 1A
  await prisma.paymentVoucher.create({
    data: {
      unitId: depto1A.id,
      yearMonth: '2026-07',
      rentAmount: 216000,
      status: PaymentStatus.PAGADO_A_TIEMPO,
      paymentDate: new Date('2026-07-08T10:15:00Z'),
      dailyInterestRateApplied: 0.02,
      daysLateApplied: 0,
      interestAmountCalculated: 0,
      totalPaidAmount: 216000,
      registeredByUserId: adminUser.id,
    },
  });

  await prisma.paymentVoucher.create({
    data: {
      unitId: depto1A.id,
      yearMonth: '2026-08',
      rentAmount: 216000,
      status: PaymentStatus.PAGADO_A_TIEMPO,
      paymentDate: new Date('2026-08-04T09:00:00Z'),
      dailyInterestRateApplied: 0.02,
      daysLateApplied: 0,
      interestAmountCalculated: 0,
      totalPaidAmount: 216000,
      registeredByUserId: gestorUser.id,
    },
  });

  // Refacción Depto 1A
  await prisma.repair.create({
    data: {
      unitId: depto1A.id,
      date: new Date('2026-05-15'),
      description: 'Cambio de grifería monocomando en cocina y baño',
      cost: 32000,
      notes: 'Repuestos FV',
      registeredByUserId: gestorUser.id,
    },
  });

  // Recibo emitido para Depto 1A
  await prisma.paymentReceipt.create({
    data: {
      receiptNumber: 'REC-2026-0001',
      unitId: depto1A.id,
      periodMonthYear: 'Agosto 2026',
      issueDate: new Date('2026-08-04'),
      tenantName: 'Juan Pérez',
      propertyAddress: 'Av. Colón 1234 — Depto 1A',
      unitIdentifier: 'Depto 1A',
      baseRentAmount: 216000,
      previousRentAmount: 180000,
      adjustmentPercentage: 20.0,
      adjustmentAmount: 36000,
      daysLate: 0,
      dailyInterestRate: 0.02,
      interestAmount: 0,
      totalAmount: 216000,
      notes: 'Recibo generado automáticamente por pago a término',
      generatedByUserId: gestorUser.id,
    },
  });

  // Unidad 2: Depto 2B (2 dormitorios)
  const depto2B = await prisma.unit.create({
    data: {
      complexId: complejoEdificio.id,
      identifier: 'Depto 2B',
      bedrooms: 2,
      bathrooms: 2,
      coveredAreaSqm: 70,
      features: 'Vista al mar, suite con vestidor, cochera fija',
      status: UnitStatus.RENTED,
      currentTenantName: 'María Gómez',
      currentTenantPhone: '+54 9 223 600-7711',
      currentTenantEmail: 'maria.gomez@email.com',
      rentalStartDate: new Date('2026-02-01'),
    },
  });

  // Contrato Depto 2B (próximo a ajuste en agosto 2026)
  await prisma.contract.create({
    data: {
      unitId: depto2B.id,
      initialRentAmount: 250000,
      currentRentAmount: 250000,
      startDate: new Date('2026-02-01'),
      endDate: new Date('2028-01-31'),
      adjustmentFrequency: AdjustmentFrequency.EVERY_3_MONTHS,
      adjustmentIndexType: AdjustmentIndexType.ICL,
      lastAdjustmentDate: new Date('2026-05-01'),
      lastAdjustmentPercentage: 0,
      isActive: true,
      notes: 'Le corresponde ajuste en Agosto 2026 (cada 3 meses)',
    },
  });

  // Pagos Depto 2B
  await prisma.paymentVoucher.create({
    data: {
      unitId: depto2B.id,
      yearMonth: '2026-07',
      rentAmount: 250000,
      status: PaymentStatus.PAGADO_A_TIEMPO,
      paymentDate: new Date('2026-07-10T11:00:00Z'),
      dailyInterestRateApplied: 0.02,
      daysLateApplied: 0,
      interestAmountCalculated: 0,
      totalPaidAmount: 250000,
      registeredByUserId: adminUser.id,
    },
  });

  await prisma.paymentVoucher.create({
    data: {
      unitId: depto2B.id,
      yearMonth: '2026-08',
      rentAmount: 250000,
      status: PaymentStatus.PENDIENTE,
      dailyInterestRateApplied: 0.02,
      daysLateApplied: 0,
      interestAmountCalculated: 0,
      notes: 'Pendiente de pago',
    },
  });

  // Unidad 3: Depto 3C (Vacante)
  const depto3C = await prisma.unit.create({
    data: {
      complexId: complejoEdificio.id,
      identifier: 'Depto 3C',
      bedrooms: 1,
      bathrooms: 1,
      coveredAreaSqm: 48,
      features: 'Contrafrente luminoso, recién pintado',
      status: UnitStatus.VACANT,
      notes: 'Disponible para alquiler a partir de Agosto 2026',
    },
  });

  await prisma.tenantHistory.create({
    data: {
      unitId: depto3C.id,
      tenantName: 'Lucas Torres',
      tenantPhone: '+54 9 223 111-2233',
      tenantEmail: 'lucas.torres@email.com',
      startDate: new Date('2025-01-01'),
      endDate: new Date('2026-07-31'),
      reasonForLeaving: 'Mudanza a otra ciudad por trabajo',
    },
  });

  // Auditoría inicial
  await prisma.auditLog.create({
    data: {
      userId: adminUser.id,
      action: 'SYSTEM_SEED',
      entityType: 'System',
      details: JSON.stringify({ message: 'Base de datos inicializada con datos de prueba requeridos' }),
    },
  });

  console.log('✅ Seed completado con éxito:');
  console.log('   - 3 Usuarios (admin@inmobiliaria.com, gestor@inmobiliaria.com, consulta@inmobiliaria.com)');
  console.log('   - 2 Complejos ("Casa Los Álamos" y "Edificio Belgrano")');
  console.log('   - 4 Unidades (Casa Principal, Depto 1A, Depto 2B, Depto 3C [Vacante])');
  console.log('   - Contratos con periodicidad trimestral y cuatrimestral');
  console.log('   - Pagos a tiempo, pago con mora (día 15 -> 30% interés) y meses pendientes');
  console.log('   - Refacciones, Índices ICL/IPC y Recibo emitido en histórico');
}

main()
  .catch((e) => {
    console.error('❌ Error en Seed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
