# RAG Backend API

A high-performance Node.js/TypeScript backend for Retrieval-Augmented Generation (RAG). Ingest documents, embed them with local models, store vectors in Supabase, and generate answers using the Groq API.

## Features

- 📚 **Document Ingestion** - Upload and process documents with configurable chunking
- 🧬 **Vector Embeddings** - Local embedding model (all-MiniLM-L6-v2) via Hugging Face
- 🗄️ **Vector Database** - Supabase with pgvector extension for semantic search
- 🤖 **LLM Integration** - Groq API for fast, intelligent answer generation
- 🔍 **Semantic Search** - Find relevant chunks based on question similarity
- 📊 **Evaluation Mode** - Built-in evaluation harness for testing
- ⚡ **Fast & Lightweight** - Hono framework with Node.js for quick response times

## Architecture

```
┌─────────────┐
│   Frontend  │
└──────┬──────┘
       │ HTTP
┌──────▼──────────────────────────────┐
│        Hono API Server (Node.js)     │
├──────────────────────────────────────┤
│  POST /ingest  → Chunk & Embed       │
│  POST /query   → Retrieve & Generate │
│  POST /eval    → Evaluate            │
│  GET  /health  → Health Check        │
└──────┬──────────────────────────────┬─┘
       │                              │
       │ pgvector queries             │ LLM API calls
       │                              │
┌──────▼──────────┐      ┌───────────▼──────────┐
│    Supabase     │      │   Groq API (fast)    │
│  - documents    │      │  - LLaMA 3.1         │
│  - chunks       │      │  - Fast inference    │
│  - embeddings   │      │  - Cost-effective    │
└─────────────────┘      └──────────────────────┘

Local Models:
- all-MiniLM-L6-v2 (384 dimensions)
- Auto-downloaded on first run
```

## Prerequisites

### Required Accounts & APIs

