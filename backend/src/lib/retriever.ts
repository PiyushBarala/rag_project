import { supabase } from './supabase.js';
import { embedText } from './embedder.js';
import type { RetrievedChunk, RetrievalOptions } from '../types.js';

export async function retrieveChunks(
  query: string,
  options: RetrievalOptions = {}
): Promise<RetrievedChunk[]> {
  const { matchCount = 5, matchThreshold = 0.5 } = options;

  const queryEmbedding = await embedText(query);
  
  const { data, error } = await supabase.rpc('match_chunks', {
    query_embedding: queryEmbedding,
    match_threshold: matchThreshold,
    match_count: matchCount,
  });

  if (error) throw new Error(`Retrieval failed: ${error.message}`);
  if (!data || data.length === 0) return [];

  return data.map((row: any) => ({
    id: row.id,
    chunkText: row.chunk_text,
    similarity: row.similarity,
    sourceUrl: row.source_url,
    title: row.title,
    chunkIndex: row.chunk_index,
  }));
}
