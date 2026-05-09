# Agentic Marketplace

**Generative UI Global Hackathon · AI Tinkerers EIN · May 9, 2026**

Agents that render interactive UI at runtime — forms, dashboards, approval flows — generated natively from agent output. No chatboxes. No pre-built templates.

Powered exclusively by **Google AI Studio (Gemini 2.5 Flash)** via `@langchain/google-genai` and `@google/generative-ai`.

## The One Question That Matters

> Would this have been impossible with a chat interface?

Yes. Every component you see was generated at runtime by an agent calling a typed A2UI descriptor. The agent IS the frontend.

## Protocols Used

| Protocol | Role |
|---|---|
| **A2UI** (Google DeepMind) | Typed component descriptors agents emit at runtime |
| **AG-UI** (CopilotKit) | Streaming transport — agent state → frontend events |
| **CopilotKit** | React framework wiring agents to generative UI |
| **MCP** | Model Context Protocol server providing agent tools |

## Architecture

```
User (Marketplace UI)
        │
        ▼
CopilotKit Runtime (/api/copilotkit)
        │  Google Gemini 2.5 Flash (LangChainAdapter + ChatGoogleGenerativeAI)
        │
        ├──▶ MCP Marketplace Server (:3001) — analyze_data, evaluate_project,
        │                                     analyze_code, route_request
        │
        ├──▶ MCP Shadcn Server (:3002) — list_components, build_declarative_ui
        │
        └──▶ Frontend Actions (useCopilotAction)
                │
                ▼
         A2UI Descriptor (JSON)
                │
                ▼
         GenerativeUIRenderer
                │
         ┌──────┼──────┬───────────┬──────────┐
         ▼      ▼      ▼           ▼          ▼
   Dashboard  Scoring  ApprovalFlow  CodeReview  Form
```

## Agents

| Agent | UI Types | MCP Tools |
|---|---|---|
| **Data Analyst** | Dashboard, Charts, Metrics | `analyze_data`, `generate_chart_config` |
| **Hackathon Evaluator** | Scoring Dashboard, Approval Flow | `evaluate_project` |
| **Code Reviewer** | Annotated Diff, Approval Flow | `analyze_code` |
| **Orchestrator** | Insight Panel, Navigation | `route_request` |

## Quick Start (Docker — recommended)

```bash
# 1. Add your Google AI Studio API key
cp .env.example .env.local
# Edit .env.local: GOOGLE_AI_KEY=AIzaSy...

# 2. Bring the whole stack up (app + 2 MCP servers)
docker compose up --build

# Open http://localhost:3000
```

The compose stack name is `agentic-marketplace`. Containers:
- `agentic-marketplace-app` — Next.js 15 app on :3000
- `agentic-marketplace-mcp` — MCP marketplace tools on :3001
- `agentic-marketplace-shadcn` — shadcn registry MCP on :3002

## Quick Start (local Node)

```bash
npm install
cp .env.example .env.local
# Set GOOGLE_AI_KEY in .env.local

# Start MCP servers (terminal 1)
npm run mcp:all

# Start the Next.js app (terminal 2)
npm run dev
```

## UX Features

- **First-visit welcome dialog** with a one-click *Take the 60-second tour*
- **Multi-step walkthrough** with spotlight overlay (re-runnable from the navbar Tour button)
- **Quick-start templates gallery** — one click loads a real prompt into the matching agent
- **Hover tooltips** on every navigation link, protocol badge, and toolbar control
- **Click-to-copy starter prompts** in every agent's empty state

## Demo Script (2 min 30 sec)

1. **Marketplace** — 4 agent cards, no chatboxes anywhere
2. **Data Analyst** — paste `Q1: 120k, Q2: 145k, Q3: 98k, Q4: 210k`. Watch the dashboard stream in
3. **Hackathon Evaluator** — paste a project description. Scoring dashboard with interactive stars appears
4. **Approval Flow** — click *Approve for Submission* → AG-UI feedback loop sends response back to agent → agent generates confirmation UI
5. **Protocol Inspector** — click the `</>` button to see A2UI events streaming in real time

## The Generative Moment

Open DevTools → Network → `/api/copilotkit`. When the agent calls `renderDataDashboard`, you'll see it send a typed JSON descriptor — not text. That descriptor is what the `GenerativeUIRenderer` maps to React components.

```json
{
  "name": "renderDataDashboard",
  "arguments": {
    "title": "Quarterly Sales Analysis",
    "charts": [
      { "type": "bar", "xKey": "quarter", "yKeys": ["revenue"] }
    ],
    "metrics": [
      { "label": "Total Revenue", "value": "$573k", "trend": "up" }
    ]
  }
}
```

## Environment

| Variable | Required | Default | Purpose |
|---|---|---|---|
| `GOOGLE_AI_KEY` | yes | — | Google AI Studio API key |
| `GEMINI_MODEL` | no | `gemini-2.5-flash` | Gemini model override |
| `MCP_SERVER_URL` | no | `http://localhost:3001` | Marketplace MCP endpoint |
| `SHADCN_MCP_URL` | no | `http://localhost:3002` | Shadcn MCP endpoint |

## Team

Built by Paul Varghese · AI Tinkerers EIN · May 9, 2026
