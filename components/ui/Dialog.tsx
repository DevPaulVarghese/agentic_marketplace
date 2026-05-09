"use client";

import { ReactNode, useEffect } from "react";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";

interface DialogProps {
  open: boolean;
  onClose: () => void;
  title?: ReactNode;
  description?: ReactNode;
  children?: ReactNode;
  footer?: ReactNode;
  size?: "sm" | "md" | "lg" | "xl";
  className?: string;
  hideClose?: boolean;
}

const SIZE_CLASSES: Record<string, string> = {
  sm: "max-w-sm",
  md: "max-w-md",
  lg: "max-w-2xl",
  xl: "max-w-4xl",
};

export default function Dialog({
  open,
  onClose,
  title,
  description,
  children,
  footer,
  size = "md",
  className,
  hideClose,
}: DialogProps) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center p-4 a2ui-enter"
      role="dialog"
      aria-modal="true"
    >
      {/* Backdrop */}
      <button
        aria-label="Close dialog"
        onClick={onClose}
        className="absolute inset-0 bg-black/70 backdrop-blur-sm cursor-default"
      />

      {/* Panel */}
      <div
        className={cn(
          "relative w-full rounded-2xl",
          "bg-slate-900 border border-slate-700/80",
          "shadow-2xl shadow-violet-500/10",
          SIZE_CLASSES[size],
          className
        )}
      >
        {/* Glow border */}
        <div className="absolute -inset-px rounded-2xl bg-gradient-to-br from-violet-500/40 via-transparent to-cyan-500/30 opacity-50 -z-10 blur-md pointer-events-none" />

        {(title || !hideClose) && (
          <div className="flex items-start justify-between gap-4 p-5 border-b border-slate-800">
            <div className="flex-1 min-w-0">
              {title && (
                <h2 className="text-base font-semibold text-white">{title}</h2>
              )}
              {description && (
                <p className="text-sm text-slate-400 mt-1 leading-relaxed">
                  {description}
                </p>
              )}
            </div>
            {!hideClose && (
              <button
                onClick={onClose}
                className="p-1.5 rounded-lg text-slate-500 hover:text-white hover:bg-slate-800 transition-colors flex-shrink-0"
                aria-label="Close"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        )}

        {children && <div className="p-5">{children}</div>}

        {footer && (
          <div className="flex items-center justify-end gap-2 px-5 py-3 border-t border-slate-800">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}
