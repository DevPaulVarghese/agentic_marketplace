"use client";

import { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import {
  useCopilotAction,
  useCopilotReadable,
} from "@copilotkit/react-core";
import { CopilotChat } from "@copilotkit/react-ui";
import { PanelLeft, PanelRight, Sparkles, ChevronRight, Code2 } from "lucide-react";
import { cn } from "@/lib/utils";
import type { AgentDefinition } from "@/lib/agent-registry";
import type { A2UIDescriptor } from "@/lib/a2ui-types";
import GenerativeUIRenderer from "./GenerativeUIRenderer";
import LoadingSkeleton from "./ui/LoadingSkeleton";
import Navbar from "./Navbar";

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
    <div className="flex items-center gap-2 text-xs text-violet-400 py-1.5 px-3 rounded-lg bg-violet-500/10 border border-violet-500/20 my-1 a2ui-enter">
      <Sparkles className="w-3 h-3 flex-shrink-0" />
      <span>
        <span className="font-mono">{descriptorType}</span> rendered in workspace panel
        {title && ` — ${title}`}
      </span>
      <span className="ml-auto text-violet-600 font-mono text-[10px]">A2UI</span>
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
  const uiPanelRef = useRef<HTMLDivElement>(null);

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
          "Array of chart configs. Each: { id, type (bar|line|area|pie), title, data: [{[xKey]: val, [yKey]: val}], xKey, yKeys: [string], colors?, description? }",
        required: true,
      },
      {
        name: "metrics",
        type: "object[]",
        description:
          "Key metric cards. Each: { id, label, value, unit?, change?, trend? (up|down|neutral), description? }",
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
        setIsStreaming(true);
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
        setIsStreaming(true);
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

      // Import lazily to avoid issues
      const ApprovalFlowImport = require("./ui/ApprovalFlow").default;
      return (
        <ApprovalFlowImport
          descriptor={descriptor}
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
        setIsStreaming(true);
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
        setIsStreaming(true);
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
            <div className="flex items-center gap-1.5 text-xs text-violet-400">
              <Sparkles className="w-3 h-3 animate-pulse" />
              <span>Generating UI…</span>
            </div>
          )}
        </div>

        <div className="flex items-center gap-1">
          <button
            onClick={() => setShowInspector((v) => !v)}
            className={cn(
              "p-1.5 rounded-lg text-xs transition-colors",
              showInspector
                ? "bg-violet-500/20 text-violet-400"
                : "text-slate-500 hover:text-slate-300"
            )}
            title="A2UI Protocol Inspector"
          >
            <Code2 className="w-4 h-4" />
          </button>
          <button
            onClick={() => setLayout(layout === "ui-full" ? "split" : "ui-full")}
            className={cn(
              "p-1.5 rounded-lg transition-colors",
              layout === "ui-full" ? "bg-slate-700 text-white" : "text-slate-500 hover:text-slate-300"
            )}
            title="Expand UI panel"
          >
            <PanelLeft className="w-4 h-4" />
          </button>
          <button
            onClick={() => setLayout(layout === "chat-full" ? "split" : "chat-full")}
            className={cn(
              "p-1.5 rounded-lg transition-colors",
              layout === "chat-full" ? "bg-slate-700 text-white" : "text-slate-500 hover:text-slate-300"
            )}
            title="Expand chat panel"
          >
            <PanelRight className="w-4 h-4" />
          </button>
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
                  <Code2 className="w-3 h-3 text-violet-400" />
                  <span className="text-xs font-mono text-violet-400">A2UI / AG-UI Event Stream</span>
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
                        <span className="text-violet-400">{event.type}</span>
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
                <EmptyUIState agent={agent} isStreaming={isStreaming} />
              )}
            </div>
          </div>
        )}

        {/* ── Right: CopilotKit Chat Panel ── */}
        {isChatVisible && (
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

function EmptyUIState({ agent, isStreaming }: { agent: AgentDefinition; isStreaming: boolean }) {
  if (isStreaming) {
    return (
      <div className="flex flex-col items-center justify-center h-64 text-center">
        <div className="w-10 h-10 rounded-full border-2 border-violet-500 border-t-transparent animate-spin mb-4" />
        <p className="text-sm text-violet-400 font-medium">Agent generating UI…</p>
        <p className="text-xs text-slate-500 mt-1">Components will appear here as the agent reasons</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center h-full min-h-64 text-center px-8 py-12">
      <div className="w-16 h-16 rounded-2xl bg-slate-800/50 border border-slate-700 flex items-center justify-center mb-5">
        <Sparkles className="w-8 h-8 text-slate-600" />
      </div>
      <h3 className="text-base font-semibold text-white mb-2">UI generated here</h3>
      <p className="text-sm text-slate-400 max-w-sm mb-6 leading-relaxed">
        When you chat with the agent, it renders interactive components in this panel — not text.
        Charts, scoring dashboards, approval flows, generated at runtime from A2UI descriptors.
      </p>
      <div className="w-full max-w-sm space-y-2">
        <p className="text-xs text-slate-500 uppercase tracking-wide mb-3">Try these prompts</p>
        {agent.examplePrompts.slice(0, 2).map((prompt, i) => (
          <div
            key={i}
            className="flex items-start gap-2 p-3 rounded-xl bg-slate-800/30 border border-slate-700/50 text-left"
          >
            <ChevronRight className="w-3 h-3 text-slate-600 mt-0.5 flex-shrink-0" />
            <p className="text-xs text-slate-400 leading-relaxed">{prompt}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
