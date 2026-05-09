# EIN Agentic Marketplace

**Generative UI Global Hackathon · AI Tinkerers EIN · May 9, 2026**

Agents that render interactive UI at runtime — forms, dashboards, approval flows — generated natively from agent output. No chatboxes. No pre-built templates.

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
User Chat (CopilotKit Chat)
        │
        ▼
CopilotKit Runtime (/api/copilotkit)
        │  Anthropic Claude Sonnet 4.6
        │
        ├──▶ MCP Server (:3001) — analyze_data, evaluate_project, analyze_code
        │
        └──▶ Frontend Actions (useCopilotAction)
                │
                ▼
         A2UI Descriptor (JSON)
                │
                ▼
         GenerativeUIRenderer
                │
         ┌──────┴──────┐──────────────┐
         ▼             ▼              ▼
   DynamicDashboard  ScoringDashboard  ApprovalFlow
   (Recharts)         (Interactive)     (AG-UI loop)
```

## Agents

| Agent | UI Types | MCP Tools |
|---|---|---|
| **Data Analyst** | Dashboard, Charts, Metrics | `analyze_data`, `generate_chart_config` |
| **Hackathon Evaluator** | Scoring Dashboard, Approval Flow | `evaluate_project` |
| **Code Reviewer** | Annotated Diff, Approval Flow | `analyze_code` |
| **Orchestrator** | Insight Panel, Navigation | `route_request` |

## Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Add your Anthropic API key
cp .env.example .env.local
# Edit .env.local: ANTHROPIC_API_KEY=sk-ant-...

# 3. Start the MCP server (terminal 1)
npm run mcp

# 4. Start the Next.js app (terminal 2)
npm run dev

# Open http://localhost:3000
```

## Demo Script (2 min 30 sec)

1. **Marketplace** — 4 agent cards, no chatboxes anywhere
2. **Data Analyst** — paste `Q1: 120k, Q2: 145k, Q3: 98k, Q4: 210k`. Watch dashboard stream in
3. **Hackathon Evaluator** — paste a project description. Scoring dashboard with interactive stars appears
4. **Approval Flow** — click "Approve for Submission" → AG-UI feedback loop sends response back to agent → agent generates confirmation UI
5. **Protocol Inspector** — click the `</>` button to see A2UI events streaming in real time

## The Generative Moment

Open DevTools → Network → `/api/copilotkit`. When the agent calls `renderDataDashboard`, you'll see it send a typed JSON descriptor — not text. That descriptor is what the `GenerativeUIRenderer` maps to React components.

```json
{
  "name": "renderDataDashboard",
  "arguments": {
    "title": "Quarterly Sales Analysis",
    "charts": [
      { "type": "bar", "xKey": "quarter", "yKeys": ["revenue"], ... }
    ],
    "metrics": [
      { "label": "Total Revenue", "value": "$573k", "trend": "up" }
    ]
  }
}
```

## Team

Built by Paul Varghese · AI Tinkerers EIN · May 9, 2026
