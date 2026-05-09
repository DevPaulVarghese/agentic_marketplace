"use client";

import type { A2UIDescriptor } from "@/lib/a2ui-types";
import DynamicDashboard from "./ui/DynamicDashboard";
import ScoringDashboard from "./ui/ScoringDashboard";
import ApprovalFlow from "./ui/ApprovalFlow";
import CodeReviewPanel from "./ui/CodeReviewPanel";
import LoadingSkeleton from "./ui/LoadingSkeleton";
import ControlledComponentView from "./ui/ControlledComponentView";
import DeclarativeUIView from "./ui/DeclarativeUIView";
import DynamicForm from "./ui/DynamicForm";
import IframeAppShell from "./IframeAppShell";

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

    case "insights": {
      const items = Array.isArray(descriptor.items) ? descriptor.items : [];
      return (
        <div className="space-y-3 a2ui-enter">
          <h3 className="text-lg font-bold text-white">{descriptor.title ?? "Insights"}</h3>
          <div className="space-y-2">
            {items.map((item) => (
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
    }

    case "form":
      return (
        <DynamicForm
          descriptor={descriptor}
          onSubmit={(values) => onRespond?.(JSON.stringify(values, null, 2))}
        />
      );

    case "controlled":
      return <ControlledComponentView descriptor={descriptor} />;

    case "declarative":
      return <DeclarativeUIView descriptor={descriptor} />;

    case "canvas-item":
      return (
        <div className="p-3 rounded-xl bg-slate-800/30 border border-violet-500/20 a2ui-enter">
          <p className="text-xs text-slate-500 font-mono mb-1">canvas-item · {descriptor.itemType}</p>
          <pre className="text-xs text-slate-400 overflow-auto max-h-40">
            {JSON.stringify(descriptor.props, null, 2)}
          </pre>
        </div>
      );

    case "iframe":
      return (
        <IframeAppShell
          src={descriptor.src}
          title={descriptor.title}
          height={descriptor.height ?? 400}
          initialData={descriptor.initialData}
          className="a2ui-enter"
        />
      );

    default:
      return <LoadingSkeleton type="generic" />;
  }
}
