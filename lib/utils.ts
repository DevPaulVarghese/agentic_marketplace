import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatScore(score: number, max: number = 5): string {
  return `${score}/${max}`;
}

export function scoreToPercent(score: number, max: number = 5): number {
  return Math.round((score / max) * 100);
}

export function scoreToColor(score: number, max: number = 5): string {
  const pct = score / max;
  if (pct >= 0.8) return "text-emerald-400";
  if (pct >= 0.6) return "text-yellow-400";
  if (pct >= 0.4) return "text-orange-400";
  return "text-red-400";
}

export function scoreToBg(score: number, max: number = 5): string {
  const pct = score / max;
  if (pct >= 0.8) return "bg-emerald-500";
  if (pct >= 0.6) return "bg-yellow-500";
  if (pct >= 0.4) return "bg-orange-500";
  return "bg-red-500";
}

export function truncate(str: string, n: number): string {
  return str.length > n ? str.slice(0, n - 1) + "…" : str;
}
