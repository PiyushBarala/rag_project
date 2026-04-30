import 'dotenv/config';
import { serve } from '@hono/node-server';
import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { logger } from 'hono/logger';
import ingest from './routes/ingest.js';
import query from './routes/query.js';
import eval_ from './routes/eval.js';

const app = new Hono();

app.use('*', logger());
app.use(
  '*',
  cors({
    origin: process.env.FRONTEND_URL || 'http://localhost:5173',
    allowMethods: ['GET', 'POST', 'OPTIONS'],
    allowHeaders: ['Content-Type'],
  })
);

app.get('/health', (c) => c.json({ status: 'ok', timestamp: new Date().toISOString() }));
app.route('/ingest', ingest);
app.route('/query', query);
app.route('/eval', eval_);

const port = Number(process.env.PORT) || 3001;

console.log(`\n🚀 RAG Backend running on http://localhost:${port}`);
console.log(`   POST /ingest  — chunk + embed + store`);
console.log(`   POST /query   — retrieve + generate`);
console.log(`   POST /eval    — run eval harness`);
console.log(`   GET  /health  — health check\n`);

serve({ fetch: app.fetch, port });
