"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useCopilotAction, useCopilotReadable } from "@copilotkit/react-core";
import { CopilotChat } from "@copilotkit/react-ui";
import { Network, Sparkles, Zap } from "lucide-react";
import { AGENTS, getActiveAgents } from "@/lib/agent-registry";
import AgentCard from "@/components/AgentCard";
import Navbar from "@/components/Navbar";

export default function MarketplacePage() {
  const router = useRouter();
  const [highlightedAgent, setHighlightedAgent] = useState<string | null>(null);
  const [showOrchestrator, setShowOrchestrator] = useState(false);

  const activeAgents = getActiveAgents();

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
        description: "Initial context or task description to pre-load in the agent",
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
      return `Routing to ${agent.name}...`;
    },
    render: ({ status, args }) => {
      if (status === "inProgress" || status === "executing") {
        const agent = AGENTS.find((a) => a.id === args.agentId);
        return (
          <div className="flex items-center gap-3 p-3 rounded-lg bg-violet-500/10 border border-violet-500/30 text-sm text-violet-300 a2ui-enter">
            <Zap className="w-4 h-4 animate-pulse" />
            <span>Routing to {agent?.name ?? args.agentId}…</span>
          </div>
        );
      }
      return null;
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
    render: ({ args }) => {
      if (args.agentIds?.length) {
        args.agentIds.forEach((id: string) => setHighlightedAgent(id));
      }
      return (
        <div className="p-3 rounded-lg bg-slate-800/50 border border-slate-700 text-sm text-slate-300 a2ui-enter">
          <p className="font-medium text-white mb-1">Recommended agents</p>
          <p>{args.reason}</p>
        </div>
      );
    },
  });

  return (
    <div className="min-h-screen bg-[#020410]">
      <Navbar />

      {/* Hero */}
      <section className="relative pt-20 pb-12 px-6 overflow-hidden">
        {/* Background glow */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-violet-600/10 rounded-full blur-3xl" />
        </div>

        <div className="relative max-w-5xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-violet-500/10 border border-violet-500/20 text-violet-400 text-xs font-medium mb-6">
            <Sparkles className="w-3 h-3" />
            Generative UI Global Hackathon · AI Tinkerers EIN
          </div>

          <h1 className="text-5xl font-bold tracking-tight text-white mb-4">
            Agents that{" "}
            <span className="bg-gradient-to-r from-violet-400 to-cyan-400 bg-clip-text text-transparent">
              render UI
            </span>
          </h1>
          <p className="text-lg text-slate-400 max-w-2xl mx-auto mb-8">
            Every agent in this marketplace generates interactive forms, dashboards, and
            approval flows at runtime — from agent output, not templates. No chatboxes.
          </p>

          <div className="flex items-center justify-center gap-6 text-xs text-slate-500 font-mono">
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-violet-500 inline-block" /> A2UI
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-cyan-500 inline-block" /> AG-UI
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block" /> CopilotKit
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-amber-500 inline-block" /> MCP
            </span>
          </div>
        </div>
      </section>

      {/* Agent Grid */}
      <section className="px-6 pb-12 max-w-6xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-sm font-medium text-slate-400 uppercase tracking-widest">
            Available Agents
          </h2>
          <button
            onClick={() => setShowOrchestrator((v) => !v)}
            className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-800 border border-slate-700 text-slate-300 text-xs hover:border-violet-500/50 hover:text-violet-300 transition-colors"
          >
            <Network className="w-3 h-3" />
            {showOrchestrator ? "Hide" : "Open"} Orchestrator
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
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

      {/* Protocol Strip */}
      <section className="px-6 pb-16 max-w-6xl mx-auto">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {[
            {
              name: "A2UI",
              color: "violet",
              desc: "Typed component descriptors agents emit at runtime",
            },
            {
              name: "AG-UI",
              color: "cyan",
              desc: "Streaming transport layer — agent state to frontend",
            },
            {
              name: "CopilotKit",
              color: "emerald",
              desc: "React framework wiring agents to generative UI",
            },
            {
              name: "MCP",
              color: "amber",
              desc: "Model Context Protocol tools powering each agent",
            },
          ].map((p) => (
            <div
              key={p.name}
              className="p-4 rounded-xl bg-slate-900/50 border border-slate-800"
            >
              <span
                className={`text-xs font-mono font-bold text-${p.color}-400 bg-${p.color}-500/10 px-2 py-0.5 rounded`}
              >
                {p.name}
              </span>
              <p className="text-xs text-slate-400 mt-2 leading-relaxed">{p.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Orchestrator Chat Panel */}
      {showOrchestrator && (
        <div className="fixed bottom-6 right-6 w-96 h-[560px] rounded-2xl overflow-hidden shadow-2xl border border-slate-700 z-50 a2ui-enter">
          <CopilotChat
            instructions={`You are the Orchestrator of the EIN Agentic Marketplace.
Help users find the right agent and route them there.
When you know which agent fits their need, call navigateToAgent immediately.
If multiple agents match, call highlightAgents to draw attention to them first.
Be concise — one sentence, then act.`}
            labels={{
              title: "Orchestrator",
              initial: "Describe what you want to do and I'll route you to the right agent.",
              placeholder: "What do you want to build or analyze?",
            }}
            className="h-full"
          />
        </div>
      )}
    </div>
  );
}
