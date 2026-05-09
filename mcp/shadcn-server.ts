// shadcn/ui registry MCP server
// Provides tools for agents to discover, describe, and install shadcn/ui components
// Runs on port 3002

import express from "express";
import cors from "cors";
import { COMPONENT_CATALOG, getCatalogByCategory, searchCatalog } from "../lib/component-catalog";
import type { ComponentDefinition } from "../lib/canvas-types";

const app = express();
app.use(cors());
app.use(express.json());

// ─── Tool definitions ─────────────────────────────────────────────────────────

const TOOLS = [
  {
    name: "list_components",
    description: "List all available UI components, optionally filtered by category or source (catalog, shadcn, custom)",
    inputSchema: {
      type: "object",
      properties: {
        category: {
          type: "string",
          enum: ["layout", "data", "input", "feedback", "navigation", "custom"],
          description: "Filter by component category",
        },
        source: {
          type: "string",
          enum: ["catalog", "shadcn", "custom"],
          description: "Filter by component source",
        },
      },
    },
  },
  {
    name: "search_components",
    description: "Search components by name, description, or tags",
    inputSchema: {
      type: "object",
      properties: {
        query: {
          type: "string",
          description: "Search query",
        },
      },
      required: ["query"],
    },
  },
  {
    name: "get_component",
    description: "Get full definition for a specific component by ID, including all parameter schemas",
    inputSchema: {
      type: "object",
      properties: {
        id: {
          type: "string",
          description: "Component ID from the catalog",
        },
      },
      required: ["id"],
    },
  },
  {
    name: "get_design_tokens",
    description: "Get the current design token configuration (colors, typography, spacing)",
    inputSchema: {
      type: "object",
      properties: {},
    },
  },
  {
    name: "suggest_components",
    description: "Given a UI goal description, suggest the best matching components from the catalog",
    inputSchema: {
      type: "object",
      properties: {
        goal: {
          type: "string",
          description: "Description of the UI you want to build (e.g., 'a KPI dashboard with three metrics and a bar chart')",
        },
      },
      required: ["goal"],
    },
  },
  {
    name: "build_declarative_ui",
    description: "Build a complete declarative UI descriptor JSON from a natural language description",
    inputSchema: {
      type: "object",
      properties: {
        description: {
          type: "string",
          description: "Natural language description of the UI to generate",
        },
        layout: {
          type: "string",
          enum: ["grid", "stack", "freeform"],
          description: "Layout strategy",
        },
        columns: {
          type: "number",
          description: "Number of grid columns (for grid layout)",
        },
      },
      required: ["description"],
    },
  },
];

// ─── Tool handlers ────────────────────────────────────────────────────────────

function handleListComponents(args: Record<string, unknown>) {
  let components: ComponentDefinition[] = COMPONENT_CATALOG;

  if (args.category) {
    components = getCatalogByCategory(args.category as ComponentDefinition["category"]);
  }
  if (args.source) {
    components = components.filter((c) => c.source === args.source);
  }

  return {
    count: components.length,
    components: components.map((c) => ({
      id: c.id,
      name: c.name,
      description: c.description,
      category: c.category,
      source: c.source,
      tags: c.tags,
      paramCount: c.params.length,
    })),
  };
}

function handleSearchComponents(args: Record<string, unknown>) {
  const results = searchCatalog(String(args.query ?? ""));
  return {
    query: args.query,
    count: results.length,
    components: results.map((c) => ({
      id: c.id,
      name: c.name,
      description: c.description,
      category: c.category,
      source: c.source,
      tags: c.tags,
    })),
  };
}

function handleGetComponent(args: Record<string, unknown>) {
  const component = COMPONENT_CATALOG.find((c) => c.id === args.id);
  if (!component) {
    return { error: `Component "${args.id}" not found. Use list_components to see available components.` };
  }
  return component;
}

function handleGetDesignTokens() {
  return {
    description: "Default Agentic Marketplace design tokens",
    cssVariables: {
      "--color-primary": "#f8fafc",
      "--color-secondary": "#06b6d4",
      "--color-accent": "#f59e0b",
      "--color-background": "#020410",
      "--color-surface": "#0f1629",
      "--color-border": "#1e293b",
      "--color-text": "#f8fafc",
      "--color-text-muted": "#94a3b8",
      "--color-success": "#10b981",
      "--color-warning": "#f59e0b",
      "--color-error": "#ef4444",
    },
    typography: {
      fontFamily: "Inter, system-ui, sans-serif",
      baseSize: "14px",
      scale: 1.25,
    },
    borderRadius: "0.5rem",
    availableThemes: ["EIN Dark", "Ocean Blue", "Forest", "Sunset", "Minimal Light"],
  };
}

