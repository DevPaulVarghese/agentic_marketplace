"use client";

import type { DeclarativeUIDescriptor } from "@/lib/a2ui-types";
import { getComponent } from "@/lib/component-catalog";
import CanvasItemWidget from "../CanvasItemWidget";
import type { CanvasItem } from "@/lib/canvas-types";

interface Props {
  descriptor: DeclarativeUIDescriptor;
}

function mapCatalogIdToItemType(catalogId: string): CanvasItem["type"] {
  if (catalogId.includes("chart") || catalogId.includes("pie")) return "chart";
  if (catalogId.includes("metric")) return "metric";
  if (catalogId.includes("table")) return "table";
  if (catalogId.includes("code")) return "code";
  if (catalogId.includes("divider")) return "divider";
  if (catalogId.includes("alert")) return "form";
  return "text";
}

export default function DeclarativeUIView({ descriptor }: Props) {
  const columns = descriptor.columns ?? 2;

  return (
    <div className="space-y-4 a2ui-enter">
      {/* Header */}
      <div>
        <h3 className="text-base font-bold text-white">{descriptor.title}</h3>
        {descriptor.description && (
          <p className="text-xs text-slate-400 mt-0.5">{descriptor.description}</p>
        )}
        <div className="flex items-center gap-3 mt-1 text-[10px] text-slate-600 font-mono">
          <span>catalog:{descriptor.items.length} components</span>
          <span>layout:{descriptor.layout}</span>
          {descriptor.layout === "grid" && <span>cols:{columns}</span>}
        </div>
      </div>

      {/* Layout */}
      {descriptor.layout === "stack" ? (
        <div className="space-y-3">
          {descriptor.items.map((item, idx) => {
            const def = getComponent(item.catalogId);
            const itemType = mapCatalogIdToItemType(item.catalogId);
            const fakeItem: CanvasItem = {
              id: `dec-${idx}`,
              type: itemType,
              x: 0, y: 0,
              width: 600, height: itemType === "metric" ? 120 : 280,
              zIndex: 0, locked: false, createdAt: Date.now(),
              props: item.props,
            };

            return (
              <div key={idx} className="rounded-xl overflow-hidden border border-slate-800 bg-slate-900/30" style={{ height: fakeItem.height }}>
                {def && (
                  <div className="px-3 pt-2">
                    <span className="text-[10px] text-slate-600 font-mono">{def.name} · {def.source}</span>
                  </div>
                )}
                <CanvasItemWidget item={fakeItem} scale={1} />
              </div>
            );
          })}
        </div>
      ) : (
        <div
          className="grid gap-3"
          style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}
        >
          {descriptor.items.map((item, idx) => {
            const def = getComponent(item.catalogId);
            const itemType = mapCatalogIdToItemType(item.catalogId);
            const span = item.gridSpan ?? 1;
            const height = itemType === "metric" ? 120 : itemType === "table" ? 240 : 280;
            const fakeItem: CanvasItem = {
              id: `dec-${idx}`,
              type: itemType,
              x: 0, y: 0,
              width: 400, height,
              zIndex: 0, locked: false, createdAt: Date.now(),
              props: item.props,
            };

            return (
              <div
                key={idx}
                className="rounded-xl overflow-hidden border border-slate-800 bg-slate-900/30"
                style={{ gridColumn: span > 1 ? `span ${span}` : undefined, height }}
              >
                {def && (
                  <div className="px-3 pt-2">
                    <span className="text-[10px] text-slate-600 font-mono">{def.name} · {def.source}</span>
                  </div>
                )}
                <CanvasItemWidget item={fakeItem} scale={1} />
              </div>
            );
          })}
        </div>
      )}

      <div className="flex items-center gap-2 text-[10px] text-slate-600 font-mono">
        <span className="w-1.5 h-1.5 rounded-full bg-cyan-500/50 inline-block" />
        A2UI · type:declarative · catalog lookup · {descriptor.agentId}
      </div>
    </div>
  );
}
