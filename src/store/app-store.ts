// ============================================
// TaxMate AI - Global State (Zustand)
// ============================================
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import {
  UserProfile, Transaction, ChatMessage, OnboardingData,
  TransactionCategory
} from '@/types';

interface AppState {
  // User profile
  profile: UserProfile | null;
  setProfile: (profile: UserProfile) => void;
  updateProfile: (updates: Partial<UserProfile>) => void;

  // Onboarding
  onboardingData: OnboardingData;
  setOnboardingData: (data: Partial<OnboardingData>) => void;
  isOnboardingComplete: boolean;
  completeOnboarding: () => void;

  // Transactions
  transactions: Transaction[];
  addTransaction: (transaction: Omit<Transaction, 'id'>) => void;
  updateTransaction: (id: string, updates: Partial<Transaction>) => void;
  deleteTransaction: (id: string) => void;

  // Chat
  chatMessages: ChatMessage[];
  addChatMessage: (message: Omit<ChatMessage, 'id' | 'timestamp'>) => void;
  clearChat: () => void;

  // UI state
  activeTab: 'dashboard' | 'transactions' | 'bas' | 'chat';
  setActiveTab: (tab: 'dashboard' | 'transactions' | 'bas' | 'chat') => void;
  isChatOpen: boolean;
  toggleChat: () => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      // Profile
      profile: null,
      setProfile: (profile) => set({ profile }),
      updateProfile: (updates) =>
        set((state) => ({
          profile: state.profile ? { ...state.profile, ...updates } : null,
        })),

      // Onboarding
      onboardingData: { step: 0 },
      setOnboardingData: (data) =>
        set((state) => ({
          onboardingData: { ...state.onboardingData, ...data },
        })),
      isOnboardingComplete: false,
      completeOnboarding: () => set({ isOnboardingComplete: true }),

      // Transactions
      transactions: getDemoTransactions(),
      addTransaction: (transaction) =>
        set((state) => ({
          transactions: [
            ...state.transactions,
            { ...transaction, id: `txn-${Date.now()}` },
          ],
        })),
      updateTransaction: (id, updates) =>
        set((state) => ({
          transactions: state.transactions.map((t) =>
            t.id === id ? { ...t, ...updates } : t
          ),
        })),
      deleteTransaction: (id) =>
        set((state) => ({
          transactions: state.transactions.filter((t) => t.id !== id),
        })),

      // Chat messages
      chatMessages: [],
      addChatMessage: (message) =>
        set((state) => ({
          chatMessages: [
            ...state.chatMessages,
            {
              ...message,
              id: `msg-${Date.now()}`,
              timestamp: new Date(),
            },
          ],
        })),
      clearChat: () => set({ chatMessages: [] }),

      // UI
      activeTab: 'dashboard',
      setActiveTab: (tab) => set({ activeTab: tab }),
      isChatOpen: false,
      toggleChat: () => set((state) => ({ isChatOpen: !state.isChatOpen })),
    }),
    {
      name: 'taxmate-storage',
      partialize: (state) => ({
        profile: state.profile,
        isOnboardingComplete: state.isOnboardingComplete,
        onboardingData: state.onboardingData,
        transactions: state.transactions,
      }),
    }
  )
);

// ── Sample demo transactions for new users ──────────────
function getDemoTransactions(): Transaction[] {
  const now = new Date();
  const thisYear = now.getFullYear();

  return [
    {
      id: 'demo-1',
      date: new Date(thisYear, 3, 15),
      description: 'Web Design Project - ABC Corp',
      amount: 5500,
      gstAmount: 500,
      type: 'income',
      category: 'services' as TransactionCategory,
      hasGST: true,
      quarter: `Q3-${thisYear - 1}-${thisYear}`,
    },
    {
      id: 'demo-2',
      date: new Date(thisYear, 3, 20),
      description: 'Adobe Creative Cloud',
      amount: 99,
      gstAmount: 9,
      type: 'expense',
      category: 'software' as TransactionCategory,
      hasGST: true,
      quarter: `Q3-${thisYear - 1}-${thisYear}`,
    },
    {
      id: 'demo-3',
      date: new Date(thisYear, 4, 1),
      description: 'SEO Consulting - XYZ Startup',
      amount: 3300,
      gstAmount: 300,
      type: 'income',
      category: 'consulting' as TransactionCategory,
      hasGST: true,
      quarter: `Q4-${thisYear - 1}-${thisYear}`,
    },
    {
      id: 'demo-4',
      date: new Date(thisYear, 4, 5),
      description: 'MacBook Pro (Business Use 80%)',
      amount: 2400,
      gstAmount: 218,
      type: 'expense',
      category: 'equipment' as TransactionCategory,
      hasGST: true,
      quarter: `Q4-${thisYear - 1}-${thisYear}`,
    },
    {
      id: 'demo-5',
      date: new Date(thisYear, 4, 10),
      description: 'Content Writing - Local Business',
      amount: 1650,
      gstAmount: 150,
      type: 'income',
      category: 'services' as TransactionCategory,
      hasGST: true,
      quarter: `Q4-${thisYear - 1}-${thisYear}`,
    },
  ];
}
