"use client";

import {
  BarChart3,
  Trophy,
  Code2,
  Network,
  ArrowRight,
  Zap,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { AgentDefinition } from "@/lib/agent-registry";

const ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  BarChart3,
  Trophy,
  Code2,
  Network,
};

const ACCENT_CLASSES: Record<
  string,
  { border: string; badge: string; icon: string; glow: string; arrow: string }
> = {
  blue: {
    border: "border-blue-500/30 hover:border-blue-500/60",
    badge: "bg-blue-500/10 text-blue-400",
    icon: "bg-blue-500/10 text-blue-400",
    glow: "group-hover:shadow-blue-500/10",
    arrow: "text-blue-400",
  },
  emerald: {
    border: "border-emerald-500/30 hover:border-emerald-500/60",
    badge: "bg-emerald-500/10 text-emerald-400",
    icon: "bg-emerald-500/10 text-emerald-400",
    glow: "group-hover:shadow-emerald-500/10",
    arrow: "text-emerald-400",
  },
  amber: {
    border: "border-amber-500/30 hover:border-amber-500/60",
    badge: "bg-amber-500/10 text-amber-400",
    icon: "bg-amber-500/10 text-amber-400",
    glow: "group-hover:shadow-amber-500/10",
    arrow: "text-amber-400",
  },
  violet: {
    border: "border-violet-500/30 hover:border-violet-500/60",
    badge: "bg-violet-500/10 text-violet-400",
    icon: "bg-violet-500/10 text-violet-400",
    glow: "group-hover:shadow-violet-500/10",
    arrow: "text-violet-400",
  },
};

interface Props {
  agent: AgentDefinition;
  highlighted?: boolean;
  onClick?: () => void;
}

export default function AgentCard({ agent, highlighted, onClick }: Props) {
  const Icon = ICONS[agent.icon] ?? BarChart3;
  const accent = ACCENT_CLASSES[agent.accentColor] ?? ACCENT_CLASSES.violet;

  return (
    <button
      onClick={onClick}
      className={cn(
        "group relative flex flex-col text-left p-5 rounded-2xl",
        "bg-slate-900/60 border transition-all duration-300",
        "hover:shadow-xl hover:-translate-y-0.5",
        accent.border,
        accent.glow,
        highlighted && "ring-2 ring-violet-500/50 scale-[1.02]"
      )}
    >
      {/* Background gradient */}
      <div
        className={cn(
          "absolute inset-0 rounded-2xl bg-gradient-to-br opacity-0 group-hover:opacity-100 transition-opacity duration-300",
          agent.bgGradient
        )}
      />

      <div className="relative">
        {/* Icon + Status */}
        <div className="flex items-start justify-between mb-4">
          <div className={cn("p-2.5 rounded-xl", accent.icon)}>
            <Icon className="w-5 h-5" />
          </div>
          <div className="flex items-center gap-1.5">
            {agent.status === "beta" && (
              <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-400 border border-amber-500/30">
                BETA
              </span>
            )}
            {agent.status === "active" && (
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            )}
          </div>
        </div>

        {/* Name + Tagline */}
        <h3 className="font-semibold text-white text-sm mb-1">{agent.name}</h3>
        <p className="text-xs text-slate-400 leading-relaxed mb-4">
          {agent.tagline}
        </p>

        {/* UI Type Badges */}
        <div className="flex flex-wrap gap-1.5 mb-4">
          {agent.uiTypes.map((type) => (
            <span
              key={type}
              className={cn("text-[10px] font-mono px-2 py-0.5 rounded-full border", accent.badge, "border-current/20")}
            >
              {type}
            </span>
          ))}
        </div>

        {/* MCP Tools */}
        <div className="flex items-center gap-1 mt-auto">
          <Zap className="w-3 h-3 text-slate-600" />
          <span className="text-[10px] text-slate-600 font-mono">
            {agent.mcpTools.join(", ")}
          </span>
        </div>

        {/* CTA arrow */}
        <div
          className={cn(
            "absolute bottom-0 right-0 opacity-0 group-hover:opacity-100 transition-all duration-200 translate-x-1 group-hover:translate-x-0",
            accent.arrow
          )}
        >
          <ArrowRight className="w-4 h-4" />
        </div>
      </div>
    </button>
  );
}
