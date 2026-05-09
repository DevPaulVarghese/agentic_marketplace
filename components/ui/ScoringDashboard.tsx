"use client";

import { useState } from "react";
import { RadarChart, Radar, PolarGrid, PolarAngleAxis, ResponsiveContainer, Tooltip } from "recharts";
import { CheckCircle2, AlertCircle, ChevronDown, ChevronUp, Star } from "lucide-react";
import { cn, scoreToPercent, scoreToBg, scoreToColor } from "@/lib/utils";
import type { ScoringDashboardDescriptor, ScoringCriterion } from "@/lib/a2ui-types";

function CriterionRow({
  criterion,
  onScoreChange,
}: {
  criterion: ScoringCriterion;
  onScoreChange?: (id: string, score: number) => void;
}) {
  const [expanded, setExpanded] = useState(false);

  return (
    <div className="rounded-xl border border-slate-700/50 bg-slate-800/30 overflow-hidden a2ui-enter">
      <div
        className="flex items-center gap-4 p-4 cursor-pointer hover:bg-slate-800/50 transition-colors"
        onClick={() => setExpanded((v) => !v)}
      >
        {/* Score badge */}
        <div className="flex-shrink-0 w-10 h-10 rounded-lg bg-slate-900 flex items-center justify-center">
          <span className={cn("text-lg font-bold", scoreToColor(criterion.score, criterion.maxScore))}>
            {criterion.score}
          </span>
        </div>

        {/* Label + progress */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between mb-1.5">
            <p className="text-sm font-medium text-white truncate">{criterion.label}</p>
            <div className="flex items-center gap-1 ml-2">
              {[...Array(criterion.maxScore)].map((_, i) => (
                <Star
                  key={i}
                  className={cn(
                    "w-3 h-3 cursor-pointer transition-colors",
                    i < criterion.score ? "text-amber-400 fill-amber-400" : "text-slate-600"
                  )}
                  onClick={(e) => {
                    e.stopPropagation();
                    onScoreChange?.(criterion.id, i + 1);
                  }}
                />
              ))}
            </div>
          </div>
          <div className="w-full h-1.5 bg-slate-700 rounded-full overflow-hidden">
            <div
              className={cn("h-full rounded-full transition-all duration-500", scoreToBg(criterion.score, criterion.maxScore))}
              style={{ width: `${scoreToPercent(criterion.score, criterion.maxScore)}%` }}
            />
          </div>
        </div>

        {expanded ? (
          <ChevronUp className="w-4 h-4 text-slate-500 flex-shrink-0" />
        ) : (
          <ChevronDown className="w-4 h-4 text-slate-500 flex-shrink-0" />
        )}
      </div>

      {expanded && (
        <div className="px-4 pb-4 border-t border-slate-700/50 pt-3 space-y-3">
          <p className="text-sm text-slate-300">{criterion.feedback}</p>

          {criterion.strengths && criterion.strengths.length > 0 && (
            <div>
              <p className="text-xs font-semibold text-emerald-400 mb-1.5">Strengths</p>
              <ul className="space-y-1">
                {criterion.strengths.map((s, i) => (
                  <li key={i} className="flex items-start gap-2 text-xs text-slate-300">
                    <CheckCircle2 className="w-3 h-3 text-emerald-400 mt-0.5 flex-shrink-0" />
                    {s}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {criterion.improvements && criterion.improvements.length > 0 && (
            <div>
              <p className="text-xs font-semibold text-amber-400 mb-1.5">Improvements</p>
              <ul className="space-y-1">
                {criterion.improvements.map((imp, i) => (
                  <li key={i} className="flex items-start gap-2 text-xs text-slate-300">
                    <AlertCircle className="w-3 h-3 text-amber-400 mt-0.5 flex-shrink-0" />
                    {imp}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────

export default function ScoringDashboard({
  descriptor,
}: {
  descriptor: ScoringDashboardDescriptor;
}) {
  const criteria = Array.isArray(descriptor.criteria) ? descriptor.criteria : [];
  const [scores, setScores] = useState<Record<string, number>>(
    Object.fromEntries(criteria.map((c) => [c.id, c.score]))
  );

  const updatedCriteria = criteria.map((c) => ({
    ...c,
    score: scores[c.id] ?? c.score,
  }));

  const liveTotal = Object.values(scores).reduce((a, b) => a + b, 0);
  const livePercent = Math.round((liveTotal / descriptor.maxScore) * 100);

  const radarData = updatedCriteria.map((c) => ({
    criterion: c.label.split(" ")[0],
    score: c.score,
    max: c.maxScore,
  }));

  return (
    <div className="space-y-5 a2ui-enter">
      {/* Header */}
      <div>
        <div className="flex items-start justify-between">
          <div>
            <h2 className="text-xl font-bold text-white">{descriptor.projectName}</h2>
            {descriptor.projectDescription && (
              <p className="text-sm text-slate-400 mt-1 max-w-2xl">
                {descriptor.projectDescription}
              </p>
            )}
          </div>
          {/* Overall score ring */}
          <div className="flex-shrink-0 text-center">
            <div
              className={cn(
                "w-16 h-16 rounded-full border-4 flex items-center justify-center",
                livePercent >= 80
                  ? "border-emerald-500"
                  : livePercent >= 60
                  ? "border-yellow-500"
                  : "border-orange-500"
              )}
            >
              <span
                className={cn(
                  "text-xl font-bold",
                  livePercent >= 80
                    ? "text-emerald-400"
                    : livePercent >= 60
                    ? "text-yellow-400"
                    : "text-orange-400"
                )}
              >
                {liveTotal}
              </span>
            </div>
            <p className="text-[10px] text-slate-500 mt-1">/{descriptor.maxScore}</p>
          </div>
        </div>

        {/* Progress bar */}
        <div className="mt-3">
          <div className="flex items-center justify-between mb-1">
            <span className="text-xs text-slate-400">Overall score</span>
            <span className="text-xs font-mono text-slate-300">{livePercent}%</span>
          </div>
          <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
            <div
              className={cn(
                "h-full rounded-full transition-all duration-700",
                scoreToBg(liveTotal, descriptor.maxScore)
              )}
              style={{ width: `${livePercent}%` }}
            />
          </div>
        </div>
      </div>

      {/* Radar + criteria grid */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-4">
        {/* Radar */}
        <div className="lg:col-span-2 p-4 rounded-xl bg-slate-800/30 border border-slate-700/50">
          <p className="text-xs font-medium text-slate-400 mb-3">Score Radar</p>
          <ResponsiveContainer width="100%" height={180}>
            <RadarChart data={radarData}>
              <PolarGrid stroke="#1e2035" />
              <PolarAngleAxis dataKey="criterion" tick={{ fill: "#94a3b8", fontSize: 10 }} />
              <Radar
                dataKey="score"
                stroke="#e2e8f0"
                fill="#e2e8f0"
                fillOpacity={0.15}
                strokeWidth={2}
              />
              <Tooltip
                contentStyle={{ background: "#0f1117", border: "1px solid #2d3748", borderRadius: 8, fontSize: 11 }}
              />
            </RadarChart>
          </ResponsiveContainer>
          <p className="text-[10px] text-slate-600 text-center mt-1 font-mono">
            Click stars on criteria rows to adjust scores
          </p>
        </div>

        {/* Criteria list */}
        <div className="lg:col-span-3 space-y-2">
          {updatedCriteria.map((criterion) => (
            <CriterionRow
              key={criterion.id}
              criterion={criterion}
              onScoreChange={(id, score) =>
                setScores((prev) => ({ ...prev, [id]: score }))
              }
            />
          ))}
        </div>
      </div>

      {/* Recommendation */}
      <div
        className={cn(
          "p-4 rounded-xl border",
          descriptor.submissionReady
            ? "bg-emerald-500/5 border-emerald-500/20"
            : "bg-amber-500/5 border-amber-500/20"
        )}
      >
        <div className="flex items-start gap-3">
          {descriptor.submissionReady ? (
            <CheckCircle2 className="w-5 h-5 text-emerald-400 mt-0.5 flex-shrink-0" />
          ) : (
            <AlertCircle className="w-5 h-5 text-amber-400 mt-0.5 flex-shrink-0" />
          )}
          <div>
            <p
              className={cn(
                "text-sm font-semibold",
                descriptor.submissionReady ? "text-emerald-400" : "text-amber-400"
              )}
            >
              {descriptor.submissionReady ? "Ready for submission" : "Needs revision"}
            </p>
            <p className="text-sm text-slate-300 mt-1">{descriptor.recommendation}</p>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2 text-[10px] text-slate-600 font-mono">
        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500/50 inline-block" />
        A2UI · type:scoring · rendered at runtime · scores are interactive
      </div>
    </div>
  );
}
