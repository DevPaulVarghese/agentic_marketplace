// A2UI — Agent-to-UI component descriptor protocol
// Agents emit these typed descriptors; the frontend renders them as React components.
// This implements the A2UI open protocol (Google DeepMind) for structured UI generation.

export type A2UIStatus = "inProgress" | "executing" | "complete" | "error";

// ─── Chart Descriptors ────────────────────────────────────────────────────────

export type ChartType = "bar" | "line" | "area" | "pie" | "scatter" | "radar";

export interface ChartDataPoint {
  [key: string]: string | number;
}

export interface ChartDescriptor {
  id: string;
  type: ChartType;
  title: string;
  data: ChartDataPoint[];
  xKey: string;
  yKeys: string[];
  colors?: string[];
  unit?: string;
  description?: string;
}

// ─── Metric Card Descriptors ──────────────────────────────────────────────────

export type MetricTrend = "up" | "down" | "neutral";

export interface MetricDescriptor {
  id: string;
  label: string;
  value: string | number;
  unit?: string;
  change?: string;
  trend?: MetricTrend;
  description?: string;
}

// ─── Table Descriptor ─────────────────────────────────────────────────────────

export interface TableColumn {
  key: string;
  label: string;
  type?: "text" | "number" | "badge" | "link";
  width?: number;
}

export interface TableDescriptor {
  columns: TableColumn[];
  rows: Record<string, string | number>[];
  title?: string;
  caption?: string;
}

// ─── Dashboard Descriptor ─────────────────────────────────────────────────────

export interface DashboardDescriptor {
  type: "dashboard";
  title: string;
  summary: string;
  charts: ChartDescriptor[];
  metrics?: MetricDescriptor[];
  table?: TableDescriptor;
  insights?: string[];
  agentId: string;
}

// ─── Scoring Criterion ────────────────────────────────────────────────────────

export interface ScoringCriterion {
  id: string;
  label: string;
  score: number; // 1-5
  maxScore: number;
  feedback: string;
  strengths?: string[];
  improvements?: string[];
}

export interface ScoringDashboardDescriptor {
  type: "scoring";
  projectName: string;
  projectDescription?: string;
  criteria: ScoringCriterion[];
  overallScore: number;
  maxScore: number;
  recommendation: string;
  submissionReady: boolean;
  agentId: string;
}

// ─── Approval Flow Descriptor ─────────────────────────────────────────────────

export type ActionVariant = "primary" | "secondary" | "danger" | "success";

export interface FlowAction {
  id: string;
  label: string;
  value: string;
  variant: ActionVariant;
  requiresReason?: boolean;
}

export interface ApprovalFlowDescriptor {
  type: "approval";
  title: string;
  summary: string;
  details?: string[];
  actions: FlowAction[];
  agentId: string;
}

// ─── Dynamic Form Descriptor ──────────────────────────────────────────────────

export type FieldType =
  | "text"
  | "textarea"
  | "number"
  | "select"
  | "multiselect"
  | "date"
  | "file"
  | "toggle"
  | "slider";

export interface FormFieldOption {
  label: string;
  value: string;
}

export interface FormField {
  id: string;
  type: FieldType;
  label: string;
  placeholder?: string;
  required?: boolean;
  options?: FormFieldOption[];
  min?: number;
  max?: number;
  step?: number;
  defaultValue?: string | number | boolean;
  helperText?: string;
  validation?: {
    pattern?: string;
    message?: string;
  };
}

export interface DynamicFormDescriptor {
  type: "form";
  title: string;
  description?: string;
  fields: FormField[];
  submitLabel: string;
  cancelLabel?: string;
  agentId: string;
}

// ─── Insight Panel Descriptor ─────────────────────────────────────────────────

export interface InsightItem {
  id: string;
  type: "finding" | "warning" | "recommendation" | "info";
  title: string;
  body: string;
  priority?: "high" | "medium" | "low";
}

