"use client";

import { useRef, useCallback, useState } from "react";
import {
  DndContext,
  DragEndEvent,
  PointerSensor,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import { useCanvasStore } from "@/lib/canvas-store";
import CanvasItemWidget from "./CanvasItemWidget";
import { GripVertical, X, Lock, Unlock, ChevronUp, ChevronDown } from "lucide-react";

const CANVAS_W = 1600;
const CANVAS_H = 2400;

export default function GenUICanvas() {
  const { items, updateItem, removeItem, selectItem, selectedId, bringToFront, sendToBack } = useCanvasStore();
  const canvasRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } })
  );

  const handleDragEnd = useCallback(
    (event: DragEndEvent) => {
      const { active, delta } = event;
      const id = String(active.id);
      const item = items.find((i) => i.id === id);
      if (!item || item.locked) return;
      updateItem(id, {
        x: Math.max(0, Math.min(item.x + delta.x / scale, CANVAS_W - item.width)),
        y: Math.max(0, Math.min(item.y + delta.y / scale, CANVAS_H - item.height)),
      });
    },
    [items, updateItem, scale]
  );

  return (
    <div className="relative w-full h-full overflow-auto bg-[#020410]">
      {/* Zoom controls */}
      <div className="sticky top-4 left-4 z-50 flex items-center gap-1 bg-slate-900/80 backdrop-blur border border-slate-700 rounded-lg px-2 py-1 w-fit">
        <button onClick={() => setScale((s) => Math.max(0.25, s - 0.1))} className="text-slate-400 hover:text-white text-xs px-1">−</button>
        <span className="text-xs text-slate-400 font-mono w-10 text-center">{Math.round(scale * 100)}%</span>
        <button onClick={() => setScale((s) => Math.min(2, s + 0.1))} className="text-slate-400 hover:text-white text-xs px-1">+</button>
        <button onClick={() => setScale(1)} className="text-slate-500 hover:text-slate-300 text-xs px-1 border-l border-slate-700 ml-1 pl-2">Reset</button>
      </div>

      {/* Canvas surface */}
      <div
        ref={canvasRef}
        className="relative mx-auto mt-12"
        style={{
          width: CANVAS_W * scale,
          height: CANVAS_H * scale,
          backgroundImage: `radial-gradient(circle, #1e293b 1px, transparent 1px)`,
          backgroundSize: `${20 * scale}px ${20 * scale}px`,
        }}
        onClick={(e) => {
          if (e.target === canvasRef.current) selectItem(null);
        }}
      >
        <DndContext sensors={sensors} onDragEnd={handleDragEnd}>
          {items
            .slice()
            .sort((a, b) => a.zIndex - b.zIndex)
            .map((item) => (
              <div
                key={item.id}
                className="absolute group"
                style={{
                  left: item.x * scale,
                  top: item.y * scale,
                  width: item.width * scale,
                  height: item.height * scale,
                  zIndex: item.zIndex,
                }}
                onClick={(e) => {
                  e.stopPropagation();
                  selectItem(item.id);
                  bringToFront(item.id);
                }}
              >
                {/* Selection outline */}
                {selectedId === item.id && (
                  <div className="absolute inset-0 ring-2 ring-violet-500 ring-offset-1 ring-offset-transparent rounded-lg pointer-events-none z-10" />
                )}

                {/* Item toolbar */}
                <div className={`absolute -top-8 left-0 flex items-center gap-1 transition-opacity ${selectedId === item.id ? "opacity-100" : "opacity-0 group-hover:opacity-100"}`}>
                  <div className="flex items-center gap-0.5 bg-slate-800 border border-slate-700 rounded px-1 py-0.5">
                    <span className="text-xs text-slate-400 font-mono mr-1">{item.type}</span>
                    <button onClick={() => sendToBack(item.id)} className="text-slate-500 hover:text-slate-300 p-0.5" title="Send to back">
                      <ChevronDown className="w-3 h-3" />
                    </button>
                    <button onClick={() => bringToFront(item.id)} className="text-slate-500 hover:text-slate-300 p-0.5" title="Bring to front">
                      <ChevronUp className="w-3 h-3" />
                    </button>
                    <button
                      onClick={() => updateItem(item.id, { locked: !item.locked })}
                      className={`p-0.5 ${item.locked ? "text-amber-400" : "text-slate-500 hover:text-slate-300"}`}
                      title={item.locked ? "Unlock" : "Lock"}
                    >
                      {item.locked ? <Lock className="w-3 h-3" /> : <Unlock className="w-3 h-3" />}
                    </button>
                    <button onClick={() => removeItem(item.id)} className="text-slate-500 hover:text-red-400 p-0.5" title="Delete">
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                </div>

                {/* Drag handle */}
                {!item.locked && (
                  <div
                    className={`absolute -left-6 top-1/2 -translate-y-1/2 cursor-grab active:cursor-grabbing text-slate-600 hover:text-slate-400 transition-opacity ${selectedId === item.id ? "opacity-100" : "opacity-0 group-hover:opacity-100"}`}
                  >
                    <GripVertical className="w-4 h-4" />
                  </div>
                )}

                {/* Actual widget */}
                <div className="w-full h-full overflow-hidden rounded-lg">
                  <CanvasItemWidget item={item} scale={scale} />
                </div>
              </div>
            ))}
        </DndContext>

        {/* Empty state */}
        {items.length === 0 && (
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <div className="text-center">
              <div className="text-slate-700 text-5xl mb-3">⬡</div>
              <p className="text-slate-600 text-sm">Canvas is empty</p>
              <p className="text-slate-700 text-xs mt-1">Ask the AI to build a UI</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