function handleSuggestComponents(args: Record<string, unknown>) {
  const goal = String(args.goal ?? "").toLowerCase();
  const suggestions: Array<{ id: string; reason: string }> = [];

  if (goal.includes("metric") || goal.includes("kpi") || goal.includes("number")) {
    suggestions.push({ id: "metric-card", reason: "Displays single KPI values with trend indicators" });
  }
  if (goal.includes("chart") || goal.includes("bar") || goal.includes("column")) {
    suggestions.push({ id: "bar-chart", reason: "Best for comparing categorical data" });
  }
  if (goal.includes("trend") || goal.includes("line") || goal.includes("time")) {
    suggestions.push({ id: "line-chart", reason: "Ideal for time-series and trend visualization" });
  }
  if (goal.includes("proportion") || goal.includes("pie") || goal.includes("breakdown")) {
    suggestions.push({ id: "pie-chart", reason: "Shows part-to-whole relationships" });
  }
  if (goal.includes("table") || goal.includes("list") || goal.includes("row")) {
    suggestions.push({ id: "data-table", reason: "Displays tabular data with sort and pagination" });
  }
  if (goal.includes("card") || goal.includes("container") || goal.includes("box")) {
    suggestions.push({ id: "card", reason: "General-purpose content container" });
  }
  if (goal.includes("alert") || goal.includes("warning") || goal.includes("error") || goal.includes("notification")) {
    suggestions.push({ id: "alert", reason: "Contextual feedback and status messages" });
  }
  if (goal.includes("input") || goal.includes("form") || goal.includes("text")) {
    suggestions.push({ id: "text-input", reason: "Text entry field for forms" });
  }
  if (goal.includes("grid") || goal.includes("layout")) {
    suggestions.push({ id: "grid", reason: "Responsive grid layout container" });
  }
  if (suggestions.length === 0) {
    suggestions.push({ id: "card", reason: "Versatile starting point for any UI section" });
    suggestions.push({ id: "metric-card", reason: "Commonly useful for data display" });
  }

  return { goal: args.goal, suggestions };
}

function handleBuildDeclarativeUI(args: Record<string, unknown>) {
  const desc = String(args.description ?? "").toLowerCase();
  const layout = (args.layout as string) ?? "grid";
  const columns = (args.columns as number) ?? 2;

  const items: Array<{ catalogId: string; props: Record<string, unknown>; gridSpan?: number }> = [];

  if (desc.includes("metric") || desc.includes("kpi")) {
    items.push({
      catalogId: "metric-card",
      props: { label: "Total Revenue", value: "$124,500", change: "+12.3%", trend: "up" },
    });
    items.push({
      catalogId: "metric-card",
      props: { label: "Active Users", value: "8,421", change: "+5.1%", trend: "up" },
    });
    items.push({
      catalogId: "metric-card",
      props: { label: "Conversion Rate", value: "3.24%", change: "-0.8%", trend: "down" },
    });
  }

  if (desc.includes("bar") || desc.includes("chart") || desc.includes("data")) {
    items.push({
      catalogId: "bar-chart",
      gridSpan: columns,
      props: {
        title: "Monthly Performance",
        data: [
          { month: "Jan", value: 120 }, { month: "Feb", value: 145 },
          { month: "Mar", value: 98 }, { month: "Apr", value: 210 },
        ],
        xKey: "month",
        yKey: "value",
      },
    });
  }

  if (desc.includes("table") || desc.includes("list")) {
    items.push({
      catalogId: "data-table",
      gridSpan: columns,
      props: {
        data: [
          { name: "Item A", status: "active", value: 1200 },
          { name: "Item B", status: "pending", value: 850 },
          { name: "Item C", status: "active", value: 2100 },
        ],
        columns: [
          { key: "name", label: "Name" },
          { key: "status", label: "Status" },
          { key: "value", label: "Value" },
        ],
      },
    });
  }

  return {
    type: "declarative",
    title: "Generated UI",
    description: args.description,
    layout,
    columns,
    items,
    agentId: "shadcn-mcp",
  };
}

// ─── JSON-RPC handler ─────────────────────────────────────────────────────────

function handleToolCall(name: string, args: Record<string, unknown>) {
  switch (name) {
    case "list_components": return handleListComponents(args);
    case "search_components": return handleSearchComponents(args);
    case "get_component": return handleGetComponent(args);
    case "get_design_tokens": return handleGetDesignTokens();
    case "suggest_components": return handleSuggestComponents(args);
    case "build_declarative_ui": return handleBuildDeclarativeUI(args);
    default: return { error: `Unknown tool: ${name}` };
  }
}

app.post("/mcp", (req, res) => {
  const { jsonrpc, id, method, params } = req.body;

  if (jsonrpc !== "2.0") {
    res.json({ jsonrpc: "2.0", id, error: { code: -32600, message: "Invalid Request" } });
    return;
  }

  if (method === "initialize") {
    res.json({
      jsonrpc: "2.0",
      id,
      result: {
        protocolVersion: "2024-11-05",
        capabilities: { tools: {}, resources: {} },
        serverInfo: { name: "shadcn-mcp", version: "1.0.0" },
      },
    });
    return;
  }

  if (method === "tools/list") {
    res.json({ jsonrpc: "2.0", id, result: { tools: TOOLS } });
    return;
  }

  if (method === "tools/call") {
    const { name, arguments: args = {} } = params ?? {};
    const result = handleToolCall(name, args);
    res.json({
      jsonrpc: "2.0",
      id,
      result: {
        content: [{ type: "text", text: JSON.stringify(result, null, 2) }],
      },
    });
    return;
  }

  res.json({ jsonrpc: "2.0", id, error: { code: -32601, message: "Method not found" } });
});

app.get("/health", (_req, res) => res.json({ status: "ok", server: "shadcn-mcp" }));

const PORT = process.env.SHADCN_MCP_PORT ?? 3002;
app.listen(PORT, () => {
  console.log(`shadcn MCP server running on http://localhost:${PORT}/mcp`);
});

export default app;
