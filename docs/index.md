# Agentic Marketplace — Documentation

> **Live docs:** Visit [`/docs`](http://localhost:3000/docs) in the running app for the interactive version with rendered Mermaid diagrams.

The Agentic Marketplace is a Next.js application built for the AI Tinkerers EIN Generative UI Global Hackathon. It demonstrates a paradigm where AI agents don't return text — they generate and render **interactive user interfaces** at runtime using the A2UI (Agent-to-UI) protocol.

## Contents

| File | Description |
|------|-------------|
| [architecture.md](./architecture.md) | System architecture, data flows, key decisions |
| [a2ui-protocol.md](./a2ui-protocol.md) | A2UI descriptor type reference |
| [agents.md](./agents.md) | The four AI agents and their capabilities |
| [api-reference.md](./api-reference.md) | API route documentation |
| [canvas-library.md](./canvas-library.md) | Canvas system and component library |
| [mcp-servers.md](./mcp-servers.md) | MCP server tools and protocol |
| [deployment.md](./deployment.md) | Docker Compose and GCP Cloud Run deployment |

## Tech Stack

| Layer | Technology | Version |
|-------|------------|---------|
| Frontend | Next.js + React | 15.1 + 19 |
| AI Framework | CopilotKit | 1.57.1 |
| LLM | Google Gemini | 2.5 Flash |
| Orchestration | LangGraph | 0.2 |
| MCP Protocol | Model Context Protocol | 1.10 |
| State | Zustand | 5.0 |
| Charts | Recharts | 2.13 |
| Drag & Drop | @dnd-kit | 6.3 |
| Styling | Tailwind CSS | 3.4 |
| Containerization | Docker Compose | — |

## Routes

| Route | Description |
|-------|-------------|
| `/` | Marketplace — agent card grid + orchestrator chat |
| `/agent/:id` | Agent workspace — split-panel AI UI + chat |
| `/canvas` | Gen UI canvas — draggable AI-placed components |
| `/library` | Component library + design token editor |
| `/docs` | This documentation |
