// ============================================
// TaxMate AI - Australian Tax Calculator Engine
// 2025-26 Financial Year (Stage 3 Tax Cuts applied)
// ============================================

import { TAX_BRACKETS, TAX_CONSTANTS, Transaction, BASQuarter, TaxSummary } from '@/types';
import { isAfter } from 'date-fns';

// ── Low Income Tax Offset (LITO) 2025-26 ────────────────
// Source: ato.gov.au/tax-rates-and-codes/offsets-and-rebates
function calculateLITO(taxableIncome: number): number {
  if (taxableIncome <= 37500) return TAX_CONSTANTS.LITO_MAX;          // $700 max
  if (taxableIncome <= 45000) return 700 - (taxableIncome - 37500) * 0.05;  // phase out at 5c/$
  if (taxableIncome <= 66667) return Math.max(0, 325 - (taxableIncome - 45000) * 0.015); // phase out at 1.5c/$
  return 0;
}

// ── Income Tax Calculation (2025-26 Stage 3 brackets) ───
export function calculateIncomeTax(taxableIncome: number): number {
  if (taxableIncome <= 0) return 0;

  let baseTax = 0;
  for (const bracket of TAX_BRACKETS) {
    if (taxableIncome <= bracket.max) {
      if (taxableIncome <= bracket.min) break;
      const taxable = taxableIncome - bracket.min;
      baseTax = Math.round(bracket.base + taxable * bracket.rate);
      break;
    }
  }

  // Apply LITO (non-refundable offset)
  const lito = calculateLITO(taxableIncome);
  return Math.max(0, baseTax - lito);
}

// ── Medicare Levy (2%) ───────────────────────────────────
export function calculateMedicareLevy(taxableIncome: number): number {
  if (taxableIncome < TAX_CONSTANTS.MEDICARE_LEVY_THRESHOLD) return 0;
  return Math.round(taxableIncome * TAX_CONSTANTS.MEDICARE_LEVY_RATE);
}

// ── GST Extraction (from GST-inclusive amount) ──────────
export function extractGSTFromAmount(amountInclGST: number): number {
  return Math.round((amountInclGST / 11) * 100) / 100;
}

// ── GST Addition (to GST-exclusive amount) ───────────────
export function addGSTToAmount(amountExclGST: number): number {
  return Math.round(amountExclGST * 1.1 * 100) / 100;
}

// ── Superannuation (11.5% SG rate 2025-26) ──────────────
export function calculateSuperannuation(grossIncome: number): number {
  return Math.round(grossIncome * TAX_CONSTANTS.SUPER_RATE * 100) / 100;
}

// ── Current Australian Financial Year Quarter ───────────
export function getCurrentAustralianQuarter(): string {
  const now = new Date();
  const month = now.getMonth() + 1; // 1-12
  const year = now.getFullYear();

  // Australian FY: July to following June
  if (month >= 7 && month <= 9)   return `Q1-${year}-${year + 1}`;
  if (month >= 10 && month <= 12) return `Q2-${year}-${year + 1}`;
  if (month >= 1 && month <= 3)   return `Q3-${year - 1}-${year}`;
  return `Q4-${year - 1}-${year}`;
}

// ── BAS Deadlines 2025-26 ────────────────────────────────
// Source: ato.gov.au/business/bas/key-dates-for-bas
export function getBASDeadlines() {
  return [
    {
      quarter: 'Q1',
      period: '1 July – 30 September 2025',
      dueDate: new Date('2025-10-28'),
      description: 'Q1 2025-26 BAS Due',
      penaltyAmount: TAX_CONSTANTS.PENALTY_PER_28_DAYS,
    },
    {
      quarter: 'Q2',
      period: '1 October – 31 December 2025',
      dueDate: new Date('2026-02-28'),
      description: 'Q2 2025-26 BAS Due',
      penaltyAmount: TAX_CONSTANTS.PENALTY_PER_28_DAYS,
    },
    {
      quarter: 'Q3',
      period: '1 January – 31 March 2026',
      dueDate: new Date('2026-04-28'),
      description: 'Q3 2025-26 BAS Due',
      penaltyAmount: TAX_CONSTANTS.PENALTY_PER_28_DAYS,
    },
    {
      quarter: 'Q4',
      period: '1 April – 30 June 2026',
      dueDate: new Date('2026-07-28'),
      description: 'Q4 2025-26 BAS Due',
      penaltyAmount: TAX_CONSTANTS.PENALTY_PER_28_DAYS,
    },
  ];
}

// ── Days Until Next BAS Deadline ────────────────────────
export function getDaysUntilNextBAS(): { deadline: ReturnType<typeof getBASDeadlines>[0]; daysLeft: number } | null {
  const now = new Date();
  const deadlines = getBASDeadlines();

  for (const deadline of deadlines) {
    if (isAfter(deadline.dueDate, now)) {
      const diffTime = deadline.dueDate.getTime() - now.getTime();
      const daysLeft = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      return { deadline, daysLeft };
    }
  }
  return null;
}

// ── BAS Calculation for a Quarter ───────────────────────
export function calculateBASForQuarter(
  transactions: Transaction[],
  quarter: string
): {
  totalIncome: number;
  totalExpenses: number;
  gstCollected: number;
  gstPaid: number;
  netGST: number;
  gstOwing: boolean;
} {
  const quarterTxns = transactions.filter(t => t.quarter === quarter);

  const incomes  = quarterTxns.filter(t => t.type === 'income');
  const expenses = quarterTxns.filter(t => t.type === 'expense');

  const totalIncome   = incomes.reduce((sum, t) => sum + t.amount, 0);
  const totalExpenses = expenses.reduce((sum, t) => sum + t.amount, 0);

  const gstCollected = incomes.filter(t => t.hasGST).reduce((sum, t) => sum + t.gstAmount, 0);
  const gstPaid      = expenses.filter(t => t.hasGST).reduce((sum, t) => sum + t.gstAmount, 0);
  const netGST       = gstCollected - gstPaid;

  return {
    totalIncome,
    totalExpenses,
    gstCollected: Math.round(gstCollected * 100) / 100,
    gstPaid:      Math.round(gstPaid * 100) / 100,
    netGST:       Math.round(netGST * 100) / 100,
    gstOwing:     netGST > 0,
  };
}

