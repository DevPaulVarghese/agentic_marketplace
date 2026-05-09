# AI Agents

The four agents are registered in `lib/agent-registry.ts`. Each has a unique ID, system prompt, a set of MCP tools it can call, and `useCopilotAction` hooks that define the UI it can render.

## Agent Registry API

```typescript
// lib/agent-registry.ts
export function getAgent(id: string): AgentDefinition | undefined
export function getActiveAgents(): AgentDefinition[]
export const AGENTS: AgentDefinition[]

interface AgentDefinition {
  id: string
  name: string
  description: string
  systemPrompt: string
  mcpTools: string[]
  actions: string[]
  capabilities: string[]
  icon: string
  color: string
}
```

## 📊 Data Analyst (`data-analyst`)

**Capability:** Ingests raw CSV or JSON data and produces an interactive dashboard.

**MCP Tools:**
- `analyze_data` — Parses CSV/JSON, computes statistics, recommends chart types
- `generate_chart_config` — Suggests optimal chart type for a given dataset shape

**CopilotKit Actions:**
- `renderDataDashboard` → `DashboardDescriptor` → `DynamicDashboard`
- `renderInsightPanel` → `InsightsDescriptor` → `InsightPanel`

**Example prompt:** *"Here's my Q1–Q4 sales data: Q1:120k, Q2:145k, Q3:132k, Q4:189k. Show me a dashboard."*

The agent calls `analyze_data` → gets stats + chart recommendations → calls `renderDataDashboard` with a bar chart config and metric cards for total, average, and peak.

---

## 🏆 Hackathon Evaluator (`hackathon-evaluator`)

**Capability:** Scores a project submission across five weighted criteria using a 1–5 scale.

**Criteria:** Innovation (25%) · Technical Execution (25%) · UI/UX Quality (20%) · Business Impact (15%) · Demo Quality (15%)

**MCP Tools:**
- `evaluate_project` — Generates per-criterion scores (1–5) and written feedback

**CopilotKit Actions:**
- `renderScoringDashboard` → `ScoringDescriptor` → `ScoringDashboard` (RadarChart + star sliders)
- `presentApprovalFlow` → `ApprovalDescriptor` → `ApprovalFlow` (advance/request changes/escalate)

**Approval loop:** After scoring, the agent presents an ApprovalFlow. The evaluator (user) decides whether to advance the project, request changes, or escalate for committee review. The decision returns to the agent as a tool result, which then renders a confirmation.

---

## 🔍 Code Reviewer (`code-reviewer`)

**Capability:** Reviews a code snippet for security vulnerabilities and quality issues, producing an annotated diff.

**MCP Tools:**
- `analyze_code` — Returns severity-rated issues with line numbers and suggestions

**Severity levels:** `info` · `warning` · `error` · `critical`

**CopilotKit Actions:**
- `renderCodeReview` → `CodeReviewDescriptor` → `CodeReviewPanel`
- `presentApprovalFlow` → `ApprovalDescriptor` → `ApprovalFlow` (approve/request changes/reject)

**Example prompt:** *"Review this Python function for security issues: [code snippet]"*

---

## 🧭 Orchestrator (`orchestrator`)

**Capability:** Routes a user's request to the best specialist agent using the LangGraph pipeline.

**MCP Tools:**
- `route_request` — Returns the best-matched agent ID, confidence score, and reason

**CopilotKit Actions:**
- `routeViaLangGraph` — Calls `POST /api/agent/langgraph`, gets back `targetAgent + uiDescriptor`
- `renderAgentSuggestion` → `InsightsDescriptor` → `InsightPanel` (shows routing decision)
- `navigateToAgent(agentId, initialContext)` — Client-side navigation to the target agent's workspace

The Orchestrator is accessible on the Marketplace homepage (`/`). It analyses the user's message, identifies the intent (data analysis / project evaluation / code review / general), and navigates to the appropriate agent, optionally passing context to pre-fill the agent's first message.
