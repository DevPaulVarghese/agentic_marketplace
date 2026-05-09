"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useCopilotAction, useCopilotReadable } from "@copilotkit/react-core";
import { CopilotChat } from "@copilotkit/react-ui";
import {
  Network,
  Sparkles,
  Zap,
  Rocket,
  PlayCircle,
  Lightbulb,
} from "lucide-react";
import { AGENTS, getActiveAgents } from "@/lib/agent-registry";
import AgentCard from "@/components/AgentCard";
import Navbar from "@/components/Navbar";
import WelcomeDialog from "@/components/WelcomeDialog";
import Walkthrough, { type WalkthroughStep } from "@/components/Walkthrough";
import TemplatesGallery from "@/components/TemplatesGallery";
import Tooltip from "@/components/ui/Tooltip";
import { cn } from "@/lib/utils";

const TOUR_STEPS: WalkthroughStep[] = [
  {
    title: "Every agent is a UI generator",
    body: (
      <>
        Each card here is a specialist agent powered by{" "}
        <span className="text-violet-300 font-medium">Google Gemini</span>. They
        don&apos;t reply with paragraphs — they emit typed{" "}
        <span className="text-cyan-300 font-mono text-[12px]">A2UI</span>{" "}
        descriptors that the page renders into interactive UI in real time.
      </>
    ),
    selector: '[data-walkthrough="agent-grid"]',
  },
  {
    title: "Templates → instant launch",
    body: (
      <>
        New here? Click any template and you&apos;ll arrive in the agent
        workspace with the prompt already loaded — see the generative loop run
        without typing a thing.
      </>
    ),
    selector: '[data-walkthrough="templates-section"]',
  },
  {
    title: "Need a Canvas?",
    body: (
      <>
        Switch to <span className="text-cyan-300 font-medium">Canvas</span> for
        an open-ended sandbox where the agent composes layouts from primitives —
        drag, zoom, rearrange.
      </>
    ),
    selector: '[data-walkthrough="nav-canvas"]',
  },
  {
    title: "Open the Orchestrator",
    body: (
      <>
        Not sure which agent you need? Pop the floating orchestrator and
        describe your goal — it routes you to the right specialist with full
        context handoff.
      </>
    ),
    selector: '[data-walkthrough="orchestrator-button"]',
    cta: "Finish",
  },
];

const PROTOCOLS = [
  {
    name: "A2UI",
    color: "violet" as const,
    desc: "Typed component descriptors agents emit at runtime",
    long: "A discriminated-union JSON schema that maps cleanly onto React components. The agent picks a `type` and the renderer takes over.",
  },
  {
    name: "AG-UI",
    color: "cyan" as const,
    desc: "Streaming transport layer — agent state to frontend",
    long: "CopilotKit's Agent-UI streaming protocol pushes intermediate state, tool results, and renderAndWaitForResponse loops back to the browser as they happen.",
  },
  {
    name: "CopilotKit",
    color: "emerald" as const,
    desc: "React framework wiring agents to generative UI",
    long: "useCopilotAction defines a typed function the agent can call. The handler runs in the browser, mutates UI state, and returns a tool result — no chat needed.",
  },
  {
    name: "MCP",
    color: "amber" as const,
    desc: "Model Context Protocol tools powering each agent",
    long: "Two MCP servers (port 3001 marketplace, 3002 shadcn) expose typed tools the agent can call: analyze_data, evaluate_project, build_declarative_ui, and more.",
  },
];

