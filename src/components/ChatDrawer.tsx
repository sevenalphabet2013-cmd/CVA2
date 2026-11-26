import {
  AlertCircle,
  Loader2,
  MessageSquare,
  Send,
  Sparkles,
  Trash2,
  X,
  Zap,
} from 'lucide-react';
import React, {useEffect, useMemo, useRef, useState} from 'react';
import type {ChatMessage, CoffeeSample, FormTab} from '../types/sca';
import {buildSampleContextSummary} from '../utils/scaScoring';

const CHAT_STORAGE_KEY = 'kia_academy_cva_chat_history_v1';

interface ChatDrawerProps {
  open: boolean;
  activeTab: FormTab;
  activeSample: CoffeeSample;
  onClose: () => void;
}

type SpeedMode = 'standard' | 'fast';

function loadChatHistory(): ChatMessage[] {
  try {
    const raw = window.localStorage.getItem(CHAT_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (m): m is ChatMessage =>
          typeof m === 'object' &&
          m !== null &&
          typeof m.id === 'string' &&
          (m.role === 'user' || m.role === 'model') &&
          typeof m.text === 'string' &&
          m.text.trim().length > 0,
      )
      .slice(-40);
  } catch {
    return [];
  }
}

/**
 * Safe inline renderer for bold (**text**) and line breaks without innerHTML.
 */
function renderFormattedText(text: string): React.ReactNode {
  const lines = text.split('\n');
  return lines.map((line, lineIdx) => {
    const segments = line.split(/(\*\*[^*]+\*\*)/g);
    return (
      <React.Fragment key={lineIdx}>
        {segments.map((seg, segIdx) => {
          if (seg.startsWith('**') && seg.endsWith('**') && seg.length > 4) {
            return (
              <strong key={segIdx} className="font-bold">
                {seg.slice(2, -2)}
              </strong>
            );
          }
          return <React.Fragment key={segIdx}>{seg}</React.Fragment>;
        })}
        {lineIdx < lines.length - 1 && <br />}
      </React.Fragment>
    );
  });
}

function getTabStarterPrompts(activeTab: FormTab): Array<{
  label: string;
  dir: 'ltr' | 'rtl';
}> {
  const tabSpecific: Record<FormTab, {label: string; dir: 'ltr' | 'rtl'}> = {
    physical: {
      label: 'نسبت‌های تبدیل ضایعات دسته ۱ و ۲ و حد مجاز قهوه تخصصی چقدر است؟',
      dir: 'rtl',
    },
    descriptive: {
      label: 'تفاوت گزینه‌های CATA و منوی کشویی Lexicon در فرم Descriptive چیست؟',
      dir: 'rtl',
    },
    affective: {
      label: 'فرمول محاسبه امتیاز نهایی CVA و کسر امتیاز فنجان‌های معیوب چگونه است؟',
      dir: 'rtl',
    },
    extrinsic: {
      label: 'در بخش‌های Farming، Processing و Trading فرم Extrinsic چه مواردی ثبت کنم؟',
      dir: 'rtl',
    },
  };

  return [
    tabSpecific[activeTab],
    {
      label: 'چطور از همه ۴ فرم ارزیابی خروجی PDF بگیرم و اپ را روی گوشی نصب کنم؟',
      dir: 'rtl',
    },
    {
      label: 'Review my active sample data and suggest sensory descriptors',
      dir: 'ltr',
    },
    {
      label: 'How do I backup, restore, or add multiple samples in this app?',
      dir: 'ltr',
    },
  ];
}

const TAB_LABELS: Record<FormTab, string> = {
  physical: 'Physical Form',
  descriptive: 'Descriptive Form',
  affective: 'Affective Form',
  extrinsic: 'Extrinsic Form',
};

