"use client";

import type { CanvasItem } from "@/lib/canvas-types";
import {
  BarChart, Bar, LineChart, Line, AreaChart, Area,
  PieChart, Pie, Cell, ResponsiveContainer, XAxis, YAxis, Tooltip, Legend,
} from "recharts";
import { TrendingUp, TrendingDown, Minus, AlertCircle, CheckCircle2, Info, AlertTriangle } from "lucide-react";
import { cn } from "@/lib/utils";

interface Props {
  item: CanvasItem;
  scale: number;
}

const COLORS = ["#8b5cf6", "#06b6d4", "#10b981", "#f59e0b", "#ef4444", "#ec4899"];

// ─── Sub-renderers ─────────────────────────────────────────────────────────────

function ChartWidget({ props }: { props: Record<string, unknown> }) {
  const data = (props.data as Record<string, unknown>[]) ?? [];
  const title = props.title as string | undefined;
  const xKey = (props.xKey as string) ?? "x";
  const yKey = (props.yKey as string) ?? "value";
  const color = (props.color as string) ?? COLORS[0];

  return (
    <div className="h-full flex flex-col p-3">
      {title && <p className="text-xs font-medium text-slate-300 mb-2">{title}</p>}
      <div className="flex-1">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 4, right: 4, bottom: 4, left: -20 }}>
            <XAxis dataKey={xKey} tick={{ fontSize: 10, fill: "#94a3b8" }} />
            <YAxis tick={{ fontSize: 10, fill: "#94a3b8" }} />
            <Tooltip contentStyle={{ background: "#0f1629", border: "1px solid #1e293b", borderRadius: 8, fontSize: 11 }} />
            <Bar dataKey={yKey} fill={color} radius={[3, 3, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

function LineChartWidget({ props }: { props: Record<string, unknown> }) {
  const data = (props.data as Record<string, unknown>[]) ?? [];
  const xKey = (props.xKey as string) ?? "x";
  const yKeys = (props.yKeys as string[]) ?? ["value"];
  const showArea = props.showArea as boolean | undefined;

  return (
    <div className="h-full flex flex-col p-3">
      {props.title ? <p className="text-xs font-medium text-slate-300 mb-2">{String(props.title)}</p> : null}
      <div className="flex-1">
        <ResponsiveContainer width="100%" height="100%">
          {showArea ? (
            <AreaChart data={data} margin={{ top: 4, right: 4, bottom: 4, left: -20 }}>
              <XAxis dataKey={xKey} tick={{ fontSize: 10, fill: "#94a3b8" }} />
              <YAxis tick={{ fontSize: 10, fill: "#94a3b8" }} />
              <Tooltip contentStyle={{ background: "#0f1629", border: "1px solid #1e293b", borderRadius: 8, fontSize: 11 }} />
              {yKeys.map((k, i) => (
                <Area key={k} type="monotone" dataKey={k} stroke={COLORS[i % COLORS.length]} fill={`${COLORS[i % COLORS.length]}20`} />
              ))}
            </AreaChart>
          ) : (
            <LineChart data={data} margin={{ top: 4, right: 4, bottom: 4, left: -20 }}>
              <XAxis dataKey={xKey} tick={{ fontSize: 10, fill: "#94a3b8" }} />
              <YAxis tick={{ fontSize: 10, fill: "#94a3b8" }} />
              <Tooltip contentStyle={{ background: "#0f1629", border: "1px solid #1e293b", borderRadius: 8, fontSize: 11 }} />
              {yKeys.map((k, i) => (
                <Line key={k} type="monotone" dataKey={k} stroke={COLORS[i % COLORS.length]} dot={false} strokeWidth={2} />
              ))}
            </LineChart>
          )}
        </ResponsiveContainer>
      </div>
    </div>
  );
}

function PieChartWidget({ props }: { props: Record<string, unknown> }) {
  const data = (props.data as Array<{ name: string; value: number }>) ?? [];
  const donut = props.donut as boolean | undefined;

  return (
    <div className="h-full flex flex-col p-3">
      {props.title ? <p className="text-xs font-medium text-slate-300 mb-2">{String(props.title)}</p> : null}
      <div className="flex-1">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie data={data} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={donut ? "50%" : 0} outerRadius="80%">
              {data.map((_, i) => (
                <Cell key={i} fill={COLORS[i % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip contentStyle={{ background: "#0f1629", border: "1px solid #1e293b", borderRadius: 8, fontSize: 11 }} />
            <Legend iconSize={8} wrapperStyle={{ fontSize: 10 }} />
          </PieChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

function MetricWidget({ props }: { props: Record<string, unknown> }) {
  const trend = props.trend as string | undefined;
  const TrendIcon = trend === "up" ? TrendingUp : trend === "down" ? TrendingDown : Minus;
  const trendColor = trend === "up" ? "text-emerald-400" : trend === "down" ? "text-red-400" : "text-slate-400";

  return (
    <div className="h-full flex flex-col justify-between p-4 bg-slate-900/60 border border-slate-800 rounded-lg">
      <p className="text-xs text-slate-400 font-medium">{String(props.label ?? "Metric")}</p>
      <div>
        <p className="text-3xl font-bold text-white font-mono">
          {String(props.value ?? "—")}
          {props.unit ? <span className="text-lg text-slate-400 ml-1">{String(props.unit)}</span> : null}
        </p>
        {props.change ? (
          <div className={cn("flex items-center gap-1 mt-1", trendColor)}>
            <TrendIcon className="w-3 h-3" />
            <span className="text-xs">{String(props.change)}</span>
          </div>
        ) : null}
      </div>
    </div>
  );
}

function TextWidget({ props }: { props: Record<string, unknown> }) {
  const variant = props.variant as string | undefined;

  if (variant === "heading") {
    return (
      <div className="h-full flex items-center px-4">
        <h2 className="text-2xl font-bold text-white">{String(props.content ?? "")}</h2>
      </div>
    );
  }

  return (
    <div className="h-full p-4 bg-slate-900/40 border border-slate-800 rounded-lg overflow-auto">
      <p className="text-sm text-slate-300 leading-relaxed whitespace-pre-wrap">{String(props.content ?? "")}</p>
    </div>
  );
}

function TableWidget({ props }: { props: Record<string, unknown> }) {
  const data = (props.data as Record<string, unknown>[]) ?? [];
  const columns = (props.columns as Array<{ key: string; label: string }>) ?? [];

  return (
    <div className="h-full overflow-auto bg-slate-900/60 border border-slate-800 rounded-lg">
      <table className="w-full text-xs">
        <thead className="sticky top-0 bg-slate-800/80">
          <tr>
            {columns.map((col) => (
              <th key={col.key} className="px-3 py-2 text-left text-slate-400 font-medium">{col.label}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.map((row, i) => (
            <tr key={i} className="border-t border-slate-800/50 hover:bg-slate-800/30">
              {columns.map((col) => (
                <td key={col.key} className="px-3 py-1.5 text-slate-300">{String(row[col.key] ?? "")}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function CodeWidget({ props }: { props: Record<string, unknown> }) {
  return (
    <div className="h-full bg-slate-950 border border-slate-800 rounded-lg overflow-auto p-3">
      <pre className="text-xs text-slate-300 font-mono whitespace-pre-wrap">
        {String(props.code ?? props.content ?? "")}
      </pre>
    </div>
  );
}

function AlertWidget({ props }: { props: Record<string, unknown> }) {
  const variant = (props.variant as string) ?? "info";
  const icons = {
    info: <Info className="w-4 h-4 text-blue-400 shrink-0" />,
    success: <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />,
    warning: <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />,
    error: <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />,
  };
  const styles = {
    info: "bg-blue-500/10 border-blue-500/20",
    success: "bg-emerald-500/10 border-emerald-500/20",
    warning: "bg-amber-500/10 border-amber-500/20",
    error: "bg-red-500/10 border-red-500/20",
  };

  return (
    <div className={cn("h-full flex items-start gap-3 p-4 rounded-lg border", styles[variant as keyof typeof styles] ?? styles.info)}>
      {icons[variant as keyof typeof icons] ?? icons.info}
      <div>
        {props.title ? <p className="text-sm font-medium text-slate-200 mb-1">{String(props.title)}</p> : null}
        <p className="text-xs text-slate-300">{String(props.message ?? "")}</p>
      </div>
    </div>
  );
}

function DividerWidget({ props }: { props: Record<string, unknown> }) {
  return (
    <div className="h-full flex items-center px-4">
      {props.label ? (
        <div className="flex items-center gap-3 w-full">
          <div className="flex-1 h-px bg-slate-800" />
          <span className="text-xs text-slate-500">{String(props.label)}</span>
          <div className="flex-1 h-px bg-slate-800" />
        </div>
      ) : (
        <div className="w-full h-px bg-slate-800" />
      )}
    </div>
  );
}

// ─── Main widget dispatcher ────────────────────────────────────────────────────

export default function CanvasItemWidget({ item, scale: _scale }: Props) {
  switch (item.type) {
    case "chart":
      if ((item.props.chartType as string) === "line" || (item.props.showArea as boolean)) {
        return <LineChartWidget props={item.props} />;
      }
      if ((item.props.chartType as string) === "pie") {
        return <PieChartWidget props={item.props} />;
      }
      return <ChartWidget props={item.props} />;

    case "metric":
      return <MetricWidget props={item.props} />;

    case "text":
      return <TextWidget props={item.props} />;

    case "table":
      return <TableWidget props={item.props} />;

    case "code":
      return <CodeWidget props={item.props} />;

    case "divider":
      return <DividerWidget props={item.props} />;

    case "form":
      return (
        <div className="h-full p-4 bg-slate-900/60 border border-slate-800 rounded-lg flex items-center justify-center">
          <p className="text-xs text-slate-500">Form component — configure via props</p>
        </div>
      );

    default:
      return (
        <div className="h-full p-4 bg-slate-900/40 border border-slate-800 rounded-lg flex items-center justify-center">
          <p className="text-xs text-slate-500 font-mono">{item.type}</p>
        </div>
      );
  }
}
