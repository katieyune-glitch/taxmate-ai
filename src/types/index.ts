// ============================================
// TaxMate AI - Core Types
// ============================================

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  abn?: string;
  gstRegistered: boolean;
  annualTurnover: number;
  businessType: 'sole_trader' | 'partnership' | 'company';
  industry: string;
  basFrequency: 'quarterly' | 'monthly' | 'annual';
  stateOrTerritory: AustralianState;
  createdAt: Date;
}

export type AustralianState = 'NSW' | 'VIC' | 'QLD' | 'WA' | 'SA' | 'TAS' | 'ACT' | 'NT';

export interface Transaction {
  id: string;
  date: Date;
  description: string;
  amount: number;
  gstAmount: number;
  type: 'income' | 'expense';
  category: TransactionCategory;
  hasGST: boolean;
  receipt?: string;
  quarter: string; // e.g., "Q1-2025"
}

export type TransactionCategory =
  | 'services' | 'products' | 'consulting'
  | 'office_supplies' | 'travel' | 'software'
  | 'equipment' | 'marketing' | 'professional_fees'
  | 'utilities' | 'rent' | 'insurance'
  | 'wages' | 'superannuation' | 'other';

export interface BASQuarter {
  id: string;
  period: string;
  startDate: Date;
  endDate: Date;
  dueDate: Date;
  status: 'upcoming' | 'in_progress' | 'ready' | 'lodged' | 'overdue';
  gstCollected: number;
  gstPaid: number;
  netGST: number;
  totalIncome: number;
  totalExpenses: number;
  estimatedIncomeTax: number;
  superannuationRequired: number;
}

export interface BASDeadline {
  quarter: string;
  period: string;
  dueDate: Date;
  description: string;
  penaltyAmount: number;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  sources?: string[];
}

export interface TaxSummary {
  currentQuarter: BASQuarter;
  yearToDate: {
    totalIncome: number;
    totalExpenses: number;
    netProfit: number;
    gstOwing: number;
    estimatedIncomeTax: number;
    superannuationDue: number;
  };
  savingsRequired: {
    gst: number;
    incomeTax: number;
    superannuation: number;
    total: number;
    percentage: number;
  };
}

export interface OnboardingData {
  step: number;
  name?: string;
  email?: string;
  abn?: string;
  gstRegistered?: boolean;
  annualTurnover?: number;
  businessType?: string;
  industry?: string;
  stateOrTerritory?: AustralianState;
}

// ── Australian Tax Constants 2025-26 ─────────────────────
export const TAX_CONSTANTS = {
  GST_RATE: 0.1,
  GST_REGISTRATION_THRESHOLD: 75000,
  SUPER_RATE: 0.115,             // 11.5% Superannuation Guarantee 2025-26
  PAYG_INSTALMENT_THRESHOLD: 4000,
  SMALL_BUSINESS_TAX_OFFSET: 1000,
  TAX_FREE_THRESHOLD: 18200,
  FINANCIAL_YEAR_START_MONTH: 7, // July
  PENALTY_PER_28_DAYS: 330,
  MAX_PENALTY: 1650,
  MEDICARE_LEVY_RATE: 0.02,
  MEDICARE_LEVY_THRESHOLD: 26000, // approx 2025-26
  LITO_MAX: 700,                  // Low Income Tax Offset
  CAR_RATE_PER_KM: 0.88,          // cents/km method 2024-25 (ATO confirmed)
  HOME_OFFICE_RATE: 0.67,         // Revised fixed rate: 67c/hr
} as const;

// ── Tax Brackets 2025-26 (Stage 3 Tax Cuts — effective 1 July 2024) ──
// Source: ato.gov.au/tax-rates-and-codes/tax-rates-australian-residents
export const TAX_BRACKETS = [
  { min: 0,      max: 18200,    rate: 0,    base: 0     },
  { min: 18201,  max: 45000,    rate: 0.16, base: 0     },  // 16% (was 19%)
  { min: 45001,  max: 135000,   rate: 0.30, base: 4288  },  // 30% up to $135k (was 32.5% up to $120k)
  { min: 135001, max: 190000,   rate: 0.37, base: 31288 },  // 37% up to $190k (was up to $180k)
  { min: 190001, max: Infinity, rate: 0.45, base: 51638 },  // 45%
] as const;

export const INDUSTRY_OPTIONS = [
  'IT & Technology', 'Design & Creative', 'Marketing & Advertising',
  'Consulting & Professional Services', 'Health & Wellness',
  'Education & Training', 'Construction & Trades',
  'Retail & E-commerce', 'Food & Hospitality', 'Real Estate',
  'Finance & Accounting', 'Legal Services', 'Transportation',
  'Agriculture', 'Arts & Entertainment', 'Other'
];

export const CATEGORY_LABELS: Record<TransactionCategory, string> = {
  services: 'Service Income',
  products: 'Product Sales',
  consulting: 'Consulting',
  office_supplies: 'Office Supplies',
  travel: 'Travel & Transport',
  software: 'Software & Subscriptions',
  equipment: 'Equipment & Hardware',
  marketing: 'Marketing & Advertising',
  professional_fees: 'Professional Fees',
  utilities: 'Utilities',
  rent: 'Rent',
  insurance: 'Insurance',
  wages: 'Wages',
  superannuation: 'Superannuation',
  other: 'Other',
};
