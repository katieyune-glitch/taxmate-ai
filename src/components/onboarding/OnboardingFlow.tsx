'use client';

import { useState } from 'react';
import { ArrowRight, Check, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useAppStore } from '@/store/app-store';
import { UserProfile, AustralianState, INDUSTRY_OPTIONS } from '@/types';
import { cn } from '@/lib/utils';

const STATES: { value: AustralianState; label: string }[] = [
  { value: 'NSW', label: 'New South Wales' },
  { value: 'VIC', label: 'Victoria' },
  { value: 'QLD', label: 'Queensland' },
  { value: 'WA',  label: 'Western Australia' },
  { value: 'SA',  label: 'South Australia' },
  { value: 'TAS', label: 'Tasmania' },
  { value: 'ACT', label: 'Australian Capital Territory' },
  { value: 'NT',  label: 'Northern Territory' },
];

const TURNOVER_OPTIONS = [
  { label: '$0 – $30K',    value: 15000  },
  { label: '$30K – $75K',  value: 52500  },
  { label: '$75K – $150K', value: 112500 },
  { label: '$150K – $300K',value: 225000 },
  { label: '$300K+',       value: 350000 },
];

export function OnboardingFlow() {
  const { setOnboardingData, onboardingData, completeOnboarding, setProfile } = useAppStore();
  const [step, setStep] = useState(0);

  const totalSteps = 5;
  const progress = ((step + 1) / totalSteps) * 100;

  const next = () => setStep(s => Math.min(s + 1, totalSteps - 1));

  const finish = () => {
    const profile: UserProfile = {
      id: `user-${Date.now()}`,
      name: onboardingData.name || 'User',
      email: onboardingData.email || '',
      abn: onboardingData.abn,
      gstRegistered: onboardingData.gstRegistered ?? false,
      annualTurnover: onboardingData.annualTurnover ?? 0,
      businessType: 'sole_trader',
      industry: onboardingData.industry || 'Other',
      basFrequency: 'quarterly',
      stateOrTerritory: (onboardingData.stateOrTerritory as AustralianState) ?? 'NSW',
      createdAt: new Date(),
    };
    setProfile(profile);
    completeOnboarding();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-teal-50 flex items-center justify-center p-4">
      <div className="w-full max-w-lg">

        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 bg-emerald-100 text-emerald-700 px-4 py-2 rounded-full text-sm font-medium mb-4">
            <Sparkles className="w-4 h-4" />
            TaxMate AI
          </div>
          <h1 className="text-3xl font-bold text-gray-900">Australian Tax, Made Simple</h1>
          <p className="text-gray-500 mt-2">Answer a few quick questions to set up your tax profile</p>
        </div>

        {/* Progress Bar */}
        <div className="mb-8">
          <div className="flex justify-between text-xs text-gray-400 mb-2">
            <span>Profile Setup</span>
            <span>{step + 1} / {totalSteps}</span>
          </div>
          <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-emerald-500 rounded-full transition-all duration-500"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        {/* Step Card */}
        <div className="bg-white rounded-3xl shadow-lg border border-gray-100 p-8">

          {/* Step 0: Name */}
          {step === 0 && (
            <div className="space-y-6">
              <div>
                <h2 className="text-xl font-bold text-gray-900">What&apos;s your name?</h2>
                <p className="text-gray-500 text-sm mt-1">Used to personalise your experience</p>
              </div>
              <Input
                placeholder="Enter your name"
                value={onboardingData.name || ''}
                onChange={e => setOnboardingData({ name: e.target.value })}
                className="text-base h-12"
                autoFocus
              />
              <Button
                className="w-full h-12 text-base"
                onClick={next}
                disabled={!onboardingData.name?.trim()}
              >
                Next <ArrowRight className="ml-2 w-4 h-4" />
              </Button>
            </div>
          )}

          {/* Step 1: Annual Turnover */}
          {step === 1 && (
            <div className="space-y-6">
              <div>
                <h2 className="text-xl font-bold text-gray-900">
                  What&apos;s your estimated annual turnover, {onboardingData.name}?
                </h2>
                <p className="text-gray-500 text-sm mt-1">An estimate is fine — you can update this later</p>
              </div>
              <div className="grid grid-cols-1 gap-3">
                {TURNOVER_OPTIONS.map(opt => (
                  <button
                    key={opt.value}
                    onClick={() => setOnboardingData({ annualTurnover: opt.value })}
                    className={cn(
                      'p-4 rounded-xl border-2 text-left transition-all',
                      onboardingData.annualTurnover === opt.value
                        ? 'border-emerald-500 bg-emerald-50'
                        : 'border-gray-100 hover:border-emerald-200'
                    )}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-medium text-gray-800">{opt.label}</span>
                      {onboardingData.annualTurnover === opt.value && (
                        <div className="w-5 h-5 bg-emerald-500 rounded-full flex items-center justify-center">
                          <Check className="w-3 h-3 text-white" />
                        </div>
                      )}
                    </div>
                    {opt.value >= 75000 && (
                      <span className="text-xs text-emerald-600 mt-1 block">GST registration required</span>
                    )}
                  </button>
                ))}
              </div>
              <Button
                className="w-full h-12 text-base"
                onClick={next}
                disabled={!onboardingData.annualTurnover}
              >
                Next <ArrowRight className="ml-2 w-4 h-4" />
              </Button>
            </div>
          )}

          {/* Step 2: GST Registration */}
          {step === 2 && (
            <div className="space-y-6">
              <div>
                <h2 className="text-xl font-bold text-gray-900">Are you registered for GST?</h2>
                <p className="text-gray-500 text-sm mt-1">
                  Mandatory if your annual turnover is $75,000 or more
                </p>
              </div>

              {onboardingData.annualTurnover && onboardingData.annualTurnover >= 75000 && (
                <div className="p-3 bg-orange-50 border border-orange-200 rounded-xl text-sm text-orange-700">
                  ⚠️ Based on your turnover, GST registration is required by law
                </div>
              )}

              <div className="grid grid-cols-2 gap-4">
                {[
                  { value: true,  label: '✅ Yes, registered',  desc: 'I have an ABN with GST' },
                  { value: false, label: '❌ Not yet',          desc: 'Not registered for GST' },
                ].map(opt => (
                  <button
                    key={String(opt.value)}
                    onClick={() => setOnboardingData({ gstRegistered: opt.value })}
                    className={cn(
                      'p-4 rounded-xl border-2 text-center transition-all',
                      onboardingData.gstRegistered === opt.value
                        ? 'border-emerald-500 bg-emerald-50'
                        : 'border-gray-100 hover:border-emerald-200'
                    )}
                  >
                    <div className="text-base font-medium text-gray-800">{opt.label}</div>
                    <div className="text-xs text-gray-500 mt-1">{opt.desc}</div>
                  </button>
                ))}
              </div>
              <Button
                className="w-full h-12 text-base"
                onClick={next}
                disabled={onboardingData.gstRegistered === undefined}
              >
                Next <ArrowRight className="ml-2 w-4 h-4" />
              </Button>
            </div>
          )}

          {/* Step 3: Industry */}
          {step === 3 && (
            <div className="space-y-6">
              <div>
                <h2 className="text-xl font-bold text-gray-900">What industry are you in?</h2>
                <p className="text-gray-500 text-sm mt-1">Helps us suggest relevant tax deductions</p>
              </div>
              <div className="grid grid-cols-2 gap-2 max-h-64 overflow-y-auto pr-1">
                {INDUSTRY_OPTIONS.map(industry => (
                  <button
                    key={industry}
                    onClick={() => setOnboardingData({ industry })}
                    className={cn(
                      'p-3 rounded-xl border-2 text-sm text-left transition-all',
                      onboardingData.industry === industry
                        ? 'border-emerald-500 bg-emerald-50 text-emerald-700 font-medium'
                        : 'border-gray-100 text-gray-700 hover:border-emerald-200'
                    )}
                  >
                    {industry}
                  </button>
                ))}
              </div>
              <Button
                className="w-full h-12 text-base"
                onClick={next}
                disabled={!onboardingData.industry}
              >
                Next <ArrowRight className="ml-2 w-4 h-4" />
              </Button>
            </div>
          )}

          {/* Step 4: State / Territory */}
          {step === 4 && (
            <div className="space-y-6">
              <div>
                <h2 className="text-xl font-bold text-gray-900">Which state or territory?</h2>
                <p className="text-gray-500 text-sm mt-1">Payroll tax thresholds vary by state</p>
              </div>
              <div className="grid grid-cols-2 gap-2">
                {STATES.map(state => (
                  <button
                    key={state.value}
                    onClick={() => setOnboardingData({ stateOrTerritory: state.value })}
                    className={cn(
                      'p-3 rounded-xl border-2 transition-all',
                      onboardingData.stateOrTerritory === state.value
                        ? 'border-emerald-500 bg-emerald-50'
                        : 'border-gray-100 hover:border-emerald-200'
                    )}
                  >
                    <div className="text-sm font-bold text-gray-800">{state.value}</div>
                    <div className="text-xs text-gray-500 truncate">{state.label}</div>
                  </button>
                ))}
              </div>

              <Button
                className="w-full h-12 text-base bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700"
                onClick={finish}
                disabled={!onboardingData.stateOrTerritory}
              >
                <Sparkles className="mr-2 w-4 h-4" />
                Complete Setup!
              </Button>

              <p className="text-xs text-center text-gray-400">
                You can update these details later in Settings
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
