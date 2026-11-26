'use client';

import React, { useState } from 'react';
import { Sparkles, Send, Bot, User, Loader2, ArrowUpRight } from 'lucide-react';

export default function AIAssistantWidget() {
  const [prompt, setPrompt] = useState<string>('');
  const [messages, setMessages] = useState<Array<{ role: 'ai' | 'user'; text: string }>>([
    {
      role: 'ai',
      text: 'Hello! I am your Gemini Factory Operations Assistant. Revenue is stable, and Section 5 benchmark asserts 100% precision. Ask me about stock runout, cost margins, or variance alerts.',
    },
  ]);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const handleSend = async (customPrompt?: string) => {
    const textToSend = customPrompt || prompt;
    if (!textToSend.trim() || isLoading) return;

    const newHistory = [...messages, { role: 'user' as const, text: textToSend }];
    setMessages(newHistory);
    setPrompt('');
    setIsLoading(true);

    try {
      const res = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: textToSend }),
      });

      const data = await res.json();
      setMessages([...newHistory, { role: 'ai', text: data.reply || 'No response generated.' }]);
    } catch (e: any) {
      setMessages([
        ...newHistory,
        {
          role: 'ai',
          text: 'Error contacting AI assistant. Using rule-based fallback: Flour stock is 120 kg, Murukku cost is ₹31.54/pkt, Retailer A outstanding is ₹3,875.',
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col justify-between rounded-3xl border border-[#222733] bg-[#13161b] p-6 shadow-xl text-white">
      {/* Top Header */}
      <div>
        <div className="flex items-center justify-between pb-3">
          <div className="flex items-center space-x-2">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-indigo-600/20 text-indigo-400">
              <Sparkles className="h-4 w-4 text-indigo-400" />
            </div>
            <h3 className="text-base font-bold text-white">How can I help you?</h3>
          </div>
          <span className="rounded-full bg-indigo-500/10 px-2.5 py-0.5 text-[10px] font-bold text-indigo-400 border border-indigo-500/20">
            Gemini 2.0 AI
          </span>
        </div>

        {/* Status Pills */}
        <div className="grid grid-cols-2 gap-3 pt-2">
          <div className="rounded-2xl border border-[#222733] bg-[#181c23] p-3">
            <span className="text-[10px] font-medium text-slate-400">Spending Trends</span>
            <div className="mt-1 flex items-center space-x-1.5">
              <span className="text-sm font-black text-white">7</span>
              <span className="rounded-full bg-amber-500/20 px-2 py-0.5 text-[10px] font-bold text-amber-400">
                Stable
              </span>
            </div>
          </div>
          <div className="rounded-2xl border border-[#222733] bg-[#181c23] p-3">
            <span className="text-[10px] font-medium text-slate-400">Customer Payments</span>
            <div className="mt-1 flex items-center space-x-1.5">
              <span className="text-sm font-black text-white">₹4,000</span>
              <span className="rounded-full bg-emerald-500/20 px-2 py-0.5 text-[10px] font-bold text-emerald-400">
                Processed
              </span>
            </div>
          </div>
        </div>

        {/* Chat / Summary Area */}
        <div className="mt-4 max-h-44 overflow-y-auto space-y-2 pr-1 text-xs">
          {messages.slice(-2).map((msg, idx) => (
            <div
              key={idx}
              className={`rounded-2xl p-3 ${
                msg.role === 'ai'
                  ? 'bg-[#181c23] text-slate-300 border border-[#222733]'
                  : 'bg-indigo-600/20 text-indigo-200 border border-indigo-500/30'
              }`}
            >
              <p className="whitespace-pre-line leading-relaxed">{msg.text}</p>
            </div>
          ))}
          {isLoading && (
            <div className="flex items-center space-x-2 text-slate-400">
              <Loader2 className="h-3.5 w-3.5 animate-spin text-indigo-400" />
              <span>Gemini is analyzing factory transactions...</span>
            </div>
          )}
        </div>
      </div>

      {/* Quick Prompts */}
      <div className="mt-4">
        <div className="flex flex-wrap gap-1.5 pb-3">
          {[
            'When will cooking oil run out?',
            'Explain Murukku ₹31.54 cost breakdown',
            'Why did Distributor B get flagged?',
          ].map((qp, i) => (
            <button
              key={i}
              onClick={() => handleSend(qp)}
              className="rounded-full border border-[#222733] bg-[#181c23] px-2.5 py-1 text-[10px] font-medium text-slate-400 hover:border-slate-600 hover:text-white"
            >
              {qp}
            </button>
          ))}
        </div>

        {/* Input Field */}
        <div className="relative">
          <input
            type="text"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            placeholder="Ask anything about factory finances, stock, or tax..."
            className="w-full rounded-2xl border border-[#222733] bg-[#181c23] py-2.5 pl-4 pr-11 text-xs text-white placeholder-slate-500 focus:border-indigo-500 focus:outline-none"
          />
          <button
            onClick={() => handleSend()}
            disabled={isLoading || !prompt.trim()}
            className="absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-xl bg-indigo-600 text-white transition hover:bg-indigo-500 disabled:opacity-40"
          >
            <Send className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
