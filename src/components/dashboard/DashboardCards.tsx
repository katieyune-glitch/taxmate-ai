'use client';

import { useMemo } from 'react';
import { TrendingUp, TrendingDown, Calendar, AlertTriangle, PiggyBank, Zap } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useAppStore } from '@/store/app-store';
import { calculateRecommendedSavings, getDaysUntilNextBAS } from '@/lib/tax-calculator';
import { formatCurrency, getUrgencyColor, getUrgencyBg } from '@/lib/utils';
import { TAX_CONSTANTS } from '@/types';

export function DashboardCards() {
  const { transactions, profile } = useAppStore();

  const stats = useMemo(() => {
    const income = transactions
      .filter(t => t.type === 'income')
      .reduce((sum, t) => sum + t.amount, 0);

    const expenses = transactions
      .filter(t => t.type === 'expense')
      .reduce((sum, t) => sum + t.amount, 0);

    const gstCollected = transactions
      .filter(t => t.type === 'income' && t.hasGST)
      .reduce((sum, t) => sum + t.gstAmount, 0);

    const gstPaid = transactions
      .filter(t => t.type === 'expense' && t.hasGST)
      .reduce((sum, t) => sum + t.gstAmount, 0);

    const netGST    = gstCollected - gstPaid;
    const netProfit = income - expenses;
    const savings   = calculateRecommendedSavings(income, profile?.gstRegistered ?? true);

    return { income, expenses, gstCollected, gstPaid, netGST, netProfit, savings };
  }, [transactions, profile]);

  const nextBAS = getDaysUntilNextBAS();

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">

      {/* Total Income */}
      <Card className="hover:shadow-md transition-shadow">
        <CardHeader className="pb-2">
          <div className="flex items-center justify-between">
            <CardTitle className="text-sm font-medium text-gray-500">Total Income (YTD)</CardTitle>
            <div className="p-2 bg-emerald-50 rounded-xl">
              <TrendingUp className="w-4 h-4 text-emerald-600" />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold text-gray-900">
            {formatCurrency(stats.income)}
          </div>
          <div className="mt-1 flex items-center gap-1">
            <Badge variant="default" className="text-xs">GST incl.</Badge>
            <span className="text-xs text-gray-400">
              Excl. GST: {formatCurrency(stats.income / 1.1)}
            </span>
          </div>
          {stats.income >= TAX_CONSTANTS.GST_REGISTRATION_THRESHOLD && (
            <div className="mt-2 text-xs text-emerald-600 font-medium">
              ✓ Above GST registration threshold
            </div>
          )}
        </CardContent>
      </Card>

      {/* Total Expenses */}
      <Card className="hover:shadow-md transition-shadow">
        <CardHeader className="pb-2">
          <div className="flex items-center justify-between">
            <CardTitle className="text-sm font-medium text-gray-500">Business Expenses</CardTitle>
            <div className="p-2 bg-red-50 rounded-xl">
              <TrendingDown className="w-4 h-4 text-red-500" />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold text-gray-900">
            {formatCurrency(stats.expenses)}
          </div>
          <div className="mt-1 text-xs text-gray-500">
            Tax-deductible (keep all receipts)
          </div>
          <div className="mt-2 text-xs font-medium text-gray-700">
            Net profit: {formatCurrency(stats.netProfit)}
          </div>
        </CardContent>
      </Card>

      {/* Next BAS Deadline */}
      <Card className={`hover:shadow-md transition-shadow border ${nextBAS ? getUrgencyBg(nextBAS.daysLeft) : 'border-gray-100'}`}>
        <CardHeader className="pb-2">
          <div className="flex items-center justify-between">
            <CardTitle className="text-sm font-medium text-gray-500">Next BAS Deadline</CardTitle>
            <div className="p-2 bg-blue-50 rounded-xl">
              <Calendar className="w-4 h-4 text-blue-600" />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {nextBAS ? (
            <>
              <div className={`text-2xl font-bold ${getUrgencyColor(nextBAS.daysLeft)}`}>
                D-{nextBAS.daysLeft}
              </div>
              <div className="mt-1 text-xs text-gray-600">{nextBAS.deadline.description}</div>
              <div className="mt-2 text-xs text-gray-500">{nextBAS.deadline.period}</div>
              {nextBAS.daysLeft <= 28 && (
                <div className="mt-2 flex items-center gap-1 text-xs text-orange-600 font-medium">
                  <AlertTriangle className="w-3 h-3" />
                  Late lodgement penalty: $330
                </div>
              )}
            </>
          ) : (
            <div className="text-sm text-gray-500">No upcoming deadline</div>
          )}
        </CardContent>
      </Card>

      {/* Net GST */}
      <Card className="hover:shadow-md transition-shadow">
        <CardHeader className="pb-2">
          <div className="flex items-center justify-between">
            <CardTitle className="text-sm font-medium text-gray-500">Net GST This Quarter</CardTitle>
            <div className="p-2 bg-purple-50 rounded-xl">
              <Zap className="w-4 h-4 text-purple-600" />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className={`text-2xl font-bold ${stats.netGST > 0 ? 'text-red-500' : 'text-emerald-600'}`}>
            {stats.netGST > 0 ? '+' : ''}{formatCurrency(stats.netGST)}
          </div>
          <div className="mt-1 text-xs text-gray-500">
            {stats.netGST > 0 ? '🔴 Payable to ATO' : '🟢 Refund from ATO'}
          </div>
          <div className="mt-2 space-y-1">
            <div className="flex justify-between text-xs text-gray-500">
              <span>GST collected (1A)</span>
              <span>{formatCurrency(stats.gstCollected)}</span>
            </div>
            <div className="flex justify-between text-xs text-gray-500">
              <span>GST credits (1B)</span>
              <span>-{formatCurrency(stats.gstPaid)}</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Tax Savings Required */}
      <Card className="hover:shadow-md transition-shadow bg-gradient-to-br from-emerald-50 to-teal-50 border-emerald-100">
        <CardHeader className="pb-2">
          <div className="flex items-center justify-between">
            <CardTitle className="text-sm font-medium text-emerald-700">Set Aside Now</CardTitle>
            <div className="p-2 bg-emerald-100 rounded-xl">
              <PiggyBank className="w-4 h-4 text-emerald-600" />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold text-emerald-700">
            {formatCurrency(stats.savings.total)}
          </div>
          <div className="mt-1 text-xs text-emerald-600 font-medium">
            Save {stats.savings.percentage}% of your income for tax
          </div>
          <div className="mt-3 space-y-1.5">
            <div className="flex justify-between text-xs text-emerald-700">
              <span>💰 GST</span>
              <span className="font-medium">{formatCurrency(stats.savings.gst)}</span>
            </div>
            <div className="flex justify-between text-xs text-emerald-700">
              <span>📊 Income Tax + Medicare</span>
              <span className="font-medium">{formatCurrency(stats.savings.incomeTax)}</span>
            </div>
            <div className="flex justify-between text-xs text-emerald-700">
              <span>🏦 Superannuation (11.5%)</span>
              <span className="font-medium">{formatCurrency(stats.savings.superannuation)}</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Take-home Pay */}
      <Card className="hover:shadow-md transition-shadow">
        <CardHeader className="pb-2">
          <div className="flex items-center justify-between">
            <CardTitle className="text-sm font-medium text-gray-500">Estimated Take-Home</CardTitle>
            <div className="p-2 bg-yellow-50 rounded-xl">
              <span className="text-yellow-600 text-sm font-bold">$</span>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold text-gray-900">
            {formatCurrency(Math.max(0, stats.netProfit - stats.savings.incomeTax - stats.savings.superannuation))}
          </div>
          <div className="mt-1 text-xs text-gray-500">
            After tax &amp; super (estimated)
          </div>
          <div className="mt-2 text-xs text-gray-400">
            Net profit {formatCurrency(stats.netProfit)} − tax {formatCurrency(stats.savings.incomeTax + stats.savings.superannuation)}
          </div>
        </CardContent>
      </Card>

    </div>
  );
}
