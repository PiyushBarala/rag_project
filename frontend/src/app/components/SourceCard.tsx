import { ExternalLink, FileText } from 'lucide-react';

interface Source {
  title: string;
  url: string | null;
  similarity: number;
  textPreview?: string;
}

export function SourceCard({ source, index }: { source: Source; index: number }) {
  const pct = Math.round(source.similarity * 100);
  const isHigh = pct >= 70;

  return (
    <div className="group bg-white/[0.02] border border-white/[0.04] rounded-xl p-3.5 hover:border-white/[0.08] hover:bg-white/[0.03] transition-all duration-200 cursor-default">
      <div className="flex items-start gap-2.5">
        <div className="w-5 h-5 rounded-md bg-white/[0.04] flex items-center justify-center shrink-0 mt-0.5">
          <span className="text-[9px] text-white/25" style={{ fontFamily: 'JetBrains Mono, monospace' }}>{index}</span>
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <span className="text-[12px] text-white/60 truncate block flex-1">{source.title}</span>
            <span
              className="text-[10px] px-1.5 py-0.5 rounded-md shrink-0"
              style={{
                fontFamily: 'JetBrains Mono, monospace',
                background: isHigh ? 'rgba(0,229,160,0.08)' : 'rgba(255,255,255,0.03)',
                color: isHigh ? '#00E5A0' : 'rgba(255,255,255,0.25)',
              }}
            >
              {pct}%
            </span>
          </div>
          {source.textPreview && (
            <p className="text-[10px] text-white/20 line-clamp-2 leading-relaxed" style={{ fontFamily: 'JetBrains Mono, monospace' }}>
              {source.textPreview}
            </p>
          )}
          {source.url && (
            <a
              href={source.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-[10px] text-[#00E5A0]/40 hover:text-[#00E5A0]/70 mt-1.5 transition-colors"
            >
              <ExternalLink size={9} />
              <span className="truncate max-w-[180px]">{source.url}</span>
            </a>
          )}
        </div>
      </div>
    </div>
  );
}
