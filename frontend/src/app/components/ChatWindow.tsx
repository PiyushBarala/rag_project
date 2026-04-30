import { useState, useEffect, useRef } from 'react';
import { Search, Loader2, RefreshCcw, ArrowRight, Sparkles, BookOpen, Clock } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { SourceCard } from './SourceCard';
import { queryRAG } from '../lib/api';

interface Source {
  title: string;
  url: string | null;
  similarity: number;
  textPreview?: string;
}

interface Message {
  id: number;
  question: string;
  answer: string;
  sources: Source[];
  chunksUsed: number;
  timestamp: number;
}

const STORAGE_KEY = 'rag-chat-history';

const SUGGESTIONS = [
  'What is Retrieval-Augmented Generation?',
  'How does pgvector perform similarity search?',
  'What are the best practices for chunking documents?',
];

export function ChatWindow() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) setMessages(JSON.parse(stored));
    } catch {}
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(messages));
    } catch {}
  }, [messages]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, loading]);

  const handleSubmit = async (question?: string) => {
    const q = (question || input).trim();
    if (!q || loading) return;
    setInput('');
    setLoading(true);
    setError(null);
    try {
      const result = await queryRAG(q);
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now(),
          question: q,
          answer: result.answer,
          sources: result.sources.map((s: any) => ({ ...s, textPreview: undefined })),
          chunksUsed: result.chunksUsed,
          timestamp: Date.now(),
        },
      ]);
    } catch (err: any) {
      setError(err.message || 'Failed to query. Is the backend running?');
    } finally {
      setLoading(false);
    }
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleSubmit();
  };

  const handleStartNew = () => {
    if (messages.length === 0) return;
    if (window.confirm('Clear all research history? This cannot be undone.')) {
      setMessages([]);
      localStorage.removeItem(STORAGE_KEY);
    }
  };

  const isEmpty = messages.length === 0 && !loading;

  return (
    <div className="flex flex-col h-full">
      {/* Header row */}
      {messages.length > 0 && (
        <div className="shrink-0 flex items-center justify-between px-8 pt-5 pb-2">
          <div className="flex items-center gap-2">
            <Clock size={12} className="text-white/20" />
            <span className="text-[11px] text-white/25" style={{ fontFamily: 'JetBrains Mono, monospace' }}>
              {messages.length} {messages.length === 1 ? 'query' : 'queries'} · cached locally
            </span>
          </div>
          <button
            onClick={handleStartNew}
            className="flex items-center gap-1.5 px-3 py-1.5 text-[11px] rounded-lg text-white/30 hover:text-white/60 hover:bg-white/[0.03] transition-all duration-150"
            style={{ fontFamily: 'JetBrains Mono, monospace' }}
          >
            <RefreshCcw size={11} />
            New Session
          </button>
        </div>
      )}

      {/* Empty state — centered search */}
      {isEmpty && (
        <div className="flex-1 flex flex-col items-center justify-center px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: 'easeOut' }}
            className="w-full max-w-[640px] text-center"
          >
            <div className="mb-8">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#00E5A0]/15 to-[#00E5A0]/5 flex items-center justify-center mx-auto mb-5 border border-[#00E5A0]/10">
                <Sparkles size={20} className="text-[#00E5A0]/70" />
              </div>
              <h2 className="text-[22px] text-white/80 mb-2 tracking-[-0.02em]">
                What would you like to research?
              </h2>
              <p className="text-[13px] text-white/25 max-w-md mx-auto">
                Ask questions about your ingested documents. Answers are generated from retrieved context with source citations.
              </p>
            </div>

            {/* Search input */}
            <form onSubmit={handleFormSubmit} className="mb-8">
              <div className="relative group">
                <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-white/15 group-focus-within:text-[#00E5A0]/50 transition-colors" size={18} />
                <input
                  ref={inputRef}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Ask anything..."
                  className="w-full bg-white/[0.03] border border-white/[0.06] rounded-2xl py-4 pl-13 pr-14 text-[15px] text-white/90 placeholder-white/20 focus:outline-none focus:border-[#00E5A0]/30 focus:bg-white/[0.04] transition-all duration-200"
                  style={{ fontFamily: 'Inter, sans-serif' }}
                />
                <button
                  type="submit"
                  disabled={!input.trim()}
                  className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-xl bg-[#00E5A0]/10 flex items-center justify-center text-[#00E5A0] disabled:opacity-20 hover:bg-[#00E5A0]/20 transition-all"
                >
                  <ArrowRight size={16} />
                </button>
              </div>
            </form>

            {/* Suggestions */}
            <div className="flex flex-wrap items-center justify-center gap-2">
              {SUGGESTIONS.map((s) => (
                <button
                  key={s}
                  onClick={() => handleSubmit(s)}
                  className="text-[12px] text-white/30 hover:text-white/60 bg-white/[0.02] hover:bg-white/[0.05] border border-white/[0.04] hover:border-white/[0.08] rounded-full px-4 py-2 transition-all duration-200"
                >
                  {s}
                </button>
              ))}
            </div>

            {error && (
              <div className="mt-6 text-[12px] text-red-400/80 bg-red-400/5 border border-red-400/10 px-4 py-2.5 rounded-xl">
                {error}
              </div>
            )}
          </motion.div>
        </div>
      )}

      {/* Messages view */}
      {!isEmpty && (
        <>
          {/* Scrollable messages */}
          <div ref={scrollRef} className="flex-1 overflow-y-auto px-8 py-4 space-y-0">
            <AnimatePresence>
              {messages.map((msg, idx) => (
                <motion.div
                  key={msg.id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: idx === messages.length - 1 ? 0.1 : 0 }}
                  className="py-6 first:pt-2"
                  style={{ borderBottom: idx < messages.length - 1 ? '1px solid rgba(255,255,255,0.03)' : 'none' }}
                >
                  {/* Question */}
                  <div className="flex items-start gap-3 mb-5">
                    <div className="w-6 h-6 rounded-full bg-[#00E5A0]/10 flex items-center justify-center shrink-0 mt-0.5">
                      <Search size={12} className="text-[#00E5A0]/60" />
                    </div>
                    <p className="text-[15px] text-white/80 pt-0.5">{msg.question}</p>
                  </div>

                  {/* Answer */}
                  <div className="flex items-start gap-3">
                    <div className="w-6 h-6 rounded-full bg-white/[0.04] flex items-center justify-center shrink-0 mt-0.5">
                      <Sparkles size={12} className="text-white/30" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div
                        className="text-[13px] text-white/55 leading-[1.8] whitespace-pre-wrap"
                        style={{ fontFamily: 'JetBrains Mono, monospace' }}
                      >
                        {msg.answer}
                      </div>
                      <div className="flex items-center gap-3 mt-3">
                        <span className="text-[10px] text-white/15" style={{ fontFamily: 'JetBrains Mono, monospace' }}>
                          {msg.chunksUsed} chunks retrieved
                        </span>
                        <span className="text-[10px] text-white/10">·</span>
                        <span className="text-[10px] text-white/15" style={{ fontFamily: 'JetBrains Mono, monospace' }}>
                          {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>

                      {/* Sources */}
                      {msg.sources.length > 0 && (
                        <div className="mt-4">
                          <div className="flex items-center gap-1.5 mb-3">
                            <BookOpen size={11} className="text-white/15" />
                            <span className="text-[10px] text-white/20 uppercase tracking-[0.08em]" style={{ fontFamily: 'Inter, sans-serif' }}>
                              Sources
                            </span>
                          </div>
                          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                            {msg.sources.map((s, i) => (
                              <SourceCard key={i} source={s} index={i + 1} />
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>

            {loading && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex items-start gap-3 py-6"
              >
                <div className="w-6 h-6 rounded-full bg-white/[0.04] flex items-center justify-center shrink-0">
                  <Sparkles size={12} className="text-white/30" />
                </div>
                <div className="flex items-center gap-2.5 pt-1">
                  <div className="flex gap-1">
                    {[0, 1, 2].map((i) => (
                      <motion.div
                        key={i}
                        className="w-1.5 h-1.5 rounded-full bg-[#00E5A0]/40"
                        animate={{ opacity: [0.3, 1, 0.3] }}
                        transition={{ duration: 1, repeat: Infinity, delay: i * 0.15 }}
                      />
                    ))}
                  </div>
                  <span className="text-[11px] text-white/20" style={{ fontFamily: 'JetBrains Mono, monospace' }}>
                    Searching & generating...
                  </span>
                </div>
              </motion.div>
            )}
          </div>

          {/* Bottom input */}
          <div className="shrink-0 px-8 pb-5 pt-3 border-t border-white/[0.03]">
            <form onSubmit={handleFormSubmit}>
              <div className="relative group">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-white/15 group-focus-within:text-[#00E5A0]/40 transition-colors" size={16} />
                <input
                  ref={inputRef}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Ask a follow-up..."
                  className="w-full bg-white/[0.02] border border-white/[0.05] rounded-xl py-3 pl-11 pr-12 text-[14px] text-white/80 placeholder-white/15 focus:outline-none focus:border-[#00E5A0]/25 transition-all duration-200"
                  style={{ fontFamily: 'Inter, sans-serif' }}
                />
                <button
                  type="submit"
                  disabled={!input.trim() || loading}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-lg bg-[#00E5A0]/10 flex items-center justify-center text-[#00E5A0] disabled:opacity-15 hover:bg-[#00E5A0]/20 transition-all"
                >
                  {loading ? <Loader2 size={14} className="animate-spin" /> : <ArrowRight size={14} />}
                </button>
              </div>
            </form>
            {error && (
              <p className="text-[11px] text-red-400/60 mt-2 pl-1">{error}</p>
            )}
          </div>
        </>
      )}
    </div>
  );
}
