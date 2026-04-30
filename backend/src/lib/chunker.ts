import type { Chunk, ChunkingOptions } from '../types.js';

export function chunkText(
  text: string,
  options: ChunkingOptions = { chunkSize: 400, chunkOverlap: 80 }
): Chunk[] {
  const words = text.split(/\s+/).filter(Boolean);
  const chunks: Chunk[] = [];

  // Approximate: 1 token ≈ 0.75 words
  const wordsPerChunk = Math.floor(options.chunkSize * 0.75);
  const overlapWords = Math.floor(options.chunkOverlap * 0.75);

  let i = 0;
  let index = 0;

  while (i < words.length) {
    const chunkWords = words.slice(i, i + wordsPerChunk);
    const chunkText = chunkWords.join(' ');

    chunks.push({
      text: chunkText,
      index,
      tokenCount: Math.floor(chunkWords.length / 0.75),
    });

    index++;
    i += wordsPerChunk - overlapWords;
  }

  return chunks;
}
