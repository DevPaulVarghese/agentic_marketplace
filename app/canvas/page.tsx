"use client";

import { useState, useEffect } from "react";
import Navbar from "@/components/Navbar";
import GenUICanvas from "@/components/GenUICanvas";
import { CopilotChat } from "@copilotkit/react-ui";
import { useCopilotAction, useCopilotReadable } from "@copilotkit/react-core";
import { useCanvasStore } from "@/lib/canvas-store";
import { Layers, Sparkles, Trash2, LayoutDashboard } from "lucide-react";
import { CANVAS_EXAMPLES } from "@/lib/canvas-examples";
import type { CanvasItem } from "@/lib/canvas-types";

export default function CanvasPage() {
  const [showChat, setShowChat] = useState(true);
  const [mounted, setMounted] = useState(false);
  const { addItem, clearCanvas, items } = useCanvasStore();

  useEffect(() => setMounted(true), []);

  const loadExample = (index: number) => {
    const example = CANVAS_EXAMPLES[index];
    if (!example) return;
    clearCanvas();
    example.items.forEach((item) => addItem(item));
  };

  useCopilotReadable({
    description: "Current canvas items and their positions",
    value: items.map((i) => ({ id: i.id, type: i.type, x: i.x, y: i.y, props: i.props })),
  });

  useCopilotAction({
    name: "addCanvasItem",
    description: "Add a component to the generative UI canvas",
    parameters: [
      { name: "itemType", type: "string", description: "Component type: chart, metric, text, table, form, code, divider", required: true },
      { name: "props", type: "string", description: "JSON string of component props", required: true },
      { name: "x", type: "number", description: "X position (default 50)" },
      { name: "y", type: "number", description: "Y position (default 50)" },
      { name: "width", type: "number", description: "Width in pixels (default 400)" },
      { name: "height", type: "number", description: "Height in pixels (default 300)" },
    ],
    handler: async ({ itemType, props, x = 50, y = 50, width = 400, height = 300 }) => {
      let parsedProps: Record<string, unknown> = {};
      try {
        parsedProps = JSON.parse(props);
      } catch {
        parsedProps = { content: props };
      }

      const id = addItem({
        type: itemType as CanvasItem["type"],
        x,
        y,
        width,
        height,
        zIndex: 0,
        locked: false,
        props: parsedProps,
      });

      return `Added ${itemType} to canvas (id: ${id})`;
    },
  });

  useCopilotAction({
    name: "clearCanvas",
    description: "Remove all items from the canvas",
    parameters: [],
    handler: async () => {
      clearCanvas();
      return "Canvas cleared";
    },
  });

  useCopilotAction({
    name: "buildDashboard",
    description: "Build a complete multi-component dashboard on the canvas from a description",
    parameters: [
      { name: "title", type: "string", description: "Dashboard title", required: true },
      { name: "components", type: "string", description: "JSON array of {type, props, x, y, width, height}", required: true },
    ],
    handler: async ({ title, components }) => {
      let items: Array<{ type: string; props: Record<string, unknown>; x?: number; y?: number; width?: number; height?: number }> = [];
      try {
        items = JSON.parse(components);
      } catch {
        return "Invalid components JSON";
      }

      clearCanvas();

      // Title text item
      addItem({
        type: "text",
        x: 20,
        y: 20,
        width: 760,
        height: 60,
        zIndex: 0,
        locked: false,
        props: { content: title, variant: "heading" },
      });

      items.forEach((item, i) => {
        addItem({
          type: item.type as CanvasItem["type"],
          x: item.x ?? 20 + (i % 2) * 420,
          y: item.y ?? 100 + Math.floor(i / 2) * 320,
          width: item.width ?? 400,
          height: item.height ?? 300,
          zIndex: 0,
          locked: false,
          props: item.props ?? {},
        });
      });

      return `Built dashboard "${title}" with ${items.length} components`;
    },
  });

  return (
    <div className="h-screen bg-[#020410] flex flex-col overflow-hidden">
      <Navbar />

      {/* Toolbar */}
      <div className="flex items-center justify-between px-6 py-3 border-b border-slate-800 bg-slate-900/50">
        <div className="flex items-center gap-3">
          <Layers className="w-4 h-4 text-white" />
          <span className="text-sm font-medium text-slate-200">Gen UI Canvas</span>
          <span className="text-xs text-slate-500 font-mono">{items.length} item{items.length !== 1 ? "s" : ""}</span>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => loadExample(0)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 border border-slate-700 text-slate-300 text-xs hover:border-white/50 hover:text-white transition-colors"
          >
            <LayoutDashboard className="w-3 h-3" />
            Example: SaaS Dashboard
          </button>
          <button
            onClick={clearCanvas}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 border border-slate-700 text-slate-400 text-xs hover:border-red-500/50 hover:text-red-400 transition-colors"
          >
            <Trash2 className="w-3 h-3" />
            Clear
          </button>
          <button
            onClick={() => setShowChat((v) => !v)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 border border-white/20 text-white text-xs hover:border-white/40 transition-colors"
          >
            <Sparkles className="w-3 h-3" />
            {showChat ? "Hide" : "Show"} AI
          </button>
        </div>
      </div>

      {/* Main layout */}
      <div className="flex flex-1 overflow-hidden">
        {/* Canvas area */}
        <div className="flex-1 overflow-auto">
          <GenUICanvas />
        </div>

        {/* Chat panel */}
        {mounted && showChat && (
          <div className="w-80 border-l border-slate-800 flex flex-col bg-slate-900/30">
            <CopilotChat
              instructions={`You are the Canvas AI — an agent that builds interactive UIs by placing components on an open-ended canvas.

You have these actions available:
- addCanvasItem: Add a single component (chart, metric, text, table, form, code, divider)
- buildDashboard: Build a complete multi-component layout
- clearCanvas: Remove all items

When the user describes a UI:
1. Think about the best layout (grid positions)
2. Call buildDashboard with well-configured components
3. Use appropriate x/y/width/height for a clean layout

For charts, always provide realistic example data.
For metrics, use relevant labels and realistic values.

Start at y=100 to leave room for the title. Use 400px wide components in 2-column layout (x=20 and x=440).`}
              labels={{
                title: "Canvas AI",
                initial: "Describe the UI you want to build and I'll place it on the canvas.",
                placeholder: "e.g. 'Build a sales dashboard with 3 metrics and a bar chart'",
              }}
              className="h-full"
            />
          </div>
        )}
      </div>
    </div>
  );
}
