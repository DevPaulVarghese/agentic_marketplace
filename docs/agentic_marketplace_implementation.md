# Agentic Marketplace — Implementation Plan

## Concept

A marketplace where users browse, invoke, and interact with AI agents — each agent renders its own dynamic UI instead of returning text. No chatboxes. Every agent produces forms, dashboards, or approval flows generated natively from its output.

---

## Architecture

```
┌─────────────────────────────────────────────────────────┐
│                     Next.js Frontend                     │
│                                                         │
│  ┌──────────────┐    ┌──────────────────────────────┐  │
│  │  Marketplace  │    │     Generative UI Renderer    │  │
│  │   Listing     │───▶│  (A2UI component deserializer)│  │
│  └──────────────┘    └──────────────┬───────────────┘  │
│                                      │ renders           │
│                          ┌───────────▼───────────┐      │
│                          │  Dynamic Component     │      │
│                          │  (Form / Dashboard /   │      │
│                          │   Approval Flow / etc) │      │
│                          └───────────┬───────────┘      │
└──────────────────────────────────────┼──────────────────┘
                                       │ AG-UI / CopilotKit
┌──────────────────────────────────────▼──────────────────┐
│                    Agent Runtime Layer                    │
│                                                         │
│   ┌─────────────┐  ┌─────────────┐  ┌─────────────┐   │
│   │ Data Analyst│  │Email Drafter│  │Code Reviewer│   │
│   │  MCP Agent  │  │  MCP Agent  │  │  MCP Agent  │   │
│   └─────────────┘  └─────────────┘  └─────────────┘   │
│                                                         │
│              CopilotKit Runtime (Node.js)               │
└─────────────────────────────────────────────────────────┘
```

### Key Protocols
| Layer | Technology | Role |
|---|---|---|
| Agent ↔ UI | **AG-UI** (CopilotKit) | Streams agent state + UI events to frontend |
| UI Components | **A2UI** (Google) | Agents emit interactive component descriptors |
| Tool Execution | **MCP** | Each agent is an MCP app; tools run cross-app actions |
| Frontend | **Next.js + React** | Renders A2UI descriptors as live React components |

---

## Project Structure

```
agentic-marketplace/
├── app/                          # Next.js App Router
│   ├── page.tsx                  # Marketplace listing
│   ├── agent/[id]/page.tsx       # Agent invocation page
│   └── api/
│       └── copilotkit/route.ts   # CopilotKit runtime endpoint
├── components/
│   ├── AgentCard.tsx             # Marketplace listing card
│   ├── GenerativeUIRenderer.tsx  # Core: deserializes A2UI → React
│   └── ui/                       # Primitive UI components
├── agents/
│   ├── registry.ts               # Agent definitions + metadata
│   ├── data-analyst.ts           # Agent 1: renders data dashboard
│   ├── email-drafter.ts          # Agent 2: renders email form + preview
│   └── code-reviewer.ts          # Agent 3: renders diff + approval flow
├── lib/
│   └── a2ui.ts                   # A2UI component schema types + renderer map
└── package.json
```

---

## Implementation Phases

### Phase 1 — Scaffold (1 hour)
- `npx create-next-app@latest agentic-marketplace --typescript --tailwind --app`
- Install: `@copilotkit/react-core @copilotkit/react-ui @copilotkit/runtime`
- Set up CopilotKit provider in `app/layout.tsx`
- Create `/api/copilotkit/route.ts` runtime endpoint

### Phase 2 — Agent Registry + MCP Agents (1 hour)
Define each agent in `agents/registry.ts`:
```ts
export const AGENTS = [
  {
    id: "data-analyst",
    name: "Data Analyst",
    description: "Upload CSV → get interactive dashboard",
    uiType: "dashboard",
  },
  {
    id: "email-drafter",
    name: "Email Drafter",
    description: "Describe intent → get editable email + send button",
    uiType: "form",
  },
  {
    id: "code-reviewer",
    name: "Code Reviewer",
    description: "Paste code → get annotated diff + approve/reject flow",
    uiType: "approval",
  },
]
```
Each agent emits A2UI component descriptors via `emit()` instead of text.

### Phase 3 — Generative UI Renderer (2 hours)
The core piece. `GenerativeUIRenderer.tsx` maps A2UI descriptors to React:
```ts
// A2UI descriptor shape (simplified)
type A2UIComponent =
  | { type: "form";     fields: Field[];   onSubmit: string }
  | { type: "dashboard"; charts: Chart[] }
  | { type: "approval"; summary: string;  actions: Action[] }

// Renderer: no hardcoded forms — structure comes from agent output
function GenerativeUIRenderer({ component }: { component: A2UIComponent }) {
  switch (component.type) {
    case "form":     return <DynamicForm     {...component} />
    case "dashboard": return <DynamicDashboard {...component} />
    case "approval": return <ApprovalFlow    {...component} />
  }
}
```
Components stream in as the agent reasons — partial renders are shown immediately.

### Phase 4 — Marketplace UI + Invocation Flow (1 hour)
- `app/page.tsx`: grid of `<AgentCard>` components from registry
- `app/agent/[id]/page.tsx`: loads agent, renders `<GenerativeUIRenderer>`
- Agentic feedback loop: user interactions (form submit, approval click) are sent back to the agent as tool results via AG-UI

### Phase 5 — Polish + Demo Prep (1 hour)
- Loading skeleton while agent streams first component
- Error boundary around renderer
- Demo script: marketplace → pick agent → generated UI appears → interact → agent reacts

---

## Demo Script (2-3 min)

1. **Marketplace** — show 3 agent cards, each with a different UI type badge
2. **Data Analyst** — upload a CSV, agent streams a dashboard (bar chart + summary table) — no chatbox
3. **Code Reviewer** — paste code, agent renders annotated diff with Approve / Request Changes buttons; click Approve → agent confirms and closes the loop
4. **Highlight** — open DevTools Network tab to show A2UI component descriptors streaming in as JSON, not text

---

## Hackathon Criteria Checklist

| Criterion | How it's met |
|---|---|
| Dynamic Component Generation | A2UI descriptors from agent → different UI structure per agent per input |
| Agentic Feedback Loops | User actions on generated UI → tool results fed back to agent |
| Latency-Optimized Rendering | Components stream progressively; partial UI shown before agent finishes |
| Tool-Enabled Interfaces | MCP tools (send email, run analysis) triggered from generated UI buttons |

---

## Dependencies

```json
{
  "@copilotkit/react-core": "^1.5.0",
  "@copilotkit/react-ui": "^1.5.0",
  "@copilotkit/runtime": "^1.5.0",
  "recharts": "^2.x",
  "react-hook-form": "^7.x",
  "tailwindcss": "^3.x"
}
```

---

## Risk & Scope Control

| Risk | Mitigation |
|---|---|
| A2UI protocol unfamiliar | Use CopilotKit's `useCoAgent` + `renderAndWaitForResponse` as fallback |
| Over-scoping | Ship 2 agents minimum; 3rd is stretch goal |
| Agent latency | Mock agent responses for demo if API credits run out |
