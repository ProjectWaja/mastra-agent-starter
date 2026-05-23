import { Mastra } from "@mastra/core";
import { LibSQLStore, LibSQLVector } from "@mastra/libsql";
import { MDocument } from "@mastra/rag";
import { openai } from "@ai-sdk/openai";
import { researchAgent } from "./agents/research-agent";
import fs from "fs";
import path from "path";

const dbUrl = process.env.DATABASE_URL || "file:./mastra.db";

const vectorStore = new LibSQLVector({
  id: "vectorStore",
  url: dbUrl,
});

const storage = new LibSQLStore({
  id: "main-store",
  url: dbUrl,
});

export const mastra = new Mastra({
  agents: { researchAgent },
  storage,
  vectors: { vectorStore },
});

// Auto-ingest sample documents on cold start
let ingested = false;

export async function ensureIngestion() {
  if (ingested) return;
  ingested = true;

  try {
    const indexes = await vectorStore.listIndexes();
    if (indexes.includes("docs")) {
      const stats = await vectorStore.describeIndex({ indexName: "docs" });
      if (stats.count > 0) return;
    }

    const contentDir = path.join(process.cwd(), "content");
    if (!fs.existsSync(contentDir)) return;

    const files = fs
      .readdirSync(contentDir)
      .filter((f) => f.endsWith(".md") || f.endsWith(".txt"));
    if (files.length === 0) return;

    // Create the index if it doesn't exist
    if (!indexes.includes("docs")) {
      await vectorStore.createIndex({
        indexName: "docs",
        dimension: 1536,
      });
    }

    for (const file of files) {
      const content = fs.readFileSync(path.join(contentDir, file), "utf-8");
      const doc = MDocument.fromMarkdown(content, { source: file });
      const chunks = await doc.chunk({
        strategy: "recursive",
        maxSize: 512,
        overlap: 50,
      });

      const embeddings = await openai
        .embedding("text-embedding-3-small")
        .doEmbed({ values: chunks.map((c) => c.text) });

      await vectorStore.upsert({
        indexName: "docs",
        vectors: embeddings.embeddings,
        metadata: chunks.map((c, i) => ({
          text: c.text,
          source: file,
          chunkIndex: i,
          ...c.metadata,
        })),
      });
    }

    console.log(`[mastra] Ingested ${files.length} document(s) into vector store`);
  } catch (err) {
    console.error("[mastra] Auto-ingestion error:", err);
    ingested = false;
  }
}
