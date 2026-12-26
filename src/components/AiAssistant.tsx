'use client';

/**
 * Floating Recycling AI Assistant
 * -------------------------------
 * Connects to the backend Gemini proxy (/api/ai/chat) to answer recycling
 * questions, recommend waste categories, and guide pickup requests.
 */

import React, { useEffect, useRef, useState } from 'react';
import { MessageSquare, Send, X } from 'lucide-react';

interface ChatMessage {
  role: 'user' | 'assistant';
  text: string;
}

const STARTER_PROMPTS = [
  'Which category should old laptops and cables go under?',
  'How does the pickup and pricing workflow work?',
  'How should I prepare plastic and glass for collection?',
];

export function AiAssistant() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: 'assistant',
      text: 'Hello. I can help identify waste categories, share preparation tips for plastic, paper, glass, or metal, and explain how CycleGrid pickups work.',
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (open) {
      endRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, open, loading]);

  const sendMessage = async (rawText: string) => {
    const text = rawText.trim();
    if (!text || loading) return;
    setError(null);
    const nextMessages: ChatMessage[] = [...messages, { role: 'user', text }];
    setMessages(nextMessages);
    setInput('');
    setLoading(true);

    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || ''}/api/ai/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: nextMessages.slice(-5).map((m) => ({ ...m, text: m.text.slice(0, 2000) })) }),
      });
      if (!res.ok || !res.body) {
        const data = await res.json().catch(() => null);
        throw new Error(data?.error || 'Unable to reach the assistant right now.');
      }
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let reply = '';
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        reply += decoder.decode(value, { stream: true });
        setMessages([...nextMessages, { role: 'assistant', text: reply }]);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to reach the assistant right now.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {!open && (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="fixed bottom-5 right-5 z-40 inline-flex items-center gap-2 px-4 py-2.5 bg-pine text-white text-sm font-medium rounded-lg shadow-md hover:bg-pine-hover transition-colors whitespace-nowrap"
          aria-label="Open recycling assistant"
        >
          <MessageSquare className="w-4 h-4" />
          Recycling Guide
        </button>
      )}

      {open && (
        <div
          className="fixed bottom-5 right-5 z-50 w-[min(390px,calc(100vw-24px))] h-[min(540px,calc(100vh-100px))] bg-surface border border-border rounded-xl shadow-xl flex flex-col overflow-hidden animate-fade-in"
          role="dialog"
          aria-label="CycleGrid Recycling Assistant"
        >
          <div className="flex items-center justify-between px-4 py-3 border-b border-border bg-surface shrink-0">
            <div>
              <h3 className="text-sm font-semibold text-ink font-display">Recycling Assistant</h3>
              <p className="text-xs text-ink-subtle">Sorting help & pickup guidance</p>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close recycling assistant"
              className="p-1.5 rounded-lg text-ink-subtle hover:text-ink hover:bg-surface-muted transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3 bg-canvas/60">
            {messages.map((msg, idx) => (
              <div
                key={idx}
                className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[85%] px-3.5 py-2.5 rounded-lg text-sm leading-relaxed whitespace-pre-wrap ${
                    msg.role === 'user'
                      ? 'bg-pine text-white'
                      : 'bg-surface border border-border text-ink'
                  }`}
                >
                  {msg.text}
                </div>
              </div>
            ))}

            {messages.length === 1 && !loading && (
              <div className="pt-2 space-y-1.5">
                <p className="text-xs text-ink-subtle">Try asking:</p>
                {STARTER_PROMPTS.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    onClick={() => sendMessage(prompt)}
                    className="block w-full text-left px-3 py-2 text-xs text-ink bg-surface border border-border rounded-lg hover:bg-pine-soft hover:border-pine/30 transition-colors"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            )}

            {loading && (
              <div className="flex justify-start">
                <div className="px-3.5 py-2.5 rounded-lg bg-surface border border-border text-xs text-ink-muted">
                  Checking recycling guidelines...
                </div>
              </div>
            )}

            {error && (
              <div className="px-3.5 py-2.5 rounded-lg bg-error-bg border border-error-border text-sm text-danger-text">
                {error}
              </div>
            )}
            <div ref={endRef} />
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage(input);
            }}
            className="p-3 border-t border-border bg-surface flex items-center gap-2 shrink-0"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about sorting or pickups..."
              className="flex-1 min-w-0 px-3 py-2 text-sm bg-canvas border border-border rounded-lg focus:border-pine focus:outline-none"
              disabled={loading}
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              aria-label="Send message"
              className="p-2 bg-pine text-white rounded-lg hover:bg-pine-hover disabled:opacity-45 transition-colors shrink-0"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}
    </>
  );
}