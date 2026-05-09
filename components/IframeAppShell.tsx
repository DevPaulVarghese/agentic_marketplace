"use client";

import { useEffect, useRef, useState } from "react";
import { ExternalLink, RefreshCw, Maximize2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface Props {
  src: string;
  title: string;
  height?: number;
  sandboxPermissions?: string[];
  initialData?: Record<string, unknown>;
  className?: string;
}

// Default sandbox permissions that are safe for MCP Apps
const DEFAULT_PERMISSIONS = [
  "allow-scripts",
  "allow-same-origin",
  "allow-forms",
  "allow-popups",
];

export default function IframeAppShell({
  src,
  title,
  height = 480,
  sandboxPermissions = DEFAULT_PERMISSIONS,
  initialData,
  className,
}: Props) {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [isLoaded, setIsLoaded] = useState(false);
  const [isError, setIsError] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  // Send initial data to iframe via postMessage once loaded
  useEffect(() => {
    if (!isLoaded || !initialData || !iframeRef.current) return;
    iframeRef.current.contentWindow?.postMessage(
      { type: "mcp:init", data: initialData },
      "*"
    );
  }, [isLoaded, initialData]);

  // Listen for messages from the iframe (MCP Apps bridge)
  useEffect(() => {
    const handler = (event: MessageEvent) => {
      if (!iframeRef.current) return;
      try {
        const { type, payload } = event.data ?? {};
        if (type === "mcp:action") {
          // Re-emit as a custom DOM event for parent to handle
          window.dispatchEvent(new CustomEvent("mcpapp:action", { detail: payload }));
        }
      } catch {
        // ignore malformed messages
      }
    };
    window.addEventListener("message", handler);
    return () => window.removeEventListener("message", handler);
  }, []);

  const reload = () => {
    setIsLoaded(false);
    setIsError(false);
    if (!iframeRef.current) return;
    try {
      iframeRef.current.contentWindow?.location.reload();
    } catch {
      // cross-origin fallback
      iframeRef.current.setAttribute("src", src);
    }
  };

  return (
    <div
      className={cn(
        "relative rounded-xl overflow-hidden border border-slate-800 bg-slate-950",
        isFullscreen && "fixed inset-4 z-50 shadow-2xl",
        className
      )}
    >
      {/* Chrome bar */}
      <div className="flex items-center gap-2 px-3 py-2 bg-slate-900 border-b border-slate-800">
        <div className="flex gap-1.5">
          <div className="w-2.5 h-2.5 rounded-full bg-red-500/60" />
          <div className="w-2.5 h-2.5 rounded-full bg-amber-500/60" />
          <div className="w-2.5 h-2.5 rounded-full bg-emerald-500/60" />
        </div>
        <span className="flex-1 text-xs text-slate-500 font-mono truncate">{title}</span>
        <div className="flex items-center gap-1">
          <button onClick={reload} className="p-1 text-slate-600 hover:text-slate-400 transition-colors" title="Reload">
            <RefreshCw className="w-3 h-3" />
          </button>
          <button
            onClick={() => setIsFullscreen((v) => !v)}
            className="p-1 text-slate-600 hover:text-slate-400 transition-colors"
            title="Toggle fullscreen"
          >
            <Maximize2 className="w-3 h-3" />
          </button>
          <a href={src} target="_blank" rel="noopener noreferrer" className="p-1 text-slate-600 hover:text-slate-400 transition-colors" title="Open in new tab">
            <ExternalLink className="w-3 h-3" />
          </a>
        </div>
      </div>

      {/* Loading state */}
      {!isLoaded && !isError && (
        <div className="absolute inset-x-0 top-10 flex items-center justify-center" style={{ height }}>
          <div className="text-xs text-slate-600 font-mono animate-pulse">Loading app…</div>
        </div>
      )}

      {/* Error state */}
      {isError && (
        <div className="flex items-center justify-center" style={{ height }}>
          <div className="text-center">
            <p className="text-xs text-slate-600 mb-2">Failed to load app</p>
            <button onClick={reload} className="text-xs text-violet-400 hover:text-violet-300">Retry</button>
          </div>
        </div>
      )}

      {/* Iframe */}
      <iframe
        ref={iframeRef}
        src={src}
        title={title}
        sandbox={sandboxPermissions.join(" ")}
        style={{ width: "100%", height: isFullscreen ? "calc(100% - 36px)" : height }}
        className={cn("block", !isLoaded && "invisible")}
        onLoad={() => setIsLoaded(true)}
        onError={() => setIsError(true)}
      />
    </div>
  );
}