export default function MarketplacePage() {
  const router = useRouter();
  const [highlightedAgent, setHighlightedAgent] = useState<string | null>(null);
  const [showOrchestrator, setShowOrchestrator] = useState(false);
  const [tourOpen, setTourOpen] = useState(false);

  const activeAgents = getActiveAgents();

  useEffect(() => {
    const onTrigger = () => setTourOpen(true);
    window.addEventListener("agentic-marketplace:start-tour", onTrigger);
    return () =>
      window.removeEventListener("agentic-marketplace:start-tour", onTrigger);
  }, []);

  // ─── Make marketplace state readable to the orchestrator AI ────────────────
  useCopilotReadable({
    description: "Available agents in the marketplace and their capabilities",
    value: activeAgents.map((a) => ({
      id: a.id,
      name: a.name,
      tagline: a.tagline,
      capabilities: a.capabilities.map((c) => c.label),
    })),
  });

  // ─── Orchestrator Action: Navigate to specific agent ────────────────────────
  useCopilotAction({
    name: "navigateToAgent",
    description:
      "Navigate the user to a specific agent workspace with optional context",
    parameters: [
      {
        name: "agentId",
        type: "string",
        description: "The agent ID to navigate to",
        required: true,
      },
      {
        name: "initialContext",
        type: "string",
        description:
          "Initial context or task description to pre-load in the agent",
      },
    ],
    handler: async ({ agentId, initialContext }) => {
      const agent = AGENTS.find((a) => a.id === agentId);
      if (!agent) return `Agent ${agentId} not found`;

      const url = initialContext
        ? `/agent/${agentId}?context=${encodeURIComponent(initialContext)}`
        : `/agent/${agentId}`;

      setHighlightedAgent(agentId);
      setTimeout(() => router.push(url), 600);
      return `Routing to ${agent.name}`;
    },
  });

  // ─── Orchestrator Action: Highlight agent cards ────────────────────────────
  useCopilotAction({
    name: "highlightAgents",
    description: "Highlight specific agents to draw the user's attention to them",
    parameters: [
      {
        name: "agentIds",
        type: "string[]",
        description: "Array of agent IDs to highlight",
        required: true,
      },
      {
        name: "reason",
        type: "string",
        description: "Why these agents are relevant",
      },
    ],
    handler: async ({ agentIds, reason }) => {
      if (agentIds?.length) {
        setHighlightedAgent(agentIds[0]);
      }
      return reason ?? "Agents highlighted";
    },
  });

  return (
    <div className="min-h-screen bg-[#020410]">
      <Navbar />

      <WelcomeDialog onStartTour={() => setTourOpen(true)} />
      <Walkthrough
        open={tourOpen}
        steps={TOUR_STEPS}
        onClose={() => setTourOpen(false)}
      />

      {/* Hero */}
      <section className="relative pt-20 pb-16 px-6 overflow-hidden">
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="aurora-blob absolute -top-20 left-1/4 w-[600px] h-[400px] bg-violet-600/20 rounded-full blur-3xl" />
          <div
            className="aurora-blob absolute -top-10 right-1/4 w-[500px] h-[400px] bg-cyan-500/15 rounded-full blur-3xl"
            style={{ animationDelay: "-7s" }}
          />
          <div className="absolute inset-0 bg-[linear-gradient(to_right,#0c0e22_1px,transparent_1px),linear-gradient(to_bottom,#0c0e22_1px,transparent_1px)] bg-[size:48px_48px] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)] opacity-40" />
        </div>

        <div className="relative max-w-5xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-violet-500/10 border border-violet-500/30 text-violet-300 text-xs font-medium mb-6 backdrop-blur-sm">
            <Sparkles className="w-3 h-3" />
            Generative UI · AI Tinkerers EIN Hackathon · May 2026
          </div>

          <h1 className="text-5xl sm:text-6xl font-bold tracking-tight text-white mb-5 leading-[1.1]">
            Agents that{" "}
            <span className="bg-gradient-to-r from-violet-400 via-fuchsia-400 to-cyan-400 bg-clip-text text-transparent">
              render their own UI
            </span>
          </h1>
          <p className="text-base sm:text-lg text-slate-300/90 max-w-2xl mx-auto mb-8 leading-relaxed">
            Every dashboard, form, scoring panel, and approval flow you see is
            generated at runtime by an AI agent — no chatboxes, no templates.
            Powered by{" "}
            <span className="text-violet-300 font-medium">Google Gemini</span>{" "}
            via <span className="text-cyan-300 font-medium">A2UI</span>,{" "}
            <span className="text-emerald-300 font-medium">AG-UI</span>, and{" "}
            <span className="text-amber-300 font-medium">MCP</span>.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 mb-10">
            <button
              onClick={() => setTourOpen(true)}
              className="group flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-violet-500 to-cyan-500 hover:from-violet-400 hover:to-cyan-400 text-white text-sm font-medium shadow-lg shadow-violet-500/30 transition-all"
            >
              <PlayCircle className="w-4 h-4" />
              Take the 60-second tour
            </button>
            <button
              onClick={() => {
                document
                  .getElementById("templates-gallery")
                  ?.scrollIntoView({ behavior: "smooth", block: "start" });
              }}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl border border-slate-700 bg-slate-900/40 hover:bg-slate-800 text-slate-200 text-sm font-medium transition-colors"
            >
              <Lightbulb className="w-4 h-4 text-amber-400" />
              Try a template
            </button>
          </div>

          <div className="flex items-center justify-center gap-6 flex-wrap text-xs text-slate-500 font-mono">
            {PROTOCOLS.map((p) => (
              <Tooltip
                key={p.name}
                content={
                  <span className="block max-w-[260px] whitespace-normal text-left text-[11px] leading-relaxed">
                    <span className="block font-semibold text-white mb-1">
                      {p.name}
                    </span>
                    {p.long}
                  </span>
                }
                side="bottom"
              >
                <span className="flex items-center gap-1.5 cursor-help">
                  <span
                    className={cn(
                      "w-2 h-2 rounded-full inline-block",
                      p.color === "violet" && "bg-violet-500",
                      p.color === "cyan" && "bg-cyan-500",
                      p.color === "emerald" && "bg-emerald-500",
                      p.color === "amber" && "bg-amber-500"
                    )}
                  />
                  {p.name}
                </span>
              </Tooltip>
            ))}
          </div>
        </div>
      </section>

      {/* Agent Grid */}
      <section className="px-6 pb-12 max-w-6xl mx-auto">
        <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
          <div>
            <h2 className="text-sm font-medium text-slate-400 uppercase tracking-widest">
              Available Agents
            </h2>
            <p className="text-xs text-slate-500 mt-1">
              Click an agent to enter its workspace and start generating UI.
            </p>
          </div>
          <Tooltip
            content="Floating chat — describe a goal and the orchestrator routes you"
            side="left"
          >
            <button
              data-walkthrough="orchestrator-button"
              onClick={() => setShowOrchestrator((v) => !v)}
              className={cn(
                "flex items-center gap-2 px-3 py-1.5 rounded-lg border text-xs transition-all",
                showOrchestrator
                  ? "bg-violet-500/15 border-violet-500/40 text-violet-200"
                  : "bg-slate-800 border-slate-700 text-slate-300 hover:border-violet-500/50 hover:text-violet-300"
              )}
            >
              <Network className="w-3 h-3" />
              {showOrchestrator ? "Hide" : "Open"} Orchestrator
            </button>
          </Tooltip>
        </div>

        <div
          data-walkthrough="agent-grid"
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"
        >
          {activeAgents.map((agent) => (
            <AgentCard
              key={agent.id}
              agent={agent}
              highlighted={highlightedAgent === agent.id}
              onClick={() => router.push(`/agent/${agent.id}`)}
            />
          ))}
        </div>
      </section>

      {/* Templates */}
      <div data-walkthrough="templates-section">
        <TemplatesGallery />
      </div>

      {/* Protocol Strip */}
      <section className="px-6 pb-16 max-w-6xl mx-auto">
        <h2 className="text-sm font-medium text-slate-400 uppercase tracking-widest mb-4">
          Built on
        </h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {PROTOCOLS.map((p) => (
            <Tooltip
              key={p.name}
              content={
                <span className="block max-w-[260px] whitespace-normal text-left text-[11px] leading-relaxed">
                  {p.long}
                </span>
              }
              side="top"
            >
              <div className="p-4 rounded-xl bg-slate-900/50 border border-slate-800 hover:border-slate-700 transition-colors cursor-help w-full">
                <span
                  className={cn(
                    "text-xs font-mono font-bold px-2 py-0.5 rounded inline-block",
                    p.color === "violet" && "text-violet-400 bg-violet-500/10",
                    p.color === "cyan" && "text-cyan-400 bg-cyan-500/10",
                    p.color === "emerald" &&
                      "text-emerald-400 bg-emerald-500/10",
                    p.color === "amber" && "text-amber-400 bg-amber-500/10"
                  )}
                >
                  {p.name}
                </span>
                <p className="text-xs text-slate-400 mt-2 leading-relaxed text-left">
                  {p.desc}
                </p>
              </div>
            </Tooltip>
          ))}
        </div>
      </section>

      {/* Get-started footer banner */}
      <section className="px-6 pb-16 max-w-6xl mx-auto">
        <div className="relative rounded-2xl overflow-hidden border border-slate-800 bg-gradient-to-br from-slate-900 via-violet-900/10 to-slate-900 p-6 sm:p-8">
          <div className="aurora-blob absolute -top-20 -right-20 w-[300px] h-[300px] bg-violet-500/10 rounded-full blur-3xl pointer-events-none" />
          <div className="relative flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5">
            <div className="flex-1">
              <div className="flex items-center gap-2 text-amber-400 mb-2">
                <Zap className="w-4 h-4" />
                <span className="text-xs font-mono uppercase tracking-wider">
                  No setup needed
                </span>
              </div>
              <h3 className="text-lg sm:text-xl font-bold text-white mb-1">
                Ready in one click
              </h3>
              <p className="text-sm text-slate-400 max-w-xl">
                Templates seed an agent with a real prompt so you can watch the
                A2UI loop end-to-end without typing a thing.
              </p>
            </div>
            <button
              onClick={() => {
                document
                  .getElementById("templates-gallery")
                  ?.scrollIntoView({ behavior: "smooth" });
              }}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white text-slate-900 hover:bg-slate-100 text-sm font-semibold transition-colors whitespace-nowrap"
            >
              <Rocket className="w-4 h-4" />
              Pick a template
            </button>
          </div>
        </div>
      </section>

      {/* Orchestrator Chat Panel */}
      {showOrchestrator && (
        <div className="fixed bottom-6 right-6 w-96 h-[560px] rounded-2xl overflow-hidden shadow-2xl border border-slate-700 z-50 a2ui-enter">
          <CopilotChat
            instructions={`You are the Orchestrator of the Agentic Marketplace.
Help users find the right agent and route them there.
When you know which agent fits their need, call navigateToAgent immediately.
If multiple agents match, call highlightAgents to draw attention to them first.
Be concise — one sentence, then act.`}
            labels={{
              title: "Orchestrator",
              initial:
                "Describe what you want to do and I'll route you to the right agent.",
              placeholder: "What do you want to build or analyze?",
            }}
            className="h-full"
          />
        </div>
      )}
    </div>
  );
}
