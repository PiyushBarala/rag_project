import Groq from 'groq-sdk';
import type { RetrievedChunk, GeneratedAnswer } from '../types.js';
import 'dotenv/config';

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

export async function generateAnswer(
  query: string,
  chunks: RetrievedChunk[]
): Promise<GeneratedAnswer> {
  if (chunks.length === 0) {
    return {
      answer: "I couldn't find relevant information in the knowledge base to answer this question.",
      sources: [],
    };
  }

  const context = chunks
    .map((chunk, i) => `[Source ${i + 1}: ${chunk.title}]\n${chunk.chunkText}`)
    .join('\n\n---\n\n');

  const systemPrompt = `You are a precise research assistant. Answer questions using ONLY the provided context chunks.

Rules:
- Answer only from the context. Do not use outside knowledge.
- Cite sources inline using [Source N] notation.
- If the context doesn't contain enough information, say so clearly.
- Be concise but complete. Use bullet points for multi-part answers.
- Never make up information.`;

  const userMessage = `Context:\n${context}\n\n---\n\nQuestion: ${query}`;

  const completion = await groq.chat.completions.create({
    model: 'llama-3.3-70b-versatile',
    messages: [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userMessage },
    ],
    temperature: 0.1,
    max_tokens: 1024,
  });

  const answer = completion.choices[0].message.content || 'No answer generated.';

  const seen = new Set<string>();
  const sources = chunks
    .filter((c) => {
      const key = c.title;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    })
    .map((c) => ({ title: c.title, url: c.sourceUrl, similarity: c.similarity }));

  return { answer, sources };
}
