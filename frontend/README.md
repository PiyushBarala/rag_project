
  # RAG Chat Frontend

A modern React + TypeScript frontend for interacting with a Retrieval-Augmented Generation (RAG) system. Upload documents, ask questions, and get intelligent answers with source citations powered by Groq API.

## Features

- 💬 **Chat Interface** - Ask questions about your ingested documents
- 📄 **Document Ingestion** - Upload and process documents with automatic chunking and embeddings
- 🔍 **Source Attribution** - Get answers with cited sources from your documents
- 📊 **Evaluation Tools** - Test document quality with built-in evaluation panel
- 🎨 **Modern UI** - Built with React, TypeScript, and shadcn/ui components
- ⚡ **Real-time Responses** - Instant chat feedback and document processing

## Prerequisites

- **Node.js** 18+ and npm/yarn
- **Backend API** running locally or deployed (see [backend README](../backend/README.md))
- **Environment Configuration** (see setup below)

## Quick Start

### 1. Install Dependencies

```bash
cd frontend
npm install
```

### 2. Configure Environment

Create a `.env.local` file in the `frontend` directory:

```
VITE_API_BASE_URL=http://localhost:3001
```

**Note**: Adjust the URL if your backend is running on a different port or remote server.

### 3. Run Development Server

```bash
npm run dev
```

The app will be available at `http://localhost:5173`

### 4. Build for Production

```bash
npm run build
```

This creates an optimized build in the `dist/` directory.

## Project Structure

```
src/
├── main.tsx              # React entry point
├── app/
│   ├── App.tsx          # Main application component
│   ├── components/
│   │   ├── ChatWindow.tsx      # Chat interface
│   │   ├── EvalPanel.tsx       # Evaluation panel
│   │   ├── IngestPanel.tsx     # Document upload
│   │   ├── SourceCard.tsx      # Source display
│   │   └── ui/                 # shadcn/ui components
│   └── lib/
│       └── api.ts       # Backend API client
├── styles/
│   ├── index.css
│   ├── tailwind.css
│   └── theme.css
```

## Usage

### Ingesting Documents

1. Go to the **Ingest Panel** tab
2. Enter a document title
3. (Optional) Add a source URL for reference
4. Paste or upload document content
5. Click **Ingest Document**
6. Wait for processing (chunking, embedding, and storage)

### Asking Questions

1. Go to the **Chat** tab
2. Type your question about the ingested documents
3. The system will:
   - Retrieve relevant chunks from your documents
   - Generate an answer using Groq API
   - Display sources with similarity scores

### Evaluating Documents

1. Go to the **Eval** tab
2. The system will test ingested documents with predefined questions
3. View evaluation results and accuracy metrics

## API Integration

The frontend communicates with the backend API:

- **Base URL**: `http://localhost:3001` (configurable via `VITE_API_BASE_URL`)
- **CORS**: Enabled for frontend requests
- **Content-Type**: `application/json`

See [backend README](../backend/README.md) for full API documentation.

## Environment Variables

| Variable | Description | Example |
|----------|-------------|---------|
| `VITE_API_BASE_URL` | Backend API base URL | `http://localhost:3001` |

## Development

### Code Quality

The project uses TypeScript for type safety and includes:
- Radix UI components for accessibility
- Tailwind CSS for styling
- Emotion for styled components

### Component Architecture

- **Functional Components** with React Hooks
- **Custom API Client** in `lib/api.ts`
- **Tailwind CSS** for responsive design
- **shadcn/ui** component library

## Troubleshooting

### Backend Connection Issues

If you see connection errors:

1. **Verify backend is running**: Check `http://localhost:3001/health`
2. **Check CORS**: Ensure `VITE_API_BASE_URL` matches backend's CORS origin
3. **Firewall**: Ensure port 3001 (or configured port) is not blocked

### Build Errors

```bash
# Clear node modules and reinstall
rm -rf node_modules
npm install
npm run build
```

## Production Deployment

1. **Build the app**: `npm run build`
2. **Deploy the `dist/` folder** to:
   - Vercel, Netlify, GitHub Pages
   - AWS S3 + CloudFront
   - Any static hosting service

3. **Update backend URL**: Set `VITE_API_BASE_URL` to your deployed backend
   - For Vercel: Use Environment Variables in project settings

## Support & Contributing

For issues or questions, please open a GitHub issue or check the backend documentation.

## License

MIT
