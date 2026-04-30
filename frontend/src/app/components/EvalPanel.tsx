import { useState } from 'react';
import { Play, Loader2, CheckCircle2, XCircle, BarChart3, Target, Zap } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { runEval as runEvalAPI } from '../lib/api';

interface EvalResult {
  id: number;
  question: string;
  answer: string;
  passed: boolean;
  matchedKeywords: string[];
  chunksUsed: number;
}

const TEST_QUESTIONS = [
  { id: 1, question: 'What is Retrieval-Augmented Generation?', expected_keywords: ['retrieval', 'generation', 'augmented', 'knowledge'] },
  { id: 2, question: 'How does pgvector perform similarity search?', expected_keywords: ['vector', 'cosine', 'hnsw', 'nearest neighbor'] },
  { id: 3, question: 'What embedding model is used?', expected_keywords: ['text-embedding-3-small', 'openai', '1536'] },
  { id: 4, question: 'What is the recommended chunk size for factual Q&A?', expected_keywords: ['200', '400', 'tokens', 'chunk'] },
  { id: 5, question: 'How does chunk overlap affect retrieval?', expected_keywords: ['overlap', 'context', 'boundary', 'continuity'] },
];

export function EvalPanel() {
  const [results, setResults] = useState<EvalResult[] | null>(null);
  const [summary, setSummary] = useState<{ total: number; passed: number; accuracy: number } | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const runEval = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await runEvalAPI(TEST_QUESTIONS);
      setResults(data.results);
      setSummary(data.summary);
    } catch (err: any) {
      setError(err.message || 'Eval failed. Is the backend running?');
    } finally {
      setLoading(false);
    }
  };

  const passed = summary?.passed ?? 0;
  const total = summary?.total ?? 0;
  const accuracy = total > 0 ? Math.round((passed / total) * 100) : 0;

  return (
    <div className="h-full overflow-y-auto">
      <div className="max-w-[900px] mx-auto px-6 py-8">
        {/* Header */}
        <div className="flex items-start justify-between mb-8">
          <div>
            <h2 className="text-[18px] text-white/80 mb-1.5 tracking-[-0.01em]">
              Evaluation Harness
            </h2>
            <p className="text-[13px] text-white/25">
              Run keyword-match evaluation against test questions to measure retrieval quality.
            </p>
            {error && (
              <p className="text-[12px] text-red-400/60 mt-2 bg-red-400/5 border border-red-400/10 px-3 py-1.5 rounded-lg inline-block">{error}</p>
            )}
          </div>
          <button
            onClick={runEval}
            disabled={loading}
            className="flex items-center gap-2 rounded-xl px-5 py-2.5 text-[13px] transition-all duration-200 disabled:opacity-40 shrink-0"
            style={{
              background: loading ? 'rgba(255,255,255,0.04)' : 'linear-gradient(135deg, #00E5A0, #00C98A)',
              color: loading ? 'rgba(255,255,255,0.5)' : '#0a0a0a',
            }}
          >
            {loading ? <Loader2 size={14} className="animate-spin" /> : <Play size={14} />}
            {loading ? 'Running...' : 'Run Evaluation'}
          </button>
        </div>

        <AnimatePresence mode="wait">
          {results ? (
            <motion.div
              key="results"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
              className="space-y-6"
            >
              {/* Stats row */}
              <div className="grid grid-cols-3 gap-3">
                <div className="bg-white/[0.02] border border-white/[0.04] rounded-xl p-4">
                  <div className="flex items-center gap-2 mb-3">
                    <Target size={13} className="text-[#00E5A0]/50" />
                    <span className="text-[10px] text-white/20 uppercase tracking-[0.06em]">Accuracy</span>
                  </div>
                  <div className="text-[28px] text-white/80 tracking-tight" style={{ fontFamily: 'JetBrains Mono, monospace' }}>
                    {accuracy}
                    <span className="text-[14px] text-white/20">%</span>
                  </div>
                </div>
                <div className="bg-white/[0.02] border border-white/[0.04] rounded-xl p-4">
                  <div className="flex items-center gap-2 mb-3">
                    <CheckCircle2 size={13} className="text-[#00E5A0]/50" />
                    <span className="text-[10px] text-white/20 uppercase tracking-[0.06em]">Passed</span>
                  </div>
                  <div className="text-[28px] text-white/80 tracking-tight" style={{ fontFamily: 'JetBrains Mono, monospace' }}>
                    {passed}
                    <span className="text-[14px] text-white/20">/{total}</span>
                  </div>
                </div>
                <div className="bg-white/[0.02] border border-white/[0.04] rounded-xl p-4">
                  <div className="flex items-center gap-2 mb-3">
                    <Zap size={13} className="text-[#00E5A0]/50" />
                    <span className="text-[10px] text-white/20 uppercase tracking-[0.06em]">Threshold</span>
                  </div>
                  <div className="text-[28px] text-white/80 tracking-tight" style={{ fontFamily: 'JetBrains Mono, monospace' }}>
                    60
                    <span className="text-[14px] text-white/20">%</span>
                  </div>
                </div>
              </div>

              {/* Progress bar */}
              <div className="bg-white/[0.02] border border-white/[0.04] rounded-xl p-4">
                <div className="flex items-center justify-between mb-2.5">
                  <span className="text-[10px] text-white/20 uppercase tracking-[0.06em]">Pass Rate</span>
                  <span className="text-[11px] text-white/30" style={{ fontFamily: 'JetBrains Mono, monospace' }}>{accuracy}%</span>
                </div>
                <div className="h-1.5 bg-white/[0.04] rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${accuracy}%` }}
                    transition={{ duration: 0.8, ease: 'easeOut', delay: 0.2 }}
                    className="h-full rounded-full"
                    style={{ background: 'linear-gradient(90deg, #00E5A0, #00C98A)' }}
                  />
                </div>
              </div>

              {/* Results table */}
              <div className="bg-white/[0.015] border border-white/[0.04] rounded-xl overflow-hidden">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-white/[0.04]">
                      <th className="text-left py-3 px-4 text-[10px] text-white/20 uppercase tracking-[0.06em]" style={{ fontFamily: 'Inter, sans-serif' }}>#</th>
                      <th className="text-left py-3 px-4 text-[10px] text-white/20 uppercase tracking-[0.06em]" style={{ fontFamily: 'Inter, sans-serif' }}>Question</th>
                      <th className="text-left py-3 px-4 text-[10px] text-white/20 uppercase tracking-[0.06em]" style={{ fontFamily: 'Inter, sans-serif' }}>Matched Keywords</th>
                      <th className="text-center py-3 px-4 text-[10px] text-white/20 uppercase tracking-[0.06em]" style={{ fontFamily: 'Inter, sans-serif' }}>Status</th>
                      <th className="text-center py-3 px-4 text-[10px] text-white/20 uppercase tracking-[0.06em]" style={{ fontFamily: 'Inter, sans-serif' }}>Chunks</th>
                    </tr>
                  </thead>
                  <tbody>
                    {results.map((r, idx) => (
                      <motion.tr
                        key={r.id}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: idx * 0.05 }}
                        className="border-b border-white/[0.02] last:border-0 hover:bg-white/[0.01] transition-colors"
                      >
                        <td className="py-3.5 px-4 text-[12px] text-white/15" style={{ fontFamily: 'JetBrains Mono, monospace' }}>{r.id}</td>
                        <td className="py-3.5 px-4 text-[12px] text-white/50 max-w-[280px] truncate">{r.question}</td>
                        <td className="py-3.5 px-4">
                          <div className="flex flex-wrap gap-1">
                            {r.matchedKeywords.map((k) => (
                              <span
                                key={k}
                                className="text-[10px] bg-[#00E5A0]/6 text-[#00E5A0]/60 px-2 py-0.5 rounded-md border border-[#00E5A0]/8"
                                style={{ fontFamily: 'JetBrains Mono, monospace' }}
                              >
                                {k}
                              </span>
                            ))}
                            {r.matchedKeywords.length === 0 && (
                              <span className="text-[10px] text-white/10">—</span>
                            )}
                          </div>
                        </td>
                        <td className="py-3.5 px-4 text-center">
                          {r.passed ? (
                            <CheckCircle2 size={16} className="text-[#00E5A0]/60 mx-auto" />
                          ) : (
                            <XCircle size={16} className="text-red-400/50 mx-auto" />
                          )}
                        </td>
                        <td className="py-3.5 px-4 text-center text-[12px] text-white/20" style={{ fontFamily: 'JetBrains Mono, monospace' }}>
                          {r.chunksUsed}
                        </td>
                      </motion.tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </motion.div>
          ) : !loading ? (
            <motion.div
              key="empty"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex flex-col items-center justify-center py-24"
            >
              <div className="w-14 h-14 rounded-2xl bg-white/[0.02] border border-white/[0.04] flex items-center justify-center mb-5">
                <BarChart3 size={22} className="text-white/15" />
              </div>
              <p className="text-[14px] text-white/30 mb-1">No evaluation data yet</p>
              <p className="text-[12px] text-white/15">Run an evaluation to test retrieval accuracy</p>
            </motion.div>
          ) : null}
        </AnimatePresence>
      </div>
    </div>
  );
}
