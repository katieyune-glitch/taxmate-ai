'use client';

import { useState } from 'react';
import { Plus, Trash2, TrendingUp, TrendingDown, Receipt } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useAppStore } from '@/store/app-store';
import { Transaction, TransactionCategory, CATEGORY_LABELS } from '@/types';
import { formatCurrency, cn } from '@/lib/utils';
import { getCurrentAustralianQuarter } from '@/lib/tax-calculator';

const EXPENSE_CATEGORIES: TransactionCategory[] = [
  'office_supplies', 'travel', 'software', 'equipment',
  'marketing', 'professional_fees', 'utilities', 'rent',
  'insurance', 'wages', 'superannuation', 'other'
];

const INCOME_CATEGORIES: TransactionCategory[] = [
  'services', 'products', 'consulting', 'other'
];

interface AddTransactionFormProps {
  onClose: () => void;
}

function AddTransactionForm({ onClose }: AddTransactionFormProps) {
  const { addTransaction } = useAppStore();
  const [form, setForm] = useState({
    type: 'income' as 'income' | 'expense',
    description: '',
    amount: '',
    hasGST: true,
    category: 'services' as TransactionCategory,
    date: new Date().toISOString().split('T')[0],
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const amount = parseFloat(form.amount);
    if (!amount || !form.description) return;

    const gstAmount = form.hasGST ? Math.round((amount / 11) * 100) / 100 : 0;

    addTransaction({
      date: new Date(form.date),
      description: form.description,
      amount,
      gstAmount,
      type: form.type,
      category: form.category,
      hasGST: form.hasGST,
      quarter: getCurrentAustralianQuarter(),
    });

    onClose();
  };

  const categories = form.type === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md">
        <div className="p-6 border-b border-gray-100">
          <h3 className="font-semibold text-gray-900">Add Transaction</h3>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">

          {/* Income / Expense toggle */}
          <div className="grid grid-cols-2 gap-2">
            {(['income', 'expense'] as const).map(type => (
              <button
                key={type}
                type="button"
                onClick={() => setForm({ ...form, type, category: type === 'income' ? 'services' : 'office_supplies' })}
                className={cn(
                  'p-3 rounded-xl border-2 text-sm font-medium transition-all',
                  form.type === type
                    ? type === 'income'
                      ? 'border-emerald-500 bg-emerald-50 text-emerald-700'
                      : 'border-red-500 bg-red-50 text-red-700'
                    : 'border-gray-100 text-gray-500 hover:border-gray-200'
                )}
              >
                {type === 'income' ? (
                  <><TrendingUp className="w-4 h-4 mx-auto mb-1" />Income</>
                ) : (
                  <><TrendingDown className="w-4 h-4 mx-auto mb-1" />Expense</>
                )}
              </button>
            ))}
          </div>

          {/* Date */}
          <div>
            <label className="text-xs font-medium text-gray-600 mb-1 block">Date</label>
            <Input
              type="date"
              value={form.date}
              onChange={e => setForm({ ...form, date: e.target.value })}
              required
            />
          </div>

          {/* Description */}
          <div>
            <label className="text-xs font-medium text-gray-600 mb-1 block">Description</label>
            <Input
              placeholder="e.g. Web Design - ABC Corp"
              value={form.description}
              onChange={e => setForm({ ...form, description: e.target.value })}
              required
            />
          </div>

          {/* Amount */}
          <div>
            <label className="text-xs font-medium text-gray-600 mb-1 block">
              Amount (AU$) {form.hasGST ? '(GST inclusive)' : '(GST exclusive)'}
            </label>
            <Input
              type="number"
              placeholder="0.00"
              value={form.amount}
              onChange={e => setForm({ ...form, amount: e.target.value })}
              min="0"
              step="0.01"
              required
            />
            {form.amount && form.hasGST && (
              <p className="text-xs text-gray-500 mt-1">
                GST: AU${(parseFloat(form.amount || '0') / 11).toFixed(2)} |
                Excl. GST: AU${(parseFloat(form.amount || '0') / 1.1).toFixed(2)}
              </p>
            )}
          </div>

          {/* Category */}
          <div>
            <label className="text-xs font-medium text-gray-600 mb-1 block">Category</label>
            <select
              value={form.category}
              onChange={e => setForm({ ...form, category: e.target.value as TransactionCategory })}
              className="w-full h-10 rounded-xl border border-gray-200 bg-white px-3 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
            >
              {categories.map(cat => (
                <option key={cat} value={cat}>{CATEGORY_LABELS[cat]}</option>
              ))}
            </select>
          </div>

          {/* GST toggle */}
          <label className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl cursor-pointer">
            <input
              type="checkbox"
              checked={form.hasGST}
              onChange={e => setForm({ ...form, hasGST: e.target.checked })}
              className="w-4 h-4 text-emerald-600 rounded"
            />
            <div>
              <span className="text-sm font-medium text-gray-700">GST-inclusive amount</span>
              <p className="text-xs text-gray-400">Tick if the supplier is GST-registered</p>
            </div>
          </label>

          {/* Action buttons */}
          <div className="flex gap-3 pt-2">
            <Button type="button" variant="outline" className="flex-1" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" className="flex-1">
              Add Transaction
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}

export function TransactionList() {
  const { transactions, deleteTransaction } = useAppStore();
  const [showAdd, setShowAdd] = useState(false);
  const [filter, setFilter] = useState<'all' | 'income' | 'expense'>('all');

  const filtered = transactions
    .filter(t => filter === 'all' || t.type === filter)
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  const totalIncome = transactions.filter(t => t.type === 'income').reduce((s, t) => s + t.amount, 0);
  const totalExpense = transactions.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0);

  return (
    <div className="space-y-4">

      {/* Summary + Add button */}
      <div className="flex items-center justify-between">
        <div className="flex gap-3">
          <div className="text-center">
            <div className="text-xs text-gray-400">Total Income</div>
            <div className="text-sm font-bold text-emerald-600">{formatCurrency(totalIncome)}</div>
          </div>
          <div className="w-px bg-gray-200" />
          <div className="text-center">
            <div className="text-xs text-gray-400">Total Expenses</div>
            <div className="text-sm font-bold text-red-500">{formatCurrency(totalExpense)}</div>
          </div>
        </div>
        <Button onClick={() => setShowAdd(true)} size="sm">
          <Plus className="w-4 h-4 mr-1" />
          Add Transaction
        </Button>
      </div>

      {/* Filter tabs */}
      <div className="flex gap-2">
        {(['all', 'income', 'expense'] as const).map(f => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={cn(
              'px-3 py-1.5 rounded-full text-xs font-medium transition-all',
              filter === f
                ? 'bg-emerald-600 text-white'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            )}
          >
            {f === 'all' ? 'All' : f === 'income' ? 'Income' : 'Expenses'}
            <span className="ml-1 opacity-70">
              ({f === 'all' ? transactions.length : transactions.filter(t => t.type === f).length})
            </span>
          </button>
        ))}
      </div>

      {/* Transaction list */}
      <Card>
        <CardContent className="p-0">
          {filtered.length === 0 ? (
            <div className="p-8 text-center">
              <Receipt className="w-10 h-10 text-gray-200 mx-auto mb-3" />
              <p className="text-sm text-gray-500">No transactions yet</p>
              <Button
                variant="outline"
                size="sm"
                className="mt-3"
                onClick={() => setShowAdd(true)}
              >
                Add your first transaction
              </Button>
            </div>
          ) : (
            <div className="divide-y divide-gray-50">
              {filtered.map((txn, i) => (
                <div
                  key={txn.id}
                  className={cn(
                    'flex items-center gap-3 p-4 hover:bg-gray-50 transition-colors',
                    i === 0 && 'rounded-t-xl',
                    i === filtered.length - 1 && 'rounded-b-xl'
                  )}
                >
                  {/* Icon */}
                  <div className={cn(
                    'w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0',
                    txn.type === 'income' ? 'bg-emerald-50' : 'bg-red-50'
                  )}>
                    {txn.type === 'income'
                      ? <TrendingUp className="w-4 h-4 text-emerald-600" />
                      : <TrendingDown className="w-4 h-4 text-red-500" />
                    }
                  </div>

                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-800 truncate">
                      {txn.description}
                    </p>
                    <p className="text-xs text-gray-400 mt-0.5 truncate">
                      {new Date(txn.date).toLocaleDateString('en-AU', { month: 'short', day: 'numeric' })}
                      {' · '}
                      <span className="text-gray-500">{CATEGORY_LABELS[txn.category]}</span>
                      {txn.hasGST && <span className="text-blue-500"> · GST</span>}
                    </p>
                  </div>

                  {/* Amount */}
                  <div className="text-right">
                    <div className={cn(
                      'text-sm font-bold',
                      txn.type === 'income' ? 'text-emerald-600' : 'text-red-500'
                    )}>
                      {txn.type === 'income' ? '+' : '-'}{formatCurrency(txn.amount)}
                    </div>
                    {txn.hasGST && (
                      <div className="text-xs text-gray-400">
                        GST {formatCurrency(txn.gstAmount)}
                      </div>
                    )}
                  </div>

                  {/* Delete */}
                  <button
                    onClick={() => deleteTransaction(txn.id)}
                    className="p-1.5 hover:bg-red-50 rounded-lg transition-colors group"
                  >
                    <Trash2 className="w-4 h-4 text-gray-300 group-hover:text-red-400" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {showAdd && <AddTransactionForm onClose={() => setShowAdd(false)} />}
    </div>
  );
}
