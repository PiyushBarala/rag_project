import { useState } from 'react';
import { Upload, ChevronDown, ChevronUp, Loader2, FileText, Link2, Settings2 } from 'lucide-react';
import { toast } from 'sonner';
import { motion, AnimatePresence } from 'motion/react';
import { ingestDocument } from '../lib/api';

export function IngestPanel() {
  const [title, setTitle] = useState('');
  const [sourceUrl, setSourceUrl] = useState('');
  const [content, setContent] = useState('');
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [chunkSize, setChunkSize] = useState(400);
  const [chunkOverlap, setChunkOverlap] = useState(80);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) {
      toast.error('Title and content are required');
      return;
    }
    setLoading(true);
    try {
      const result = await ingestDocument({
        title: title.trim(),
        content: content.trim(),
        sourceUrl: sourceUrl.trim() || undefined,
        chunkSize,
        chunkOverlap,
      });
      toast.success(result.message || `Ingested "${title}" into ${result.chunksCreated} chunks`);
      setTitle('');
      setSourceUrl('');
      setContent('');
    } catch (err: any) {
      toast.error(err.message || 'Ingestion failed. Is the backend running?');
    } finally {
      setLoading(false);
    }
  };

  const wordCount = content.trim().split(/\s+/).filter(Boolean).length;
  const estChunks = content.trim() ? Math.max(1, Math.ceil(wordCount / (chunkSize * 0.75))) : 0;

  return (
    <div className="h-full overflow-y-auto">
      <div className="max-w-[600px] mx-auto px-6 py-8">
        {/* Header */}
        <div className="mb-8">
          <h2 className="text-[18px] text-white/80 mb-1.5 tracking-[-0.01em]">
            Ingest Document
          </h2>
          <p className="text-[13px] text-white/25">
            Add documents to the knowledge base. Content will be chunked, embedded, and stored in pgvector.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Title */}
          <div>
            <label className="flex items-center gap-1.5 text-[12px] text-white/35 mb-2 uppercase tracking-[0.06em]">
              <FileText size={11} />
              Title
            </label>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. RAG Architecture Paper"
              className="w-full bg-white/[0.03] border border-white/[0.06] rounded-xl py-3 px-4 text-[14px] text-white/80 placeholder-white/15 focus:outline-none focus:border-[#00E5A0]/25 transition-all duration-200"
              style={{ fontFamily: 'Inter, sans-serif' }}
            />
          </div>

          {/* URL */}
          <div>
            <label className="flex items-center gap-1.5 text-[12px] text-white/35 mb-2 uppercase tracking-[0.06em]">
              <Link2 size={11} />
              Source URL
              <span className="text-white/15 normal-case tracking-normal">(optional)</span>
            </label>
            <input
              value={sourceUrl}
              onChange={(e) => setSourceUrl(e.target.value)}
              placeholder="https://..."
              className="w-full bg-white/[0.03] border border-white/[0.06] rounded-xl py-3 px-4 text-[14px] text-white/80 placeholder-white/15 focus:outline-none focus:border-[#00E5A0]/25 transition-all duration-200"
              style={{ fontFamily: 'Inter, sans-serif' }}
            />
          </div>

          {/* Content */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="flex items-center gap-1.5 text-[12px] text-white/35 uppercase tracking-[0.06em]">
                Content
              </label>
              {content.trim() && (
                <span className="text-[10px] text-white/15" style={{ fontFamily: 'JetBrains Mono, monospace' }}>
                  {wordCount.toLocaleString()} words · ~{estChunks} chunks
                </span>
              )}
            </div>
            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Paste your document content here..."
              rows={14}
              className="w-full bg-white/[0.03] border border-white/[0.06] rounded-xl py-3.5 px-4 text-[13px] text-white/55 placeholder-white/12 focus:outline-none focus:border-[#00E5A0]/25 resize-y transition-all duration-200"
              style={{ fontFamily: 'JetBrains Mono, monospace', lineHeight: '1.7' }}
            />
          </div>

          {/* Advanced toggle */}
          <button
            type="button"
            onClick={() => setShowAdvanced(!showAdvanced)}
            className="flex items-center gap-1.5 text-[12px] text-white/25 hover:text-white/45 transition-colors"
          >
            <Settings2 size={12} />
            <span>Chunking Parameters</span>
            {showAdvanced ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
          </button>

          <AnimatePresence>
            {showAdvanced && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="overflow-hidden"
              >
                <div className="bg-white/[0.02] border border-white/[0.04] rounded-xl p-5 space-y-5">
                  <div>
                    <div className="flex justify-between text-[12px] mb-3">
                      <span className="text-white/35">Chunk Size</span>
                      <span className="text-[#00E5A0]/60" style={{ fontFamily: 'JetBrains Mono, monospace' }}>{chunkSize} tokens</span>
                    </div>
                    <input
                      type="range"
                      min={100}
                      max={800}
                      step={50}
                      value={chunkSize}
                      onChange={(e) => setChunkSize(Number(e.target.value))}
                      className="w-full accent-[#00E5A0] h-1"
                    />
                    <div className="flex justify-between text-[9px] text-white/10 mt-1" style={{ fontFamily: 'JetBrains Mono, monospace' }}>
                      <span>100</span>
                      <span>800</span>
                    </div>
                  </div>
                  <div>
                    <div className="flex justify-between text-[12px] mb-3">
                      <span className="text-white/35">Overlap</span>
                      <span className="text-[#00E5A0]/60" style={{ fontFamily: 'JetBrains Mono, monospace' }}>{chunkOverlap} tokens</span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={200}
                      step={10}
                      value={chunkOverlap}
                      onChange={(e) => setChunkOverlap(Number(e.target.value))}
                      className="w-full accent-[#00E5A0] h-1"
                    />
                    <div className="flex justify-between text-[9px] text-white/10 mt-1" style={{ fontFamily: 'JetBrains Mono, monospace' }}>
                      <span>0</span>
                      <span>200</span>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Submit */}
          <button
            type="submit"
            disabled={loading || !title.trim() || !content.trim()}
            className="flex items-center justify-center gap-2.5 w-full rounded-xl py-3.5 text-[14px] transition-all duration-200 disabled:opacity-30"
            style={{
              background: 'linear-gradient(135deg, #00E5A0, #00C98A)',
              color: '#0a0a0a',
            }}
          >
            {loading ? <Loader2 size={16} className="animate-spin" /> : <Upload size={16} />}
            {loading ? 'Processing...' : 'Ingest Document'}
          </button>
        </form>
      </div>
    </div>
  );
}
