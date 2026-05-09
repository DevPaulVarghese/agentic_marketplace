# MCP Servers

The project runs two Model Context Protocol (MCP) servers. Both use JSON-RPC 2.0 over HTTP (Express.js) and expose a `/health` endpoint for Docker health checks.

## Discovery

Server URLs are configured in `.mcp.json` at the project root:

```json
{
  "mcpServers": {
    "marketplace": {
      "url": "http://localhost:3001",
      "description": "Agent tools: data analysis, project evaluation, code review, routing"
    },
    "shadcn": {
      "url": "http://localhost:3002",
      "description": "Component catalog: search, suggest, build declarative UI"
    }
  }
}
```

CopilotKit's runtime reads this file and registers the servers as tool providers for the LLM.

---

## Marketplace MCP · Port 3001

**File:** `mcp/marketplace-server.ts`

### analyze_data

Parses CSV or JSON data and returns statistics and chart recommendations.

**Input:**
```json
{ "data": "month,revenue\nJan,120000\nFeb,145000..." }
```

**Output:**
```json
{
  "stats": { "rows": 12, "columns": ["month", "revenue"], "min": 102000, "max": 189000, "mean": 143500 },
  "chartRecommendations": [{ "type": "bar", "xKey": "month", "yKeys": ["revenue"], "reason": "Comparing monthly values" }],
  "insights": ["Revenue peaked in December (+32% vs Jan)", "Q3 showed the lowest growth rate"]
}
```

### evaluate_project

Scores a hackathon project across five weighted criteria.

**Input:**
```json
{
  "description": "An AI-powered agent that generates interactive dashboards...",
  "criteria": ["Innovation", "Technical Execution", "UI/UX Quality", "Business Impact", "Demo Quality"]
}
```

**Output:**
```json
{
  "scores": { "Innovation": 4, "Technical Execution": 5, "UI/UX Quality": 4, "Business Impact": 3, "Demo Quality": 4 },
  "feedback": { "Innovation": "Strong use of A2UI protocol...", "Technical Execution": "Clean type-safe implementation..." },
  "totalScore": 4.1,
  "recommendation": "Strong submission — recommend advancement to finals"
}
```

### analyze_code

Reviews a code snippet for security vulnerabilities and quality issues.

**Input:**
```json
{ "code": "def login(user, password):\n    query = f\"SELECT * FROM users WHERE user='{user}'\"...", "language": "python" }
```

**Output:**
```json
{
  "issues": [
    { "line": 2, "severity": "critical", "message": "SQL injection vulnerability: user input not sanitised", "suggestion": "Use parameterised queries" }
  ],
  "suggestions": ["Add input validation", "Use prepared statements"],
  "overallSeverity": "critical"
}
```

### route_request

Classifies a user's message and returns the best agent to handle it.

**Input:**
```json
{ "message": "Can you evaluate my hackathon project? It uses Next.js and LangGraph." }
```

**Output:**
```json
{
  "targetAgent": "hackathon-evaluator",
  "confidence": 0.93,
  "reason": "Message explicitly describes a hackathon project requiring evaluation"
}
```

### generate_chart_config

Suggests the optimal chart type for a given dataset.

**Input:**
```json
{ "data": [{ "category": "A", "value": 42 }], "dataType": "categorical_comparison" }
```

**Output:**
```json
{ "chartType": "bar", "xKey": "category", "yKeys": ["value"], "config": { "colors": ["#8b5cf6"] } }
```

---

## Shadcn MCP · Port 3002

**File:** `mcp/shadcn-server.ts`

### list_components

Returns all components, optionally filtered by category or source.

```json
// Input
{ "category": "data", "source": "custom" }
// Output: ComponentDefinition[]
```

### search_components

Full-text keyword search across component names, descriptions, and tags.

```json
// Input
{ "query": "chart bar" }
// Output: ComponentDefinition[]
```

### get_component

Returns the full component definition including the parameter schema.

```json
// Input
{ "id": "bar-chart" }
// Output: ComponentDefinition with paramSchema{}
```

### suggest_components

NLP-based recommendation — describe what you need and get matching components.

```json
// Input
{ "description": "I need to show a progress indicator for a multi-step process" }
// Output: ComponentDefinition[] (sorted by relevance)
```

### build_declarative_ui

Generates an A2UI `declarative` descriptor from a natural language description.

```json
// Input
{ "description": "A two-column dashboard with a bar chart on the left and three metric cards on the right" }
// Output: DeclarativeDescriptor
{
  "type": "declarative",
  "layout": "grid",
  "components": [
    { "catalogId": "bar-chart", "props": { ... }, "span": 2 },
    { "catalogId": "metric-card", "props": { "label": "Total", "value": "..." } }
  ]
}
```

### get_design_tokens

Returns the currently active design tokens from the Zustand store.

```json
// Input: (none)
// Output: DesignTokens
{
  "colors": { "primary": "#8b5cf6", "secondary": "#06b6d4", ... },
  "typography": { "fontFamily": "Inter, system-ui, sans-serif", "baseSize": "14px" }
}
```
