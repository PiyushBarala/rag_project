export interface Chunk {
  text: string;
  index: number;
  tokenCount: number;
}

export interface ChunkingOptions {
  chunkSize: number;
  chunkOverlap: number;
}

export interface RetrievedChunk {
  id: string;
  chunkText: string;
  similarity: number;
  sourceUrl: string | null;
  title: string;
  chunkIndex: number;
}

export interface RetrievalOptions {
  matchCount?: number;
  matchThreshold?: number;
}

export interface GeneratedAnswer {
  answer: string;
  sources: { title: string; url: string | null; similarity: number }[];
}

export interface IngestRequest {
  title: string;
  sourceUrl?: string;
  content: string;
  chunkSize?: number;
  chunkOverlap?: number;
}

export interface QueryRequest {
  question: string;
  matchCount?: number;
  matchThreshold?: number;
}

export interface EvalQuestion {
  id: number;
  question: string;
  expected_keywords: string[];
}

export interface EvalResult {
  id: number;
  question: string;
  answer: string;
  passed: boolean;
  matchedKeywords: string[];
  chunksUsed: number;
}
