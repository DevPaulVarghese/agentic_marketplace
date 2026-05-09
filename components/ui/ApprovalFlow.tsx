"use client";

import { useState } from "react";
import { CheckCircle2, XCircle, AlertTriangle, ChevronUp, MessageSquare } from "lucide-react";
import { cn } from "@/lib/utils";
import type { ApprovalFlowDescriptor, ActionVariant } from "@/lib/a2ui-types";

const VARIANT_STYLES: Record<ActionVariant, string> = {
  primary: "bg-violet-600 hover:bg-violet-500 text-white border-violet-500",
  secondary: "bg-slate-800 hover:bg-slate-700 text-slate-200 border-slate-600",
  danger: "bg-red-600/20 hover:bg-red-600/30 text-red-300 border-red-500/50",
  success: "bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-300 border-emerald-500/50",
};

const VARIANT_ICONS: Record<ActionVariant, React.ComponentType<{ className?: string }>> = {
  primary: CheckCircle2,
  secondary: MessageSquare,
  danger: XCircle,
  success: CheckCircle2,
};

interface Props {
  descriptor: ApprovalFlowDescriptor;
  onRespond?: (value: string, reason?: string) => void;
}

export default function ApprovalFlow({ descriptor, onRespond }: Props) {
  const [selected, setSelected] = useState<string | null>(null);
  const [reason, setReason] = useState("");
  const [showReasonFor, setShowReasonFor] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const handleAction = (actionId: string, value: string, requiresReason: boolean) => {
    if (requiresReason) {
      setShowReasonFor(showReasonFor === actionId ? null : actionId);
    } else {
      setSelected(actionId);
      setSubmitted(true);
      onRespond?.(value);
    }
  };

  const handleSubmitWithReason = (value: string) => {
    setSelected(showReasonFor);
    setSubmitted(true);
    setShowReasonFor(null);
    onRespond?.(value, reason);
  };

  if (submitted && selected) {
    const action = descriptor.actions.find((a) => a.id === selected);
    return (
      <div className="flex flex-col items-center justify-center p-8 rounded-xl bg-slate-800/30 border border-slate-700/50 text-center a2ui-enter">
        {action?.variant === "danger" ? (
          <XCircle className="w-12 h-12 text-red-400 mb-4" />
        ) : (
          <CheckCircle2 className="w-12 h-12 text-emerald-400 mb-4" />
        )}
        <p className="text-lg font-semibold text-white mb-1">{action?.label}</p>
        <p className="text-sm text-slate-400">
          Response sent to agent. The agent will continue the workflow.
        </p>
        {reason && (
          <p className="mt-3 text-sm text-slate-300 italic bg-slate-800 px-3 py-2 rounded-lg">
            "{reason}"
          </p>
        )}
        <div className="flex items-center gap-2 mt-4 text-[10px] text-slate-600 font-mono">
          <span className="w-1.5 h-1.5 rounded-full bg-cyan-500/50 inline-block" />
          AG-UI · user action → agent feedback loop active
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4 a2ui-enter">
      {/* Header */}
      <div>
        <h3 className="text-lg font-bold text-white">{descriptor.title}</h3>
        <p className="text-sm text-slate-400 mt-1 max-w-2xl">{descriptor.summary}</p>
      </div>

      {/* Detail list */}
      {descriptor.details && descriptor.details.length > 0 && (
        <div className="p-4 rounded-xl bg-slate-800/30 border border-slate-700/50">
          <ul className="space-y-2">
            {descriptor.details.map((detail, i) => (
              <li key={i} className="flex items-start gap-2 text-sm text-slate-300">
                <ChevronUp className="w-4 h-4 text-slate-500 rotate-90 mt-0.5 flex-shrink-0" />
                {detail}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Action Buttons */}
      <div className="flex flex-wrap gap-3">
        {(Array.isArray(descriptor.actions) ? descriptor.actions : []).map((action) => {
          const Icon = VARIANT_ICONS[action.variant];
          return (
            <div key={action.id} className="flex-1 min-w-[140px]">
              <button
                onClick={() => handleAction(action.id, action.value, action.requiresReason ?? false)}
                className={cn(
                  "w-full flex items-center justify-center gap-2 px-4 py-3 rounded-xl border font-medium text-sm transition-all duration-200 active:scale-95",
                  VARIANT_STYLES[action.variant]
                )}
              >
                <Icon className="w-4 h-4" />
                {action.label}
              </button>

              {/* Inline reason input */}
              {showReasonFor === action.id && (
                <div className="mt-2 space-y-2 a2ui-enter">
                  <textarea
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                    placeholder="Describe the reason…"
                    className="w-full p-3 rounded-lg bg-slate-800 border border-slate-600 text-sm text-slate-200 placeholder-slate-500 resize-none focus:outline-none focus:border-violet-500 transition-colors"
                    rows={3}
                    autoFocus
                  />
                  <button
                    onClick={() => handleSubmitWithReason(action.value)}
                    disabled={!reason.trim()}
                    className="w-full py-2 rounded-lg bg-violet-600 hover:bg-violet-500 disabled:opacity-50 disabled:cursor-not-allowed text-white text-sm font-medium transition-colors"
                  >
                    Submit
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Warning for high-impact actions */}
      {descriptor.actions.some((a) => a.variant === "danger") && (
        <div className="flex items-start gap-2 p-3 rounded-lg bg-amber-500/5 border border-amber-500/20">
          <AlertTriangle className="w-4 h-4 text-amber-400 mt-0.5 flex-shrink-0" />
          <p className="text-xs text-amber-300/80">
            Destructive actions cannot be undone. The agent will receive your response and
            continue the workflow accordingly.
          </p>
        </div>
      )}

      <div className="flex items-center gap-2 text-[10px] text-slate-600 font-mono">
        <span className="w-1.5 h-1.5 rounded-full bg-cyan-500/50 inline-block" />
        A2UI · type:approval · AG-UI feedback loop · rendered at runtime
      </div>
    </div>
  );
}