1. **Supabase** (Free tier works great!)
   - Create account at [supabase.com](https://supabase.com)
   - Create a new project
   - Get `SUPABASE_URL` and `SUPABASE_SERVICE_KEY`

2. **Groq API** (Free tier available)
   - Create account at [console.groq.com](https://console.groq.com)
   - Generate API key
   - Get `GROQ_API_KEY`

### System Requirements

- **Node.js** 18+
- **npm** or **yarn**
- **~2GB disk space** for local embedding model (~750MB)
- **Internet connection** for:
  - Downloading the embedding model (first run only)
  - API calls to Supabase and Groq

## Installation

### 1. Clone & Install Dependencies

```bash
cd backend
npm install
```

### 2. Set Up Supabase

#### a) Create Supabase Project

1. Go to [supabase.com](https://supabase.com) and sign up
2. Create a new project (free tier is fine)
3. Wait for project initialization (~2 minutes)
4. In project settings, find:
   - **API Keys** section
   - Copy `Project URL` → `SUPABASE_URL`
   - Copy `Service Role Key` → `SUPABASE_SERVICE_KEY` (keep this secret!)

#### b) Initialize Database Schema

1. In Supabase, go to **SQL Editor**
2. Open `backend/supabase-setup.sql` in your editor
3. Copy the entire SQL script
4. Paste into Supabase SQL Editor and run it
5. This creates:
   - `documents` table
   - `chunks` table with vector column (pgvector extension)
   - Indexes for fast similarity search

### 3. Set Up Groq API

1. Go to [console.groq.com](https://console.groq.com)
2. Sign in or create account
3. Navigate to **API Keys**
4. Create a new API key
5. Copy the key → `GROQ_API_KEY` (keep this secret!)

### 4. Create Environment File

Create `.env` in the `backend/` directory:

```bash
# Required: Supabase
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_SERVICE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...

# Required: Groq AI
GROQ_API_KEY=gsk_your_api_key_here...

# Optional: Server Configuration
PORT=3001
NODE_ENV=development
FRONTEND_URL=http://localhost:5173
```

**⚠️ Security**: Never commit `.env` to version control. Add `.env` to `.gitignore`.

### 5. Verify Configuration

```bash
npm run check-env
```

You should see:
```
✓ SUPABASE_URL: Set (https://your-project.supabase.co)
✓ SUPABASE_SERVICE_KEY: Set (length: 256)
✓ GROQ_API_KEY: Set (length: 48)
✅ All required environment variables are set!
```

## Running the Server

### Development Mode (with auto-reload)

```bash
npm run dev
```

Output:
```
🚀 RAG Backend running on http://localhost:3001
   POST /ingest  — chunk + embed + store
   POST /query   — retrieve + generate
   POST /eval    — run eval harness
   GET  /health  — health check
```

### Production Mode

```bash
npm run start
```

### First Run (Model Download)

On the first request, the embedding model (~750MB) will be downloaded:

```
Downloading: all-MiniLM-L6-v2 model...
[████████████████████] 100%
Model loaded successfully
```

This happens once and is cached for future runs.

## API Documentation

### Base URL
```
http://localhost:3001
```

### 1. Health Check
```http
GET /health
```

**Response**:
```json
{
  "status": "ok",
  "timestamp": "2024-04-17T10:30:00.000Z"
}
```

---

### 2. Ingest Document
```http
POST /ingest
Content-Type: application/json
```

**Request Body**:
```json
{
  "title": "My Document Title",
  "content": "Document text content...",
  "sourceUrl": "https://example.com/doc",
  "chunkSize": 400,
  "chunkOverlap": 80
}
```

**Parameters**:
| Field | Type | Required | Default | Description |
|-------|------|----------|---------|-------------|
| `title` | string | ✅ | - | Document title for reference |
| `content` | string | ✅ | - | Full document text to process |
| `sourceUrl` | string | - | null | Original source URL (for citations) |
| `chunkSize` | number | - | 400 | Words per chunk |
| `chunkOverlap` | number | - | 80 | Overlap between chunks |

**Response**:
```json
{
  "success": true,
  "documentId": "550e8400-e29b-41d4-a716-446655440000",
  "chunksCreated": 5,
  "message": "Ingested \"My Document Title\" into 5 chunks"
}
```

**cURL Example**:
```bash
curl -X POST http://localhost:3001/ingest \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Getting Started with Node.js",
    "content": "Node.js is a JavaScript runtime built on Chromes V8 JavaScript engine...",
    "sourceUrl": "https://nodejs.org/"
  }'
```

---

### 3. Query Documents
```http
POST /query
Content-Type: application/json
```

**Request Body**:
```json
{
  "question": "What is Node.js?",
  "matchCount": 3,
  "matchThreshold": 0.5
}
```

**Parameters**:
| Field | Type | Required | Default | Description |
|-------|------|----------|---------|-------------|
| `question` | string | ✅ | - | Question to ask |
| `matchCount` | number | - | 3 | Number of relevant chunks to retrieve |
| `matchThreshold` | number | - | 0.5 | Minimum similarity score (0-1) |

**Response**:
```json
{
  "answer": "Node.js is a JavaScript runtime built on Chrome's V8 JavaScript engine. It allows developers to use JavaScript for server-side programming.",
  "sources": [
    {
      "title": "Getting Started with Node.js",
      "url": "https://nodejs.org/",
      "similarity": 0.92
    },
    {
      "title": "Node.js Architecture",
      "url": null,
      "similarity": 0.87
    }
  ]
}
```

**cURL Example**:
```bash
curl -X POST http://localhost:3001/query \
  -H "Content-Type: application/json" \
  -d '{
    "question": "What is Node.js?",
    "matchCount": 5
  }'
```

---

### 4. Run Evaluation
```http
POST /eval
Content-Type: application/json
```

**Request Body**:
```json
{
  "verbose": true
}
```

**Parameters**:
| Field | Type | Required | Default | Description |
|-------|------|----------|---------|-------------|
| `verbose` | boolean | - | false | Show detailed results |

**Response**:
```json
{
  "totalQuestions": 3,
  "passedQuestions": 2,
  "failedQuestions": 1,
  "accuracy": 0.67,
  "results": [
    {
      "id": 1,
      "question": "What is RAG?",
      "answer": "RAG is Retrieval-Augmented Generation...",
      "found_keywords": ["RAG", "retrieval"],
      "missing_keywords": [],
      "passed": true
    }
  ]
}
```

---

## Project Structure

```
backend/
├── src/
│   ├── index.ts              # Main server entry point
│   ├── types.ts              # TypeScript interfaces
│   ├── check-env.ts          # Environment validation
│   ├── download-model.ts     # Embedding model downloader
│   ├── lib/
│   │   ├── chunker.ts        # Text chunking logic
│   │   ├── embedder.ts       # Embedding generation (Hugging Face)
│   │   ├── generator.ts      # Answer generation (Groq API)
│   │   ├── retriever.ts      # Vector similarity search
│   │   └── supabase.ts       # Supabase client setup
│   └── routes/
│       ├── ingest.ts         # POST /ingest handler
│       ├── query.ts          # POST /query handler
│       └── eval.ts           # POST /eval handler
├── eval/
│   └── questions.json        # Evaluation questions
├── .env                       # Environment variables (create this)
├── supabase-setup.sql        # Database schema
├── package.json              # Dependencies
├── tsconfig.json             # TypeScript config
└── README.md                 # This file
```

## Configuration Guide

### Chunking Strategy

Adjust `chunkSize` and `chunkOverlap` based on your documents:

```
Small docs (< 1000 words):
  chunkSize: 200, chunkOverlap: 40

Medium docs (1000-10000 words):
  chunkSize: 400, chunkOverlap: 80  [default]

Large docs (> 10000 words):
  chunkSize: 600, chunkOverlap: 120
```

### Similarity Threshold

Lower threshold = more results but potentially less relevant:

```
Strict (0.8+):     Only highly relevant chunks
Default (0.5-0.8): Good balance
Lenient (< 0.5):   Include many potential matches
```

## Troubleshooting

### Environment Setup Issues

**Problem**: `❌ Required environment variables are missing!`

**Solution**:
1. Verify `.env` file exists in `backend/` directory
2. Check for spaces around `=`: ✅ `KEY=value` not ❌ `KEY = value`
3. Don't use quotes unless value contains spaces
4. Restart terminal/IDE

### Supabase Connection Issues

**Problem**: `Error: Failed to connect to Supabase`

**Solution**:
1. Verify `SUPABASE_URL` starts with `https://`
2. Verify `SUPABASE_SERVICE_KEY` is the full key (not truncated)
3. Check Supabase project is active (not paused)
4. Test connection: Visit Supabase SQL Editor to verify access

### Model Download Issues

**Problem**: `Error downloading embedding model`

**Solution**:
1. Check internet connection
2. Verify ~2GB free disk space
3. Check firewall isn't blocking Hugging Face downloads
4. Try manual download: `npm run download-model`

### Groq API Issues

**Problem**: `Error: Invalid API key`

**Solution**:
1. Verify `GROQ_API_KEY` is complete (should be ~40 chars)
2. Verify key hasn't expired (check Groq console)
3. Verify free tier usage hasn't exceeded limits
4. Test key in isolation: Check Groq dashboard

### Port Already in Use

**Problem**: `Error: Port 3001 already in use`

**Solution**:
```bash
# Use different port
PORT=3002 npm run dev

# Or kill process using port
lsof -ti:3001 | xargs kill -9  # macOS/Linux
netstat -ano | findstr :3001   # Windows
```

## Performance Optimization

### Embedding Batch Processing

The system automatically batches embeddings for efficiency:
- Default: 32 texts per batch
- Adjust in `lib/embedder.ts` if needed

### Vector Similarity Search

Supabase pgvector uses optimized similarity operators:
- `<->` (Euclidean distance) - used for all-MiniLM embeddings
- Results cached in-memory for repeated queries

### Database Indexes

The setup SQL creates indexes for fast searches:
```sql
CREATE INDEX idx_chunks_embedding ON chunks USING ivfflat (embedding vector_cosine_ops);
```

## Security Best Practices

### Environment Variables

- ✅ Store in `.env` file (never commit to git)
- ✅ Use `SUPABASE_SERVICE_KEY` only in backend (never expose to frontend)
- ✅ Rotate `GROQ_API_KEY` periodically
- ✅ Use strong, unique keys

### API Security

- Add API key authentication if exposing publicly
- Enable rate limiting with Hono middleware
- Validate/sanitize all input
- Use HTTPS in production

### Database Security

- Use Supabase Row-Level Security (RLS) if needed
- Restrict service key permissions in Supabase
- Regularly backup data

## Deployment

### Vercel

```bash
# Deploy with environment variables
vercel deploy --prod \
  --env SUPABASE_URL="https://..." \
  --env SUPABASE_SERVICE_KEY="eyJ..." \
  --env GROQ_API_KEY="gsk_..."
```

### Railway / Render / Fly.io

1. Build: `npm run build` (or just deploy src/ directly)
2. Start command: `npm run start`
3. Add environment variables in dashboard
4. Restart server

### Docker

```dockerfile
FROM node:20-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci --only=production

COPY src ./src
COPY tsconfig.json .

ENV NODE_ENV=production
EXPOSE 3001

CMD ["npm", "start"]
```

Build and run:
```bash
docker build -t rag-backend .
docker run -p 3001:3001 \
  -e SUPABASE_URL="..." \
  -e SUPABASE_SERVICE_KEY="..." \
  -e GROQ_API_KEY="..." \
  rag-backend
```

## Development

### Scripts

```bash
npm run check-env       # Verify environment setup
npm run download-model  # Download embedding model manually
npm run dev            # Dev server with hot reload (tsx watch)
npm run start          # Production server
```

### Adding Features

- **New routes**: Create file in `src/routes/`, import in `src/index.ts`
- **New lib functions**: Add to `src/lib/` with type definitions in `src/types.ts`
- **Database changes**: Update `supabase-setup.sql`, apply in Supabase console

## API Rate Limits

- **Groq API**: Check your plan at [console.groq.com](https://console.groq.com)
- **Supabase**: Free tier has generous limits; upgrade as needed

## Contributing

Contributions welcome! Areas for improvement:
- Support for other embedding models
- Caching for frequent queries
- Batch ingestion from URLs
- Custom similarity metrics
- Multi-language support

## Support

For issues or questions:
1. Check troubleshooting section above
2. Verify environment setup: `npm run check-env`
3. Check Supabase and Groq console dashboards
4. Open a GitHub issue with error details

## License

MIT

## Acknowledgments

- [Hono](https://hono.dev) - Lightweight web framework
- [Supabase](https://supabase.com) - Open source Firebase alternative
- [Groq](https://groq.com) - Fast LLM inference
- [Hugging Face](https://huggingface.co) - Open source models
