export type Role = 'ADMIN_PRINCIPAL' | 'ADMIN' | 'GESTOR' | 'CONSULTA';
export type UserStatus = 'PENDING_VERIFICATION' | 'ACTIVE' | 'BLOCKED' | 'DISABLED';
export type UnitStatus = 'RENTED' | 'VACANT';
export type AdjustmentFrequency = 'EVERY_3_MONTHS' | 'EVERY_4_MONTHS';
export type AdjustmentIndexType = 'ICL' | 'IPC' | 'MANUAL';
export type PaymentStatus = 'PAGADO_A_TIEMPO' | 'PAGADO_CON_MORA' | 'PENDIENTE';

export interface User {
  id: string;
  email: string;
  name: string;
  role: Role;
  status: UserStatus;
  failedLoginAttempts?: number;
  lockoutUntil?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface AuthResponse {
  user: User;
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
}

export interface AgencySettings {
  id: string;
  agencyName: string;
  cuit: string;
  address: string;
  phone: string;
  email: string;
  logoUrl?: string;
  defaultDailyInterestRate: number;
  alertExpiringDaysThreshold: number;
}

export interface HistoricalIndex {
  id: string;
  indexType: AdjustmentIndexType;
  yearMonth: string;
  value: number;
  publishedDate?: string;
  notes?: string;
}

export interface ComplexMetrics {
  totalUnits: number;
  rentedUnits: number;
  vacantUnits: number;
  occupancyRate: number;
}

export interface Complex {
  id: string;
  alias: string;
  address: string;
  city?: string;
  totalUnitsDeclared?: number;
  notes?: string;
  createdAt?: string;
  updatedAt?: string;
  units?: Unit[];
  metrics?: ComplexMetrics;
}

export interface TenantHistory {
  id: string;
  unitId: string;
  tenantName: string;
  tenantPhone?: string;
  tenantEmail?: string;
  startDate: string;
  endDate?: string;
  reasonForLeaving?: string;
  createdAt?: string;
}

export interface Contract {
  id: string;
  unitId: string;
  pdfUrl?: string;
  pdfOriginalName?: string;
  initialRentAmount: number;
  currentRentAmount: number;
  startDate: string;
  endDate: string;
  adjustmentFrequency: AdjustmentFrequency;
  adjustmentIndexType: AdjustmentIndexType;
  lastAdjustmentDate?: string;
  lastAdjustmentPercentage?: number;
  isActive: boolean;
  notes?: string;
  unit?: Unit;
}

export interface PaymentLiveCalculation {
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

export interface PaymentVoucher {
  id: string;
  unitId: string;
  yearMonth: string;
  rentAmount: number;
  status: PaymentStatus;
  paymentDate?: string;
  voucherFileUrl?: string;
  voucherOriginalName?: string;
  dailyInterestRateApplied?: number;
  daysLateApplied?: number;
  interestAmountCalculated?: number;
  totalPaidAmount?: number;
  registeredByUserId?: string;
  registeredByUser?: { id: string; name: string; email: string };
  notes?: string;
  liveCalculation?: PaymentLiveCalculation;
  unit?: Unit;
}

export interface Repair {
  id: string;
  unitId: string;
  date: string;
  description: string;
  cost: number;
  notes?: string;
  receiptFileUrl?: string;
  registeredByUserId?: string;
  registeredByUser?: { id: string; name: string; email: string };
  unit?: Unit;
}

export interface PaymentReceipt {
  id: string;
  receiptNumber: string;
  unitId: string;
  periodMonthYear: string;
  issueDate: string;
  tenantName: string;
  propertyAddress: string;
  unitIdentifier: string;
  baseRentAmount: number;
  previousRentAmount?: number;
  adjustmentPercentage?: number;
  adjustmentAmount?: number;
  daysLate: number;
  dailyInterestRate: number;
  interestAmount: number;
  totalAmount: number;
  notes?: string;
  customManualFields?: string;
  generatedByUserId?: string;
  generatedByUser?: { id: string; name: string; email: string };
  createdAt?: string;
  unit?: Unit;
  agency?: AgencySettings;
}

export interface ReceiptPreview {
  agency: AgencySettings;
  unit: {
    id: string;
    identifier: string;
    complexAlias: string;
    complexAddress: string;
    formattedAddress: string;
    currentTenantName: string;
    currentTenantPhone?: string;
    currentTenantEmail?: string;
  };
  contract: {
    id: string;
    initialRentAmount: number;
    currentRentAmount: number;
    adjustmentFrequency: AdjustmentFrequency;
    adjustmentIndexType: AdjustmentIndexType;
    lastAdjustmentDate?: string;
  } | null;
  receiptDetails: {
    receiptNumber?: string;
    periodMonthYear: string;
    issueDate: string;
    baseRentAmount: number;
    previousRentAmount: number;
    isAdjustmentDue: boolean;
    adjustmentPercentage: number;
    adjustmentAmount: number;
    adjustedRent: number;
    isLate: boolean;
    daysLate: number;
    dailyInterestRate: number;
    interestAmount: number;
    totalAmount: number;
  };
}

export interface Unit {
  id: string;
  complexId: string;
  complex?: Complex;
  identifier: string;
  bedrooms?: number;
  bathrooms?: number;
  coveredAreaSqm?: number;
  features?: string;
  status: UnitStatus;
  currentTenantName?: string;
  currentTenantPhone?: string;
  currentTenantEmail?: string;
  rentalStartDate?: string;
  notes?: string;
  contracts?: Contract[];
  activeContract?: Contract;
  payments?: PaymentVoucher[];
  repairs?: Repair[];
  receipts?: PaymentReceipt[];
  tenantHistory?: TenantHistory[];
  metrics?: {
    totalRepairsCost: number;
    totalPaymentsCount: number;
    totalReceiptsCount: number;
  };
}

export interface AlertsResponse {
  summary: {
    expiringContractsCount: number;
    pendingAdjustmentsCount: number;
    pendingPaymentsCount: number;
    totalPendingDebt: number;
    totalAlertsCount: number;
  };
  expiringContracts: {
    contractId: string;
    unitId: string;
    identifier: string;
    complexAlias: string;
    complexAddress: string;
    currentTenantName: string;
    currentTenantPhone?: string;
    currentTenantEmail?: string;
    currentRent: number;
    endDate: string;
    daysUntilExpiration: number;
    urgency: 'HIGH' | 'MEDIUM';
  }[];
  pendingAdjustments: {
    contractId: string;
    unitId: string;
    identifier: string;
    complexAlias: string;
    currentTenantName: string;
    currentRent: number;
    adjustmentFrequency: AdjustmentFrequency;
    adjustmentIndexType: AdjustmentIndexType;
    lastAdjustmentDate?: string;
    monthsSinceLastAdjustment: number;
    requiredFrequencyMonths: number;
  }[];
  overduePayments: {
    paymentId: string;
    unitId: string;
    identifier: string;
    complexAlias: string;
    currentTenantName: string;
    currentTenantPhone?: string;
    yearMonth: string;
    rentAmount: number;
    status: PaymentStatus;
    paymentDate?: string;
    interestAmountCalculated: number;
    totalOwed: number;
    liveExplanation?: string;
  }[];
}

export interface DashboardMetrics {
  occupancy: {
    totalComplexes: number;
    totalUnits: number;
    rentedUnits: number;
    vacantUnits: number;
    occupancyRate: number;
    byComplex: { id: string; alias: string; total: number; rented: number; vacant: number }[];
  };
  financial: {
    currentPeriod: string;
    totalBilledCurrentMonth: number;
    totalCollectedCurrentMonth: number;
    pendingAmountCurrentMonth: number;
    collectionRate: number;
    monthlyRevenueComparison: { period: string; billed: number; collected: number; pending: number }[];
  };
  repairs: {
    totalRepairsSpend: number;
    repairsCount: number;
  };
  debtStatus: {
    totalPendingCount: number;
    totalMoraCount: number;
  };
}
