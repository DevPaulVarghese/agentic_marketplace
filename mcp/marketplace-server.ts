/**
 * EIN Agentic Marketplace — MCP Server
 *
 * Implements the Model Context Protocol (MCP) over HTTP.
 * Provides tools that agents use via the CopilotKit runtime.
 *
 * Start with: npm run mcp  (or: npx tsx mcp/marketplace-server.ts)
 * Port: 3001
 */

import express from "express";
import cors from "cors";

const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.MCP_PORT ? parseInt(process.env.MCP_PORT) : 3001;

// ─── Tool Definitions ─────────────────────────────────────────────────────────

const TOOLS = [
  {
    name: "analyze_data",
    description:
      "Analyze CSV or JSON data and return structured analysis with statistics, trends, and chart recommendations.",
    inputSchema: {
      type: "object",
      properties: {
        data: {
          type: "string",
          description: "CSV or JSON data as a string",
        },
        analysisType: {
          type: "string",
          enum: ["statistical", "trend", "distribution", "comparison"],
          description: "Type of analysis to perform",
        },
      },
      required: ["data"],
    },
  },
  {
    name: "evaluate_project",
    description:
      "Evaluate a hackathon project against the Generative UI Global Hackathon judging criteria. Returns scores and detailed feedback per criterion.",
    inputSchema: {
      type: "object",
      properties: {
        description: {
          type: "string",
          description: "Project description",
        },
        techStack: {
          type: "string",
          description: "Technologies and protocols used",
        },
        demoDescription: {
          type: "string",
          description: "Description of the demo",
        },
      },
      required: ["description"],
    },
  },
  {
    name: "generate_chart_config",
    description:
      "Given raw data, suggest the optimal chart type and configuration for visualization.",
    inputSchema: {
      type: "object",
      properties: {
        data: {
          type: "object",
          description: "The data to visualize",
        },
        goal: {
          type: "string",
          description: "What the visualization should communicate",
        },
      },
      required: ["data"],
    },
  },
  {
    name: "analyze_code",
    description:
      "Perform security and quality analysis on a code snippet. Returns issues by severity.",
    inputSchema: {
      type: "object",
      properties: {
        code: {
          type: "string",
          description: "Source code to analyze",
        },
        language: {
          type: "string",
          description: "Programming language",
        },
      },
      required: ["code"],
    },
  },
  {
    name: "route_request",
    description:
      "Determine which specialist agent is best suited for a given user request.",
    inputSchema: {
      type: "object",
      properties: {
        request: {
          type: "string",
          description: "The user's request",
        },
      },
      required: ["request"],
    },
  },
];

// ─── Tool Handlers ────────────────────────────────────────────────────────────

function handleAnalyzeData(params: {
  data: string;
  analysisType?: string;
}): object {
  const { data, analysisType = "statistical" } = params;

  // Parse the data (CSV or JSON)
  let rows: Record<string, number | string>[] = [];
  let columns: string[] = [];

  try {
    if (data.trim().startsWith("[") || data.trim().startsWith("{")) {
      // JSON
      const parsed = JSON.parse(data);
      rows = Array.isArray(parsed) ? parsed : [parsed];
      columns = rows.length > 0 ? Object.keys(rows[0]) : [];
    } else {
      // CSV
      const lines = data.trim().split("\n");
      columns = lines[0].split(",").map((c) => c.trim());
      rows = lines.slice(1).map((line) => {
        const values = line.split(",").map((v) => v.trim());
        return Object.fromEntries(
          columns.map((col, i) => [
            col,
            isNaN(Number(values[i])) ? values[i] : Number(values[i]),
          ])
        );
      });
    }
  } catch {
    // Return an analysis of the raw string if parsing fails
    return {
      analysisType,
      rowCount: data.split("\n").length,
      columns: ["value"],
      summary: "Could not parse structured data — treating as raw text",
      statistics: {},
      chartRecommendations: [{ type: "bar", reason: "Default visualization" }],
    };
  }

  // Compute basic statistics for numeric columns
  const numericColumns = columns.filter((col) =>
    rows.some((row) => typeof row[col] === "number")
  );

  const statistics: Record<string, object> = {};
  for (const col of numericColumns) {
    const values = rows
      .map((r) => r[col])
      .filter((v): v is number => typeof v === "number");
    const sum = values.reduce((a, b) => a + b, 0);
    const mean = sum / values.length;
    const sorted = [...values].sort((a, b) => a - b);
    const min = sorted[0];
    const max = sorted[sorted.length - 1];
    const median = sorted[Math.floor(sorted.length / 2)];

    statistics[col] = { sum, mean: Math.round(mean * 100) / 100, min, max, median };
  }

  // Chart recommendations based on data shape
  const chartRecommendations = [];
  const stringCols = columns.filter((c) => !numericColumns.includes(c));

  if (stringCols.length >= 1 && numericColumns.length >= 1) {
    chartRecommendations.push({
      type: "bar",
      xKey: stringCols[0],
      yKeys: numericColumns.slice(0, 2),
      reason: "Compare values across categories",
    });

    if (rows.length >= 3) {
      chartRecommendations.push({
        type: "line",
        xKey: stringCols[0],
        yKeys: [numericColumns[0]],
        reason: "Show trend over time or sequence",
      });
    }

    if (numericColumns.length === 1 && rows.length <= 8) {
      chartRecommendations.push({
        type: "pie",
        xKey: stringCols[0],
        yKeys: [numericColumns[0]],
        reason: "Show proportional distribution",
      });
    }
  }

  return {
    analysisType,
    rowCount: rows.length,
    columns,
    numericColumns,
    statistics,
    chartRecommendations,
    sample: rows.slice(0, 5),
    insights: [
      numericColumns.length > 0
        ? `Found ${numericColumns.length} numeric column(s): ${numericColumns.join(", ")}`
        : "No numeric columns detected",
      rows.length > 0 ? `Dataset has ${rows.length} data points` : "Empty dataset",
    ],
  };
}

