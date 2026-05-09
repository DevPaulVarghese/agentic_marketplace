"use client";

import { useRouter } from "next/navigation";
import {
  BarChart3,
  Trophy,
  Code2,
  Network,
  Layers,
  ArrowRight,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface Template {
  title: string;
  body: string;
  agentId: string;
  prompt: string;
  icon: React.ComponentType<{ className?: string }>;
  accent: "violet" | "cyan" | "emerald" | "amber" | "blue";
  tag: string;
}

const TEMPLATES: Template[] = [
  {
    title: "Quarterly sales dashboard",
    body: "Hand the agent a few revenue figures and watch it pick chart types, surface KPIs, and stream a full dashboard in seconds.",
    agentId: "data-analyst",
    prompt:
      "Analyze this quarterly sales data and render a dashboard: Q1: $120k, Q2: $145k, Q3: $98k, Q4: $210k. Break it down by quarter with a bar chart, a trend line, and surface key metrics.",
    icon: BarChart3,
    accent: "blue",
    tag: "Data Analyst",
  },
  {
    title: "Score my hackathon entry",
    body: "Paste a project pitch and get a generated 5-criterion radar score, per-criterion feedback, and a submission readiness verdict.",
    agentId: "hackathon-evaluator",
    prompt:
      "Evaluate my project: an agentic marketplace where AI agents render their own UI at runtime using A2UI descriptors, AG-UI streaming, CopilotKit, and MCP. Score it against the 5 official judging criteria.",
    icon: Trophy,
    accent: "emerald",
    tag: "Evaluator",
  },
  {
    title: "Security review of an API handler",
    body: "Drop in a snippet — get an annotated diff with severity ratings, an OWASP-aware summary, and an approval flow that loops back into the chat.",
    agentId: "code-reviewer",
    prompt:
      "Review this Python endpoint for SQL injection and authentication issues:\n\ndef get_user(id):\n    return db.query(f'SELECT * FROM users WHERE id={id}')",
    icon: Code2,
    accent: "amber",
    tag: "Code Reviewer",
  },
  {
    title: "Multi-agent workflow",
    body: "Give the orchestrator a high-level goal — it detects intent, plans the steps, and routes you to the right specialist.",
    agentId: "orchestrator",
    prompt:
      "I have raw sales data I want analysed first, then I'd like to evaluate whether the dashboard would make a good hackathon submission.",
    icon: Network,
    accent: "violet",
    tag: "Orchestrator",
  },
  {
    title: "Open-ended Canvas",
    body: "Drop the agent on a blank canvas and ask it to compose a custom dashboard from primitives — drag, zoom, rearrange.",
    agentId: "__canvas__",
    prompt: "",
    icon: Layers,
    accent: "cyan",
    tag: "Canvas",
  },
];

const ACCENT: Record<Template["accent"], { ring: string; text: string; bg: string }> = {
  violet: { ring: "ring-violet-500/30", text: "text-violet-300", bg: "bg-violet-500/10" },
  cyan: { ring: "ring-cyan-500/30", text: "text-cyan-300", bg: "bg-cyan-500/10" },
  emerald: { ring: "ring-emerald-500/30", text: "text-emerald-300", bg: "bg-emerald-500/10" },
  amber: { ring: "ring-amber-500/30", text: "text-amber-300", bg: "bg-amber-500/10" },
  blue: { ring: "ring-blue-500/30", text: "text-blue-300", bg: "bg-blue-500/10" },
};

export default function TemplatesGallery() {
  const router = useRouter();

  const launch = (t: Template) => {
    if (t.agentId === "__canvas__") {
      router.push("/canvas");
      return;
    }
    const url = `/agent/${t.agentId}?context=${encodeURIComponent(t.prompt)}`;
    router.push(url);
  };

  return (
    <section
      id="templates-gallery"
      className="px-6 pb-16 max-w-6xl mx-auto"
    >
      <div className="flex items-end justify-between mb-5 flex-wrap gap-3">
        <div>
          <h2 className="text-sm font-medium text-slate-400 uppercase tracking-widest">
            Quick-start Templates
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            One click — the agent receives the prompt and starts generating UI immediately.
          </p>
        </div>
        <span className="text-[11px] font-mono text-slate-600">
          Powered by Gemini 2.5 Flash
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
        {TEMPLATES.map((t) => {
          const Icon = t.icon;
          const accent = ACCENT[t.accent];
          return (
            <button
              key={t.title}
              onClick={() => launch(t)}
              className={cn(
                "group relative p-4 rounded-2xl text-left",
                "bg-slate-900/50 border border-slate-800",
                "hover:bg-slate-900 hover:border-slate-700",
                "hover:shadow-lg hover:-translate-y-0.5",
                "transition-all duration-200"
              )}
            >
              <div className="flex items-start gap-3 mb-3">
                <div className={cn("p-2 rounded-xl", accent.bg, accent.text)}>
                  <Icon className="w-4 h-4" />
                </div>
                <div className="flex-1">
                  <span
                    className={cn(
                      "inline-block text-[10px] font-mono px-1.5 py-0.5 rounded mb-1",
                      accent.bg,
                      accent.text
                    )}
                  >
                    {t.tag}
                  </span>
                  <h3 className="text-sm font-semibold text-white leading-snug">
                    {t.title}
                  </h3>
                </div>
              </div>

              <p className="text-xs text-slate-400 leading-relaxed line-clamp-3 mb-4">
                {t.body}
              </p>

              <div className="flex items-center justify-between">
                <span className="text-[11px] text-slate-500">Click to launch →</span>
                <ArrowRight
                  className={cn(
                    "w-4 h-4 transition-transform group-hover:translate-x-0.5",
                    accent.text
                  )}
                />
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
