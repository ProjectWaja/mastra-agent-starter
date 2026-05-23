import { createVectorQueryTool } from "@mastra/rag";
import { openai } from "@ai-sdk/openai";

export const docSearchTool = createVectorQueryTool({
  id: "doc-search",
  description:
    "Search through ingested documents for relevant information. Use this when the user asks about topics that might be covered in the knowledge base.",
  vectorStoreName: "vectorStore",
  indexName: "docs",
  model: openai.embedding("text-embedding-3-small"),
});
