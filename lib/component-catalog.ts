import type { ComponentDefinition } from "./canvas-types";

// ─── Built-in component catalog ───────────────────────────────────────────────
// Agents reference components by `id` in their declarative Gen UI descriptors.
// The frontend looks up the definition here and renders accordingly.

export const COMPONENT_CATALOG: ComponentDefinition[] = [
  // ── Layout ──
  {
    id: "card",
    name: "Card",
    description: "Bordered container with optional title and body",
    category: "layout",
    source: "catalog",
    tags: ["container", "layout"],
    params: [
      { name: "title", type: "string", description: "Card title", required: false },
      { name: "subtitle", type: "string", description: "Card subtitle", required: false },
      { name: "variant", type: "string", description: "Visual style", required: false, options: ["default", "outlined", "filled"] },
    ],
  },
  {
    id: "grid",
    name: "Grid",
    description: "Responsive grid container",
    category: "layout",
    source: "catalog",
    tags: ["layout", "grid"],
    params: [
      { name: "columns", type: "number", description: "Number of columns", required: true, default: 2 },
      { name: "gap", type: "number", description: "Gap size in rem units", required: false, default: 1 },
    ],
  },

  // ── Data ──
  {
    id: "bar-chart",
    name: "Bar Chart",
    description: "Vertical or horizontal bar chart from data array",
    category: "data",
    source: "catalog",
    tags: ["chart", "data", "visualization"],
    params: [
      { name: "data", type: "array", description: "Array of data points", required: true },
      { name: "xKey", type: "string", description: "Key for x-axis", required: true },
      { name: "yKey", type: "string", description: "Key for y-axis values", required: true },
      { name: "color", type: "color", description: "Bar fill color", required: false, default: "#8b5cf6" },
      { name: "title", type: "string", description: "Chart title", required: false },
    ],
  },
  {
    id: "line-chart",
    name: "Line Chart",
    description: "Trend line chart with optional area fill",
    category: "data",
    source: "catalog",
    tags: ["chart", "data", "trend"],
    params: [
      { name: "data", type: "array", description: "Array of data points", required: true },
      { name: "xKey", type: "string", description: "Key for x-axis", required: true },
      { name: "yKeys", type: "array", description: "Keys for y-axis lines", required: true },
      { name: "colors", type: "array", description: "Color per line", required: false },
      { name: "showArea", type: "boolean", description: "Fill area under line", required: false, default: false },
    ],
  },
  {
    id: "pie-chart",
    name: "Pie Chart",
    description: "Pie or donut chart for proportional data",
    category: "data",
    source: "catalog",
    tags: ["chart", "data", "proportion"],
    params: [
      { name: "data", type: "array", description: "Array with name+value keys", required: true },
      { name: "nameKey", type: "string", description: "Key for slice labels", required: true, default: "name" },
      { name: "valueKey", type: "string", description: "Key for slice values", required: true, default: "value" },
      { name: "donut", type: "boolean", description: "Show as donut (hollow center)", required: false, default: false },
    ],
  },
  {
    id: "metric-card",
    name: "Metric Card",
    description: "Single KPI with value, label, and trend indicator",
    category: "data",
    source: "catalog",
    tags: ["kpi", "metric", "data"],
    params: [
      { name: "label", type: "string", description: "Metric label", required: true },
      { name: "value", type: "string", description: "Metric value (string for formatting)", required: true },
      { name: "change", type: "string", description: "Change vs previous period", required: false },
      { name: "trend", type: "string", description: "Direction of trend", required: false, options: ["up", "down", "neutral"] },
      { name: "unit", type: "string", description: "Unit suffix (%, $, etc)", required: false },
    ],
  },
  {
    id: "data-table",
    name: "Data Table",
    description: "Sortable, paginated table from data array",
    category: "data",
    source: "catalog",
    tags: ["table", "data", "list"],
    params: [
      { name: "data", type: "array", description: "Array of row objects", required: true },
      { name: "columns", type: "array", description: "Column definitions [{key, label}]", required: true },
      { name: "pageSize", type: "number", description: "Rows per page", required: false, default: 10 },
      { name: "striped", type: "boolean", description: "Alternate row colors", required: false, default: true },
    ],
  },

  // ── Input ──
  {
    id: "text-input",
    name: "Text Input",
    description: "Single-line text field",
    category: "input",
    source: "catalog",
    tags: ["form", "input"],
    params: [
      { name: "label", type: "string", description: "Field label", required: true },
      { name: "placeholder", type: "string", description: "Placeholder text", required: false },
      { name: "required", type: "boolean", description: "Is the field required", required: false, default: false },
    ],
  },
  {
    id: "slider",
    name: "Slider",
    description: "Range slider for numeric input",
    category: "input",
    source: "catalog",
    tags: ["form", "input", "range"],
    params: [
      { name: "label", type: "string", description: "Slider label", required: true },
      { name: "min", type: "number", description: "Minimum value", required: false, default: 0 },
      { name: "max", type: "number", description: "Maximum value", required: false, default: 100 },
      { name: "step", type: "number", description: "Step increment", required: false, default: 1 },
      { name: "defaultValue", type: "number", description: "Initial value", required: false },
    ],
  },
  {
    id: "select",
    name: "Select",
    description: "Dropdown select with options list",
    category: "input",
    source: "catalog",
    tags: ["form", "input", "dropdown"],
    params: [
      { name: "label", type: "string", description: "Field label", required: true },
      { name: "options", type: "array", description: "Array of {label, value} options", required: true },
      { name: "placeholder", type: "string", description: "Placeholder option text", required: false },
    ],
  },

  // ── Feedback ──
  {
    id: "alert",
    name: "Alert",
    description: "Contextual alert banner",
    category: "feedback",
    source: "catalog",
    tags: ["feedback", "notification"],
    params: [
      { name: "message", type: "string", description: "Alert message", required: true },
      { name: "variant", type: "string", description: "Severity", required: false, options: ["info", "success", "warning", "error"], default: "info" },
      { name: "title", type: "string", description: "Optional title", required: false },
      { name: "dismissible", type: "boolean", description: "Show close button", required: false, default: true },
    ],
  },
  {
    id: "badge",
    name: "Badge",
    description: "Status or label badge chip",
    category: "feedback",
    source: "catalog",
    tags: ["badge", "label", "status"],
    params: [
      { name: "label", type: "string", description: "Badge text", required: true },
      { name: "variant", type: "string", description: "Color variant", required: false, options: ["default", "primary", "secondary", "success", "warning", "error"], default: "default" },
    ],
  },
  {
    id: "progress-bar",
    name: "Progress Bar",
    description: "Linear progress indicator",
    category: "feedback",
    source: "catalog",
    tags: ["progress", "status"],
    params: [
      { name: "value", type: "number", description: "Progress 0-100", required: true },
      { name: "label", type: "string", description: "Label above bar", required: false },
      { name: "showValue", type: "boolean", description: "Show % value", required: false, default: true },
      { name: "color", type: "color", description: "Bar fill color", required: false },
    ],
  },

  // ── shadcn registry ──
  {
    id: "shadcn-button",
    name: "Button (shadcn)",
    description: "shadcn/ui Button with variants from registry",
    category: "input",
    source: "shadcn",
    tags: ["button", "action", "shadcn"],
    params: [
      { name: "label", type: "string", description: "Button text", required: true },
      { name: "variant", type: "string", description: "Button style", required: false, options: ["default", "destructive", "outline", "secondary", "ghost", "link"], default: "default" },
      { name: "size", type: "string", description: "Button size", required: false, options: ["default", "sm", "lg", "icon"], default: "default" },
      { name: "disabled", type: "boolean", description: "Disabled state", required: false, default: false },
    ],
  },
  {
    id: "shadcn-card",
    name: "Card (shadcn)",
    description: "shadcn/ui Card with header, content, footer",
    category: "layout",
    source: "shadcn",
    tags: ["card", "layout", "shadcn"],
    params: [
      { name: "title", type: "string", description: "Card title in header", required: false },
      { name: "description", type: "string", description: "Card description in header", required: false },
      { name: "footer", type: "string", description: "Footer text", required: false },
    ],
  },
  {
    id: "shadcn-badge",
    name: "Badge (shadcn)",
    description: "shadcn/ui Badge with variant support",
    category: "feedback",
    source: "shadcn",
    tags: ["badge", "label", "shadcn"],
    params: [
      { name: "label", type: "string", description: "Badge text", required: true },
      { name: "variant", type: "string", description: "Badge style", required: false, options: ["default", "secondary", "destructive", "outline"], default: "default" },
    ],
  },
];

export function getComponent(id: string): ComponentDefinition | undefined {
  return COMPONENT_CATALOG.find((c) => c.id === id);
}

export function getCatalogByCategory(category: ComponentDefinition["category"]): ComponentDefinition[] {
  return COMPONENT_CATALOG.filter((c) => c.category === category);
}

export function searchCatalog(query: string): ComponentDefinition[] {
  const q = query.toLowerCase();
  return COMPONENT_CATALOG.filter(
    (c) =>
      c.name.toLowerCase().includes(q) ||
      c.description.toLowerCase().includes(q) ||
      c.tags.some((t) => t.includes(q))
  );
}
