"use client";

import { useEffect, useState, ReactNode } from "react";
import { ArrowRight, ArrowLeft, X, Sparkles, CheckCircle2 } from "lucide-react";
import { cn } from "@/lib/utils";

export interface WalkthroughStep {
  title: string;
  body: ReactNode;
  selector?: string;        // CSS selector to highlight
  cta?: string;             // Optional next-button label override
}

interface Props {
  open: boolean;
  steps: WalkthroughStep[];
  onClose: () => void;
  onComplete?: () => void;
}

export default function Walkthrough({ open, steps, onClose, onComplete }: Props) {
  const [index, setIndex] = useState(0);
  const [target, setTarget] = useState<DOMRect | null>(null);
  const step = steps[index];

  useEffect(() => {
    if (!open) return;
    setIndex(0);
  }, [open]);

  useEffect(() => {
    if (!open || !step?.selector) {
      setTarget(null);
      return;
    }
    const update = () => {
      const el = document.querySelector(step.selector!);
      if (el) {
        const rect = el.getBoundingClientRect();
        setTarget(rect);
        el.scrollIntoView({ behavior: "smooth", block: "center", inline: "center" });
      } else {
        setTarget(null);
      }
    };
    update();
    window.addEventListener("resize", update);
    window.addEventListener("scroll", update, true);
    return () => {
      window.removeEventListener("resize", update);
      window.removeEventListener("scroll", update, true);
    };
  }, [open, step?.selector, index]);

  if (!open || !step) return null;

  const isLast = index === steps.length - 1;
  const next = () => {
    if (isLast) {
      onComplete?.();
      onClose();
    } else {
      setIndex((i) => i + 1);
    }
  };
  const prev = () => setIndex((i) => Math.max(0, i - 1));

  // Compute spotlight position
  const spotlight = target
    ? {
        top: Math.max(target.top - 8, 8),
        left: Math.max(target.left - 8, 8),
        width: target.width + 16,
        height: target.height + 16,
      }
    : null;

  // Position the step card near the target (default: top-right corner)
  const cardStyle: React.CSSProperties = target
    ? (() => {
        const cardWidth = 380;
        const cardHeight = 220;
        const margin = 16;
        let left = target.right + margin;
        let top = target.top;
        if (left + cardWidth > window.innerWidth - margin) {
          left = Math.max(margin, target.left - cardWidth - margin);
        }
        if (left < margin) {
          left = Math.max(margin, (window.innerWidth - cardWidth) / 2);
          top = target.bottom + margin;
        }
        if (top + cardHeight > window.innerHeight - margin) {
          top = Math.max(margin, window.innerHeight - cardHeight - margin);
        }
        return { left, top };
      })()
    : {
        left: "50%",
        top: "50%",
        transform: "translate(-50%, -50%)",
      };

  return (
    <div className="fixed inset-0 z-[70] pointer-events-none">
      {/* Dim backdrop with cutout for spotlight */}
      <svg className="absolute inset-0 w-full h-full pointer-events-auto" onClick={onClose}>
        <defs>
          <mask id="spotlight-mask">
            <rect width="100%" height="100%" fill="white" />
            {spotlight && (
              <rect
                x={spotlight.left}
                y={spotlight.top}
                width={spotlight.width}
                height={spotlight.height}
                rx={12}
                ry={12}
                fill="black"
              />
            )}
          </mask>
        </defs>
        <rect
          width="100%"
          height="100%"
          fill="rgba(2,4,16,0.82)"
          mask="url(#spotlight-mask)"
        />
        {spotlight && (
          <rect
            x={spotlight.left}
            y={spotlight.top}
            width={spotlight.width}
            height={spotlight.height}
            rx={12}
            ry={12}
            fill="none"
            stroke="rgb(167 139 250)"
            strokeWidth={2}
            className="animate-pulse"
          />
        )}
      </svg>

      {/* Step card */}
      <div
        className="absolute pointer-events-auto a2ui-enter"
        style={{ ...cardStyle, width: 380, maxWidth: "calc(100vw - 32px)" }}
      >
        <div className="rounded-2xl bg-slate-900 border border-violet-500/40 shadow-2xl shadow-violet-500/20 overflow-hidden">
          {/* Progress bar */}
          <div className="h-1 bg-slate-800">
            <div
              className="h-full bg-gradient-to-r from-violet-500 to-cyan-500 transition-all duration-300"
              style={{ width: `${((index + 1) / steps.length) * 100}%` }}
            />
          </div>

          <div className="p-5">
            <div className="flex items-start justify-between gap-3 mb-3">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-violet-500 to-cyan-500 flex items-center justify-center">
                  <Sparkles className="w-4 h-4 text-white" />
                </div>
                <span className="text-[11px] font-mono text-violet-400">
                  Step {index + 1} of {steps.length}
                </span>
              </div>
              <button
                onClick={onClose}
                className="text-slate-500 hover:text-white p-1 rounded transition-colors"
                aria-label="Skip walkthrough"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <h3 className="text-base font-semibold text-white mb-2">{step.title}</h3>
            <div className="text-sm text-slate-300 leading-relaxed mb-5">
              {step.body}
            </div>

            <div className="flex items-center justify-between">
              <button
                onClick={prev}
                disabled={index === 0}
                className={cn(
                  "flex items-center gap-1 text-xs px-3 py-1.5 rounded-lg transition-colors",
                  index === 0
                    ? "text-slate-600 cursor-not-allowed"
                    : "text-slate-400 hover:text-white hover:bg-slate-800"
                )}
              >
                <ArrowLeft className="w-3 h-3" />
                Back
              </button>

              <button
                onClick={onClose}
                className="text-xs text-slate-500 hover:text-slate-300 transition-colors"
              >
                Skip tour
              </button>

              <button
                onClick={next}
                className="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg bg-violet-500 hover:bg-violet-400 text-white font-medium transition-colors shadow-lg shadow-violet-500/30"
              >
                {isLast ? (
                  <>
                    <CheckCircle2 className="w-3 h-3" />
                    {step.cta ?? "Got it"}
                  </>
                ) : (
                  <>
                    {step.cta ?? "Next"}
                    <ArrowRight className="w-3 h-3" />
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
