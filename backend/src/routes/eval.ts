import { Hono } from 'hono';
import { retrieveChunks } from '../lib/retriever.js';
import { generateAnswer } from '../lib/generator.js';
import type { EvalResult } from '../types.js';

const eval_ = new Hono();

eval_.post('/', async (c) => {
  try {
    const body = await c.req.json();
    const { questions } = body;

    if (!questions || !Array.isArray(questions)) {
      return c.json({ error: 'questions array is required' }, 400);
    }

    const results: EvalResult[] = [];

    for (const q of questions) {
      const chunks = await retrieveChunks(q.question, { matchCount: 5, matchThreshold: 0.45 });
      const generated = await generateAnswer(q.question, chunks);
      const answerLower = generated.answer.toLowerCase();

      const matchedKeywords = q.expected_keywords.filter((kw: string) =>
        answerLower.includes(kw.toLowerCase())
      );

      results.push({
        id: q.id,
        question: q.question,
        answer: generated.answer,
        passed: matchedKeywords.length >= Math.ceil(q.expected_keywords.length * 0.6),
        matchedKeywords,
        chunksUsed: chunks.length,
      });
    }

    const passed = results.filter((r) => r.passed).length;

    return c.json({
      results,
      summary: {
        total: results.length,
        passed,
        accuracy: Math.round((passed / results.length) * 100),
      },
    });
  } catch (err: any) {
    console.error('Eval error:', err);
    return c.json({ error: err.message }, 500);
  }
});

export default eval_;
