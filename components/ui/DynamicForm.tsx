"use client";

import { useState } from "react";
import { CheckCircle2 } from "lucide-react";
import { cn } from "@/lib/utils";
import type { DynamicFormDescriptor, FormField } from "@/lib/a2ui-types";

const INPUT_BASE =
  "w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-300 placeholder:text-slate-600 focus:outline-none focus:border-violet-500/50 transition-colors";

function FieldRenderer({
  field,
  value,
  onChange,
}: {
  field: FormField;
  value: unknown;
  onChange: (v: unknown) => void;
}) {
  switch (field.type) {
    case "text":
    case "number":
      return (
        <input
          type={field.type}
          value={String(value ?? "")}
          placeholder={field.placeholder}
          min={field.min}
          max={field.max}
          step={field.step}
          onChange={(e) =>
            onChange(field.type === "number" ? Number(e.target.value) : e.target.value)
          }
          className={INPUT_BASE}
        />
      );

    case "textarea":
      return (
        <textarea
          value={String(value ?? "")}
          placeholder={field.placeholder}
          onChange={(e) => onChange(e.target.value)}
          rows={4}
          className={cn(INPUT_BASE, "resize-none")}
        />
      );

    case "select":
      return (
        <select
          value={String(value ?? "")}
          onChange={(e) => onChange(e.target.value)}
          className={cn(INPUT_BASE, "cursor-pointer")}
        >
          <option value="">Select…</option>
          {field.options?.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      );

    case "multiselect": {
      const selected = (value as string[]) ?? [];
      return (
        <div className="space-y-2">
          {field.options?.map((opt) => (
            <label key={opt.value} className="flex items-center gap-2.5 cursor-pointer">
              <input
                type="checkbox"
                checked={selected.includes(opt.value)}
                onChange={(e) => {
                  const next = e.target.checked
                    ? [...selected, opt.value]
                    : selected.filter((v) => v !== opt.value);
                  onChange(next);
                }}
                className="rounded border-slate-600 bg-slate-800 accent-violet-500"
              />
              <span className="text-sm text-slate-300">{opt.label}</span>
            </label>
          ))}
        </div>
      );
    }

    case "date":
      return (
        <input
          type="date"
          value={String(value ?? "")}
          onChange={(e) => onChange(e.target.value)}
          className={INPUT_BASE}
        />
      );

    case "toggle": {
      const on = Boolean(value);
      return (
        <button
          type="button"
          role="switch"
          aria-checked={on}
          onClick={() => onChange(!on)}
          className={cn(
            "relative w-11 h-6 rounded-full transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-500",
            on ? "bg-violet-600" : "bg-slate-700"
          )}
        >
          <span
            className={cn(
              "absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow transition-transform",
              on ? "translate-x-5" : "translate-x-0"
            )}
          />
        </button>
      );
    }

    case "slider": {
      const num = Number(value ?? field.min ?? 0);
      return (
        <div className="space-y-1">
          <input
            type="range"
            value={num}
            min={field.min ?? 0}
            max={field.max ?? 100}
            step={field.step ?? 1}
            onChange={(e) => onChange(Number(e.target.value))}
            className="w-full accent-violet-500 cursor-pointer"
          />
          <div className="flex justify-between text-xs text-slate-500">
            <span>{field.min ?? 0}</span>
            <span className="text-violet-400 font-mono">{num}</span>
            <span>{field.max ?? 100}</span>
          </div>
        </div>
      );
    }

    case "file":
      return (
        <input
          type="file"
          onChange={(e) => onChange(e.target.files?.[0]?.name ?? "")}
          className="w-full text-xs text-slate-400 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:bg-violet-500/20 file:text-violet-300 file:text-xs file:cursor-pointer cursor-pointer"
        />
      );

    default:
      return null;
  }
}

interface Props {
  descriptor: DynamicFormDescriptor;
  onSubmit?: (values: Record<string, unknown>) => void;
  onCancel?: () => void;
}

export default function DynamicForm({ descriptor, onSubmit, onCancel }: Props) {
  const initialValues: Record<string, unknown> = {};
  descriptor.fields.forEach((f) => {
    initialValues[f.id] =
      f.defaultValue !== undefined
        ? f.defaultValue
        : f.type === "multiselect"
        ? []
        : f.type === "toggle"
        ? false
        : f.type === "slider"
        ? (f.min ?? 0)
        : "";
  });

  const [values, setValues] = useState<Record<string, unknown>>(initialValues);
  const [submitted, setSubmitted] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validate = () => {
    const next: Record<string, string> = {};
    descriptor.fields.forEach((f) => {
      if (f.required && !values[f.id] && values[f.id] !== 0 && values[f.id] !== false) {
        next[f.id] = `${f.label} is required`;
      }
      if (f.validation?.pattern && typeof values[f.id] === "string") {
        const re = new RegExp(f.validation.pattern);
        if (!re.test(String(values[f.id]))) {
          next[f.id] = f.validation.message ?? "Invalid value";
        }
      }
    });
    return next;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }
    setSubmitted(true);
    onSubmit?.(values);
  };

  if (submitted) {
    return (
      <div className="p-6 rounded-xl bg-emerald-500/5 border border-emerald-500/20 text-center space-y-3 a2ui-enter">
        <CheckCircle2 className="w-10 h-10 text-emerald-400 mx-auto" />
        <p className="text-sm font-semibold text-emerald-400">Form submitted</p>
        <pre className="text-xs text-slate-500 font-mono text-left bg-slate-950 rounded-lg p-3 overflow-auto max-h-48">
          {JSON.stringify(values, null, 2)}
        </pre>
        <div className="flex items-center justify-center gap-2 text-[10px] text-slate-600 font-mono">
          <span className="w-1.5 h-1.5 rounded-full bg-cyan-500/50 inline-block" />
          AG-UI · form values → agent feedback loop
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5 a2ui-enter">
      <div>
        <h3 className="text-lg font-bold text-white">{descriptor.title}</h3>
        {descriptor.description && (
          <p className="text-sm text-slate-400 mt-1">{descriptor.description}</p>
        )}
      </div>

      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        {(Array.isArray(descriptor.fields) ? descriptor.fields : []).map((field) => (
          <div key={field.id} className="space-y-1.5">
            <label className="flex items-center gap-1.5">
              <span className="text-sm font-medium text-slate-300">{field.label}</span>
              {field.required && <span className="text-red-400 text-xs leading-none">*</span>}
            </label>

            <FieldRenderer
              field={field}
              value={values[field.id]}
              onChange={(v) => {
                setValues((prev) => ({ ...prev, [field.id]: v }));
                setErrors((prev) => { const next = { ...prev }; delete next[field.id]; return next; });
              }}
            />

            {field.helperText && !errors[field.id] && (
              <p className="text-xs text-slate-500">{field.helperText}</p>
            )}
            {errors[field.id] && (
              <p className="text-xs text-red-400">{errors[field.id]}</p>
            )}
          </div>
        ))}

        <div className="flex items-center gap-3 pt-2">
          <button
            type="submit"
            className="px-4 py-2 rounded-lg bg-violet-600 hover:bg-violet-500 text-white text-sm font-medium transition-colors"
          >
            {descriptor.submitLabel}
          </button>
          {descriptor.cancelLabel && onCancel && (
            <button
              type="button"
              onClick={onCancel}
              className="px-4 py-2 rounded-lg bg-slate-800 border border-slate-700 text-slate-300 text-sm hover:border-slate-600 transition-colors"
            >
              {descriptor.cancelLabel}
            </button>
          )}
        </div>
      </form>

      <div className="flex items-center gap-2 text-[10px] text-slate-600 font-mono">
        <span className="w-1.5 h-1.5 rounded-full bg-violet-500/50 inline-block" />
        A2UI · type:form · rendered at runtime
      </div>
    </div>
  );
}