function handleEvaluateProject(params: {
  description: string;
  techStack?: string;
  demoDescription?: string;
}): object {
  const { description, techStack = "", demoDescription = "" } = params;

  const desc = (description + " " + techStack + " " + demoDescription).toLowerCase();

  // Score heuristics based on keywords
  const hasGenerativeUI =
    desc.includes("generat") || desc.includes("render") || desc.includes("dynamic");
  const hasCopilotKit = desc.includes("copilotkit") || desc.includes("copilot");
  const hasMCP = desc.includes("mcp") || desc.includes("model context");
  const hasAGUI = desc.includes("ag-ui") || desc.includes("agui") || desc.includes("ag ui");
  const hasA2UI = desc.includes("a2ui") || desc.includes("a2 ui");
  const hasMultiAgent =
    desc.includes("orchestrat") ||
    desc.includes("multi-agent") ||
    desc.includes("multiple agent");
  const hasInteractivity =
    desc.includes("interact") || desc.includes("form") || desc.includes("approval");
  const hasDemo = desc.includes("demo") || demoDescription.length > 30;

  const functionalityScore = Math.min(5, 2 + (hasGenerativeUI ? 2 : 0) + (hasInteractivity ? 1 : 0));
  const innovationScore = Math.min(5, 2 + (hasGenerativeUI ? 1 : 0) + (hasMultiAgent ? 1 : 0) + (!desc.includes("chatbot") ? 1 : 0));
  const technicalScore = Math.min(5, 1 + (hasCopilotKit ? 1 : 0) + (hasMCP ? 1 : 0) + (hasAGUI ? 1 : 0) + (hasA2UI ? 1 : 0));
  const uxScore = Math.min(5, 2 + (hasInteractivity ? 2 : 0) + (hasMultiAgent ? 1 : 0));
  const presentationScore = Math.min(5, 2 + (hasDemo ? 2 : 0) + (demoDescription.length > 100 ? 1 : 0));

  const totalScore = functionalityScore + innovationScore + technicalScore + uxScore + presentationScore;
  const maxScore = 25;

  return {
    criteria: [
      {
        id: "functionality",
        label: "Core Requirements & Functionality",
        score: functionalityScore,
        maxScore: 5,
        feedback: hasGenerativeUI
          ? "Project demonstrates functional generative UI where agents render interactive components."
          : "Needs stronger demonstration of generative UI — ensure agents render components, not just text.",
        strengths: hasGenerativeUI ? ["Generative UI is present", "Runtime component rendering"] : [],
        improvements: !hasInteractivity ? ["Add more interactive components (forms, approval flows)"] : [],
      },
      {
        id: "innovation",
        label: "Innovation & Theme Alignment",
        score: innovationScore,
        maxScore: 5,
        feedback: hasMultiAgent
          ? "Multi-agent architecture shows strong innovation beyond single-chatbot patterns."
          : "Good theme alignment. Consider adding multi-agent orchestration for higher impact.",
        strengths: hasGenerativeUI ? ["Goes beyond chatbot paradigm"] : [],
        improvements: !hasMultiAgent ? ["Add agent orchestration to show A2A workflows"] : [],
      },
      {
        id: "technical",
        label: "Technical Execution & Protocols",
        score: technicalScore,
        maxScore: 5,
        feedback: `Using ${[hasCopilotKit && "CopilotKit", hasMCP && "MCP", hasAGUI && "AG-UI", hasA2UI && "A2UI"].filter(Boolean).join(", ") || "limited protocols"}.`,
        strengths: [
          hasCopilotKit && "CopilotKit integration",
          hasMCP && "MCP server",
          hasAGUI && "AG-UI transport",
          hasA2UI && "A2UI descriptors",
        ].filter((s): s is string => Boolean(s)),
        improvements: !hasMCP ? ["Add MCP server for tool integration"] : [],
      },
      {
        id: "ux",
        label: "User Experience & Agentic Interaction",
        score: uxScore,
        maxScore: 5,
        feedback: hasInteractivity
          ? "Interactive components allow meaningful agent steering through the generated UI."
          : "Add interactive elements (sliders, approval buttons) that feed user responses back to the agent.",
        strengths: hasInteractivity ? ["Interactive generated components"] : [],
        improvements: !hasInteractivity ? ["Add feedback loops: user action in UI → agent continues"] : [],
      },
      {
        id: "presentation",
        label: "Presentation & Demo",
        score: presentationScore,
        maxScore: 5,
        feedback: hasDemo
          ? "Demo description shows clear working prototype."
          : "Prepare a tight 2-3 minute demo that specifically shows the generative UI moment.",
        strengths: hasDemo ? ["Demo prepared"] : [],
        improvements: !hasDemo ? ["Prepare demo script showing the generative UI reveal moment"] : [],
      },
    ],
    overallScore: totalScore,
    maxScore,
    recommendation:
      totalScore >= 20
        ? "Strong submission. Focus on polishing the demo script and ensuring all protocols are explicitly shown."
        : totalScore >= 15
        ? "Good foundation. Strengthen protocol integration and add more interactive feedback loops."
        : "Needs significant work. Focus on making the generative UI undeniable — agents must render components, not return text.",
    submissionReady: totalScore >= 17,
  };
}