// ── Recommended Tax Savings Calculator ──────────────────
export function calculateRecommendedSavings(
  income: number,
  gstRegistered: boolean
): {
  gst: number;
  incomeTax: number;
  superannuation: number;
  total: number;
  percentage: number;
  breakdown: string[];
} {
  const gst = gstRegistered ? Math.round(income * (TAX_CONSTANTS.GST_RATE / 1.1)) : 0;
  const taxableIncome = income - (gstRegistered ? gst : 0);
  const incomeTax = calculateIncomeTax(taxableIncome) + calculateMedicareLevy(taxableIncome);
  const superannuation = calculateSuperannuation(income);
  const total = gst + incomeTax + superannuation;
  const percentage = income > 0 ? Math.round((total / income) * 100) : 0;

  const breakdown: string[] = [];
  if (gst > 0) breakdown.push(`GST: AU$${gst.toLocaleString()}`);
  breakdown.push(`Income Tax + Medicare: AU$${incomeTax.toLocaleString()}`);
  breakdown.push(`Superannuation (11.5%): AU$${superannuation.toLocaleString()}`);

  return { gst, incomeTax, superannuation, total, percentage, breakdown };
}

// ── Full Year Tax Summary ────────────────────────────────
export function generateTaxSummary(transactions: Transaction[], annualIncome: number): TaxSummary {
  const currentQuarterKey = getCurrentAustralianQuarter();
  const basCalc = calculateBASForQuarter(transactions, currentQuarterKey);
  const savings = calculateRecommendedSavings(annualIncome, true);

  const nextBAS = getDaysUntilNextBAS();
  const dueDate = nextBAS?.deadline.dueDate ?? new Date();

  const currentQuarter: BASQuarter = {
    id: currentQuarterKey,
    period: nextBAS?.deadline.period ?? 'Current Quarter',
    startDate: new Date(),
    endDate: new Date(),
    dueDate,
    status: nextBAS ? (nextBAS.daysLeft < 7 ? 'in_progress' : 'upcoming') : 'upcoming',
    gstCollected: basCalc.gstCollected,
    gstPaid: basCalc.gstPaid,
    netGST: basCalc.netGST,
    totalIncome: basCalc.totalIncome,
    totalExpenses: basCalc.totalExpenses,
    estimatedIncomeTax: calculateIncomeTax(basCalc.totalIncome - basCalc.totalExpenses) / 4,
    superannuationRequired: calculateSuperannuation(basCalc.totalIncome),
  };

  const allIncome   = transactions.filter(t => t.type === 'income').reduce((s, t) => s + t.amount, 0);
  const allExpenses = transactions.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0);
  const netProfit   = allIncome - allExpenses;

  return {
    currentQuarter,
    yearToDate: {
      totalIncome: allIncome,
      totalExpenses: allExpenses,
      netProfit,
      gstOwing: savings.gst,
      estimatedIncomeTax: savings.incomeTax,
      superannuationDue: savings.superannuation,
    },
    savingsRequired: {
      gst: savings.gst,
      incomeTax: savings.incomeTax,
      superannuation: savings.superannuation,
      total: savings.total,
      percentage: savings.percentage,
    },
  };
}

// ── PSI / PSB Test ───────────────────────────────────────
// Source: ato.gov.au/individuals-and-families/income-deductions-offsets-and-records/income/personal-services-income
export function isPSI(
  clientCount: number,
  providesEquipment: boolean,
  hasUnrelatedClients: boolean,
  businessPremises: boolean
): {
  isPSI: boolean;
  explanation: string;
  taxTreatment: string;
} {
  // 80% test: single client = PSI
  if (clientCount === 1) {
    return {
      isPSI: true,
      explanation: 'More than 80% of income from one client — classified as Personal Services Income (PSI).',
      taxTreatment: 'Business expense deductions are limited. Individual income tax rates apply.',
    };
  }

  // PSB tests — pass any one to qualify
  const passedTests = [providesEquipment, hasUnrelatedClients, businessPremises].filter(Boolean).length;

  if (passedTests >= 1) {
    return {
      isPSI: false,
      explanation: 'Passed a Personal Services Business (PSB) test — qualifies as a business.',
      taxTreatment: 'Full business expense deductions apply.',
    };
  }

  return {
    isPSI: true,
    explanation: 'Did not pass any PSB test — income is classified as PSI.',
    taxTreatment: 'Consult a registered tax agent for your specific situation.',
  };
}

// ── State Payroll Tax Thresholds (2025-26) ───────────────
export const PAYROLL_TAX_THRESHOLDS: Record<string, { threshold: number; rate: number }> = {
  NSW: { threshold: 1_200_000, rate: 0.053  },
  VIC: { threshold: 700_000,   rate: 0.0485 },
  QLD: { threshold: 1_300_000, rate: 0.046  },
  WA:  { threshold: 1_000_000, rate: 0.055  },
  SA:  { threshold: 1_500_000, rate: 0.05   },
  TAS: { threshold: 1_250_000, rate: 0.04   },
  ACT: { threshold: 2_000_000, rate: 0.069  },
  NT:  { threshold: 1_500_000, rate: 0.055  },
};
