import { Hono } from 'hono';
import { retrieveChunks } from '../lib/retriever.js';
import { generateAnswer } from '../lib/generator.js';

const query = new Hono();

query.post('/', async (c) => {
  try {
    const body = await c.req.json();
    const { question, matchCount = 5, matchThreshold = 0.5 } = body;

    if (!question) {
      return c.json({ error: 'question is required' }, 400);
    }

    const chunks = await retrieveChunks(question, { matchCount, matchThreshold });

    const result = await generateAnswer(question, chunks);

    return c.json({
      question,
      answer: result.answer,
      sources: result.sources,
      chunksUsed: chunks.length,
      retrievedChunks: chunks.map((c) => ({
        text: c.chunkText.slice(0, 200) + '...',
        similarity: c.similarity,
        title: c.title,
      })),
    });
  } catch (err: any) {
    console.error('Query error:', err);
    return c.json({ error: err.message }, 500);
  }
});

export default query;