function handleGenerateChartConfig(params: {
  data: object;
  goal?: string;
}): object {
  return {
    recommendation: {
      type: "bar",
      reason: "Bar charts are best for comparing discrete categories",
      config: {
        colors: ["#7c5cfc", "#06b6d4", "#10b981"],
      },
    },
    alternatives: [
      { type: "line", reason: "If data represents a time series or trend" },
      { type: "pie", reason: "If data represents proportions that sum to 100%" },
    ],
  };
}

function handleAnalyzeCode(params: {
  code: string;
  language?: string;
}): object {
  const { code, language = "unknown" } = params;

  const issues = [];

  // Simple pattern-based analysis
  if (code.includes("eval(")) {
    issues.push({
      id: "sec-eval",
      severity: "error",
      message: "Use of eval() is a critical security risk — allows arbitrary code execution",
      suggestion: "Replace eval() with JSON.parse() for data, or use a proper expression evaluator",
    });
  }
  if (code.match(/SELECT.*\$\{|SELECT.*\+.*req|query.*\$\{/)) {
    issues.push({
      id: "sec-sqli",
      severity: "error",
      message: "Potential SQL injection — user input directly interpolated into query",
      suggestion: "Use parameterized queries or an ORM",
    });
  }
  if (code.includes("innerHTML") || code.includes("dangerouslySetInnerHTML")) {
    issues.push({
      id: "sec-xss",
      severity: "warning",
      message: "innerHTML can introduce XSS vulnerabilities if content is user-supplied",
      suggestion: "Use textContent for plain text, or sanitize HTML with DOMPurify",
    });
  }
  if (code.includes("console.log") && code.includes("password")) {
    issues.push({
      id: "sec-leak",
      severity: "warning",
      message: "Sensitive data (password) may be logged to console",
      suggestion: "Remove console.log statements in production code",
    });
  }
  if (!code.includes("try") && (code.includes("await") || code.includes("Promise"))) {
    issues.push({
      id: "err-handling",
      severity: "suggestion",
      message: "Async code has no error handling",
      suggestion: "Wrap async calls in try/catch blocks",
    });
  }
  if (code.split("\n").some((line) => line.length > 120)) {
    issues.push({
      id: "style-line-length",
      severity: "info",
      message: "Some lines exceed 120 characters",
      suggestion: "Break long lines for readability",
    });
  }

  const riskLevel =
    issues.some((i) => i.severity === "error")
      ? "high"
      : issues.some((i) => i.severity === "warning")
      ? "medium"
      : "low";

  return {
    language,
    issueCount: issues.length,
    issues,
    riskLevel,
    summary:
      issues.length === 0
        ? "No significant issues found. Code looks clean."
        : `Found ${issues.length} issue(s). ${issues.filter((i) => i.severity === "error").length} error(s) require immediate attention.`,
  };
}

function handleRouteRequest(params: { request: string }): object {
  const req = params.request.toLowerCase();

  if (req.includes("data") || req.includes("csv") || req.includes("chart") || req.includes("analyze")) {
    return { recommendedAgent: "data-analyst", confidence: "high", reason: "Request involves data analysis or visualization" };
  }
  if (req.includes("hackathon") || req.includes("evaluat") || req.includes("score") || req.includes("project")) {
    return { recommendedAgent: "hackathon-evaluator", confidence: "high", reason: "Request involves project evaluation" };
  }
  if (req.includes("code") || req.includes("review") || req.includes("function") || req.includes("bug")) {
    return { recommendedAgent: "code-reviewer", confidence: "high", reason: "Request involves code review" };
  }

  return {
    recommendedAgent: "data-analyst",
    confidence: "low",
    reason: "Request unclear — defaulting to data analyst",
    alternatives: ["hackathon-evaluator", "code-reviewer"],
  };
}

// ─── MCP JSON-RPC Endpoint ────────────────────────────────────────────────────

app.post("/mcp", (req, res) => {
  const { method, params, id } = req.body;

  try {
    if (method === "initialize") {
      return res.json({
        jsonrpc: "2.0",
        id,
        result: {
          protocolVersion: "2024-11-05",
          capabilities: { tools: {} },
          serverInfo: { name: "marketplace-tools", version: "1.0.0" },
        },
      });
    }

    if (method === "tools/list") {
      return res.json({ jsonrpc: "2.0", id, result: { tools: TOOLS } });
    }

    if (method === "tools/call") {
      const { name, arguments: args } = params;
      let result: object;

      switch (name) {
        case "analyze_data":
          result = handleAnalyzeData(args);
          break;
        case "evaluate_project":
          result = handleEvaluateProject(args);
          break;
        case "generate_chart_config":
          result = handleGenerateChartConfig(args);
          break;
        case "analyze_code":
          result = handleAnalyzeCode(args);
          break;
        case "route_request":
          result = handleRouteRequest(args);
          break;
        default:
          return res.json({
            jsonrpc: "2.0",
            id,
            error: { code: -32601, message: `Tool not found: ${name}` },
          });
      }

      return res.json({
        jsonrpc: "2.0",
        id,
        result: {
          content: [{ type: "text", text: JSON.stringify(result, null, 2) }],
        },
      });
    }

    // Unknown method
    res.json({
      jsonrpc: "2.0",
      id,
      error: { code: -32601, message: `Method not found: ${method}` },
    });
  } catch (err) {
    res.json({
      jsonrpc: "2.0",
      id,
      error: { code: -32603, message: `Internal error: ${String(err)}` },
    });
  }
});

// Health check
app.get("/health", (_req, res) =>
  res.json({ status: "ok", server: "marketplace-tools", tools: TOOLS.map((t) => t.name) })
);

// Tool list (GET shortcut)
app.get("/tools/list", (_req, res) => res.json({ tools: TOOLS }));

// ─── Start ────────────────────────────────────────────────────────────────────

app.listen(PORT, () => {
  console.log(`\n🤖 MCP Marketplace Server running on http://localhost:${PORT}`);
  console.log(`   Tools: ${TOOLS.map((t) => t.name).join(", ")}`);
  console.log(`   Health: http://localhost:${PORT}/health\n`);
});
