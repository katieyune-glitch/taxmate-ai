'use client';

import { useState, useRef, useEffect } from 'react';
import { Send, Bot, User, Loader2, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useAppStore } from '@/store/app-store';
import { cn } from '@/lib/utils';

const QUICK_QUESTIONS = [
  'What is BAS?',
  'Do I need to register for GST?',
  'Can I claim home office expenses?',
  'What is the difference between PSI and PSB?',
  'Is superannuation compulsory for sole traders?',
  'When is my next BAS due?',
];

export function ChatWindow() {
  const { chatMessages, addChatMessage, profile } = useAppStore();
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages]);

  const sendMessage = async (text?: string) => {
    const message = text || input.trim();
    if (!message || isLoading) return;

    setInput('');
    addChatMessage({ role: 'user', content: message });
    setIsLoading(true);

    try {
      const history = chatMessages.map(m => ({ role: m.role, content: m.content }));

      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: [...history, { role: 'user', content: message }],
          userProfile: profile ? {
            name: profile.name,
            gstRegistered: profile.gstRegistered,
            annualTurnover: profile.annualTurnover,
            businessType: profile.businessType,
            industry: profile.industry,
          } : null,
        }),
      });

      const data = await response.json();

      if (data.error) {
        addChatMessage({
          role: 'assistant',
          content: `⚠️ Error: ${data.error}`,
        });
      } else {
        addChatMessage({ role: 'assistant', content: data.content });
      }
    } catch {
      addChatMessage({
        role: 'assistant',
        content: '⚠️ Connection error. Please check your internet and try again.',
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-full bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">

      {/* Header */}
      <div className="flex items-center gap-3 p-4 border-b border-gray-100 bg-gradient-to-r from-emerald-50 to-teal-50">
        <div className="w-9 h-9 bg-emerald-100 rounded-xl flex items-center justify-center">
          <Sparkles className="w-5 h-5 text-emerald-600" />
        </div>
        <div>
          <h3 className="font-semibold text-gray-900 text-sm">TaxMate AI</h3>
          <p className="text-xs text-gray-500">Australian Tax AI Assistant</p>
        </div>
        <div className="ml-auto flex items-center gap-1.5">
          <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
          <span className="text-xs text-emerald-600 font-medium">Online</span>
        </div>
      </div>

      {/* Message Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 min-h-0">

        {/* Welcome Message */}
        {chatMessages.length === 0 && (
          <div className="space-y-4">
            <div className="flex gap-3">
              <div className="w-8 h-8 bg-emerald-100 rounded-xl flex items-center justify-center flex-shrink-0 mt-0.5">
                <Bot className="w-4 h-4 text-emerald-600" />
              </div>
              <div className="bg-gray-50 rounded-2xl rounded-tl-sm p-4 max-w-sm">
                <p className="text-sm text-gray-700">
                  Hi there! 👋 I&apos;m TaxMate AI.<br /><br />
                  Ask me anything about Australian tax — BAS lodgement, GST, deductions, superannuation, and more. I&apos;m here to help!
                </p>
                <p className="text-xs text-gray-400 mt-2">
                  ⚠️ General information only — not a substitute for a registered tax agent
                </p>
              </div>
            </div>

            {/* Quick Questions */}
            <div className="ml-11">
              <p className="text-xs text-gray-400 mb-2">Frequently asked:</p>
              <div className="flex flex-wrap gap-2">
                {QUICK_QUESTIONS.map((q) => (
                  <button
                    key={q}
                    onClick={() => sendMessage(q)}
                    className="text-xs bg-white border border-emerald-100 text-emerald-700 px-3 py-1.5 rounded-full hover:bg-emerald-50 hover:border-emerald-300 transition-all"
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Chat Messages */}
        {chatMessages.map((message) => (
          <div
            key={message.id}
            className={cn('flex gap-3', message.role === 'user' ? 'flex-row-reverse' : 'flex-row')}
          >
            <div className={cn(
              'w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0 mt-0.5',
              message.role === 'user' ? 'bg-gray-200' : 'bg-emerald-100'
            )}>
              {message.role === 'user'
                ? <User className="w-4 h-4 text-gray-600" />
                : <Bot className="w-4 h-4 text-emerald-600" />
              }
            </div>

            <div className={cn(
              'max-w-[80%] rounded-2xl p-3.5 text-sm',
              message.role === 'user'
                ? 'bg-emerald-600 text-white rounded-tr-sm'
                : 'bg-gray-50 text-gray-700 rounded-tl-sm'
            )}>
              <div className="whitespace-pre-wrap leading-relaxed">{message.content}</div>
              <div className={cn(
                'text-xs mt-1.5',
                message.role === 'user' ? 'text-emerald-200' : 'text-gray-400'
              )}>
                {new Date(message.timestamp).toLocaleTimeString('en-AU', {
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              </div>
            </div>
          </div>
        ))}

        {/* Loading Indicator */}
        {isLoading && (
          <div className="flex gap-3">
            <div className="w-8 h-8 bg-emerald-100 rounded-xl flex items-center justify-center flex-shrink-0 mt-0.5">
              <Bot className="w-4 h-4 text-emerald-600" />
            </div>
            <div className="bg-gray-50 rounded-2xl rounded-tl-sm p-4">
              <div className="flex items-center gap-2">
                <Loader2 className="w-4 h-4 animate-spin text-emerald-600" />
                <span className="text-sm text-gray-500">Thinking...</span>
              </div>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="p-4 border-t border-gray-100 bg-white">
        <div className="flex gap-2">
          <Input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && sendMessage()}
            placeholder="Ask me anything about Australian tax..."
            disabled={isLoading}
            className="flex-1 text-sm"
          />
          <Button
            onClick={() => sendMessage()}
            disabled={isLoading || !input.trim()}
            size="icon"
            className="flex-shrink-0"
          >
            {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
          </Button>
        </div>
      </div>
    </div>
  );
}
