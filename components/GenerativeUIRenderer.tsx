"use client";

import type { A2UIDescriptor } from "@/lib/a2ui-types";
import DynamicDashboard from "./ui/DynamicDashboard";
import ScoringDashboard from "./ui/ScoringDashboard";
import ApprovalFlow from "./ui/ApprovalFlow";
import CodeReviewPanel from "./ui/CodeReviewPanel";
import LoadingSkeleton from "./ui/LoadingSkeleton";

interface Props {
  descriptor: A2UIDescriptor;
  onRespond?: (value: string, reason?: string) => void;
}

/**
 * GenerativeUIRenderer — the core A2UI component dispatcher.
 *
 * Takes an A2UIDescriptor emitted by an agent and renders the appropriate
 * interactive React component. No hardcoded forms — structure comes entirely
 * from the agent output.
 */
export default function GenerativeUIRenderer({ descriptor, onRespond }: Props) {
  switch (descriptor.type) {
    case "dashboard":
      return <DynamicDashboard descriptor={descriptor} />;

    case "scoring":
      return <ScoringDashboard descriptor={descriptor} />;

    case "approval":
      return <ApprovalFlow descriptor={descriptor} onRespond={onRespond} />;

    case "code-review":
      return <CodeReviewPanel descriptor={descriptor} />;

    case "insights":
      return (
        <div className="space-y-3 a2ui-enter">
          <h3 className="text-lg font-bold text-white">{descriptor.title}</h3>
          <div className="space-y-2">
            {descriptor.items.map((item) => (
              <div
                key={item.id}
                className={`p-4 rounded-xl border a2ui-enter ${
                  item.type === "warning"
                    ? "bg-amber-500/5 border-amber-500/20"
                    : item.type === "finding"
                    ? "bg-violet-500/5 border-violet-500/20"
                    : item.type === "recommendation"
                    ? "bg-blue-500/5 border-blue-500/20"
                    : "bg-slate-800/30 border-slate-700/50"
                }`}
              >
                <p className="text-sm font-semibold text-white mb-1">{item.title}</p>
                <p className="text-sm text-slate-300">{item.body}</p>
              </div>
            ))}
          </div>
          <div className="flex items-center gap-2 text-[10px] text-slate-600 font-mono">
            <span className="w-1.5 h-1.5 rounded-full bg-violet-500/50 inline-block" />
            A2UI · type:insights · rendered at runtime
          </div>
        </div>
      );

    case "form":
      return (
        <div className="p-4 rounded-xl bg-slate-800/30 border border-slate-700/50 a2ui-enter">
          <p className="text-sm text-slate-400">Form renderer coming soon</p>
        </div>
      );

    default:
      return <LoadingSkeleton type="generic" />;
  }
}
