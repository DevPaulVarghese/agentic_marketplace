"use client";

import {
  BarChart,
  Bar,
  LineChart,
  Line,
  AreaChart,
  Area,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import { TrendingUp, TrendingDown, Minus, Download, ChevronRight } from "lucide-react";
import { cn, scoreToColor } from "@/lib/utils";
import type { DashboardDescriptor, ChartDescriptor, MetricDescriptor } from "@/lib/a2ui-types";

const CHART_COLORS = [
  "#ffffff",
  "#94a3b8",
  "#64748b",
  "#e2e8f0",
  "#cbd5e1",
  "#475569",
  "#f8fafc",
];

// ─── Sub-components ───────────────────────────────────────────────────────────

function MetricCard({ metric }: { metric: MetricDescriptor }) {
  const TrendIcon =
    metric.trend === "up"
      ? TrendingUp
      : metric.trend === "down"
      ? TrendingDown
      : Minus;

  const trendColor =
    metric.trend === "up"
      ? "text-emerald-400"
      : metric.trend === "down"
      ? "text-red-400"
      : "text-slate-400";

  return (
    <div className="p-4 rounded-xl bg-slate-800/50 border border-slate-700/50 a2ui-enter">
      <p className="text-xs text-slate-400 mb-1 truncate">{metric.label}</p>
      <div className="flex items-end gap-2">
        <span className="text-2xl font-bold text-white">
          {metric.value}
          {metric.unit && <span className="text-sm text-slate-400 ml-1">{metric.unit}</span>}
        </span>
        {metric.change && (
          <div className={cn("flex items-center gap-0.5 text-xs mb-1", trendColor)}>
            <TrendIcon className="w-3 h-3" />
            {metric.change}
          </div>
        )}
      </div>
      {metric.description && (
        <p className="text-[11px] text-slate-500 mt-1">{metric.description}</p>
      )}
    </div>
  );
}

function ChartPanel({ chart }: { chart: ChartDescriptor }) {
  const colors = chart.colors || CHART_COLORS;
  const data = Array.isArray(chart.data) ? chart.data : [];
  const yKeys = Array.isArray(chart.yKeys) ? chart.yKeys : [];

  if (data.length === 0 || yKeys.length === 0) {
    return (
      <div className="p-4 rounded-xl bg-slate-800/30 border border-slate-700/50 a2ui-enter">
        <p className="text-sm font-medium text-white mb-1">{chart.title}</p>
        <p className="text-xs text-slate-500 italic">No chart data provided.</p>
      </div>
    );
  }

  const ChartBody = () => {
    switch (chart.type) {
      case "bar":
        return (
          <BarChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke="#1e2035" />
            <XAxis dataKey={chart.xKey} tick={{ fill: "#94a3b8", fontSize: 11 }} />
            <YAxis tick={{ fill: "#94a3b8", fontSize: 11 }} />
            <Tooltip
              contentStyle={{ background: "#0f1117", border: "1px solid #2d3748", borderRadius: 8, fontSize: 12 }}
            />
            <Legend wrapperStyle={{ fontSize: 11, color: "#94a3b8" }} />
            {yKeys.map((key, i) => (
              <Bar key={key} dataKey={key} fill={colors[i % colors.length]} radius={[3, 3, 0, 0]} />
            ))}
          </BarChart>
        );

      case "line":
        return (
          <LineChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke="#1e2035" />
            <XAxis dataKey={chart.xKey} tick={{ fill: "#94a3b8", fontSize: 11 }} />
            <YAxis tick={{ fill: "#94a3b8", fontSize: 11 }} />
            <Tooltip
              contentStyle={{ background: "#0f1117", border: "1px solid #2d3748", borderRadius: 8, fontSize: 12 }}
            />
            <Legend wrapperStyle={{ fontSize: 11, color: "#94a3b8" }} />
            {yKeys.map((key, i) => (
              <Line
                key={key}
                type="monotone"
                dataKey={key}
                stroke={colors[i % colors.length]}
                strokeWidth={2}
                dot={{ r: 3 }}
                activeDot={{ r: 5 }}
              />
            ))}
          </LineChart>
        );

      case "area":
        return (
          <AreaChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke="#1e2035" />
            <XAxis dataKey={chart.xKey} tick={{ fill: "#94a3b8", fontSize: 11 }} />
            <YAxis tick={{ fill: "#94a3b8", fontSize: 11 }} />
            <Tooltip
              contentStyle={{ background: "#0f1117", border: "1px solid #2d3748", borderRadius: 8, fontSize: 12 }}
            />
            <Legend wrapperStyle={{ fontSize: 11, color: "#94a3b8" }} />
            {yKeys.map((key, i) => (
              <Area
                key={key}
                type="monotone"
                dataKey={key}
                stroke={colors[i % colors.length]}
                fill={`${colors[i % colors.length]}20`}
                strokeWidth={2}
              />
            ))}
          </AreaChart>
        );

      case "pie":
        return (
          <PieChart>
            <Pie
              data={data}
              dataKey={yKeys[0]}
              nameKey={chart.xKey}
              cx="50%"
              cy="50%"
              outerRadius="70%"
              label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
              labelLine={{ stroke: "#475569" }}
            >
              {data.map((_, index) => (
                <Cell key={index} fill={colors[index % colors.length]} />
              ))}
            </Pie>
            <Tooltip
              contentStyle={{ background: "#0f1117", border: "1px solid #2d3748", borderRadius: 8, fontSize: 12 }}
            />
          </PieChart>
        );

      default:
        return null;
    }
  };

  return (
    <div className="p-4 rounded-xl bg-slate-800/30 border border-slate-700/50 a2ui-enter">
      <p className="text-sm font-medium text-white mb-1">{chart.title}</p>
      {chart.description && (
        <p className="text-xs text-slate-400 mb-3">{chart.description}</p>
      )}
      <ResponsiveContainer width="100%" height={200}>
        <ChartBody />
      </ResponsiveContainer>
    </div>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────

export default function DynamicDashboard({ descriptor }: { descriptor: DashboardDescriptor }) {
  const { title, summary, table } = descriptor;
  // Agents are LLMs — assume nothing about array fields. Default everything.
  const charts = Array.isArray(descriptor.charts) ? descriptor.charts : [];
  const metrics = Array.isArray(descriptor.metrics) ? descriptor.metrics : [];
  const insights = Array.isArray(descriptor.insights) ? descriptor.insights : [];

  return (
    <div className="space-y-5 a2ui-enter">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h2 className="text-xl font-bold text-white">{title ?? "Dashboard"}</h2>
          {summary && (
            <p className="text-sm text-slate-400 mt-1 max-w-2xl">{summary}</p>
          )}
        </div>
        <button
          className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-800 border border-slate-700 text-slate-300 text-xs hover:border-white/50 hover:text-white transition-colors"
          onClick={() => {
            const json = JSON.stringify(descriptor, null, 2);
            const blob = new Blob([json], { type: "application/json" });
            const url = URL.createObjectURL(blob);
            const a = document.createElement("a");
            a.href = url;
            a.download = "dashboard-descriptor.json";
            a.click();
          }}
        >
          <Download className="w-3 h-3" />
          Export A2UI
        </button>
      </div>

      {/* Metric Cards */}
      {metrics && metrics.length > 0 && (
        <div className={cn("grid gap-3", ({ 1: "grid-cols-1", 2: "grid-cols-2", 3: "grid-cols-3", 4: "grid-cols-4" } as Record<number, string>)[Math.min(metrics.length, 4)])}>
          {metrics.map((m) => (
            <MetricCard key={m.id} metric={m} />
          ))}
        </div>
      )}

      {/* Charts — auto-layout based on count */}
      {charts.length === 1 && (
        <ChartPanel chart={charts[0]} />
      )}
      {charts.length === 2 && (
        <div className="grid grid-cols-2 gap-3">
          {charts.map((c) => <ChartPanel key={c.id} chart={c} />)}
        </div>
      )}
      {charts.length >= 3 && (
        <div className="space-y-3">
          <ChartPanel chart={charts[0]} />
          <div className="grid grid-cols-2 gap-3">
            {charts.slice(1).map((c) => <ChartPanel key={c.id} chart={c} />)}
          </div>
        </div>
      )}

      {/* Insights */}
      {insights && insights.length > 0 && (
        <div className="p-4 rounded-xl bg-white/5 border border-white/10">
          <p className="text-xs font-semibold text-white uppercase tracking-wide mb-2">
            Key Insights
          </p>
          <ul className="space-y-1">
            {insights.map((insight, i) => (
              <li key={i} className="flex items-start gap-2 text-sm text-slate-300">
                <ChevronRight className="w-3.5 h-3.5 text-white mt-0.5 shrink-0" />
                {insight}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Data Table */}
      {table && Array.isArray(table.columns) && Array.isArray(table.rows) && table.columns.length > 0 && (
        <div className="overflow-x-auto rounded-xl border border-slate-700/50">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-slate-700 bg-slate-800/50">
                {table.columns.map((col) => (
                  <th
                    key={col.key}
                    className="text-left p-3 text-slate-400 font-medium"
                  >
                    {col.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {table.rows.map((row, i) => (
                <tr
                  key={i}
                  className="border-b border-slate-800 hover:bg-slate-800/30 transition-colors"
                >
                  {table.columns.map((col) => (
                    <td key={col.key} className="p-3 text-slate-300">
                      {String(row[col.key] ?? "")}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* A2UI Protocol Badge */}
      <div className="flex items-center gap-2 text-[10px] text-slate-600 font-mono">
        <span className="w-1.5 h-1.5 rounded-full bg-white/50 inline-block" />
        A2UI · type:dashboard · rendered at runtime
      </div>
    </div>
  );
}
