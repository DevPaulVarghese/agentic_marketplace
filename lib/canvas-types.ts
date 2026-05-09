import { z } from "zod";

// ─── Canvas Item Types ─────────────────────────────────────────────────────────

export const CanvasItemTypeSchema = z.enum([
  "chart",
  "metric",
  "text",
  "table",
  "form",
  "code",
  "divider",
]);

export type CanvasItemType = z.infer<typeof CanvasItemTypeSchema>;

export const CanvasItemSchema = z.object({
  id: z.string(),
  type: CanvasItemTypeSchema,
  x: z.number(),
  y: z.number(),
  width: z.number(),
  height: z.number(),
  zIndex: z.number().default(0),
  locked: z.boolean().default(false),
  props: z.record(z.unknown()),
  agentId: z.string().optional(),
  createdAt: z.number(),
});

export type CanvasItem = z.infer<typeof CanvasItemSchema>;

// ─── Component Definition ─────────────────────────────────────────────────────

export const ComponentParamSchema = z.object({
  name: z.string(),
  type: z.enum(["string", "number", "boolean", "array", "object", "color"]),
  description: z.string(),
  required: z.boolean().default(false),
  default: z.unknown().optional(),
  options: z.array(z.string()).optional(),
});

export type ComponentParam = z.infer<typeof ComponentParamSchema>;

export const ComponentDefinitionSchema = z.object({
  id: z.string(),
  name: z.string(),
  description: z.string(),
  category: z.enum(["layout", "data", "input", "feedback", "navigation", "custom"]),
  params: z.array(ComponentParamSchema),
  tags: z.array(z.string()).default([]),
  thumbnail: z.string().optional(),
  source: z.enum(["catalog", "shadcn", "custom"]).default("catalog"),
});

export type ComponentDefinition = z.infer<typeof ComponentDefinitionSchema>;

// ─── Design Token Types ───────────────────────────────────────────────────────

export const DesignTokensSchema = z.object({
  colors: z.object({
    primary: z.string(),
    secondary: z.string(),
    accent: z.string(),
    background: z.string(),
    surface: z.string(),
    border: z.string(),
    text: z.string(),
    textMuted: z.string(),
    success: z.string(),
    warning: z.string(),
    error: z.string(),
  }),
  typography: z.object({
    fontFamily: z.string(),
    headingFamily: z.string(),
    baseSize: z.string(),
    scale: z.number(),
  }),
  spacing: z.object({
    unit: z.number(),
    borderRadius: z.string(),
  }),
  shadows: z.object({
    sm: z.string(),
    md: z.string(),
    lg: z.string(),
  }),
});

export type DesignTokens = z.infer<typeof DesignTokensSchema>;
