"use client";

import { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  useCopilotAction,
  useCopilotReadable,
} from "@copilotkit/react-core";
import { CopilotChat } from "@copilotkit/react-ui";
import {
  PanelLeft,
  PanelRight,
  Sparkles,
  ChevronRight,
  Code2,
  Copy,
  Check,
  Lightbulb,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { AgentDefinition } from "@/lib/agent-registry";
import type { A2UIDescriptor } from "@/lib/a2ui-types";
import GenerativeUIRenderer from "./GenerativeUIRenderer";
import LoadingSkeleton from "./ui/LoadingSkeleton";
import ApprovalFlow from "./ui/ApprovalFlow";
import DynamicForm from "./ui/DynamicForm";
import Navbar from "./Navbar";
import Tooltip from "./ui/Tooltip";
import type { DynamicFormDescriptor } from "@/lib/a2ui-types";

interface Props {
  agent: AgentDefinition;
  initialContext?: string;
}

type PanelLayout = "split" | "ui-full" | "chat-full";

interface A2UIEvent {
  id: string;
  timestamp: number;
  type: string;
  descriptorType: string;
}

// ─── Inline Chat Message: notifies user that UI was rendered in the panel ────

function UIRenderedNotice({
  descriptorType,
  title,
}: {
  descriptorType: string;
  title?: string;
}) {
  return (
    <div className="flex items-center gap-2 text-xs text-white py-1.5 px-3 rounded-lg bg-white/5 border border-white/10 my-1 a2ui-enter">
      <Sparkles className="w-3 h-3 flex-shrink-0" />
      <span>
        <span className="font-mono">{descriptorType}</span> rendered in workspace panel
        {title && ` — ${title}`}
      </span>
      <span className="ml-auto text-slate-500 font-mono text-[10px]">A2UI</span>
    </div>
  );
}

// ─── Main Workspace ───────────────────────────────────────────────────────────

export default function AgentWorkspace({ agent, initialContext }: Props) {
  const router = useRouter();
  const [layout, setLayout] = useState<PanelLayout>("split");
  const [activeDescriptor, setActiveDescriptor] = useState<A2UIDescriptor | null>(null);
  const [isStreaming, setIsStreaming] = useState(false);
  const [showInspector, setShowInspector] = useState(false);
  const [eventLog, setEventLog] = useState<A2UIEvent[]>([]);
  const [mounted, setMounted] = useState(false);
  const uiPanelRef = useRef<HTMLDivElement>(null);

  useEffect(() => setMounted(true), []);

  const logEvent = (type: string, descriptorType: string) => {
    setEventLog((prev) => [
      {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        timestamp: Date.now(),
        type,
        descriptorType,
      },
      ...prev.slice(0, 19),
    ]);
  };

  // ─── Make agent context readable to the AI ─────────────────────────────────
  useCopilotReadable({
    description: `Current agent: ${agent.name}. Available UI rendering actions`,
    value: {
      agentId: agent.id,
      agentName: agent.name,
      capabilities: agent.capabilities.map((c) => c.label),
      availableActions: agent.availableActions,
      mcpTools: agent.mcpTools,
      initialContext: initialContext ?? null,
    },
  });

  // ─── Action: Render Data Dashboard ────────────────────────────────────────
  useCopilotAction({
    name: "renderDataDashboard",
    description:
      "Render an interactive data dashboard with charts and metrics. Call this whenever you have analyzed data — NEVER return data analysis as plain text.",
    parameters: [
      { name: "title", type: "string", description: "Dashboard title", required: true },
      { name: "summary", type: "string", description: "One-sentence data summary", required: true },
      {
        name: "charts",
        type: "object[]",
        description:
          "Array of chart configs. Each: { id, type (bar|line|area|pie), title, data: [{[xKey]: val, [yKey]: val}], xKey, yKeys: [string], colors?, description? }. IMPORTANT: Each chart's data array MUST contain at least 4 objects with numeric values. Example: [{month: 'Jan', revenue: 120}, {month: 'Feb', revenue: 145}]",
        required: true,
      },
      {
        name: "metrics",
        type: "object[]",
        description:
          "Key metric cards. Each: { id, label, value, unit?, change?, trend? (up|down|neutral), description? }. IMPORTANT: Each metric MUST include all fields: id, label, value (a number or formatted string like '$120k'), unit, change (like '+15%'), trend, description",
      },
      { name: "insights", type: "string[]", description: "2-4 key insights" },
      {
        name: "table",
        type: "object",
        description: "Optional data table: { columns: [{key, label}], rows: [{...}] }",
      },
    ],
    // handler: runs client-side when action is invoked — safe to call setState here
    handler: async (args) => {
      setIsStreaming(false);
      const descriptor: A2UIDescriptor = {
        type: "dashboard",
        agentId: agent.id,
        ...(args as object),
      } as A2UIDescriptor;
      setActiveDescriptor(descriptor);
      logEvent("component:render", "dashboard");
      setTimeout(() => uiPanelRef.current?.scrollTo({ top: 0, behavior: "smooth" }), 100);
      return "Dashboard rendered in workspace panel";
    },
    render: ({ status }) => {
      if (status === "inProgress" || status === "executing") {
        queueMicrotask(() => setIsStreaming(true));
        return <LoadingSkeleton type="dashboard" />;
      }
      return <UIRenderedNotice descriptorType="dashboard" />;
    },
  });

  // ─── Action: Render Scoring Dashboard ─────────────────────────────────────
  useCopilotAction({
    name: "renderScoringDashboard",
    description:
      "Render an interactive scoring dashboard for project evaluation. Call this when you have evaluated a project.",
    parameters: [
      { name: "projectName", type: "string", required: true },
      { name: "projectDescription", type: "string" },
      {
        name: "criteria",
        type: "object[]",
        description:
          "Each: { id, label, score (1-5), maxScore: 5, feedback, strengths?: string[], improvements?: string[] }",
        required: true,
      },
      { name: "overallScore", type: "number", required: true },
      { name: "maxScore", type: "number", required: true },
      { name: "recommendation", type: "string", required: true },
      { name: "submissionReady", type: "boolean", required: true },
    ],
    handler: async (args) => {
      setIsStreaming(false);
      const descriptor: A2UIDescriptor = {
        type: "scoring",
        agentId: agent.id,
        ...(args as object),
      } as A2UIDescriptor;
      setActiveDescriptor(descriptor);
      logEvent("component:render", "scoring");
      setTimeout(() => uiPanelRef.current?.scrollTo({ top: 0, behavior: "smooth" }), 100);
      return "Scoring dashboard rendered in workspace panel";
    },
    render: ({ status }) => {
      if (status === "inProgress" || status === "executing") {
        queueMicrotask(() => setIsStreaming(true));
        return <LoadingSkeleton type="scoring" />;
      }
      return <UIRenderedNotice descriptorType="scoring" />;
    },
  });

  // ─── Action: Present Approval Flow (renderAndWaitForResponse) ─────────────
  // This one stays inline in the chat — user interacts, response goes back to agent
  useCopilotAction({
    name: "presentApprovalFlow",
    description:
      "Render an interactive approval/rejection flow in the chat. The user's response is sent back to you as a tool result.",
    parameters: [
      { name: "title", type: "string", required: true },
      { name: "summary", type: "string", required: true },
      { name: "details", type: "string[]" },
      {
        name: "actions",
        type: "object[]",
        description:
          "Each: { id, label, value, variant (primary|secondary|danger|success), requiresReason?: boolean }",
        required: true,
      },
    ],
    renderAndWaitForResponse: ({ args, respond = () => {}, status }) => {
      logEvent("component:render", "approval");

      // Also show in the panel
      const descriptor: A2UIDescriptor = {
        type: "approval",
        agentId: agent.id,
        ...(args as object),
      } as A2UIDescriptor;

      if (status !== "complete") {
        setActiveDescriptor(descriptor);
      }

      return (
        <ApprovalFlow
          descriptor={descriptor as import("@/lib/a2ui-types").ApprovalFlowDescriptor}
          onRespond={(value: string, reason?: string) => {
            logEvent("user:action", "approval-response");
            respond(reason ? `${value} — Reason: ${reason}` : value);
          }}
        />
      );
    },
  });

  // ─── Action: Render Code Review ────────────────────────────────────────────
  useCopilotAction({
    name: "renderCodeReview",
    description:
      "Render an interactive code review with inline annotations. NEVER return code review as plain text.",
    parameters: [
      { name: "title", type: "string", required: true },
      { name: "language", type: "string", required: true },
      {
        name: "diff",
        type: "object[]",
        description: "Each: { lineNumber?, type (added|removed|unchanged|info), content }",
        required: true,
      },
      {
        name: "comments",
        type: "object[]",
        description:
          "Each: { id, lineNumber?, severity (error|warning|suggestion|info), message, suggestion? }",
        required: true,
      },
      { name: "summary", type: "string", required: true },
      { name: "riskLevel", type: "string", description: "low|medium|high|critical", required: true },
    ],
    handler: async (args) => {
      setIsStreaming(false);
      const descriptor: A2UIDescriptor = {
        type: "code-review",
        agentId: agent.id,
        ...(args as object),
      } as A2UIDescriptor;
      setActiveDescriptor(descriptor);
      logEvent("component:render", "code-review");
      setTimeout(() => uiPanelRef.current?.scrollTo({ top: 0, behavior: "smooth" }), 100);
      return "Code review rendered in workspace panel";
    },
    render: ({ status }) => {
      if (status === "inProgress" || status === "executing") {
        queueMicrotask(() => setIsStreaming(true));
        return <LoadingSkeleton type="code-review" />;
      }
      return <UIRenderedNotice descriptorType="code-review" />;
    },
  });

  // ─── Action: Render Insight Panel ─────────────────────────────────────────
  useCopilotAction({
    name: "renderInsightPanel",
    description: "Render an insight panel with findings, warnings, and recommendations.",
    parameters: [
      { name: "title", type: "string", required: true },
      {
        name: "items",
        type: "object[]",
        description:
          "Each: { id, type (finding|warning|recommendation|info), title, body, priority? }",
        required: true,
      },
    ],
    handler: async (args) => {
      setIsStreaming(false);
      const descriptor: A2UIDescriptor = {
        type: "insights",
        agentId: agent.id,
        ...(args as object),
      } as A2UIDescriptor;
      setActiveDescriptor(descriptor);
      logEvent("component:render", "insights");
      setTimeout(() => uiPanelRef.current?.scrollTo({ top: 0, behavior: "smooth" }), 100);
      return "Insights rendered in workspace panel";
    },
    render: ({ status }) => {
      if (status === "inProgress" || status === "executing") {
        queueMicrotask(() => setIsStreaming(true));
        return <LoadingSkeleton type="generic" />;
      }
      return <UIRenderedNotice descriptorType="insights" />;
    },
  });

  // ─── Action: Navigate to another agent ────────────────────────────────────
  useCopilotAction({
    name: "navigateToAgent",
    description: "Navigate to a specific agent in the marketplace",
    parameters: [
      { name: "agentId", type: "string", required: true },
      { name: "initialContext", type: "string" },
    ],
    handler: async ({ agentId, initialContext: ctx }) => {
      const url = ctx
        ? `/agent/${agentId}?context=${encodeURIComponent(ctx)}`
        : `/agent/${agentId}`;
      router.push(url);
      return `Navigating to ${agentId}`;
    },
  });

  // ─── Action: Render Agent Suggestion ─────────────────────────────────────
  useCopilotAction({
    name: "renderAgentSuggestion",
    description: "Render a UI card showing which agent you are routing the user to and why.",
    parameters: [
      { name: "targetAgent", type: "string", description: "Agent ID to route to", required: true },
      { name: "reason", type: "string", description: "Why this agent is the best fit", required: true },
      { name: "capabilities", type: "string[]", description: "Key capabilities of the target agent" },
    ],
    handler: async ({ targetAgent, reason, capabilities }) => {
      setIsStreaming(false);
      const descriptor: A2UIDescriptor = {
        type: "insights",
        title: `Routing to ${targetAgent}`,
        items: [
          { id: "routing", type: "recommendation", title: `→ ${targetAgent}`, body: reason, priority: "high" },
          ...((capabilities ?? []) as string[]).map((cap, i) => ({
            id: `cap-${i}`,
            type: "info" as const,
            title: "Capability",
            body: cap,
            priority: "low" as const,
          })),
        ],
        agentId: agent.id,
      };
      setActiveDescriptor(descriptor);
      logEvent("component:render", "agent-suggestion");
      setTimeout(() => uiPanelRef.current?.scrollTo({ top: 0, behavior: "smooth" }), 100);
      return `Routing suggestion rendered for ${targetAgent}`;
    },
    render: ({ status }) => {
      if (status === "inProgress" || status === "executing") {
        queueMicrotask(() => setIsStreaming(true));
        return <LoadingSkeleton type="generic" />;
      }
      return <UIRenderedNotice descriptorType="agent-suggestion" />;
    },
  });

  // ─── Action: Render Workflow Plan ─────────────────────────────────────────
  useCopilotAction({
    name: "renderWorkflowPlan",
    description: "Render a multi-agent workflow plan showing the sequence of agents to execute.",
    parameters: [
      { name: "title", type: "string", required: true },
      {
        name: "steps",
        type: "object[]",
        description: "Each step: { agentId, task, output? }",
        required: true,
      },
    ],
    handler: async ({ title, steps }) => {
      setIsStreaming(false);
      const descriptor: A2UIDescriptor = {
        type: "insights",
        title,
        items: (steps as Array<{ agentId: string; task: string; output?: string }>).map(
          (step, i) => ({
            id: `step-${i}`,
            type: "recommendation" as const,
            title: `Step ${i + 1}: ${step.agentId}`,
            body: `${step.task}${step.output ? ` → ${step.output}` : ""}`,
            priority: "medium" as const,
          })
        ),
        agentId: agent.id,
      };
      setActiveDescriptor(descriptor);
      logEvent("component:render", "workflow-plan");
      setTimeout(() => uiPanelRef.current?.scrollTo({ top: 0, behavior: "smooth" }), 100);
      return "Workflow plan rendered";
    },
    render: ({ status }) => {
      if (status === "inProgress" || status === "executing") {
        queueMicrotask(() => setIsStreaming(true));
        return <LoadingSkeleton type="generic" />;
      }
      return <UIRenderedNotice descriptorType="workflow-plan" />;
    },
  });

  // ─── Action: Route via LangGraph ──────────────────────────────────────────
  // Calls the LangGraph orchestrator pipeline: detect intent → route → generate UI
  useCopilotAction({
    name: "routeViaLangGraph",
    description:
      "Use the LangGraph orchestrator pipeline to detect intent and route to the best agent. Prefer this over manual routing.",
    parameters: [
      { name: "message", type: "string", description: "The user's request to route", required: true },
    ],
    handler: async ({ message }) => {
      setIsStreaming(true);
      try {
        const res = await fetch("/api/agent/langgraph", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ message }),
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const result = await res.json() as {
          targetAgent: string;
          routingReason: string;
          uiDescriptor: A2UIDescriptor | null;
        };
        setIsStreaming(false);
        if (result.uiDescriptor) {
          setActiveDescriptor(result.uiDescriptor as A2UIDescriptor);
          logEvent("component:render", "langgraph-routing");
          setTimeout(() => uiPanelRef.current?.scrollTo({ top: 0, behavior: "smooth" }), 100);
        }
        if (result.targetAgent) {
          setTimeout(
            () => router.push(`/agent/${result.targetAgent}?context=${encodeURIComponent(message)}`),
            1800
          );
        }
        return `LangGraph routed to ${result.targetAgent}: ${result.routingReason}`;
      } catch (err) {
        setIsStreaming(false);
        return `LangGraph routing failed: ${err instanceof Error ? err.message : "unknown error"}`;
      }
    },
    render: ({ status }) => {
      if (status === "inProgress" || status === "executing") {
        queueMicrotask(() => setIsStreaming(true));
        return <LoadingSkeleton type="generic" />;
      }
      return <UIRenderedNotice descriptorType="langgraph-routing" />;
    },
  });

  // ─── Action: Render Dynamic Form (renderAndWaitForResponse) ───────────────
  useCopilotAction({
    name: "renderDynamicForm",
    description:
      "Render an interactive form to collect structured input from the user. The submitted values are returned to you as JSON.",
    parameters: [
      { name: "title", type: "string", required: true },
      { name: "description", type: "string" },
      {
        name: "fields",
        type: "object[]",
        description:
          "Each: { id, type (text|textarea|number|select|multiselect|date|file|toggle|slider), label, placeholder?, required?, options?: [{label, value}], min?, max?, step?, defaultValue?, helperText?, validation?: {pattern, message} }",
        required: true,
      },
      { name: "submitLabel", type: "string", description: "Submit button label (default: Submit)" },
      { name: "cancelLabel", type: "string" },
    ],
    renderAndWaitForResponse: ({ args, respond = () => {}, status }) => {
      logEvent("component:render", "form");
      const descriptor = {
        type: "form" as const,
        agentId: agent.id,
        submitLabel: "Submit",
        ...(args as object),
      } as DynamicFormDescriptor;

      if (status !== "complete") {
        setActiveDescriptor(descriptor);
      }

      return (
        <DynamicForm
          descriptor={descriptor}
          onSubmit={(values) => {
            logEvent("user:action", "form-submit");
            respond(JSON.stringify(values, null, 2));
          }}
          onCancel={() => {
            logEvent("user:action", "form-cancel");
            respond("cancelled");
          }}
        />
      );
    },
  });

  // ─── Layout ───────────────────────────────────────────────────────────────

  const isUIVisible = layout !== "chat-full";
  const isChatVisible = layout !== "ui-full";

  return (
    <div className="flex flex-col h-screen bg-[#020410] overflow-hidden">
      <Navbar />

      {/* Top bar */}
      <div className="flex items-center justify-between px-5 py-2.5 border-b border-slate-800/50 bg-[#020410]/90">
        <div className="flex items-center gap-3">
          <h1 className="text-sm font-semibold text-white">{agent.name}</h1>
          <span className="hidden sm:block text-xs text-slate-500">·</span>
          <span className="hidden sm:block text-xs text-slate-500">{agent.tagline}</span>
          {isStreaming && (
            <div className="flex items-center gap-1.5 text-xs text-white">
              <Sparkles className="w-3 h-3 animate-pulse" />
              <span>Generating UI…</span>
            </div>
          )}
        </div>

        <div className="flex items-center gap-1">
          <Tooltip content="Toggle A2UI / AG-UI event inspector" side="bottom">
            <button
              onClick={() => setShowInspector((v) => !v)}
              className={cn(
                "p-1.5 rounded-lg text-xs transition-colors",
                showInspector
                  ? "bg-white/10 text-white"
                  : "text-slate-500 hover:text-slate-300"
              )}
            >
              <Code2 className="w-4 h-4" />
            </button>
          </Tooltip>
          <Tooltip content="Expand UI panel" side="bottom">
            <button
              onClick={() => setLayout(layout === "ui-full" ? "split" : "ui-full")}
              className={cn(
                "p-1.5 rounded-lg transition-colors",
                layout === "ui-full"
                  ? "bg-slate-700 text-white"
                  : "text-slate-500 hover:text-slate-300"
              )}
            >
              <PanelLeft className="w-4 h-4" />
            </button>
          </Tooltip>
          <Tooltip content="Expand chat panel" side="bottom">
            <button
              onClick={() => setLayout(layout === "chat-full" ? "split" : "chat-full")}
              className={cn(
                "p-1.5 rounded-lg transition-colors",
                layout === "chat-full"
                  ? "bg-slate-700 text-white"
                  : "text-slate-500 hover:text-slate-300"
              )}
            >
              <PanelRight className="w-4 h-4" />
            </button>
          </Tooltip>
        </div>
      </div>

      <div className="flex flex-1 overflow-hidden">
        {/* ── Left: Generative UI Panel ── */}
        {isUIVisible && (
          <div
            ref={uiPanelRef}
            className={cn(
              "overflow-y-auto border-r border-slate-800/50",
              layout === "ui-full" ? "flex-1" : "flex-1 lg:flex-[3]"
            )}
          >
            {/* A2UI Protocol Inspector */}
            {showInspector && (
              <div className="p-4 border-b border-slate-800 bg-slate-900/50">
                <div className="flex items-center gap-2 mb-2">
                  <Code2 className="w-3 h-3 text-white" />
                  <span className="text-xs font-mono text-white">A2UI / AG-UI Event Stream</span>
                </div>
                {eventLog.length === 0 ? (
                  <p className="text-xs text-slate-600 font-mono">No events yet — start chatting</p>
                ) : (
                  <div className="space-y-1 max-h-32 overflow-y-auto">
                    {eventLog.map((event) => (
                      <div key={event.id} className="flex items-center gap-2 text-[10px] font-mono">
                        <span className="text-slate-600">
                          {new Date(event.timestamp).toLocaleTimeString()}
                        </span>
                        <span className="text-white">{event.type}</span>
                        <span className="text-cyan-400">type:{event.descriptorType}</span>
                        <span className="text-slate-500">agent:{agent.id}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            <div className="p-5">
              {activeDescriptor ? (
                <GenerativeUIRenderer descriptor={activeDescriptor} />
              ) : (
                <EmptyUIState
                  agent={agent}
                  isStreaming={isStreaming}
                  initialContext={initialContext}
                />
              )}
            </div>
          </div>
        )}

        {/* ── Right: CopilotKit Chat Panel ── */}
        {mounted && isChatVisible && (
          <div
            className={cn(
              "flex flex-col border-l border-slate-800/50",
              layout === "chat-full" ? "flex-1" : "w-full lg:w-[380px] lg:flex-none"
            )}
          >
            <CopilotChat
              instructions={`${agent.systemPrompt}

CRITICAL RULES:
- You MUST call the appropriate rendering action for every response involving data, analysis, or evaluation
- renderDataDashboard → for any data analysis or visualization
- renderScoringDashboard → for project scoring/evaluation
- presentApprovalFlow → for approve/reject decisions
- renderCodeReview → for code review feedback
- renderInsightPanel → for summaries, findings, routing decisions
- NEVER return results as plain text — always call a rendering action
- Include COMPLETE data in every rendering call — charts need data arrays with real numbers, metrics need values and trends
- For dashboards: minimum 3 charts, 4 metrics, 3 insights, and a data table
- After rendering, continue the conversation referencing what you rendered
- When the user asks a follow-up, call the rendering action again with updated data`}
              labels={{
                title: agent.name,
                initial: `I'm ${agent.name}. ${agent.tagline}\n\nTry: "${agent.examplePrompts[0]}"`,
                placeholder: `Ask ${agent.name}…`,
              }}
              className="flex-1 h-full"
            />
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Empty State ──────────────────────────────────────────────────────────────

function EmptyUIState({
  agent,
  isStreaming,
  initialContext,
}: {
  agent: AgentDefinition;
  isStreaming: boolean;
  initialContext?: string;
}) {
  const [copied, setCopied] = useState<string | null>(null);

  const copy = async (text: string, key: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(key);
      setTimeout(() => setCopied(null), 1500);
    } catch {
      /* ignore */
    }
  };

  if (isStreaming) {
    return (
      <div className="flex flex-col items-center justify-center h-64 text-center">
        <div className="w-10 h-10 rounded-full border-2 border-white border-t-transparent animate-spin mb-4" />
        <p className="text-sm text-white font-medium">Agent generating UI…</p>
        <p className="text-xs text-slate-500 mt-1">
          Components will appear here as the agent reasons
        </p>
      </div>
    );
  }

  const prompts = initialContext
    ? [initialContext, ...agent.examplePrompts.filter((p) => p !== initialContext)]
    : agent.examplePrompts;

  return (
    <div className="flex flex-col items-center justify-center h-full min-h-64 text-center px-6 py-10">
      <div className="relative mb-5">
        <div className="absolute inset-0 bg-gradient-to-br from-white/10 to-slate-400/10 blur-xl" />
        <div className="relative w-16 h-16 rounded-2xl bg-slate-800/60 border border-slate-700 flex items-center justify-center">
          <Sparkles className="w-8 h-8 text-white" />
        </div>
      </div>

      <h3 className="text-base font-semibold text-white mb-2">
        UI will be generated here
      </h3>
      <p className="text-sm text-slate-400 max-w-md mb-2 leading-relaxed">
        Chat with <span className="text-white">{agent.name}</span> on the right
        and watch interactive components stream into this panel — charts,
        scoring dashboards, approval flows — never plain text.
      </p>

      {initialContext && (
        <div className="w-full max-w-md mb-5 p-3 rounded-xl bg-white/5 border border-white/15 text-left a2ui-enter">
          <div className="flex items-center gap-2 mb-1.5">
            <Lightbulb className="w-3.5 h-3.5 text-slate-300" />
            <span className="text-[11px] font-medium text-white uppercase tracking-wider">
              Pre-filled context
            </span>
          </div>
          <p className="text-xs text-slate-300 leading-relaxed mb-2">
            {initialContext}
          </p>
          <button
            onClick={() => copy(initialContext, "ctx")}
            className="flex items-center gap-1 text-[11px] text-slate-300 hover:text-white transition-colors"
          >
            {copied === "ctx" ? (
              <>
                <Check className="w-3 h-3" /> Copied — paste into the chat to start
              </>
            ) : (
              <>
                <Copy className="w-3 h-3" /> Copy & paste into chat
              </>
            )}
          </button>
        </div>
      )}

      <div className="w-full max-w-md mt-2 space-y-2">
        <div className="flex items-center justify-between mb-2">
          <p className="text-[11px] text-slate-500 uppercase tracking-wider">
            Starter templates
          </p>
          <span className="text-[10px] font-mono text-slate-600">
            click to copy
          </span>
        </div>
        {prompts.slice(0, 3).map((prompt, i) => {
          const key = `p-${i}`;
          return (
            <button
              key={key}
              onClick={() => copy(prompt, key)}
              className="group w-full flex items-start gap-2 p-3 rounded-xl bg-slate-800/30 hover:bg-slate-800/60 border border-slate-700/50 hover:border-white/30 text-left transition-all"
            >
              {copied === key ? (
                <Check className="w-3 h-3 text-emerald-400 mt-0.5 flex-shrink-0" />
              ) : (
                <ChevronRight className="w-3 h-3 text-slate-600 group-hover:text-white mt-0.5 flex-shrink-0 transition-colors" />
              )}
              <p className="text-xs text-slate-400 group-hover:text-slate-200 leading-relaxed flex-1 transition-colors">
                {prompt}
              </p>
              <Copy className="w-3 h-3 text-slate-700 group-hover:text-slate-400 mt-0.5 flex-shrink-0 transition-colors" />
            </button>
          );
        })}
      </div>
    </div>
  );
}
