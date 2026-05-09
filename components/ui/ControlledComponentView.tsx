"use client";

import { useState } from "react";
import type { ControlledComponentDescriptor, ControlledParamSchema } from "@/lib/a2ui-types";
import { cn } from "@/lib/utils";
import { Settings2 } from "lucide-react";

interface Props {
  descriptor: ControlledComponentDescriptor;
}

function ParamControl({
  param,
  value,
  onChange,
}: {
  param: ControlledParamSchema;
  value: unknown;
  onChange: (v: unknown) => void;
}) {
  if (param.type === "boolean") {
    return (
      <label className="flex items-center gap-2 cursor-pointer">
        <div
          onClick={() => onChange(!value)}
          className={cn(
            "w-9 h-5 rounded-full transition-colors cursor-pointer",
            value ? "bg-violet-500" : "bg-slate-700"
          )}
        >
          <div className={cn("w-4 h-4 rounded-full bg-white mt-0.5 transition-transform", value ? "translate-x-4 ml-0.5" : "translate-x-0.5")} />
        </div>
        <span className="text-xs text-slate-400">{param.label}</span>
      </label>
    );
  }

  if (param.type === "color") {
    return (
      <div>
        <label className="text-xs text-slate-500 block mb-1">{param.label}</label>
        <div className="flex items-center gap-2">
          <input
            type="color"
            value={String(value ?? "#8b5cf6")}
            onChange={(e) => onChange(e.target.value)}
            className="w-8 h-8 rounded cursor-pointer bg-transparent border-0"
          />
          <span className="text-xs text-slate-400 font-mono">{String(value ?? "")}</span>
        </div>
      </div>
    );
  }

  if (param.type === "select" && param.options) {
    return (
      <div>
        <label className="text-xs text-slate-500 block mb-1">{param.label}</label>
        <select
          value={String(value ?? "")}
          onChange={(e) => onChange(e.target.value)}
          className="w-full bg-slate-800 border border-slate-700 rounded px-2 py-1 text-xs text-slate-300 focus:outline-none focus:border-violet-500/50"
        >
          {param.options.map((opt) => (
            <option key={opt} value={opt}>{opt}</option>
          ))}
        </select>
      </div>
    );
  }

  if (param.type === "number") {
    return (
      <div>
        <label className="text-xs text-slate-500 block mb-1">
          {param.label}
          {(param.min !== undefined || param.max !== undefined) && (
            <span className="text-slate-600 ml-1">({param.min}–{param.max})</span>
          )}
        </label>
        <div className="flex items-center gap-2">
          {param.min !== undefined && param.max !== undefined ? (
            <>
              <input
                type="range"
                min={param.min}
                max={param.max}
                step={param.step ?? 1}
                value={Number(value ?? param.min)}
                onChange={(e) => onChange(Number(e.target.value))}
                className="flex-1 accent-violet-500"
              />
              <span className="text-xs text-slate-400 font-mono w-10 text-right">{String(value ?? param.min)}</span>
            </>
          ) : (
            <input
              type="number"
              value={Number(value ?? 0)}
              onChange={(e) => onChange(Number(e.target.value))}
              className="w-full bg-slate-800 border border-slate-700 rounded px-2 py-1 text-xs text-slate-300 focus:outline-none focus:border-violet-500/50"
            />
          )}
        </div>
      </div>
    );
  }

  // Default: string input
  return (
    <div>
      <label className="text-xs text-slate-500 block mb-1">{param.label}</label>
      <input
        type="text"
        value={String(value ?? "")}
        onChange={(e) => onChange(e.target.value)}
        placeholder={param.description}
        className="w-full bg-slate-800 border border-slate-700 rounded px-2 py-1 text-xs text-slate-300 focus:outline-none focus:border-violet-500/50"
      />
    </div>
  );
}

export default function ControlledComponentView({ descriptor }: Props) {
  const [values, setValues] = useState<Record<string, unknown>>(descriptor.initialValues);
  const [showControls, setShowControls] = useState(true);

  const setValue = (name: string, value: unknown) => {
    setValues((prev) => ({ ...prev, [name]: value }));
  };

  return (
    <div className="space-y-4 a2ui-enter">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-base font-bold text-white">{descriptor.title}</h3>
          {descriptor.description && (
            <p className="text-xs text-slate-400 mt-0.5">{descriptor.description}</p>
          )}
        </div>
        <button
          onClick={() => setShowControls((v) => !v)}
          className={cn(
            "flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs transition-colors",
            showControls
              ? "bg-violet-500/10 border-violet-500/30 text-violet-300"
              : "bg-slate-800 border-slate-700 text-slate-400 hover:text-slate-300"
          )}
        >
          <Settings2 className="w-3.5 h-3.5" />
          {showControls ? "Hide" : "Show"} Controls
        </button>
      </div>

      <div className="flex gap-4">
        {/* Preview */}
        <div className="flex-1 p-4 rounded-xl bg-slate-900/50 border border-slate-800">
          <p className="text-xs text-slate-600 font-mono mb-3">
            component:{descriptor.componentId} · {Object.keys(values).length} params
          </p>
          <div className="space-y-2">
            {Object.entries(values).map(([key, val]) => (
              <div key={key} className="flex items-center justify-between">
                <span className="text-xs text-slate-500 font-mono">{key}</span>
                {typeof val === "string" && val.startsWith("#") ? (
                  <div className="flex items-center gap-1.5">
                    <div className="w-4 h-4 rounded-full border border-slate-700" style={{ background: val }} />
                    <span className="text-xs text-slate-400 font-mono">{val}</span>
                  </div>
                ) : (
                  <span className="text-xs text-slate-300 font-mono">{String(val)}</span>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Controls panel */}
        {showControls && (
          <div className="w-64 shrink-0 space-y-3 p-4 rounded-xl bg-slate-900/50 border border-slate-800">
            <p className="text-xs font-medium text-slate-400 flex items-center gap-1.5">
              <Settings2 className="w-3 h-3" />
              Fine-tune parameters
            </p>
            {descriptor.params.map((param) => (
              <ParamControl
                key={param.name}
                param={param}
                value={values[param.name]}
                onChange={(v) => setValue(param.name, v)}
              />
            ))}
          </div>
        )}
      </div>

      <div className="flex items-center gap-2 text-[10px] text-slate-600 font-mono">
        <span className="w-1.5 h-1.5 rounded-full bg-violet-500/50 inline-block" />
        A2UI · type:controlled · agent-emitted schema · user fine-tunable
      </div>
    </div>
  );
}
