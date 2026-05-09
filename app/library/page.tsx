"use client";

import { useState } from "react";
import Navbar from "@/components/Navbar";
import { COMPONENT_CATALOG, getCatalogByCategory, searchCatalog } from "@/lib/component-catalog";
import { useCanvasStore } from "@/lib/canvas-store";
import { PRESET_THEMES, tokensToCssVars } from "@/lib/design-tokens";
import type { ComponentDefinition, DesignTokens } from "@/lib/canvas-types";
import { Search, Palette, Layout, BarChart2, FormInput, Bell, Box, Plus, Check } from "lucide-react";
import { cn } from "@/lib/utils";

const CATEGORY_ICONS: Record<string, React.ReactNode> = {
  layout: <Layout className="w-3.5 h-3.5" />,
  data: <BarChart2 className="w-3.5 h-3.5" />,
  input: <FormInput className="w-3.5 h-3.5" />,
  feedback: <Bell className="w-3.5 h-3.5" />,
  navigation: <Box className="w-3.5 h-3.5" />,
  custom: <Box className="w-3.5 h-3.5" />,
};

const SOURCE_COLORS: Record<string, string> = {
  catalog: "text-violet-400 bg-violet-500/10",
  shadcn: "text-cyan-400 bg-cyan-500/10",
  custom: "text-amber-400 bg-amber-500/10",
};

