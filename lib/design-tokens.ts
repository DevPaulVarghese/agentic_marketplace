import type { DesignTokens } from "./canvas-types";

export const DEFAULT_TOKENS: DesignTokens = {
  colors: {
    primary: "#f8fafc",
    secondary: "#94a3b8",
    accent: "#e2e8f0",
    background: "#020410",
    surface: "#0f1629",
    border: "#1e293b",
    text: "#f8fafc",
    textMuted: "#94a3b8",
    success: "#10b981",
    warning: "#f59e0b",
    error: "#ef4444",
  },
  typography: {
    fontFamily: "Inter, system-ui, sans-serif",
    headingFamily: "Inter, system-ui, sans-serif",
    baseSize: "14px",
    scale: 1.25,
  },
  spacing: {
    unit: 4,
    borderRadius: "0.5rem",
  },
  shadows: {
    sm: "0 1px 2px 0 rgb(0 0 0 / 0.3)",
    md: "0 4px 6px -1px rgb(0 0 0 / 0.4)",
    lg: "0 10px 15px -3px rgb(0 0 0 / 0.5)",
  },
};

export const PRESET_THEMES: Record<string, DesignTokens> = {
  "EIN Dark": DEFAULT_TOKENS,
  "Ocean Blue": {
    ...DEFAULT_TOKENS,
    colors: {
      ...DEFAULT_TOKENS.colors,
      primary: "#3b82f6",
      secondary: "#06b6d4",
      accent: "#e2e8f0",
      background: "#03071e",
      surface: "#071e3d",
      border: "#1e3a5f",
    },
  },
  "Forest": {
    ...DEFAULT_TOKENS,
    colors: {
      ...DEFAULT_TOKENS.colors,
      primary: "#10b981",
      secondary: "#84cc16",
      accent: "#f59e0b",
      background: "#022c22",
      surface: "#064e3b",
      border: "#065f46",
    },
  },
  "Sunset": {
    ...DEFAULT_TOKENS,
    colors: {
      ...DEFAULT_TOKENS.colors,
      primary: "#f97316",
      secondary: "#ec4899",
      accent: "#e2e8f0",
      background: "#1c0a00",
      surface: "#2d1000",
      border: "#431407",
    },
  },
  "Minimal Light": {
    ...DEFAULT_TOKENS,
    colors: {
      primary: "#f8fafc",
      secondary: "#14b8a6",
      accent: "#f59e0b",
      background: "#ffffff",
      surface: "#f8fafc",
      border: "#e2e8f0",
      text: "#0f172a",
      textMuted: "#64748b",
      success: "#10b981",
      warning: "#f59e0b",
      error: "#ef4444",
    },
  },
};

export function tokensToCssVars(tokens: DesignTokens): string {
  return `
    --color-primary: ${tokens.colors.primary};
    --color-secondary: ${tokens.colors.secondary};
    --color-accent: ${tokens.colors.accent};
    --color-background: ${tokens.colors.background};
    --color-surface: ${tokens.colors.surface};
    --color-border: ${tokens.colors.border};
    --color-text: ${tokens.colors.text};
    --color-text-muted: ${tokens.colors.textMuted};
    --color-success: ${tokens.colors.success};
    --color-warning: ${tokens.colors.warning};
    --color-error: ${tokens.colors.error};
    --font-family: ${tokens.typography.fontFamily};
    --font-heading: ${tokens.typography.headingFamily};
    --font-size-base: ${tokens.typography.baseSize};
    --spacing-unit: ${tokens.spacing.unit}px;
    --border-radius: ${tokens.spacing.borderRadius};
    --shadow-sm: ${tokens.shadows.sm};
    --shadow-md: ${tokens.shadows.md};
    --shadow-lg: ${tokens.shadows.lg};
  `.trim();
}
