"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ChevronLeft,
  Sparkles,
  Layers,
  BookOpen,
  FileText,
  HelpCircle,
  Key,
  Check,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import Tooltip from "./ui/Tooltip";

const NAV_LINKS = [
  {
    href: "/",
    label: "Marketplace",
    tooltip: "Browse the agent catalogue",
  },
  {
    href: "/canvas",
    label: "Canvas",
    icon: <Layers className="w-3 h-3" />,
    tooltip: "Open-ended sandbox where the AI composes UI",
  },
  {
    href: "/library",
    label: "Library",
    icon: <BookOpen className="w-3 h-3" />,
    tooltip: "Component catalogue & design tokens",
  },
  {
    href: "/docs",
    label: "Docs",
    icon: <FileText className="w-3 h-3" />,
    tooltip: "Architecture, protocols, and API reference",
  },
];

function ApiKeyPopover() {
  const [open, setOpen] = useState(false);
  const [key, setKey] = useState("");
  const [status, setStatus] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const [preview, setPreview] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState("");
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetch("/api/settings")
      .then((r) => r.json())
      .then((d) => {
        if (d.keyPreview) setPreview(d.keyPreview);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    if (open) document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, [open]);

  const save = async () => {
    setStatus("saving");
    setErrorMsg("");
    try {
      const res = await fetch("/api/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ apiKey: key }),
      });
      const data = await res.json();
      if (!res.ok) {
        setStatus("error");
        setErrorMsg(data.error || "Failed to save");
        return;
      }
      setPreview(data.keyPreview);
      setStatus("saved");
      setKey("");
      setTimeout(() => setStatus("idle"), 2000);
    } catch {
      setStatus("error");
      setErrorMsg("Network error");
    }
  };

  return (
    <div ref={ref} className="relative">
      <Tooltip content={preview ? `API Key: ${preview}` : "Set Gemini API key"} side="bottom">
        <button
          onClick={() => setOpen((v) => !v)}
          className={cn(
            "flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-all",
            preview
              ? "text-emerald-400 border-emerald-500/30 hover:border-emerald-500/50 bg-emerald-500/5"
              : "text-amber-400 border-amber-500/30 hover:border-amber-500/50 bg-amber-500/5 animate-pulse"
          )}
        >
          <Key className="w-3.5 h-3.5" />
          {preview ? "API Key" : "Set API Key"}
        </button>
      </Tooltip>

      {open && (
        <div className="absolute right-0 top-full mt-2 w-80 rounded-xl bg-slate-900 border border-slate-700 shadow-2xl p-4 space-y-3 z-50">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-white">Google AI Studio API Key</p>
            <button onClick={() => setOpen(false)} className="text-slate-500 hover:text-white">
              <X className="w-3.5 h-3.5" />
            </button>
          </div>

          <p className="text-xs text-slate-400">
            Get your key from{" "}
            <a
              href="https://aistudio.google.com/apikey"
              target="_blank"
              rel="noopener noreferrer"
              className="text-white underline underline-offset-2"
            >
              aistudio.google.com/apikey
            </a>
          </p>

          {preview && (
            <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-emerald-500/10 border border-emerald-500/20">
              <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
              <span className="text-xs text-emerald-400 font-mono">{preview}</span>
            </div>
          )}

          <div className="flex gap-2">
            <input
              type="password"
              value={key}
              onChange={(e) => setKey(e.target.value)}
              placeholder="AIzaSy..."
              className="flex-1 bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white placeholder:text-slate-600 focus:outline-none focus:border-white/40 font-mono"
            />
            <button
              onClick={save}
              disabled={!key || status === "saving"}
              className="px-3 py-2 rounded-lg bg-white text-black text-sm font-medium hover:bg-slate-200 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              {status === "saving" ? "..." : "Save"}
            </button>
          </div>

          {status === "error" && (
            <p className="text-xs text-red-400">{errorMsg}</p>
          )}
          {status === "saved" && (
            <p className="text-xs text-emerald-400">Key saved — agents will use it immediately</p>
          )}
        </div>
      )}
    </div>
  );
}

export default function Navbar() {
  const pathname = usePathname();
  const isAgentPage = pathname.startsWith("/agent/");

  const triggerTour = () => {
    if (typeof window === "undefined") return;
    window.dispatchEvent(new CustomEvent("agentic-marketplace:start-tour"));
  };

  return (
    <nav className="sticky top-0 z-40 border-b border-slate-800/50 bg-[#020410]/80 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-6 h-14 flex items-center justify-between">
        <div className="flex items-center gap-3">
          {isAgentPage && (
            <Link
              href="/"
              className="flex items-center gap-1 text-slate-400 hover:text-white transition-colors text-sm mr-2"
            >
              <ChevronLeft className="w-4 h-4" />
              Back
            </Link>
          )}
          <Link href="/" className="flex items-center gap-2 group">
            <div className="relative">
              <div className="absolute -inset-1 rounded-lg bg-white/30 opacity-50 blur group-hover:opacity-80 transition-opacity" />
              <div className="relative w-7 h-7 rounded-lg bg-white flex items-center justify-center">
                <Sparkles className="w-4 h-4 text-black" />
              </div>
            </div>
            <span className="font-semibold text-white text-sm">
              Agentic Marketplace
            </span>
            <Tooltip
              content="All agents run on Google AI Studio (Gemini)"
              side="bottom"
            >
              <span className="hidden md:inline-block text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-800 text-slate-400 border border-slate-700">
                Gemini
              </span>
            </Tooltip>
          </Link>

          {!isAgentPage && (
            <div className="hidden sm:flex items-center gap-1 ml-4">
              {NAV_LINKS.map((link) => (
                <Tooltip key={link.href} content={link.tooltip} side="bottom">
                  <Link
                    href={link.href}
                    data-walkthrough={`nav-${link.label.toLowerCase()}`}
                    className={cn(
                      "flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors",
                      pathname === link.href
                        ? "bg-white/10 text-white border border-white/20"
                        : "text-slate-400 hover:text-slate-200"
                    )}
                  >
                    {link.icon}
                    {link.label}
                  </Link>
                </Tooltip>
              ))}
            </div>
          )}
        </div>

        <div className="flex items-center gap-3">
          <ApiKeyPopover />

          <Tooltip content="Restart the guided tour" side="bottom">
            <button
              onClick={triggerTour}
              data-walkthrough="help-button"
              className="hidden sm:flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium text-slate-400 hover:text-white hover:bg-white/10 border border-transparent hover:border-white/20 transition-all"
            >
              <HelpCircle className="w-3.5 h-3.5" />
              Tour
            </button>
          </Tooltip>

          <a
            href="https://github.com/DevPaulVarghese/agentic_marketplace"
            target="_blank"
            rel="noopener noreferrer"
            className="text-slate-400 hover:text-white transition-colors text-xs"
          >
            GitHub
          </a>
          <Tooltip
            content="The dev runtime is healthy and reachable"
            side="bottom"
          >
            <div className="flex items-center gap-1.5 text-xs text-slate-500 font-mono">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 inline-block animate-pulse" />
              Live
            </div>
          </Tooltip>
        </div>
      </div>
    </nav>
  );
}