function ComponentCard({ component, onAdd }: { component: ComponentDefinition; onAdd: () => void }) {
  const [added, setAdded] = useState(false);

  const handleAdd = () => {
    onAdd();
    setAdded(true);
    setTimeout(() => setAdded(false), 1500);
  };

  return (
    <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-4 hover:border-slate-700 transition-colors group">
      <div className="flex items-start justify-between mb-3">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-sm font-medium text-slate-200">{component.name}</span>
            <span className={cn("text-xs px-1.5 py-0.5 rounded font-mono", SOURCE_COLORS[component.source])}>
              {component.source}
            </span>
          </div>
          <p className="text-xs text-slate-500">{component.description}</p>
        </div>
        <button
          onClick={handleAdd}
          className={cn(
            "p-1.5 rounded-lg border text-xs transition-all",
            added
              ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-400"
              : "bg-slate-800 border-slate-700 text-slate-400 hover:border-violet-500/50 hover:text-violet-300"
          )}
          title="Add to canvas"
        >
          {added ? <Check className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
        </button>
      </div>

      <div className="flex flex-wrap gap-1 mt-2">
        {component.tags.slice(0, 3).map((tag) => (
          <span key={tag} className="text-xs text-slate-600 bg-slate-800/50 px-1.5 py-0.5 rounded font-mono">
            {tag}
          </span>
        ))}
      </div>

      <div className="mt-3 pt-3 border-t border-slate-800">
        <p className="text-xs text-slate-600">{component.params.length} param{component.params.length !== 1 ? "s" : ""}</p>
      </div>
    </div>
  );
}

function ThemeEditor({ tokens, onChange }: { tokens: DesignTokens; onChange: (t: DesignTokens) => void }) {
  const colorKeys = Object.keys(tokens.colors) as Array<keyof typeof tokens.colors>;

  return (
    <div className="space-y-4">
      <h3 className="text-sm font-medium text-slate-300">Color Palette</h3>
      <div className="grid grid-cols-2 gap-2">
        {colorKeys.map((key) => (
          <label key={key} className="flex items-center gap-2">
            <input
              type="color"
              value={tokens.colors[key]}
              onChange={(e) => onChange({ ...tokens, colors: { ...tokens.colors, [key]: e.target.value } })}
              className="w-7 h-7 rounded cursor-pointer bg-transparent border-0"
            />
            <span className="text-xs text-slate-400 capitalize">{key.replace(/([A-Z])/g, " $1").toLowerCase()}</span>
          </label>
        ))}
      </div>

      <h3 className="text-sm font-medium text-slate-300 mt-4">Typography</h3>
      <div className="space-y-2">
        <div>
          <label className="text-xs text-slate-500 block mb-1">Font Family</label>
          <input
            type="text"
            value={tokens.typography.fontFamily}
            onChange={(e) => onChange({ ...tokens, typography: { ...tokens.typography, fontFamily: e.target.value } })}
            className="w-full bg-slate-800 border border-slate-700 rounded px-2 py-1 text-xs text-slate-300"
          />
        </div>
        <div>
          <label className="text-xs text-slate-500 block mb-1">Base Size</label>
          <input
            type="text"
            value={tokens.typography.baseSize}
            onChange={(e) => onChange({ ...tokens, typography: { ...tokens.typography, baseSize: e.target.value } })}
            className="w-full bg-slate-800 border border-slate-700 rounded px-2 py-1 text-xs text-slate-300"
          />
        </div>
      </div>
    </div>
  );
}

export default function LibraryPage() {
  const [query, setQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<"components" | "design-system">("components");
  const { addItem, setTokens, tokens } = useCanvasStore();
  const [localTokens, setLocalTokens] = useState<DesignTokens>(tokens);

  const categories = [...new Set(COMPONENT_CATALOG.map((c) => c.category))];

  const filteredComponents = query
    ? searchCatalog(query)
    : activeCategory
      ? getCatalogByCategory(activeCategory as ComponentDefinition["category"])
      : COMPONENT_CATALOG;

  const handleAddToCanvas = (component: ComponentDefinition) => {
    const defaultProps: Record<string, unknown> = {};
    component.params.forEach((p) => {
      if (p.default !== undefined) defaultProps[p.name] = p.default;
    });

    // Add sensible demo data for data components
    if (component.id === "bar-chart" || component.id === "line-chart") {
      defaultProps.data = [
        { x: "Jan", value: 120 }, { x: "Feb", value: 145 },
        { x: "Mar", value: 98 }, { x: "Apr", value: 210 },
      ];
      defaultProps.xKey = "x";
      defaultProps.yKey = "value";
      defaultProps.title = component.name;
    } else if (component.id === "pie-chart") {
      defaultProps.data = [
        { name: "A", value: 400 }, { name: "B", value: 300 },
        { name: "C", value: 200 }, { name: "D", value: 100 },
      ];
    } else if (component.id === "metric-card") {
      defaultProps.label = "Metric";
      defaultProps.value = "1,234";
      defaultProps.trend = "up";
      defaultProps.change = "+12%";
    } else if (component.id === "data-table") {
      defaultProps.data = [
        { name: "Row 1", value: 100 }, { name: "Row 2", value: 200 }, { name: "Row 3", value: 150 },
      ];
      defaultProps.columns = [{ key: "name", label: "Name" }, { key: "value", label: "Value" }];
    }

    addItem({
      type: component.category === "data" && component.id.includes("chart") ? "chart"
        : component.id === "metric-card" ? "metric"
        : component.category === "input" ? "form"
        : component.category === "feedback" ? "form"
        : "text",
      x: 20 + Math.random() * 200,
      y: 100 + Math.random() * 200,
      width: component.category === "data" ? 420 : 280,
      height: component.category === "data" ? 300 : component.id === "metric-card" ? 120 : 180,
      zIndex: 0,
      locked: false,
      props: defaultProps,
    });
  };

  const applyTheme = () => {
    setTokens(localTokens);
  };

  return (
    <div className="min-h-screen bg-[#020410]">
      <Navbar />

      <div className="max-w-6xl mx-auto px-6 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-white mb-2">Component Library</h1>
          <p className="text-slate-400 text-sm">
            Browse the built-in catalog and shadcn/ui components. Add any component to the canvas or use in agent workflows.
          </p>
        </div>

        {/* Tabs */}
        <div className="flex gap-1 mb-6 bg-slate-900/50 border border-slate-800 rounded-lg p-1 w-fit">
          {(["components", "design-system"] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={cn(
                "px-4 py-1.5 rounded text-xs font-medium transition-colors",
                activeTab === tab
                  ? "bg-violet-500/20 text-violet-300 border border-violet-500/30"
                  : "text-slate-400 hover:text-slate-300"
              )}
            >
              {tab === "components" ? "Components" : "Design System"}
            </button>
          ))}
        </div>

        {activeTab === "components" && (
          <div className="flex gap-6">
            {/* Sidebar */}
            <div className="w-40 shrink-0 space-y-1">
              <button
                onClick={() => setActiveCategory(null)}
                className={cn("w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium transition-colors text-left",
                  !activeCategory ? "bg-violet-500/10 text-violet-300 border border-violet-500/20" : "text-slate-400 hover:text-slate-300"
                )}
              >
                All ({COMPONENT_CATALOG.length})
              </button>
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setActiveCategory(cat)}
                  className={cn("w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium transition-colors text-left capitalize",
                    activeCategory === cat ? "bg-violet-500/10 text-violet-300 border border-violet-500/20" : "text-slate-400 hover:text-slate-300"
                  )}
                >
                  {CATEGORY_ICONS[cat]}
                  {cat} ({getCatalogByCategory(cat as ComponentDefinition["category"]).length})
                </button>
              ))}
            </div>

            {/* Main */}
            <div className="flex-1">
              {/* Search */}
              <div className="relative mb-4">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-500" />
                <input
                  type="text"
                  placeholder="Search components..."
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  className="w-full bg-slate-900/60 border border-slate-700 rounded-lg pl-9 pr-3 py-2 text-sm text-slate-300 placeholder:text-slate-600 focus:outline-none focus:border-violet-500/50"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {filteredComponents.map((comp) => (
                  <ComponentCard key={comp.id} component={comp} onAdd={() => handleAddToCanvas(comp)} />
                ))}
              </div>

              {filteredComponents.length === 0 && (
                <div className="text-center py-12 text-slate-600">
                  <p>No components match your search.</p>
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === "design-system" && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Preset themes */}
            <div className="space-y-3">
              <h3 className="text-sm font-medium text-slate-300 flex items-center gap-2">
                <Palette className="w-4 h-4 text-violet-400" />
                Preset Themes
              </h3>
              {Object.entries(PRESET_THEMES).map(([name, theme]) => (
                <button
                  key={name}
                  onClick={() => setLocalTokens(theme)}
                  className="w-full text-left p-3 rounded-lg bg-slate-900/50 border border-slate-800 hover:border-slate-700 transition-colors"
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-medium text-slate-300">{name}</span>
                  </div>
                  <div className="flex gap-1">
                    {[theme.colors.primary, theme.colors.secondary, theme.colors.accent, theme.colors.background, theme.colors.surface].map((c, i) => (
                      <div key={i} className="w-5 h-5 rounded-full border border-slate-700" style={{ background: c }} />
                    ))}
                  </div>
                </button>
              ))}
            </div>

            {/* Token editor */}
            <div className="lg:col-span-2 bg-slate-900/50 border border-slate-800 rounded-xl p-4">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-medium text-slate-300">Token Editor</h3>
                <button
                  onClick={applyTheme}
                  className="px-3 py-1.5 rounded-lg bg-violet-500/10 border border-violet-500/30 text-violet-300 text-xs hover:border-violet-500/60 transition-colors"
                >
                  Apply to Canvas
                </button>
              </div>

              <ThemeEditor tokens={localTokens} onChange={setLocalTokens} />

              {/* CSS variables preview */}
              <div className="mt-4 pt-4 border-t border-slate-800">
                <p className="text-xs text-slate-500 mb-2">CSS Variables</p>
                <pre className="text-xs text-slate-600 font-mono overflow-auto max-h-40 bg-slate-950 rounded p-2">
                  {`:root {\n${tokensToCssVars(localTokens)}\n}`}
                </pre>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
