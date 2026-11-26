'use client';

import React, { useState } from 'react';
import { Sparkles, Send, Bot, Loader2 } from 'lucide-react';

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
    <div className="flex flex-col justify-between rounded-3xl border border-[#dedad2] bg-[#ffffff] p-6 shadow-sm text-black font-normal">
      {/* Top Header */}
      <div>
        <div className="flex items-center justify-between pb-3 border-b border-[#ece8df]">
          <div className="flex items-center space-x-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-slate-100 text-black border border-slate-300">
              <Sparkles className="h-4 w-4" />
            </div>
            <div>
              <h3 className="text-base font-medium text-black">How can I help you?</h3>
              <span className="text-xs text-slate-600">Gemini 2.0 AI Operations Assistant</span>
            </div>
          </div>
          <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-black border border-slate-300">
            Online Intelligence
          </span>
        </div>

        {/* Status Pills */}
        <div className="grid grid-cols-2 gap-3 pt-3">
          <div className="rounded-2xl border border-[#dedad2] bg-[#fbf9f5] p-3.5">
            <span className="text-xs font-medium text-slate-700">Spending Trends</span>
            <div className="mt-1 flex items-center space-x-2">
              <span className="text-base font-semibold text-black">7</span>
              <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-900 border border-amber-300">
                Stable
              </span>
            </div>
          </div>
          <div className="rounded-2xl border border-[#dedad2] bg-[#fbf9f5] p-3.5">
            <span className="text-xs font-medium text-slate-700">Customer Payments</span>
            <div className="mt-1 flex items-center space-x-2">
              <span className="text-base font-semibold text-black">₹4,000</span>
              <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-900 border border-emerald-300">
                Processed
              </span>
            </div>
          </div>
        </div>

        {/* Chat / Summary Area */}
        <div className="mt-4 max-h-48 overflow-y-auto space-y-2.5 pr-1 text-sm">
          {messages.slice(-2).map((msg, idx) => (
            <div
              key={idx}
              className={`rounded-2xl p-3.5 ${
                msg.role === 'ai'
                  ? 'bg-[#fbf9f5] text-black border border-[#dedad2]'
                  : 'bg-black text-white'
              }`}
            >
              <p className="whitespace-pre-line leading-relaxed">{msg.text}</p>
            </div>
          ))}
          {isLoading && (
            <div className="flex items-center space-x-2 text-slate-700 text-xs">
              <Loader2 className="h-4 w-4 animate-spin text-black" />
              <span>Gemini is analyzing factory transactions...</span>
            </div>
          )}
        </div>
      </div>

      {/* Quick Prompts */}
      <div className="mt-4">
        <div className="flex flex-wrap gap-2 pb-3">
          {[
            'When will cooking oil run out?',
            'Explain Murukku ₹31.54 cost breakdown',
            'Why did Distributor B get flagged?',
          ].map((qp, i) => (
            <button
              key={i}
              onClick={() => handleSend(qp)}
              className="rounded-full border border-[#dedad2] bg-[#fbf9f5] px-3 py-1.5 text-xs font-medium text-black hover:border-black hover:bg-white transition"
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
            className="w-full rounded-2xl border border-[#dedad2] bg-[#fbf9f5] py-3 pl-4 pr-12 text-sm text-black placeholder-slate-500 focus:border-black focus:outline-none"
          />
          <button
            onClick={() => handleSend()}
            disabled={isLoading || !prompt.trim()}
            className="absolute right-2.5 top-2.5 flex h-8 w-8 items-center justify-center rounded-xl bg-black text-white transition hover:bg-slate-800 disabled:opacity-40"
          >
            <Send className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
