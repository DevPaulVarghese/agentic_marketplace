"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronLeft, Sparkles } from "lucide-react";

export default function Navbar() {
  const pathname = usePathname();
  const isAgentPage = pathname.startsWith("/agent/");

  return (
    <nav className="sticky top-0 z-40 border-b border-slate-800/50 bg-[#020410]/80 backdrop-blur-sm">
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
          <Link href="/" className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-violet-500 to-cyan-500 flex items-center justify-center">
              <Sparkles className="w-4 h-4 text-white" />
            </div>
            <span className="font-semibold text-white text-sm">
              EIN Agentic Marketplace
            </span>
          </Link>
        </div>

        <div className="flex items-center gap-4">
          <a
            href="https://github.com/DevPaulVarghese/agentic_marketplace"
            target="_blank"
            rel="noopener noreferrer"
            className="text-slate-400 hover:text-white transition-colors text-xs"
          >
            GitHub
          </a>
          <div className="flex items-center gap-1.5 text-xs text-slate-500 font-mono">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 inline-block animate-pulse" />
            Live
          </div>
        </div>
      </div>
    </nav>
  );
}
