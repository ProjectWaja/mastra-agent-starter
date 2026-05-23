# Mastra Agent Starter

A production-ready AI agent template built with [Mastra](https://mastra.ai), Next.js 15, and Claude. Features streaming chat, persistent memory, RAG (retrieval-augmented generation), and tool use.

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2FProjectWaja%2Fmastra-agent-starter&env=ANTHROPIC_API_KEY,OPENAI_API_KEY)

## Features

- **Streaming Chat UI** — Real-time token streaming with the AI SDK
- **Persistent Memory** — Conversation history stored in LibSQL
- **RAG Pipeline** — Auto-ingests documents on cold start, vector search via LibSQL
- **Tool Use** — Date/time, web search (DuckDuckGo), and document search
- **Zero Config Database** — File-based SQLite by default, configurable to Turso

## Architecture

```
User → Chat UI (useChat) → POST /api/chat → Mastra Agent (Claude)
  → Tools: web-search | doc-search | date-tool
  → Memory: LibSQL (conversation history)
  → RAG: LibSQL Vector (document embeddings)
  → Stream response back to UI
```

## Quick Start

```bash
# Clone
git clone https://github.com/ProjectWaja/mastra-agent-starter.git
cd mastra-agent-starter

# Install
npm install

# Configure
cp .env.example .env
# Add your ANTHROPIC_API_KEY and OPENAI_API_KEY

# Run
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## API Keys

| Key | Purpose | Get one |
|-----|---------|---------|
| `ANTHROPIC_API_KEY` | Claude agent (reasoning) | [console.anthropic.com](https://console.anthropic.com) |
| `OPENAI_API_KEY` | Embeddings (text-embedding-3-small) | [platform.openai.com](https://platform.openai.com) |

## Project Structure

```
src/
├── app/
│   ├── api/chat/route.ts    # POST (streaming) + GET (history)
│   ├── layout.tsx            # Root layout
│   ├── page.tsx              # Chat page
│   └── globals.css           # Tailwind
├── components/
│   ├── chat.tsx              # useChat client component
│   ├── message.tsx           # Message bubble + tool display
│   └── chat-input.tsx        # Input + send button
└── mastra/
    ├── index.ts              # Mastra instance + auto-ingestion
    ├── agents/
    │   └── research-agent.ts # Claude agent with tools + memory
    └── tools/
        ├── date-tool.ts      # Date/time utility
        ├── web-search.ts     # DuckDuckGo search
        └── doc-search.ts     # RAG vector query
content/
└── example.md                # Sample doc for RAG demo
```

## Adding Your Own Documents

Drop `.md` or `.txt` files into the `content/` directory. They'll be automatically chunked, embedded, and indexed on the next cold start.

## Customization

- **Change the model**: Edit `model` in `src/mastra/agents/research-agent.ts`
- **Add tools**: Create a new tool in `src/mastra/tools/` and add it to the agent
- **Use Turso**: Set `DATABASE_URL=libsql://your-db.turso.io` in `.env`
- **Modify the UI**: Edit components in `src/components/`

## Tech Stack

- [Mastra](https://mastra.ai) — AI agent framework
- [Next.js 15](https://nextjs.org) — React framework (App Router)
- [Claude](https://anthropic.com) — LLM (via @ai-sdk/anthropic)
- [AI SDK](https://sdk.vercel.ai) — Streaming UI primitives
- [LibSQL](https://turso.tech/libsql) — Storage + vector database
- [Tailwind CSS](https://tailwindcss.com) — Styling

## License

MIT