export interface InsightPanelDescriptor {
  type: "insights";
  title: string;
  items: InsightItem[];
  agentId: string;
}

// ─── Code Review Descriptor ───────────────────────────────────────────────────

export type DiffLineType = "added" | "removed" | "unchanged" | "info";

export interface DiffLine {
  lineNumber?: number;
  type: DiffLineType;
  content: string;
}

export interface CodeComment {
  id: string;
  lineNumber?: number;
  severity: "error" | "warning" | "suggestion" | "info";
  message: string;
  suggestion?: string;
}

export interface CodeReviewDescriptor {
  type: "code-review";
  title: string;
  language: string;
  diff: DiffLine[];
  comments: CodeComment[];
  summary: string;
  riskLevel: "low" | "medium" | "high" | "critical";
  agentId: string;
}

// ─── Controlled Component Descriptor ─────────────────────────────────────────
// Agents emit typed param schemas; users fine-tune values at runtime

export interface ControlledParamSchema {
  name: string;
  type: "string" | "number" | "boolean" | "color" | "select" | "multiselect";
  label: string;
  description?: string;
  default?: unknown;
  options?: string[];
  min?: number;
  max?: number;
  step?: number;
}

export interface ControlledComponentDescriptor {
  type: "controlled";
  componentId: string;
  title: string;
  description?: string;
  params: ControlledParamSchema[];
  initialValues: Record<string, unknown>;
  agentId: string;
}

// ─── Declarative Gen UI Descriptor ───────────────────────────────────────────
// Agent specifies component by catalog ID; frontend looks up definition

export interface DeclarativeComponentItem {
  catalogId: string;
  props: Record<string, unknown>;
  gridSpan?: number;
}

export interface DeclarativeUIDescriptor {
  type: "declarative";
  title: string;
  description?: string;
  layout: "grid" | "stack" | "freeform";
  columns?: number;
  items: DeclarativeComponentItem[];
  agentId: string;
}

// ─── Canvas Descriptor ────────────────────────────────────────────────────────
// Agent drops a component onto the open-ended canvas

export interface CanvasDropDescriptor {
  type: "canvas-item";
  itemType: string;
  props: Record<string, unknown>;
  x?: number;
  y?: number;
  width?: number;
  height?: number;
  agentId: string;
}

// ─── Iframe App Descriptor ────────────────────────────────────────────────────
// MCP Apps protocol — sandboxed iframe with postMessage bridge

export interface IframeAppDescriptor {
  type: "iframe";
  title: string;
  src: string;
  width?: number;
  height?: number;
  sandboxPermissions?: string[];
  initialData?: Record<string, unknown>;
  agentId: string;
}

// ─── Union Type ───────────────────────────────────────────────────────────────

export type A2UIDescriptor =
  | DashboardDescriptor
  | ScoringDashboardDescriptor
  | ApprovalFlowDescriptor
  | DynamicFormDescriptor
  | InsightPanelDescriptor
  | CodeReviewDescriptor
  | ControlledComponentDescriptor
  | DeclarativeUIDescriptor
  | CanvasDropDescriptor
  | IframeAppDescriptor;

// ─── AG-UI Event Types ────────────────────────────────────────────────────────
// AG-UI transport events that flow between agent and frontend

export type AGUIEventType =
  | "component:render"
  | "component:update"
  | "component:clear"
  | "agent:thinking"
  | "agent:complete"
  | "agent:error"
  | "user:action"
  | "tool:call"
  | "tool:result";

export interface AGUIEvent {
  id: string;
  type: AGUIEventType;
  timestamp: number;
  agentId: string;
  payload: unknown;
}

export interface AGUIComponentEvent extends AGUIEvent {
  type: "component:render" | "component:update";
  payload: {
    descriptor: A2UIDescriptor;
    status: A2UIStatus;
  };
}

export interface AGUIUserActionEvent extends AGUIEvent {
  type: "user:action";
  payload: {
    actionId: string;
    value: string;
    context: Record<string, unknown>;
  };
}
