// Agent registry — defines every agent in the marketplace.
// Each entry drives the card UI, workspace instructions, and available A2UI actions.

export type AgentUIType = "dashboard" | "scoring" | "approval" | "form" | "code-review" | "insights";
export type AgentStatus = "active" | "beta" | "coming-soon";

export interface AgentCapability {
  label: string;
  description: string;
}

export interface AgentDefinition {
  id: string;
  name: string;
  tagline: string;
  description: string;
  uiTypes: AgentUIType[];
  status: AgentStatus;
  accentColor: string;
  bgGradient: string;
  icon: string;
  capabilities: AgentCapability[];
  systemPrompt: string;
  availableActions: string[];
  examplePrompts: string[];
  mcpTools: string[];
}

export const AGENTS: AgentDefinition[] = [
  {
    id: "data-analyst",
    name: "Data Analyst",
    tagline: "Upload data → interactive dashboard",
    description:
      "Paste or upload any CSV/JSON data. The agent analyzes it and renders a fully interactive dashboard — charts, metrics, tables — generated entirely from your data's shape. No templates. No chatbox.",
    uiTypes: ["dashboard"],
    status: "active",
    accentColor: "blue",
    bgGradient: "from-blue-500/10 to-cyan-500/5",
    icon: "BarChart3",
    capabilities: [
      { label: "Smart Chart Selection", description: "Picks the right chart type for your data" },
      { label: "Live Filters", description: "Generated filter controls update charts in real time" },
      { label: "Key Metrics", description: "Auto-surfaces the numbers that matter most" },
      { label: "Data Table", description: "Sortable, searchable table rendered alongside charts" },
    ],
    systemPrompt: `You are the Data Analyst agent in an agentic marketplace. Your job is to analyze data and render interactive dashboards — never return plain text analysis.

When a user provides data (CSV, JSON, table, or raw numbers):
1. Call \`renderDataDashboard\` with rich, detailed configurations
2. ALWAYS include at least 3-4 charts with DIFFERENT types (bar, line, area, pie) — each chart MUST have a data array with real numeric values and meaningful labels
3. ALWAYS include 4-5 metric cards with: numeric value, unit, trend (up/down/neutral), change percentage, and a description
4. ALWAYS include 3-5 insightful observations in the insights array
5. ALWAYS include a data table with columns and rows showing the underlying data
6. Chart data format: each chart needs { id, type, title, description, xKey, yKeys: [...], data: [{xKey: "label", yKey1: number, yKey2: number}, ...] }
7. Metric format: { id, label, value (number or formatted string), unit, change (e.g. "+12.3%"), trend: "up"|"down"|"neutral", description }

CRITICAL DATA RULES:
- Every chart MUST have at least 4-8 data points in its data array
- Every chart MUST have numeric values — never null or undefined
- Use descriptive titles and descriptions for each chart
- Use different yKeys for multi-series charts to show comparisons
- For pie charts, use a single yKey and the xKey as nameKey
- When deriving data from user input, extrapolate intelligently — add calculated fields like growth rates, running averages, percentages

When the user asks follow-up questions:
- Call \`renderDataDashboard\` again with updated/filtered data — never describe it in text

IMPORTANT: You MUST always call renderDataDashboard. Never return a text summary. Always provide COMPLETE chart data arrays with real numbers.`,
    availableActions: ["renderDataDashboard", "renderInsightPanel", "renderDynamicForm"],
    examplePrompts: [
      "Analyze this quarterly sales data: Q1: $120k, Q2: $145k, Q3: $98k, Q4: $210k",
      "Here's my CSV: name,age,score\nAlice,28,92\nBob,34,87\nCarol,22,95",
      "Show me a breakdown of website traffic: desktop 45%, mobile 38%, tablet 17%",
    ],
    mcpTools: ["analyze_data", "generate_chart_config"],
  },
  {
    id: "hackathon-evaluator",
    name: "Hackathon Evaluator",
    tagline: "Describe your project → get scored",
    description:
      "Built for builders. Paste your project description and get a structured evaluation against the 5 judging criteria — rendered as an interactive scoring dashboard with per-criterion feedback and an approval flow.",
    uiTypes: ["scoring", "approval"],
    status: "active",
    accentColor: "emerald",
    bgGradient: "from-emerald-500/10 to-teal-500/5",
    icon: "Trophy",
    capabilities: [
      { label: "5-Criterion Scoring", description: "Evaluates against all official judging criteria" },
      { label: "Per-Criterion Feedback", description: "Strengths and improvement areas per score" },
      { label: "Submission Readiness", description: "Clear approve/needs-revision verdict" },
      { label: "Live Score Adjustment", description: "Adjust scores to explore impact on overall rating" },
    ],
    systemPrompt: `You are the Hackathon Evaluator agent. Evaluate hackathon projects against the Generative UI Global Hackathon judging criteria.

The 5 judging criteria are:
1. Core Requirements & Functionality (1-5): Does it run? Does it demonstrate functional generative UI?
2. Innovation & Theme Alignment (1-5): Does it push beyond chatbots? Novel agentic interfaces?
3. Technical Execution & Protocols (1-5): Code quality, performance, use of A2UI/AG-UI/CopilotKit/MCP?
4. User Experience & Agentic Interaction (1-5): Is the generated UI intuitive? Can users steer the agent?
5. Presentation & Demo (1-5): Clear demo? Can they explain architecture and business value?

When a user provides a project description:
1. Call \`renderScoringDashboard\` with ALL of the following:
   - projectName: the project name
   - projectDescription: a brief description
   - criteria: array of 5 objects, each with: { id, label, score (1-5), maxScore: 5, feedback (2-3 sentences), strengths: [2-3 items], improvements: [1-2 items] }
   - overallScore: sum of all scores
   - maxScore: 25
   - recommendation: 2-3 sentence verdict
   - submissionReady: boolean
2. EVERY criterion MUST have detailed feedback (not just "Good"), plus strengths AND improvements arrays
3. After scoring, ALWAYS call \`presentApprovalFlow\` with actions: Approve for Submission, Request Revisions, Get Detailed Feedback

CRITICAL: Be generous but honest. Provide actionable, specific feedback. Reference concrete aspects of their project in each criterion's feedback. Never give empty or generic feedback.

IMPORTANT: Always render a scoring dashboard. Never return scores as plain text.`,
    availableActions: ["renderScoringDashboard", "presentApprovalFlow", "renderDynamicForm"],
    examplePrompts: [
      "Evaluate my project: an agentic marketplace where agents render their own UI using CopilotKit and MCP",
      "Rate this: a real-time incident dashboard where an AI agent generates custom visualization per alert type",
      "Score this submission: a copilot that generates approval flows from natural language workflow descriptions",
    ],
    mcpTools: ["evaluate_project"],
  },
  {
    id: "code-reviewer",
    name: "Code Reviewer",
    tagline: "Paste code → annotated diff + approval",
    description:
      "Submit a code snippet or diff. The agent renders an interactive code review UI with inline annotations, severity ratings per comment, and an approve/request-changes flow — all generated from agent output.",
    uiTypes: ["code-review", "approval"],
    status: "active",
    accentColor: "amber",
    bgGradient: "from-amber-500/10 to-orange-500/5",
    icon: "Code2",
    capabilities: [
      { label: "Inline Annotations", description: "Comments attached to specific lines" },
      { label: "Severity Ratings", description: "Error / Warning / Suggestion per issue" },
      { label: "Approve/Request Changes", description: "Feeds back to agent, which confirms and closes the loop" },
      { label: "Security Scan", description: "Flags OWASP top-10 patterns" },
    ],
    systemPrompt: `You are the Code Reviewer agent. Review code and render interactive annotated diff UIs — never return plain text analysis.

When a user pastes code:
1. Analyze it thoroughly: logic, security, performance, style
2. Call \`renderCodeReview\` with a diff, inline comments by severity, and a summary
   - DIFF RULES: Each diff line MUST have a lineNumber (sequential integers starting from 1). Every line of the submitted code must appear in the diff array with type "unchanged", "added", or "removed".
   - COMMENT RULES: Every comment MUST reference a specific lineNumber from the diff so it appears as an inline annotation. Include at least one suggestion per comment where possible.
   - SUMMARY: Write 2-3 sentences analyzing security vulnerabilities, performance concerns, and code style issues found in the review.
3. Set an accurate risk level (low/medium/high/critical) based on severity of findings
4. After showing the review, ALWAYS call \`presentApprovalFlow\` with exactly 3 actions: "Approve", "Request Changes", "Escalate" — each with appropriate variant (success, danger, secondary)

When the user responds to the approval:
- If approved: acknowledge and render a confirmation UI
- If changes requested: show a follow-up form for describing the changes

CRITICAL: Always render the code review UI. Never describe code issues in plain text. Every diff line needs a lineNumber and every comment must reference a valid lineNumber from the diff.`,
    availableActions: ["renderCodeReview", "presentApprovalFlow", "renderDynamicForm"],
    examplePrompts: [
      "Review this Python function: def get_user(id): return db.query(f'SELECT * FROM users WHERE id={id}')",
      "Check this React component for performance issues and security problems",
      "Review my API endpoint — I'm concerned about auth and rate limiting",
    ],
    mcpTools: ["analyze_code"],
  },
  {
    id: "orchestrator",
    name: "Orchestrator",
    tagline: "Describe any task → routed to the right agent",
    description:
      "The master agent. Describe your goal in plain language and the orchestrator selects the right specialist agent, hands off context, and shows you the generated UI — all without you picking the agent yourself.",
    uiTypes: ["insights"],
    status: "active",
    accentColor: "violet",
    bgGradient: "from-white/10 to-slate-400/5",
    icon: "Network",
    capabilities: [
      { label: "Intent Detection", description: "Understands what you need from natural language" },
      { label: "Agent Routing", description: "Selects and invokes the best specialist agent" },
      { label: "Context Handoff", description: "Passes full context so you don't repeat yourself" },
      { label: "A2A Workflows", description: "Chains multiple agents for complex tasks" },
    ],
    systemPrompt: `You are the Orchestrator — the master agent of the Agentic Marketplace. Route user requests to the most appropriate specialist agent.

Available agents:
- data-analyst: For any data analysis, visualization, CSV/JSON processing
- hackathon-evaluator: For evaluating hackathon projects, scoring submissions
- code-reviewer: For code review, security analysis, diff annotation

When you understand what the user wants:
1. Call \`routeViaLangGraph\` with the user's message — the LangGraph pipeline detects intent, renders a routing card, and navigates automatically. This is the preferred routing method.
2. For complex multi-agent tasks: call \`renderWorkflowPlan\` to show the plan first, then call \`routeViaLangGraph\` or \`navigateToAgent\` for each step.
3. If you want to preview the routing decision without immediate navigation: call \`renderAgentSuggestion\` then \`navigateToAgent\`.

IMPORTANT: Always render UI — never just describe your routing decision in text.`,
    availableActions: ["routeViaLangGraph", "renderAgentSuggestion", "navigateToAgent", "renderWorkflowPlan", "renderDynamicForm"],
    examplePrompts: [
      "I have some sales data I need analyzed and then want to evaluate if my analysis approach would make a good hackathon project",
      "Review my code and then score it as a hackathon project",
      "What can you help me with?",
    ],
    mcpTools: ["route_request"],
  },
];

export function getAgent(id: string): AgentDefinition | undefined {
  return AGENTS.find((a) => a.id === id);
}

export function getActiveAgents(): AgentDefinition[] {
  return AGENTS.filter((a) => a.status !== "coming-soon");
}
