"use client";

import type { UIMessage } from "ai";

interface MessageProps {
  message: UIMessage;
}

export function Message({ message }: MessageProps) {
  const isUser = message.role === "user";

  return (
    <div className={`flex ${isUser ? "justify-end" : "justify-start"}`}>
      <div
        className={`max-w-[80%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
          isUser ? "bg-white text-zinc-900" : "bg-zinc-800 text-zinc-100"
        }`}
      >
        {message.parts.map((part, i) => {
          if (part.type === "text") {
            return (
              <div key={i} className="whitespace-pre-wrap">
                {part.text}
              </div>
            );
          }

          // Tool parts have type like "tool-dateTool", "tool-webSearchTool", etc.
          if (part.type.startsWith("tool-")) {
            const toolName = part.type.replace(/^tool-/, "");
            const state = (part as any).state as string;
            const result = (part as any).output;
            return (
              <div
                key={i}
                className="my-2 rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-2 text-xs"
              >
                <div className="mb-1 font-medium text-zinc-400">
                  {state === "output-available" ? "Used" : "Using"} tool:{" "}
                  <span className="text-zinc-200">{toolName}</span>
                </div>
                {state === "output-available" && result && (
                  <pre className="overflow-x-auto text-zinc-500">
                    {JSON.stringify(result, null, 2).slice(0, 300)}
                  </pre>
                )}
              </div>
            );
          }

          return null;
        })}
      </div>
    </div>
  );
}
