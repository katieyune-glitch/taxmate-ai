import { NextRequest, NextResponse } from 'next/server';
import { calculateBASForQuarter, calculateRecommendedSavings, getDaysUntilNextBAS } from '@/lib/tax-calculator';
import { Transaction } from '@/types';

export async function POST(req: NextRequest) {
  try {
    const { transactions, quarter, annualIncome, gstRegistered } = await req.json();

    const basCalc = calculateBASForQuarter(transactions as Transaction[], quarter);
    const savings = calculateRecommendedSavings(annualIncome, gstRegistered);
    const nextBAS = getDaysUntilNextBAS();

    return NextResponse.json({
      bas: basCalc,
      savings,
      nextDeadline: nextBAS,
    });
  } catch (error) {
    console.error('BAS Calculate Error:', error);
    return NextResponse.json({ error: 'Calculation failed' }, { status: 500 });
  }
}
