import { createTool } from "@mastra/core/tools";
import { z } from "zod";

export const dateTool = createTool({
  id: "date-tool",
  description:
    "Get the current date and time, optionally in a specific timezone",
  inputSchema: z.object({
    timezone: z
      .string()
      .optional()
      .describe(
        'IANA timezone identifier (e.g. "America/New_York"). Defaults to UTC.'
      ),
  }),
  outputSchema: z.object({
    date: z.string(),
    time: z.string(),
    timezone: z.string(),
    iso: z.string(),
  }),
  execute: async (input) => {
    const tz = input.timezone || "UTC";
    const now = new Date();
    const formatter = new Intl.DateTimeFormat("en-US", {
      timeZone: tz,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: false,
    });
    const parts = Object.fromEntries(
      formatter.formatToParts(now).map((p) => [p.type, p.value])
    );
    return {
      date: `${parts.year}-${parts.month}-${parts.day}`,
      time: `${parts.hour}:${parts.minute}:${parts.second}`,
      timezone: tz,
      iso: now.toISOString(),
    };
  },
});