export const ChatDrawer: React.FC<ChatDrawerProps> = ({
  open,
  activeTab,
  activeSample,
  onClose,
}) => {
  const [messages, setMessages] = useState<ChatMessage[]>(loadChatHistory);
  const [input, setInput] = useState('');
  const [includeSampleContext, setIncludeSampleContext] = useState(true);
  const [speedMode, setSpeedMode] = useState<SpeedMode>('standard');
  const [sending, setSending] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const scrollEndRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const starterPrompts = useMemo(
    () => getTabStarterPrompts(activeTab),
    [activeTab],
  );

  useEffect(() => {
    try {
      window.localStorage.setItem(
        CHAT_STORAGE_KEY,
        JSON.stringify(messages.slice(-40)),
      );
    } catch {
      // Ignore storage quota issues
    }
  }, [messages]);

  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    window.setTimeout(() => {
      inputRef.current?.focus();
    }, 80);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  useEffect(() => {
    if (open) {
      scrollEndRef.current?.scrollIntoView({behavior: 'smooth'});
    }
  }, [open, messages, sending, errorMsg]);

  const sendMessage = async (overrideText?: string) => {
    const text = (overrideText ?? input).trim();
    if (!text || sending) return;

    const userMessage: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      text,
    };

    const nextHistory = [...messages, userMessage];
    setMessages(nextHistory);
    if (!overrideText) setInput('');
    setErrorMsg(null);
    setSending(true);

    try {
      const sampleContext = includeSampleContext
        ? buildSampleContextSummary(activeSample)
        : undefined;

      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({
          messages: nextHistory.map((m) => ({role: m.role, text: m.text})),
          sampleContext,
          activeTab: TAB_LABELS[activeTab],
          mode: speedMode,
        }),
      });

      const data = (await res.json().catch(() => ({}))) as {
        reply?: string;
        error?: string;
      };

      if (!res.ok) {
        throw new Error(
          data.error || `Assistant request failed (HTTP ${res.status}).`,
        );
      }

      if (!data.reply) {
        throw new Error('The assistant returned an empty response.');
      }

      const modelMessage: ChatMessage = {
        id: `model-${Date.now()}`,
        role: 'model',
        text: data.reply,
      };
      setMessages((prev) => [...prev, modelMessage]);
    } catch (err: unknown) {
      const msg =
        err instanceof Error
          ? err.message
          : 'Unable to reach the assistant right now.';
      setErrorMsg(msg);
    } finally {
      setSending(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void sendMessage();
  };

  const handleClear = () => {
    setMessages([]);
    setErrorMsg(null);
    try {
      window.localStorage.removeItem(CHAT_STORAGE_KEY);
    } catch {
      // Ignore
    }
  };

  if (!open) return null;

  return (
    <div
      className="no-print fixed inset-0 z-50 flex justify-end bg-black/45 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="cva-chat-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="flex h-full w-full max-w-md flex-col bg-[#F4F5F6] shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b-2 border-[#FFCC00] bg-[#3D3E40] px-4 py-3.5 text-white">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#FFCC00] text-[#2B2C2E]">
              <MessageSquare className="h-4.5 w-4.5" aria-hidden="true" />
            </span>
            <div>
              <h2 id="cva-chat-title" className="text-sm font-bold text-white">
                App Help &amp; CVA Assistant
              </h2>
              <p dir="rtl" className="text-left text-[11px] text-[#D1D3D4]">
                پاسخگوی سوالات اپ و ارزیابی SCA CVA
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1">
            {messages.length > 0 && (
              <button
                type="button"
                onClick={handleClear}
                aria-label="Clear chat history"
                title="Clear conversation"
                className="flex h-10 w-10 items-center justify-center rounded-xl text-[#D1D3D4] transition-colors hover:bg-white/10 hover:text-white"
              >
                <Trash2 className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close CVA Assistant"
              className="flex h-10 w-10 items-center justify-center rounded-xl text-[#D1D3D4] transition-colors hover:bg-white/10 hover:text-white"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Controls Bar: Sample Context + Speed Mode */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E0E2E4] bg-white px-4 py-2.5">
          <label className="flex cursor-pointer items-center gap-2 text-xs font-semibold text-[#2B2C2E]">
            <input
              type="checkbox"
              checked={includeSampleContext}
              onChange={(e) => setIncludeSampleContext(e.target.checked)}
              className="h-4 w-4 rounded border-[#808285] accent-[#3D3E40]"
            />
            <span>
              Sample{' '}
              <strong className="text-[#7A5E00]">
                {activeSample.sampleNo || 'Active'}
              </strong>{' '}
              context
            </span>
          </label>

          <div
            className="inline-flex rounded-lg border border-[#D5D8DC] bg-[#F4F5F6] p-0.5"
            role="group"
            aria-label="Response speed mode"
          >
            <button
              type="button"
              onClick={() => setSpeedMode('standard')}
              aria-pressed={speedMode === 'standard'}
              className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-bold transition-colors ${
                speedMode === 'standard'
                  ? 'bg-[#3D3E40] text-[#FFCC00]'
                  : 'text-[#6E7073] hover:text-[#2B2C2E]'
              }`}
            >
              <Sparkles className="h-3 w-3" aria-hidden="true" />
              <span>Detailed</span>
            </button>
            <button
              type="button"
              onClick={() => setSpeedMode('fast')}
              aria-pressed={speedMode === 'fast'}
              className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-bold transition-colors ${
                speedMode === 'fast'
                  ? 'bg-[#3D3E40] text-[#FFCC00]'
                  : 'text-[#6E7073] hover:text-[#2B2C2E]'
              }`}
            >
              <Zap className="h-3 w-3" aria-hidden="true" />
              <span>Fast</span>
            </button>
          </div>
        </div>

        {/* Scrollable Conversation Thread */}
        <div
          className="flex-1 space-y-3 overflow-y-auto px-4 py-4"
          aria-live="polite"
        >
          {messages.length === 0 ? (
            <div className="space-y-4 py-1">
              <div className="rounded-2xl border border-[#E0E2E4] bg-white p-4">
                <p className="text-sm font-bold text-[#2B2C2E]">
                  Need help using the app or scoring a coffee?
                </p>
                <p
                  dir="rtl"
                  className="mt-1.5 text-right text-xs leading-relaxed text-[#3D3E40]"
                >
                  هر سوالی درباره کار با بخش‌های مختلف اپ (خروجی PDF، نصب روی
                  گوشی، فرم‌های ۴گانه) یا قوانین ارزیابی حسی SCA CVA دارید به
                  فارسی یا انگلیسی بپرسید.
                </p>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wide text-[#808285]">
                  <span>Quick Questions</span>
                  <span className="text-[#7A5E00]">{TAB_LABELS[activeTab]}</span>
                </div>
                {starterPrompts.map((prompt) => (
                  <button
                    key={prompt.label}
                    type="button"
                    dir={prompt.dir}
                    onClick={() => void sendMessage(prompt.label)}
                    className={`block w-full rounded-xl border border-[#D5D8DC] bg-white px-3.5 py-2.5 text-xs font-semibold text-[#2B2C2E] transition-colors hover:border-[#3D3E40] hover:bg-[#FFF8D6] ${
                      prompt.dir === 'rtl' ? 'text-right' : 'text-left'
                    }`}
                  >
                    {prompt.label}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            messages.map((msg) => {
              const isUser = msg.role === 'user';
              return (
                <div
                  key={msg.id}
                  className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    dir="auto"
                    className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed ${
                      isUser
                        ? 'bg-[#3D3E40] text-white'
                        : 'border border-[#E0E2E4] bg-white text-[#2B2C2E]'
                    }`}
                  >
                    {renderFormattedText(msg.text)}
                  </div>
                </div>
              );
            })
          )}

          {sending && (
            <div className="flex justify-start">
              <div className="inline-flex items-center gap-2 rounded-2xl border border-[#E0E2E4] bg-white px-3.5 py-2.5 text-xs font-semibold text-[#6E7073]">
                <Loader2
                  className="h-3.5 w-3.5 animate-spin text-[#7A5E00]"
                  aria-hidden="true"
                />
                <span>Preparing response...</span>
              </div>
            </div>
          )}

          {errorMsg && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-xl border border-[#FFCDD2] bg-[#FFF5F5] p-3 text-xs text-[#C62828]"
            >
              <AlertCircle
                className="mt-0.5 h-4 w-4 shrink-0"
                aria-hidden="true"
              />
              <div className="flex-1 space-y-2">
                <div>{errorMsg}</div>
                {messages.length > 0 &&
                  messages[messages.length - 1].role === 'user' && (
                    <button
                      type="button"
                      onClick={() => {
                        const lastUser = messages[messages.length - 1].text;
                        setMessages((prev) => prev.slice(0, -1));
                        void sendMessage(lastUser);
                      }}
                      className="rounded-lg border border-[#C62828]/30 bg-white px-2.5 py-1 text-[11px] font-bold text-[#C62828] hover:bg-[#FFEBEE]"
                    >
                      Try Again
                    </button>
                  )}
              </div>
            </div>
          )}

          <div ref={scrollEndRef} />
        </div>

        {/* Input Composer */}
        <form
          onSubmit={handleSubmit}
          className="border-t border-[#E0E2E4] bg-white p-3"
        >
          <div className="flex items-center gap-2">
            <input
              ref={inputRef}
              type="text"
              dir="auto"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              disabled={sending}
              placeholder="Ask in English or فارسی..."
              aria-label="Ask the in-app assistant"
              className="min-h-[44px] flex-1 rounded-xl border border-[#D5D8DC] bg-[#FAFAFB] px-3.5 py-2 text-sm text-[#2B2C2E] placeholder:text-[#808285] focus:border-[#3D3E40] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#FFCC00]/50 disabled:opacity-60"
            />
            <button
              type="submit"
              disabled={sending || !input.trim()}
              aria-label="Send message"
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#3D3E40] text-[#FFCC00] transition-colors hover:bg-[#2B2C2E] disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Send className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
