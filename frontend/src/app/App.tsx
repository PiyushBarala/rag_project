import { useState, useEffect } from 'react';
import { Toaster } from 'sonner';
import { MessageSquare, Upload, FlaskConical, Database, Zap, Activity } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { ChatWindow } from './components/ChatWindow';
import { IngestPanel } from './components/IngestPanel';
import { EvalPanel } from './components/EvalPanel';

type Tab = 'chat' | 'ingest' | 'eval';

const NAV_ITEMS: { id: Tab; label: string; sublabel: string; icon: React.ReactNode }[] = [
  { id: 'chat', label: 'Research', sublabel: 'Query & Cite', icon: <MessageSquare size={18} /> },
  { id: 'ingest', label: 'Ingest', sublabel: 'Add Documents', icon: <Upload size={18} /> },
  { id: 'eval', label: 'Evaluate', sublabel: 'Test Quality', icon: <FlaskConical size={18} /> },
];

export default function App() {
  const [tab, setTab] = useState<Tab>('chat');
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const interval = setInterval(() => setTime(new Date()), 60000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="size-full flex" style={{ background: '#0a0a0a', fontFamily: 'Inter, sans-serif' }}>
      <Toaster
        theme="dark"
        position="top-center"
        toastOptions={{
          style: {
            background: '#141414',
            border: '1px solid rgba(255,255,255,0.06)',
            color: '#d4d4d4',
            fontFamily: 'Inter, sans-serif',
            borderRadius: '12px',
            boxShadow: '0 8px 32px rgba(0,0,0,0.4)',
          },
        }}
      />

      <aside className="w-[220px] shrink-0 flex flex-col border-r border-white/[0.04] bg-[#0d0d0d]">
        <div className="px-5 pt-6 pb-5">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[#00E5A0]/10 flex items-center justify-center">
              <Database size={16} className="text-[#00E5A0]" />
            </div>
            <div>
              <div className="text-[13px] text-white/90 tracking-[-0.01em]" style={{ fontFamily: 'JetBrains Mono, monospace' }}>
                RAG System
              </div>
              <div className="text-[10px] text-white/20 tracking-wide uppercase" style={{ fontFamily: 'JetBrains Mono, monospace' }}>
                v1.0 · local
              </div>
            </div>
          </div>
        </div>

        <nav className="flex-1 px-3 space-y-0.5">
          {NAV_ITEMS.map((item) => {
            const isActive = tab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setTab(item.id)}
                className="relative w-full text-left rounded-lg px-3 py-2.5 transition-all duration-150 group"
                style={{
                  background: isActive ? 'rgba(0,229,160,0.06)' : 'transparent',
                }}
              >
                {isActive && (
                  <motion.div
                    layoutId="nav-indicator"
                    className="absolute left-0 top-1/2 -translate-y-1/2 w-[3px] h-5 rounded-r-full bg-[#00E5A0]"
                    transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                  />
                )}
                <div className="flex items-center gap-2.5">
                  <span
                    className="transition-colors duration-150"
                    style={{ color: isActive ? '#00E5A0' : 'rgba(255,255,255,0.25)' }}
                  >
                    {item.icon}
                  </span>
                  <div>
                    <div
                      className="text-[13px] transition-colors duration-150"
                      style={{ color: isActive ? '#e8e8e8' : 'rgba(255,255,255,0.45)' }}
                    >
                      {item.label}
                    </div>
                    <div
                      className="text-[10px] transition-colors duration-150"
                      style={{ color: isActive ? 'rgba(255,255,255,0.3)' : 'rgba(255,255,255,0.15)' }}
                    >
                      {item.sublabel}
                    </div>
                  </div>
                </div>
              </button>
            );
          })}
        </nav>

        <div className="px-4 py-4 border-t border-white/[0.04]">
          <div className="flex items-center gap-2 mb-3">
            <div className="w-1.5 h-1.5 rounded-full bg-[#00E5A0] animate-pulse" />
            <span className="text-[10px] text-white/30" style={{ fontFamily: 'JetBrains Mono, monospace' }}>
              System Online
            </span>
          </div>
          <div className="space-y-1.5">
            <div className="flex items-center gap-1.5 text-[10px] text-white/15" style={{ fontFamily: 'JetBrains Mono, monospace' }}>
              <Zap size={9} />
              <span>Groq · llama-3.3-70b</span>
            </div>
            <div className="flex items-center gap-1.5 text-[10px] text-white/15" style={{ fontFamily: 'JetBrains Mono, monospace' }}>
              <Activity size={9} />
              <span>pgvector · cosine</span>
            </div>
          </div>
        </div>
      </aside>

      <main className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Top bar */}
        <div className="h-12 shrink-0 flex items-center justify-between px-6 border-b border-white/[0.04]">
          <div className="text-[11px] text-white/20" style={{ fontFamily: 'JetBrains Mono, monospace' }}>
            {NAV_ITEMS.find(n => n.id === tab)?.label} → {NAV_ITEMS.find(n => n.id === tab)?.sublabel}
          </div>
          <div className="text-[11px] text-white/15" style={{ fontFamily: 'JetBrains Mono, monospace' }}>
            {time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </div>
        </div>

        <div className="flex-1 overflow-hidden">
          <AnimatePresence mode="wait">
            <motion.div
              key={tab}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2, ease: 'easeOut' }}
              className="size-full"
            >
              {tab === 'chat' && <ChatWindow />}
              {tab === 'ingest' && <IngestPanel />}
              {tab === 'eval' && <EvalPanel />}
            </motion.div>
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
}
