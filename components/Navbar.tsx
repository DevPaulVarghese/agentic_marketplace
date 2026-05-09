"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ChevronLeft,
  Sparkles,
  Layers,
  BookOpen,
  FileText,
  HelpCircle,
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
              <div className="absolute -inset-1 rounded-lg bg-gradient-to-br from-violet-500 to-cyan-500 opacity-50 blur group-hover:opacity-80 transition-opacity" />
              <div className="relative w-7 h-7 rounded-lg bg-gradient-to-br from-violet-500 to-cyan-500 flex items-center justify-center">
                <Sparkles className="w-4 h-4 text-white" />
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
                        ? "bg-violet-500/10 text-violet-300 border border-violet-500/20"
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
          <Tooltip content="Restart the guided tour" side="bottom">
            <button
              onClick={triggerTour}
              data-walkthrough="help-button"
              className="hidden sm:flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium text-slate-400 hover:text-violet-300 hover:bg-violet-500/10 border border-transparent hover:border-violet-500/20 transition-all"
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
