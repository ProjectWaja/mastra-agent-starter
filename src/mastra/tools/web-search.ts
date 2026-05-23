import { createTool } from "@mastra/core/tools";
import { z } from "zod";

export const webSearchTool = createTool({
  id: "web-search",
  description:
    "Search the web for current information using DuckDuckGo Instant Answer API",
  inputSchema: z.object({
    query: z.string().describe("The search query"),
  }),
  outputSchema: z.object({
    results: z.array(
      z.object({
        title: z.string(),
        snippet: z.string(),
        url: z.string(),
      })
    ),
    abstract: z.string(),
  }),
  execute: async (input) => {
    const url = `https://api.duckduckgo.com/?q=${encodeURIComponent(input.query)}&format=json&no_html=1&skip_disambig=1`;
    const res = await fetch(url);
    const data = await res.json();

    const results: { title: string; snippet: string; url: string }[] = [];

    if (data.RelatedTopics) {
      for (const topic of data.RelatedTopics) {
        if (topic.Text && topic.FirstURL) {
          results.push({
            title: topic.Text.split(" - ")[0] || topic.Text,
            snippet: topic.Text,
            url: topic.FirstURL,
          });
        }
        // Handle subtopics
        if (topic.Topics) {
          for (const sub of topic.Topics) {
            if (sub.Text && sub.FirstURL) {
              results.push({
                title: sub.Text.split(" - ")[0] || sub.Text,
                snippet: sub.Text,
                url: sub.FirstURL,
              });
            }
          }
        }
      }
    }

    return {
      results: results.slice(0, 5),
      abstract: data.Abstract || data.AbstractText || "No summary available.",
    };
  },
});
