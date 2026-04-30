import { Hono } from 'hono';
import { supabase } from '../lib/supabase.js';
import { chunkText } from '../lib/chunker.js';
import { embedBatch } from '../lib/embedder.js';

const ingest = new Hono();

ingest.post('/', async (c) => {
  try {
    const body = await c.req.json();
    const { title, sourceUrl, content, chunkSize = 400, chunkOverlap = 80 } = body;

    if (!title || !content) {
      return c.json({ error: 'title and content are required' }, 400);
    }

    // 1. Insert document record
    const { data: doc, error: docError } = await supabase
      .from('documents')
      .insert({ title, source_url: sourceUrl || null })
      .select()
      .single();

    if (docError) throw docError;

    const chunks = chunkText(content, { chunkSize, chunkOverlap });

    const texts = chunks.map((c) => c.text);
    const embeddings = await embedBatch(texts);

    const chunkRecords = chunks.map((chunk, i) => ({
      document_id: doc.id,
      chunk_text: chunk.text,
      chunk_index: chunk.index,
      embedding: embeddings[i],
      token_count: chunk.tokenCount,
    }));

    const { error: chunksError } = await supabase.from('chunks').insert(chunkRecords);

    if (chunksError) throw chunksError;

    return c.json({
      success: true,
      documentId: doc.id,
      chunksCreated: chunks.length,
      message: `Ingested "${title}" into ${chunks.length} chunks`,
    });
  } catch (err: any) {
    console.error('Ingest error:', err);
    return c.json({ error: err.message }, 500);
  }
});

export default ingest;
