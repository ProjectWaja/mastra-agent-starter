import { mastra, ensureIngestion } from "@/mastra";
import type { UIMessage } from "ai";

export async function POST(req: Request) {
  await ensureIngestion();

  const { messages, threadId }: { messages: UIMessage[]; threadId?: string } =
    await req.json();

  const agent = mastra.getAgent("researchAgent");
  const id = threadId || crypto.randomUUID();

  const result = await agent.stream(messages, {
    memory: { thread: id, resource: "user" },
  });

  return (result as any).toUIMessageStreamResponse();
}

export async function GET(req: Request) {
  await ensureIngestion();

  const { searchParams } = new URL(req.url);
  const threadId = searchParams.get("threadId");

  if (!threadId) {
    return Response.json({ messages: [] });
  }

  const agent = mastra.getAgent("researchAgent");
  const memory = await agent.getMemory();

  if (!memory) {
    return Response.json({ messages: [] });
  }

  try {
    const { messages } = await memory.recall({
      threadId,
      resourceId: "user",
    });
    return Response.json({ messages });
  } catch {
    return Response.json({ messages: [] });
  }
}
