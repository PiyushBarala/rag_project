// Change this to your deployed backend URL
const BASE = "http://localhost:3000";

export async function queryRAG(
  question: string,
  matchCount = 5,
  matchThreshold = 0.45,
) {
  const res = await fetch(`${BASE}/query`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      question,
      matchCount,
      matchThreshold,
    }),
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

export async function ingestDocument(data: {
  title: string;
  content: string;
  sourceUrl?: string;
  chunkSize?: number;
  chunkOverlap?: number;
}) {
  const res = await fetch(`${BASE}/ingest`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

export async function runEval(questions: any[]) {
  const res = await fetch(`${BASE}/eval`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ questions }),
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

export async function healthCheck() {
  const res = await fetch(`${BASE}/health`);
  if (!res.ok) throw new Error("Backend unreachable");
  return res.json();
}