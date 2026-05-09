"use client";

import { useState, useRef, useEffect } from "react";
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

// ─── A2UI Event Log entry (for the protocol inspector) ────────────────────────
interface A2UIEvent {
  id: string;
  timestamp: number;
  type: string;
  descriptorType: string;
  agentId: string;
}

// ─── Main Workspace ───────────────────────────────────────────────────────────

export default function AgentWorkspace({ agent, initialContext }: Props) {
  const router = useRouter();
  const [layout, setLayout] = useState<PanelLayout>("split");
  const [activeDescriptor, setActiveDescriptor] = useState<A2UIDescriptor | null>(null);
  const [isStreaming, setIsStreaming] = useState(false);
  const [agentResponseCallback, setAgentResponseCallback] = useState<((value: string) => void) | null>(null);
  const [showInspector, setShowInspector] = useState(false);
  const [eventLog, setEventLog] = useState<A2UIEvent[]>([]);
  const uiPanelRef = useRef<HTMLDivElement>(null);

  // ─── Log an A2UI event (for the inspector panel) ──────────────────────────
  const logEvent = (type: string, descriptorType: string) => {
    setEventLog((prev) => [
      {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        timestamp: Date.now(),
        type,
        descriptorType,
        agentId: agent.id,
      },
      ...prev.slice(0, 19),
    ]);
  };

  // ─── Make agent context readable to the AI ─────────────────────────────────
  useCopilotReadable({
    description: `Current agent: ${agent.name}. Available UI rendering actions and capabilities`,
    value: {
      agentId: agent.id,
      agentName: agent.name,
      capabilities: agent.capabilities.map((c) => c.label),
      availableActions: agent.availableActions,
      mcpTools: agent.mcpTools,
    },
  });

  if (initialContext) {
    useCopilotReadable({
      description: "Pre-loaded context passed from the orchestrator",
      value: { initialContext },
    });
  }

  // ─── Action: Render Data Dashboard (Data Analyst agent) ──────────────────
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
          'Array of chart configs. Each: { id, type (bar|line|area|pie), title, data: [{[xKey]: val, [yKey]: val}], xKey, yKeys: [string], colors?, description? }',
        required: true,
      },
      {
        name: "metrics",
        type: "object[]",
        description:
          "Key metric cards. Each: { id, label, value, unit?, change?, trend? (up|down|neutral), description? }",
      },
      {
        name: "insights",
        type: "string[]",
        description: "2-4 key insights as bullet strings",
      },
      {
        name: "table",
        type: "object",
        description:
          "Optional data table: { columns: [{key, label, type?}], rows: [{...}], title? }",
      },
    ],
    render: ({ status, args }) => {
      if (status === "inProgress" || status === "executing") {
        setIsStreaming(true);
        return (
          <div className="w-full">
            <LoadingSkeleton type="dashboard" />
          </div>
        );
      }

      if (status === "complete" && args) {
        setIsStreaming(false);
        const descriptor: A2UIDescriptor = {
          type: "dashboard",
          agentId: agent.id,
          ...(args as object),
        } as A2UIDescriptor;

        setActiveDescriptor(descriptor);
        logEvent("component:render", "dashboard");

        // Scroll UI panel into view
        setTimeout(() => uiPanelRef.current?.scrollTo({ top: 0, behavior: "smooth" }), 100);
      }

      return null;
    },
  });

  // ─── Action: Render Scoring Dashboard (Hackathon Evaluator agent) ─────────
  useCopilotAction({
    name: "renderScoringDashboard",
    description:
      "Render an interactive scoring dashboard for hackathon project evaluation. Call this when you have evaluated a project — NEVER return scores as plain text.",
    parameters: [
      { name: "projectName", type: "string", required: true },
      { name: "projectDescription", type: "string" },
      {
        name: "criteria",
        type: "object[]",
        description:
          "Scoring criteria. Each: { id, label, score (1-5), maxScore: 5, feedback, strengths?: string[], improvements?: string[] }",
        required: true,
      },
      { name: "overallScore", type: "number", required: true },
      { name: "maxScore", type: "number", required: true },
      { name: "recommendation", type: "string", required: true },
      { name: "submissionReady", type: "boolean", required: true },
    ],
    render: ({ status, args }) => {
      if (status === "inProgress" || status === "executing") {
        setIsStreaming(true);
        return <LoadingSkeleton type="scoring" />;
      }

      if (status === "complete" && args) {
        setIsStreaming(false);
        const descriptor: A2UIDescriptor = {
          type: "scoring",
          agentId: agent.id,
          ...(args as object),
        } as A2UIDescriptor;

        setActiveDescriptor(descriptor);
        logEvent("component:render", "scoring");
        setTimeout(() => uiPanelRef.current?.scrollTo({ top: 0, behavior: "smooth" }), 100);
      }

      return null;
    },
  });

  // ─── Action: Present Approval Flow (Hackathon Evaluator + Code Reviewer) ──
  useCopilotAction({
    name: "presentApprovalFlow",
    description:
      "Render an interactive approval/rejection flow. The user's response is sent back to you as a tool result — use it to continue the workflow.",
    parameters: [
      { name: "title", type: "string", required: true },
      { name: "summary", type: "string", required: true },
      { name: "details", type: "string[]" },
      {
        name: "actions",
        type: "object[]",
        description:
          "Actions the user can take. Each: { id, label, value, variant (primary|secondary|danger|success), requiresReason?: boolean }",
        required: true,
      },
    ],
    // renderAndWaitForResponse: wait for user to interact, then return their choice
    renderAndWaitForResponse: ({ args, respond }) => {
      setIsStreaming(false);
      const descriptor: A2UIDescriptor = {
        type: "approval",
        agentId: agent.id,
        ...(args as object),
      } as A2UIDescriptor;

      setActiveDescriptor(descriptor);
      logEvent("component:render", "approval");

      return (
        <GenerativeUIRenderer
          descriptor={descriptor}
          onRespond={(value, reason) => {
            logEvent("user:action", "approval-response");
            respond(reason ? `${value} — Reason: ${reason}` : value);
          }}
        />
      );
    },
  });

  // ─── Action: Render Code Review (Code Reviewer agent) ────────────────────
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
        description:
          "Diff lines. Each: { lineNumber?, type (added|removed|unchanged|info), content }",
        required: true,
      },
      {
        name: "comments",
        type: "object[]",
        description:
          "Review comments. Each: { id, lineNumber?, severity (error|warning|suggestion|info), message, suggestion? }",
        required: true,
      },
      { name: "summary", type: "string", required: true },
      { name: "riskLevel", type: "string", description: "low | medium | high | critical", required: true },
    ],
    render: ({ status, args }) => {
      if (status === "inProgress" || status === "executing") {
        setIsStreaming(true);
        return <LoadingSkeleton type="code-review" />;
      }

      if (status === "complete" && args) {
        setIsStreaming(false);
        const descriptor: A2UIDescriptor = {
          type: "code-review",
          agentId: agent.id,
          ...(args as object),
        } as A2UIDescriptor;

        setActiveDescriptor(descriptor);
        logEvent("component:render", "code-review");
        setTimeout(() => uiPanelRef.current?.scrollTo({ top: 0, behavior: "smooth" }), 100);
      }

      return null;
    },
  });

  // ─── Action: Render Insight Panel (Orchestrator) ───────────────────────────
  useCopilotAction({
    name: "renderInsightPanel",
    description: "Render an insight panel with findings, warnings, and recommendations.",
    parameters: [
      { name: "title", type: "string", required: true },
      {
        name: "items",
        type: "object[]",
        description:
          "Insight items. Each: { id, type (finding|warning|recommendation|info), title, body, priority? (high|medium|low) }",
        required: true,
      },
    ],
    render: ({ status, args }) => {
      if (status === "inProgress" || status === "executing") {
        setIsStreaming(true);
        return <LoadingSkeleton type="generic" />;
      }

      if (status === "complete" && args) {
        setIsStreaming(false);
        const descriptor: A2UIDescriptor = {
          type: "insights",
          agentId: agent.id,
          ...(args as object),
        } as A2UIDescriptor;

        setActiveDescriptor(descriptor);
        logEvent("component:render", "insights");
        setTimeout(() => uiPanelRef.current?.scrollTo({ top: 0, behavior: "smooth" }), 100);
      }

      return null;
    },
  });

  // ─── Action: Navigate to another agent (Orchestrator routing) ────────────
  useCopilotAction({
    name: "navigateToAgent",
    description: "Navigate to a specific agent in the marketplace",
    parameters: [
      { name: "agentId", type: "string", required: true },
      { name: "initialContext", type: "string" },
    ],
    handler: async ({ agentId, initialContext }) => {
      const url = initialContext
        ? `/agent/${agentId}?context=${encodeURIComponent(initialContext)}`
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
          {/* Protocol inspector toggle */}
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

          {/* Layout toggles */}
          <button
            onClick={() => setLayout(layout === "ui-full" ? "split" : "ui-full")}
            className={cn(
              "p-1.5 rounded-lg transition-colors",
              layout === "ui-full"
                ? "bg-slate-700 text-white"
                : "text-slate-500 hover:text-slate-300"
            )}
            title="Expand UI panel"
          >
            <PanelLeft className="w-4 h-4" />
          </button>
          <button
            onClick={() => setLayout(layout === "chat-full" ? "split" : "chat-full")}
            className={cn(
              "p-1.5 rounded-lg transition-colors",
              layout === "chat-full"
                ? "bg-slate-700 text-white"
                : "text-slate-500 hover:text-slate-300"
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
              "overflow-y-auto border-r border-slate-800/50 transition-all duration-300",
              layout === "ui-full" ? "flex-1" : "flex-1 lg:flex-[3]"
            )}
          >
            {/* Protocol Inspector */}
            {showInspector && (
              <div className="p-4 border-b border-slate-800 bg-slate-900/50">
                <div className="flex items-center gap-2 mb-2">
                  <Code2 className="w-3 h-3 text-violet-400" />
                  <span className="text-xs font-mono text-violet-400">A2UI Event Stream</span>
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
                        <span className="text-slate-500">agent:{event.agentId}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            <div className="p-5">
              {activeDescriptor ? (
                <GenerativeUIRenderer
                  descriptor={activeDescriptor}
                  onRespond={(value, reason) => {
                    logEvent("user:action", "approval-response");
                    agentResponseCallback?.(reason ? `${value}: ${reason}` : value);
                  }}
                />
              ) : (
                <EmptyUIState agent={agent} isStreaming={isStreaming} />
              )}
            </div>
          </div>
        )}

        {/* ── Right: CopilotKit Chat ── */}
        {isChatVisible && (
          <div
            className={cn(
              "flex flex-col border-l border-slate-800/50 transition-all duration-300",
              layout === "chat-full" ? "flex-1" : "w-full lg:w-[380px] lg:flex-none"
            )}
          >
            <CopilotChat
              instructions={`${agent.systemPrompt}

CRITICAL RULES:
- You MUST call the appropriate rendering action for every response that involves data, analysis, or evaluation
- NEVER return results, scores, charts, code reviews, or analysis as plain text
- The user is interacting with an agentic marketplace where you generate interactive UI
- After rendering UI, you can continue the conversation but always reference what you rendered
- When the user says "show me X" or asks a follow-up, call the rendering action again with updated data`}
              labels={{
                title: agent.name,
                initial: agent.examplePrompts[0]
                  ? `I can help you with: ${agent.tagline}\n\nExample: "${agent.examplePrompts[0]}"`
                  : `I'm ${agent.name}. ${agent.tagline}`,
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
}: {
  agent: AgentDefinition;
  isStreaming: boolean;
}) {
  if (isStreaming) {
    return (
      <div className="flex flex-col items-center justify-center h-64 text-center">
        <div className="w-10 h-10 rounded-full border-2 border-violet-500 border-t-transparent animate-spin mb-4" />
        <p className="text-sm text-violet-400 font-medium">Agent is generating UI…</p>
        <p className="text-xs text-slate-500 mt-1">
          Components will appear here as the agent reasons
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center h-full min-h-64 text-center px-8 py-12">
      <div className="w-16 h-16 rounded-2xl bg-slate-800/50 border border-slate-700 flex items-center justify-center mb-5">
        <Sparkles className="w-8 h-8 text-slate-600" />
      </div>
      <h3 className="text-base font-semibold text-white mb-2">
        UI generated here
      </h3>
      <p className="text-sm text-slate-400 max-w-sm mb-6 leading-relaxed">
        When you chat with the agent, it renders interactive components in this
        panel — not text. Charts, scoring dashboards, approval flows, generated
        at runtime.
      </p>

      <div className="w-full max-w-sm space-y-2">
        <p className="text-xs text-slate-500 uppercase tracking-wide mb-3">
          Try these prompts
        </p>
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
