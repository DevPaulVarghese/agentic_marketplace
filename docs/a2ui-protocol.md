# A2UI Protocol

A2UI (Agent-to-UI) is the typed JSON descriptor protocol that agents emit to generate UIs at runtime. It is a TypeScript discriminated union defined in `lib/a2ui-types.ts`.

## Core Concept

Instead of returning text, every agent action produces a structured JSON descriptor. The `GenerativeUIRenderer` component reads the `type` field and dispatches to the correct React component.

```typescript
// lib/a2ui-types.ts
type A2UIDescriptor =
  | DashboardDescriptor
  | ScoringDescriptor
  | ApprovalDescriptor
  | FormDescriptor
  | CodeReviewDescriptor
  | InsightsDescriptor
  | ControlledDescriptor
  | DeclarativeDescriptor
  | CanvasItemDescriptor
  | IframeDescriptor

type A2UIStatus = "inProgress" | "executing" | "complete" | "error"
```

## Descriptor Types

### `dashboard` → DynamicDashboard

Renders a Recharts-powered dashboard with charts, metric cards, and data tables.

```typescript
interface DashboardDescriptor {
  type: "dashboard"
  title: string
  summary?: string
  charts: Array<{
    type: "bar" | "line" | "area" | "pie"
    title?: string
    data: Record<string, unknown>[]
    xKey: string
    yKeys: string[]
    colors?: string[]
  }>
  metrics?: Array<{
    label: string
    value: string | number
    trend?: "up" | "down" | "flat"
    delta?: string
  }>
  tables?: Array<{
    title?: string
    columns: string[]
    rows: (string | number)[][]
  }>
  insights?: string[]
}
```

### `scoring` → ScoringDashboard

RadarChart visualization with per-criterion star ratings. Used by the Hackathon Evaluator.

```typescript
interface ScoringDescriptor {
  type: "scoring"
  projectName: string
  criteria: string[]
  scores: Record<string, number>  // 1–5 scale
  feedback: Record<string, string>
  totalScore: number
  recommendation?: string
}
```

### `approval` → ApprovalFlow

Renders decision buttons inline in the chat panel. Uses `renderAndWaitForResponse` — the LLM is suspended until the user clicks a button.

```typescript
interface ApprovalDescriptor {
  type: "approval"
  context: string
  actions: Array<{
    label: string
    value: string
    variant?: "primary" | "secondary" | "danger"
  }>
  timeoutMs?: number
}
```

### `form` → DynamicForm

Runtime-generated form with 10 field types. Submit value returns to the agent via `renderAndWaitForResponse`.

```typescript
interface FormDescriptor {
  type: "form"
  title: string
  fields: Array<{
    name: string
    label: string
    type: "text" | "textarea" | "number" | "select" | "multiselect" | "date" | "file" | "toggle" | "slider" | "email"
    required?: boolean
    options?: string[]      // for select/multiselect
    min?: number            // for slider/number
    max?: number
    pattern?: string        // regex validation
    placeholder?: string
  }>
  submitLabel?: string
}
```

### `code-review` → CodeReviewPanel

Diff viewer with inline annotation anchors and severity ratings.

```typescript
interface CodeReviewDescriptor {
  type: "code-review"
  title?: string
  language: string
  diff: string
  annotations: Array<{
    line: number
    message: string
    severity: "info" | "warning" | "error" | "suggestion"
  }>
  summary?: string
  overallSeverity?: "low" | "medium" | "high" | "critical"
}
```

### `insights` → InsightPanel

Color-coded finding cards. Used by the Orchestrator for routing decisions and the Data Analyst for analytical summaries.

```typescript
interface InsightsDescriptor {
  type: "insights"
  title?: string
  findings: Array<{
    type: "finding" | "warning" | "recommendation"
    title: string
    description: string
    action?: string
  }>
}
```

### `controlled` → ControlledComponentView

A component from the catalog rendered with a live parameter control panel on the side.

```typescript
interface ControlledDescriptor {
  type: "controlled"
  componentId: string           // catalog ID
  params: Record<string, unknown>
  paramSchema: Record<string, {
    type: "string" | "number" | "boolean" | "select"
    options?: string[]
    min?: number
    max?: number
  }>
}
```

### `declarative` → DeclarativeUIView

Multiple catalog components laid out in a grid or stack — used for complex multi-component views.

```typescript
interface DeclarativeDescriptor {
  type: "declarative"
  title?: string
  layout: "grid" | "stack"
  components: Array<{
    catalogId: string
    props: Record<string, unknown>
    span?: number             // grid column span
  }>
}
```

### `canvas-item` → CanvasItemWidget

A component placed at specific coordinates on the `/canvas` drag-and-drop canvas.

```typescript
interface CanvasItemDescriptor {
  type: "canvas-item"
  itemType: "chart" | "line-chart" | "pie" | "metric" | "text" | "table" | "code" | "alert" | "divider"
  props: Record<string, unknown>
  x?: number
  y?: number
  width?: number
  height?: number
}
```

### `iframe` → IframeAppShell

A sandboxed iframe for MCP apps. Communicates with the host via postMessage.

```typescript
interface IframeDescriptor {
  type: "iframe"
  url: string
  title?: string
  permissions?: string[]    // sandbox allow-* attributes
  height?: number
}
```

## Adding a New Descriptor Type

1. Add the interface to `lib/a2ui-types.ts` and extend the `A2UIDescriptor` union
2. Create the React component in `components/ui/`
3. Add a new `case` in `GenerativeUIRenderer.tsx`
4. Register a `useCopilotAction` in `AgentWorkspace.tsx` (or the relevant agent's workspace)
5. Update the agent's system prompt to know it can call the new action
