# System Architecture

## Overview

```
┌─────────────────────────────────────────────────────────────────┐
│                     Browser Client                               │
│  /         /agent/:id    /canvas    /library    /docs           │
└────────────────────────┬────────────────────────────────────────┘
                         │ HTTP
┌────────────────────────▼────────────────────────────────────────┐
│              Next.js Application  :3000                          │
│                                                                  │
│  /api/copilotkit     ← CopilotKit AG-UI runtime                 │
│  /api/agent/langgraph ← LangGraph orchestrator                  │
│  /api/gemini          ← Gemini text wrapper                     │
│  /api/health          ← Health check                            │
└──────────┬─────────────────────────────────────────────────────-┘
           │                    │                   │
           ▼                    ▼                   ▼
   Google Gemini        Marketplace MCP      Shadcn MCP
   2.5 Flash            :3001                :3002
```

## Data Flow

1. User types in CopilotChat → CopilotKit Runtime forwards to Gemini with agent system prompt + available actions
2. Gemini calls an MCP tool (e.g. `analyze_data`) → MCP server returns structured result
3. Gemini calls a `useCopilotAction` (e.g. `renderDataDashboard`) with a typed A2UI descriptor
4. `AgentWorkspace.tsx` handler sets `activeDescriptor` → `GenerativeUIRenderer` dispatches to the matching component
5. User sees an interactive dashboard, not markdown text

For approval flows, step 4 uses `renderAndWaitForResponse` — the component renders inline in chat and the user's button click returns to Gemini as a tool result.

## Key Architectural Decisions

### Zustand for Canvas State
Zustand (not useState or Context) is used for the canvas store so that `/canvas` and `/library` can share state without re-render cascades or prop drilling.

### renderAndWaitForResponse Pattern
CopilotKit's `renderAndWaitForResponse` suspends the LLM until the user interacts with a rendered component. Used for approval flows and form submissions.

### @dnd-kit with 4px Activation Distance
PointerSensor is configured with a 4px drag activation threshold to prevent accidental drags when users click on canvas items.

### BUILD_STANDALONE=true Gate
`next.config.ts` checks `process.env.BUILD_STANDALONE === 'true'` before enabling `output: "standalone"`. This keeps the dev watch loop fast while producing an optimised Docker image for production.

### github_examples/ Excluded from tsconfig
Starter kit files in `github_examples/` contain type conflicts with the app. They're excluded from `tsconfig.json` paths to keep `next build` clean.

## File Structure

```
ai_thinkers_ein_agentic_marketplace/
├── app/
│   ├── page.tsx                    # Marketplace homepage
│   ├── layout.tsx                  # Root: CopilotKit provider + Inter font
│   ├── agent/[id]/page.tsx         # Dynamic agent workspace
│   ├── canvas/page.tsx             # Gen UI canvas
│   ├── library/page.tsx            # Component library
│   ├── docs/page.tsx               # Documentation (this page)
│   └── api/
│       ├── copilotkit/route.ts     # CopilotKit AG-UI runtime
│       ├── agent/langgraph/route.ts # LangGraph orchestrator API
│       ├── gemini/route.ts         # Gemini wrapper
│       ├── health/route.ts         # Health check
│       └── mcp/route.ts            # MCP proxy (Docker networking)
├── components/
│   ├── AgentWorkspace.tsx          # 20+ useCopilotAction hooks, split layout
│   ├── GenerativeUIRenderer.tsx    # A2UI dispatcher
│   ├── GenUICanvas.tsx             # @dnd-kit canvas, zoom, selection
│   ├── CanvasItemWidget.tsx        # Canvas item sub-renderers
│   ├── Navbar.tsx                  # Navigation bar
│   ├── AgentCard.tsx               # Marketplace agent card
│   ├── IframeAppShell.tsx          # Sandboxed iframe + postMessage bridge
│   └── ui/
│       ├── DynamicDashboard.tsx    # Recharts dashboard
│       ├── ScoringDashboard.tsx    # RadarChart + star sliders
│       ├── ApprovalFlow.tsx        # Approval/rejection flow
│       ├── CodeReviewPanel.tsx     # Code diff + inline annotations
│       ├── DynamicForm.tsx         # Runtime form generation
│       ├── ControlledComponentView.tsx # Live param controls
│       └── DeclarativeUIView.tsx   # Catalog-based layout renderer
├── lib/
│   ├── a2ui-types.ts               # A2UI discriminated union types
│   ├── agent-registry.ts           # Agent definitions + metadata
│   ├── canvas-types.ts             # CanvasItem + DesignTokens types (Zod)
│   ├── canvas-store.ts             # Zustand canvas state
│   ├── component-catalog.ts        # 35+ component definitions
│   ├── design-tokens.ts            # DEFAULT_TOKENS + 5 themes + tokensToCssVars()
│   ├── langgraph-orchestrator.ts   # LangGraph StateGraph pipeline
│   └── gemini.ts                   # Gemini API client helpers
├── mcp/
│   ├── marketplace-server.ts       # Express + JSON-RPC 2.0, port 3001
│   └── shadcn-server.ts            # Express + JSON-RPC 2.0, port 3002
├── docs/                           # This documentation folder
├── terraform/                      # GCP Cloud Run + Artifact Registry
├── docker-compose.yml
├── Dockerfile                      # Multi-stage Next.js standalone
└── .mcp.json                       # MCP server discovery config
```
