# API Reference

All routes live in `app/api/` and use Next.js 15 App Router route handlers.

## POST /api/copilotkit

The CopilotKit AG-UI runtime. Bridges the LLM's tool calls to the frontend's `useCopilotAction` hooks.

**Handler:** `CopilotRuntime` + `LangChainAdapter` (Gemini 2.5 Flash)

**Connects to:**
- Marketplace MCP server (via `MCP_SERVER_URL`)
- Shadcn MCP server (via `SHADCN_MCP_URL`)

This endpoint handles streaming responses. CopilotKit manages the AG-UI event protocol automatically.

---

## POST /api/agent/langgraph

Runs the LangGraph orchestrator pipeline to determine which agent to route the user to.

**Request:**
```json
{ "message": "I need to analyze my quarterly sales data" }
```

**Response:**
```json
{
  "targetAgent": "data-analyst",
  "routingReason": "The message describes a data analysis task — quarterly sales data suggests charts and metrics.",
  "uiDescriptor": {
    "type": "insights",
    "findings": [
      {
        "type": "recommendation",
        "title": "Routing to Data Analyst",
        "description": "Your message matches a data analysis request.",
        "action": "Navigate to Data Analyst workspace"
      }
    ]
  },
  "messages": [...]
}
```

---

## POST /api/gemini

Direct Gemini text generation wrapper with three output modes.

**Request:**
```json
{
  "prompt": "Describe the sales trend in one sentence.",
  "mode": "text",
  "model": "gemini-2.5-flash"
}
```

**Modes:**

| Mode | Description | Response Shape |
|------|-------------|----------------|
| `text` | Raw text generation | `{ "text": "..." }` |
| `a2ui` | Generate an A2UI JSON descriptor | `{ "descriptor": { "type": "...", ... } }` |
| `json` | Parse and return structured JSON | `{ "data": { ... } }` |

**GET /api/gemini** — Returns server status and available models.

---

## GET /api/health

Health check endpoint used by Docker Compose health checks and uptime monitors.

**Response:**
```json
{
  "status": "ok",
  "version": "0.2.0",
  "timestamp": "2026-05-09T12:00:00.000Z"
}
```

---

## POST /api/mcp

MCP proxy used in Docker networking to forward requests from the Next.js container to the `mcp-marketplace` container. Rewrites `/mcp/*` → `http://mcp-marketplace:3001/*`.

This route is only used in Docker Compose; in development the app talks directly to `localhost:3001`.
