-- Run this SQL in your Supabase SQL editor before starting the backend
-- NOTE: Uses 384 dimensions (all-MiniLM-L6-v2 local model)

-- Enable vector extension
create extension if not exists vector;

-- Documents table (stores raw ingested docs)
create table documents (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  source_url text,
  created_at timestamp with time zone default now()
);

-- Chunks table (stores embedded chunks)
-- 384 dimensions for all-MiniLM-L6-v2 (free local model)
create table chunks (
  id uuid primary key default gen_random_uuid(),
  document_id uuid references documents(id) on delete cascade,
  chunk_text text not null,
  chunk_index integer not null,
  embedding vector(384),
  token_count integer,
  created_at timestamp with time zone default now()
);

-- Create HNSW index for fast approximate nearest neighbor search
create index on chunks using hnsw (embedding vector_cosine_ops);

-- Similarity search function
create or replace function match_chunks(
  query_embedding vector(384),
  match_threshold float,
  match_count int
)
returns table (
  id uuid,
  document_id uuid,
  chunk_text text,
  chunk_index int,
  similarity float,
  source_url text,
  title text
)
language sql stable
as $$
  select
    c.id,
    c.document_id,
    c.chunk_text,
    c.chunk_index,
    1 - (c.embedding <=> query_embedding) as similarity,
    d.source_url,
    d.title
  from chunks c
  join documents d on d.id = c.document_id
  where 1 - (c.embedding <=> query_embedding) > match_threshold
  order by c.embedding <=> query_embedding
  limit match_count;
$$;
