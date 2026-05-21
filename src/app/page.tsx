'use client';

import { useEffect, useState } from 'react';
import {
  LayoutDashboard, List, FileText, MessageCircle,
  Settings, Bell, Menu, X, Sparkles, ChevronRight
} from 'lucide-react';
import { useAppStore } from '@/store/app-store';
import { OnboardingFlow } from '@/components/onboarding/OnboardingFlow';
import { DashboardCards } from '@/components/dashboard/DashboardCards';
import { TransactionList } from '@/components/dashboard/TransactionList';
import { BASTracker } from '@/components/bas/BASTracker';
import { ChatWindow } from '@/components/chat/ChatWindow';
import { getDaysUntilNextBAS } from '@/lib/tax-calculator';
import { cn } from '@/lib/utils';

type Tab = 'dashboard' | 'transactions' | 'bas' | 'chat';

const NAV_ITEMS: { id: Tab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'dashboard',    label: 'Dashboard',     icon: LayoutDashboard },
  { id: 'transactions', label: 'Transactions',   icon: List },
  { id: 'bas',          label: 'BAS Lodgement',  icon: FileText },
  { id: 'chat',         label: 'AI Advisor',     icon: MessageCircle },
];

export default function Home() {
  const { isOnboardingComplete, profile } = useAppStore();
  const [activeTab, setActiveTab] = useState<Tab>('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);
  if (!mounted) return null;
  if (!isOnboardingComplete) return <OnboardingFlow />;

  const nextBAS = getDaysUntilNextBAS();

  return (
    <div className="min-h-screen flex bg-gray-50">
      {sidebarOpen && (
        <div className="fixed inset-0 bg-black/40 z-30 lg:hidden" onClick={() => setSidebarOpen(false)} />
      )}

      {/* Sidebar */}
      <aside className={cn(
        'fixed lg:static inset-y-0 left-0 z-40 w-64 bg-white border-r border-gray-100 flex flex-col transition-transform duration-300',
        sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
      )}>
        <div className="p-6 border-b border-gray-100">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-xl flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <div>
              <div className="font-bold text-gray-900">TaxMate AI</div>
              <div className="text-xs text-gray-400">Aussie Tax Assistant</div>
            </div>
          </div>
        </div>

        <div className="p-4 mx-3 my-3 bg-gradient-to-br from-emerald-50 to-teal-50 rounded-2xl border border-emerald-100">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-emerald-100 rounded-xl flex items-center justify-center text-lg font-bold text-emerald-700">
              {profile?.name?.charAt(0) || 'U'}
            </div>
            <div className="flex-1 min-w-0">
              <div className="font-medium text-gray-800 text-sm truncate">{profile?.name}</div>
              <div className="text-xs text-gray-500">Sole Trader · {profile?.stateOrTerritory}</div>
            </div>
          </div>
          {profile?.gstRegistered && (
            <div className="mt-2 text-xs text-emerald-700 font-medium bg-emerald-100 px-2 py-1 rounded-lg inline-block">
              ✓ GST Registered
            </div>
          )}
        </div>

        {nextBAS && nextBAS.daysLeft <= 28 && (
          <div className="mx-3 mb-3 p-3 bg-orange-50 border border-orange-200 rounded-xl">
            <div className="text-xs font-medium text-orange-700">⚠️ BAS Due Soon</div>
            <div className="text-xs text-orange-600 mt-0.5">
              D-{nextBAS.daysLeft} — {nextBAS.deadline.description}
            </div>
          </div>
        )}

        <nav className="flex-1 px-3 space-y-1">
          {NAV_ITEMS.map(item => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => { setActiveTab(item.id); setSidebarOpen(false); }}
                className={cn(
                  'w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all',
                  isActive ? 'bg-emerald-600 text-white shadow-sm' : 'text-gray-600 hover:bg-gray-50'
                )}
              >
                <Icon className={cn('w-4 h-4', isActive ? 'text-white' : 'text-gray-400')} />
                {item.label}
                {item.id === 'chat' && (
                  <span className={cn('ml-auto text-xs px-2 py-0.5 rounded-full', isActive ? 'bg-emerald-500 text-white' : 'bg-emerald-100 text-emerald-700')}>AI</span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="p-3 border-t border-gray-100">
          <button className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-gray-600 hover:bg-gray-50">
            <Settings className="w-4 h-4 text-gray-400" />Settings
          </button>
          <div className="px-4 py-2 text-xs text-gray-400 text-center">TaxMate AI v1.0</div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-h-screen overflow-hidden">
        <header className="bg-white border-b border-gray-100 px-4 lg:px-8 h-16 flex items-center gap-4 sticky top-0 z-20">
          <button className="lg:hidden p-2 hover:bg-gray-100 rounded-xl" onClick={() => setSidebarOpen(!sidebarOpen)}>
            {sidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
          <div>
            <h1 className="font-semibold text-gray-900">{NAV_ITEMS.find(n => n.id === activeTab)?.label}</h1>
            <p className="text-xs text-gray-400">
              {new Date().toLocaleDateString('en-AU', { year: 'numeric', month: 'long', day: 'numeric' })}
            </p>
          </div>
          <div className="ml-auto flex items-center gap-2">
            {nextBAS && (
              <button
                onClick={() => setActiveTab('bas')}
                className={cn(
                  'hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-medium border transition-all',
                  nextBAS.daysLeft <= 7
                    ? 'bg-red-50 border-red-200 text-red-700'
                    : nextBAS.daysLeft <= 28
                    ? 'bg-orange-50 border-orange-200 text-orange-700'
                    : 'bg-blue-50 border-blue-200 text-blue-700'
                )}
              >
                <Bell className="w-3.5 h-3.5" />BAS D-{nextBAS.daysLeft}<ChevronRight className="w-3 h-3" />
              </button>
            )}
            {activeTab !== 'chat' && (
              <button
                onClick={() => setActiveTab('chat')}
                className="flex items-center gap-2 px-3 py-1.5 bg-emerald-600 text-white rounded-xl text-xs font-medium hover:bg-emerald-700"
              >
                <MessageCircle className="w-3.5 h-3.5" />AI Advisor
              </button>
            )}
          </div>
        </header>

        <main className="flex-1 overflow-auto p-4 lg:p-8">
          <div className="max-w-6xl mx-auto">
            {activeTab === 'dashboard' && (
              <div className="space-y-6">
                {/* Welcome Banner */}
                <div className="bg-gradient-to-r from-emerald-600 to-teal-600 rounded-2xl p-6 text-white">
                  <div className="flex items-start justify-between">
                    <div>
                      <h2 className="text-xl font-bold">Welcome back, {profile?.name}! 👋</h2>
                      <p className="text-emerald-100 text-sm mt-1">{profile?.industry} · {profile?.stateOrTerritory}</p>
                    </div>
                    {nextBAS && (
                      <div className="text-right">
                        <div className="text-2xl font-bold">D-{nextBAS.daysLeft}</div>
                        <div className="text-xs text-emerald-200">Next BAS due</div>
                      </div>
                    )}
                  </div>
                  <div className="mt-4 flex flex-wrap gap-2">
                    {[
                      'Set aside 30–35% of income for tax',
                      'Keep all receipts for 5 years (ATO requirement)',
                    ].map(tip => (
                      <span key={tip} className="text-xs bg-white/20 px-3 py-1 rounded-full">💡 {tip}</span>
                    ))}
                  </div>
                </div>

                <DashboardCards />

                {/* Quick Actions */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {[
                    { label: 'Add Transaction', icon: '➕', tab: 'transactions' as Tab },
                    { label: 'Check BAS',        icon: '📋', tab: 'bas' as Tab },
                    { label: 'Ask AI',           icon: '🤖', tab: 'chat' as Tab },
                    { label: 'GST Calculator',   icon: '🧮', tab: 'chat' as Tab },
                  ].map(action => (
                    <button
                      key={action.label}
                      onClick={() => setActiveTab(action.tab)}
                      className="p-4 bg-white rounded-2xl border border-gray-100 hover:border-emerald-200 hover:shadow-sm transition-all text-center group"
                    >
                      <span className="text-2xl">{action.icon}</span>
                      <p className="text-xs font-medium text-gray-700 mt-2 group-hover:text-emerald-600">{action.label}</p>
                    </button>
                  ))}
                </div>
              </div>
            )}
            {activeTab === 'transactions' && <TransactionList />}
            {activeTab === 'bas' && <BASTracker />}
            {activeTab === 'chat' && <div className="h-[calc(100vh-10rem)]"><ChatWindow /></div>}
          </div>
        </main>
      </div>
    </div>
  );
}
