import { Agent } from "@mastra/core/agent";
import { Memory } from "@mastra/memory";
import { LibSQLStore } from "@mastra/libsql";
import { dateTool } from "../tools/date-tool";
import { webSearchTool } from "../tools/web-search";
import { docSearchTool } from "../tools/doc-search";

const storage = new LibSQLStore({
  id: "memory-store",
  url: process.env.DATABASE_URL || "file:./mastra.db",
});

export const researchAgent = new Agent({
  id: "research-agent",
  name: "Research Agent",
  instructions: `You are a helpful research assistant with access to tools.

Your capabilities:
- **Date/Time**: Use the date tool to get current date and time information.
- **Web Search**: Use the web search tool to find current information from the internet.
- **Document Search**: Use the doc search tool to find relevant information from the knowledge base.

Guidelines:
- Be concise and informative in your responses.
- When using tools, explain what you found.
- If a tool returns no results, let the user know and try an alternative approach.
- Format responses with markdown when helpful.
- Remember context from earlier in the conversation.`,
  model: "anthropic/claude-sonnet-4-20250514",
  tools: {
    dateTool,
    webSearchTool,
    docSearchTool,
  },
  memory: new Memory({ storage }),
});
