"use client";

import { cn } from "@/lib/utils";

type SkeletonType = "dashboard" | "scoring" | "approval" | "code-review" | "form" | "generic";

interface Props {
  type?: SkeletonType;
  className?: string;
}

function Bar({ className }: { className?: string }) {
  return <div className={cn("skeleton rounded h-3", className)} />;
}

function Block({ className, children }: { className?: string; children?: React.ReactNode }) {
  return <div className={cn("skeleton rounded-lg", className)}>{children}</div>;
}

export default function LoadingSkeleton({ type = "generic", className }: Props) {
  return (
    <div className={cn("w-full p-4 animate-fade-in", className)}>
      {type === "dashboard" && (
        <div className="space-y-4">
          <Bar className="w-40 h-4" />
          <Bar className="w-64 h-2.5 mt-1" />
          {/* Metric cards */}
          <div className="grid grid-cols-3 gap-3 mt-4">
            {[...Array(3)].map((_, i) => (
              <Block key={i} className="h-20 p-4">
                <Bar className="w-16 h-2 mb-2" />
                <Bar className="w-10 h-5" />
              </Block>
            ))}
          </div>
          {/* Chart area */}
          <Block className="h-52 w-full" />
          {/* Second chart */}
          <div className="grid grid-cols-2 gap-3">
            <Block className="h-36" />
            <Block className="h-36" />
          </div>
        </div>
      )}

      {type === "scoring" && (
        <div className="space-y-4">
          <Bar className="w-48 h-4" />
          <Bar className="w-32 h-2.5" />
          <div className="grid grid-cols-5 gap-2 mt-4">
            {[...Array(5)].map((_, i) => (
              <Block key={i} className="h-28" />
            ))}
          </div>
          <Block className="h-24 w-full" />
          <div className="flex gap-3">
            <Block className="h-10 flex-1" />
            <Block className="h-10 flex-1" />
          </div>
        </div>
      )}

      {type === "approval" && (
        <div className="space-y-4">
          <Bar className="w-36 h-4" />
          <Block className="h-24 w-full" />
          <div className="space-y-2">
            {[...Array(3)].map((_, i) => (
              <Bar key={i} className={`w-${["full", "5/6", "4/6"][i]} h-2.5`} />
            ))}
          </div>
          <div className="flex gap-3 mt-4">
            <Block className="h-11 flex-1" />
            <Block className="h-11 flex-1" />
          </div>
        </div>
      )}

      {type === "code-review" && (
        <div className="space-y-3">
          <Bar className="w-44 h-4" />
          <Block className="h-64 w-full font-mono text-xs" />
          <div className="space-y-2">
            {[...Array(3)].map((_, i) => (
              <Block key={i} className="h-12" />
            ))}
          </div>
        </div>
      )}

      {(type === "form" || type === "generic") && (
        <div className="space-y-4">
          <Bar className="w-40 h-4" />
          {[...Array(3)].map((_, i) => (
            <div key={i} className="space-y-1.5">
              <Bar className="w-24 h-2.5" />
              <Block className="h-10 w-full" />
            </div>
          ))}
          <Block className="h-11 w-full mt-2" />
        </div>
      )}

      <p className="text-xs text-slate-600 mt-3 font-mono animate-pulse">
        Agent generating UI…
      </p>
    </div>
  );
}
