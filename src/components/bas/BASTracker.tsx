'use client';

import { useMemo } from 'react';
import { CheckCircle, Clock, AlertCircle, FileText, ArrowRight } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useAppStore } from '@/store/app-store';
import { calculateBASForQuarter, getBASDeadlines } from '@/lib/tax-calculator';
import { formatCurrency, formatDate, getDaysUntil, getUrgencyColor } from '@/lib/utils';

export function BASTracker() {
  const { transactions } = useAppStore();

  const deadlines = getBASDeadlines();
  const now = new Date();

  const quarterlyData = useMemo(() => {
    return deadlines.map((deadline) => {
      const quarterKey = `${deadline.quarter}-${deadline.dueDate.getFullYear() - 1}-${deadline.dueDate.getFullYear()}`;
      const calc = calculateBASForQuarter(transactions, quarterKey);
      const daysLeft = getDaysUntil(deadline.dueDate);
      const isPast = deadline.dueDate < now;

      return {
        ...deadline,
        calc,
        daysLeft,
        isPast,
        status: isPast ? 'past' : daysLeft <= 7 ? 'urgent' : daysLeft <= 28 ? 'soon' : 'upcoming',
      };
    });
  }, [transactions, deadlines, now]);

  return (
    <div className="space-y-6">

      {/* BAS Deadline Timeline */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="w-5 h-5 text-emerald-600" />
            2025-26 BAS Lodgement Deadlines
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {quarterlyData.map((quarter) => (
              <div
                key={quarter.quarter}
                className={`flex items-start gap-4 p-4 rounded-xl border transition-all ${
                  quarter.isPast
                    ? 'bg-gray-50 border-gray-100 opacity-60'
                    : quarter.status === 'urgent'
                    ? 'bg-red-50 border-red-200'
                    : quarter.status === 'soon'
                    ? 'bg-orange-50 border-orange-200'
                    : 'bg-white border-gray-100 hover:border-emerald-200'
                }`}
              >
                {/* Status Icon */}
                <div className="flex-shrink-0 mt-0.5">
                  {quarter.isPast ? (
                    <CheckCircle className="w-5 h-5 text-gray-400" />
                  ) : quarter.status === 'urgent' ? (
                    <AlertCircle className="w-5 h-5 text-red-500" />
                  ) : (
                    <Clock className="w-5 h-5 text-blue-500" />
                  )}
                </div>

                {/* Content */}
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="font-semibold text-gray-900 text-sm">{quarter.description}</span>
                      <p className="text-xs text-gray-500 mt-0.5">{quarter.period}</p>
                    </div>
                    <div className="text-right">
                      <div className={`text-sm font-bold ${quarter.isPast ? 'text-gray-400' : getUrgencyColor(quarter.daysLeft)}`}>
                        {quarter.isPast ? 'Lodged' : `D-${quarter.daysLeft}`}
                      </div>
                      <div className="text-xs text-gray-400">{formatDate(quarter.dueDate)}</div>
                    </div>
                  </div>

                  {/* Quarter BAS Summary */}
                  {!quarter.isPast && quarter.calc.totalIncome > 0 && (
                    <div className="mt-3 grid grid-cols-3 gap-3">
                      <div className="text-center p-2 bg-white rounded-lg border border-gray-100">
                        <div className="text-xs text-gray-400">Income</div>
                        <div className="text-sm font-semibold text-gray-700">
                          {formatCurrency(quarter.calc.totalIncome)}
                        </div>
                      </div>
                      <div className="text-center p-2 bg-white rounded-lg border border-gray-100">
                        <div className="text-xs text-gray-400">Expenses</div>
                        <div className="text-sm font-semibold text-gray-700">
                          {formatCurrency(quarter.calc.totalExpenses)}
                        </div>
                      </div>
                      <div className="text-center p-2 bg-white rounded-lg border border-gray-100">
                        <div className="text-xs text-gray-400">Net GST</div>
                        <div className={`text-sm font-semibold ${quarter.calc.netGST > 0 ? 'text-red-500' : 'text-emerald-600'}`}>
                          {formatCurrency(quarter.calc.netGST)}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Urgent Warning */}
                  {!quarter.isPast && quarter.status === 'urgent' && (
                    <div className="mt-2 text-xs text-red-600 font-medium flex items-center gap-1">
                      <AlertCircle className="w-3 h-3" />
                      Due in 7 days! Late penalty: $330 per 28 days
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* How to Lodge BAS */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">How to Lodge Your BAS</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {[
            {
              step: '1',
              title: 'Log in to myGov',
              desc: 'Go to my.gov.au → link your ATO account',
              color: 'bg-blue-50 border-blue-100',
            },
            {
              step: '2',
              title: 'Review your figures',
              desc: 'Check your quarter totals in the Transactions tab, then enter the amounts',
              color: 'bg-emerald-50 border-emerald-100',
            },
            {
              step: '3',
              title: 'Complete and lodge BAS',
              desc: 'Enter GST collected (1A) and GST credits (1B) in ATO Online, then submit',
              color: 'bg-purple-50 border-purple-100',
            },
            {
              step: '4',
              title: 'Pay or receive refund',
              desc: 'If net GST is positive, pay by due date. If negative, ATO will refund you.',
              color: 'bg-yellow-50 border-yellow-100',
            },
          ].map((item) => (
            <div key={item.step} className={`flex items-start gap-3 p-3 rounded-xl border ${item.color}`}>
              <div className="w-6 h-6 bg-white rounded-full border flex items-center justify-center text-xs font-bold text-gray-700 flex-shrink-0">
                {item.step}
              </div>
              <div>
                <div className="text-sm font-medium text-gray-800">{item.title}</div>
                <div className="text-xs text-gray-500 mt-0.5">{item.desc}</div>
              </div>
            </div>
          ))}

          <Button
            variant="outline"
            className="w-full mt-2 text-sm text-blue-600 border-blue-200 hover:bg-blue-50"
            onClick={() => window.open('https://my.gov.au', '_blank')}
          >
            Lodge via ATO Online
            <ArrowRight className="w-4 h-4 ml-2" />
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
