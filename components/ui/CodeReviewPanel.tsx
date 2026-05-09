"use client";

import { cn } from "@/lib/utils";
import type { CodeReviewDescriptor } from "@/lib/a2ui-types";
import { AlertTriangle, AlertCircle, Info, Lightbulb } from "lucide-react";

const SEVERITY_CONFIG: Record<string, { icon: typeof AlertCircle; color: string; bg: string }> = {
  error: { icon: AlertCircle, color: "text-red-400", bg: "bg-red-500/10 border-red-500/30" },
  critical: { icon: AlertCircle, color: "text-red-400", bg: "bg-red-500/10 border-red-500/30" },
  high: { icon: AlertCircle, color: "text-red-400", bg: "bg-red-500/10 border-red-500/30" },
  warning: { icon: AlertTriangle, color: "text-amber-400", bg: "bg-amber-500/10 border-amber-500/30" },
  medium: { icon: AlertTriangle, color: "text-amber-400", bg: "bg-amber-500/10 border-amber-500/30" },
  suggestion: { icon: Lightbulb, color: "text-blue-400", bg: "bg-blue-500/10 border-blue-500/30" },
  low: { icon: Lightbulb, color: "text-blue-400", bg: "bg-blue-500/10 border-blue-500/30" },
  info: { icon: Info, color: "text-slate-400", bg: "bg-slate-500/10 border-slate-500/30" },
};

const DEFAULT_SEVERITY = SEVERITY_CONFIG.info;

const RISK_CONFIG: Record<string, string> = {
  low: "text-emerald-400 bg-emerald-500/10 border-emerald-500/30",
  medium: "text-yellow-400 bg-yellow-500/10 border-yellow-500/30",
  high: "text-orange-400 bg-orange-500/10 border-orange-500/30",
  critical: "text-red-400 bg-red-500/10 border-red-500/30",
  error: "text-red-400 bg-red-500/10 border-red-500/30",
};

export default function CodeReviewPanel({ descriptor }: { descriptor: CodeReviewDescriptor }) {
  const { title, language, summary, riskLevel } = descriptor;
  const diff = Array.isArray(descriptor.diff) ? descriptor.diff : [];
  const comments = Array.isArray(descriptor.comments) ? descriptor.comments : [];

  return (
    <div className="space-y-4 a2ui-enter">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h3 className="text-lg font-bold text-white">{title}</h3>
          <p className="text-sm text-slate-400 mt-1">{summary}</p>
        </div>
        <span
          className={cn(
            "px-3 py-1 rounded-full border text-xs font-bold uppercase tracking-wide",
            RISK_CONFIG[riskLevel] ?? RISK_CONFIG.medium
          )}
        >
          {riskLevel} risk
        </span>
      </div>

      {/* Diff view */}
      <div className="rounded-xl overflow-hidden border border-slate-700/50">
        <div className="flex items-center justify-between px-4 py-2 bg-slate-800/80 border-b border-slate-700/50">
          <span className="text-xs font-mono text-slate-400">{language}</span>
          <span className="text-xs text-slate-500">
            {diff.filter((l) => l.type === "added").length} additions ·{" "}
            {diff.filter((l) => l.type === "removed").length} deletions
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-xs font-mono">
            <tbody>
              {diff.map((line, i) => {
                const comment = comments.find((c) => c.lineNumber === line.lineNumber);
                return (
                  <tr key={i}>
                    <td
                      className={cn(
                        "select-none px-3 py-0.5 text-right text-slate-600 border-r border-slate-800 w-10",
                        line.type === "added" && "bg-emerald-500/5",
                        line.type === "removed" && "bg-red-500/5"
                      )}
                    >
                      {line.lineNumber ?? ""}
                    </td>
                    <td
                      className={cn(
                        "px-3 py-0.5 select-none w-6",
                        line.type === "added" && "bg-emerald-500/5 text-emerald-500",
                        line.type === "removed" && "bg-red-500/5 text-red-500",
                        line.type === "unchanged" && "text-slate-600"
                      )}
                    >
                      {line.type === "added" ? "+" : line.type === "removed" ? "-" : " "}
                    </td>
                    <td
                      className={cn(
                        "px-2 py-0.5 w-full",
                        line.type === "added" && "bg-emerald-500/5 text-emerald-200",
                        line.type === "removed" && "bg-red-500/5 text-red-200",
                        line.type === "unchanged" && "text-slate-300",
                        line.type === "info" && "text-slate-500 italic"
                      )}
                    >
                      {line.content}
                    </td>
                    {comment && (
                      <td className="w-6 pr-2">
                        <div
                          className={cn(
                            "w-4 h-4 rounded-full flex items-center justify-center",
                            (SEVERITY_CONFIG[comment.severity] ?? DEFAULT_SEVERITY).bg
                          )}
                          title={comment.message}
                        >
                          <span className={cn("text-[8px]", (SEVERITY_CONFIG[comment.severity] ?? DEFAULT_SEVERITY).color)}>!</span>
                        </div>
                      </td>
                    )}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Comments */}
      {comments.length > 0 && (
        <div className="space-y-2">
          <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide">
            {comments.length} Review Comments
          </p>
          {comments.map((comment) => {
            const config = SEVERITY_CONFIG[comment.severity] ?? DEFAULT_SEVERITY;
            const Icon = config.icon;
            return (
              <div
                key={comment.id}
                className={cn("p-3 rounded-xl border a2ui-enter", config.bg)}
              >
                <div className="flex items-start gap-2">
                  <Icon className={cn("w-4 h-4 mt-0.5 flex-shrink-0", config.color)} />
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className={cn("text-xs font-bold uppercase", config.color)}>
                        {comment.severity}
                      </span>
                      {comment.lineNumber && (
                        <span className="text-xs text-slate-500 font-mono">
                          Line {comment.lineNumber}
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-slate-300">{comment.message}</p>
                    {comment.suggestion && (
                      <p className="text-xs text-slate-400 mt-1 italic flex items-center gap-1">
                        <Lightbulb className="w-3 h-3 inline-block shrink-0" /> {comment.suggestion}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <div className="flex items-center gap-2 text-[10px] text-slate-600 font-mono">
        <span className="w-1.5 h-1.5 rounded-full bg-amber-500/50 inline-block" />
        A2UI · type:code-review · rendered at runtime
      </div>
    </div>
  );
}
