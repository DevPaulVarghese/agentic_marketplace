import {
  GoogleGenerativeAI,
  type GenerateContentRequest,
  type GenerationConfig,
} from "@google/generative-ai";
import { getApiKey } from "@/lib/api-key-store";

// ─── Client ────────────────────────────────────────────────────────────────────

function getClient() {
  const key = getApiKey();
  if (!key) throw new Error("GOOGLE_AI_KEY is not set — add it via the settings icon in the navbar");
  return new GoogleGenerativeAI(key);
}

export function getModel(modelName?: string) {
  const model = modelName ?? process.env.GEMINI_MODEL ?? "gemini-2.0-flash";
  return getClient().getGenerativeModel({ model });
}

// ─── Simple generate ──────────────────────────────────────────────────────────

export async function generateText(
  prompt: string,
  config?: GenerationConfig
): Promise<string> {
  const model = getModel();
  const result = await model.generateContent({
    contents: [{ role: "user", parts: [{ text: prompt }] }],
    generationConfig: config,
  } satisfies GenerateContentRequest);

  return result.response.text();
}

// ─── Chat session ─────────────────────────────────────────────────────────────

export function createChatSession(systemInstruction?: string) {
  const model = getClient().getGenerativeModel({
    model: process.env.GEMINI_MODEL ?? "gemini-2.0-flash",
    systemInstruction,
  });
  return model.startChat({ history: [] });
}

// ─── JSON extraction helper ───────────────────────────────────────────────────
// Gemini often wraps JSON in markdown code fences — strip them reliably

export function extractJSON<T = unknown>(text: string): T {
  const fenceMatch = text.match(/```(?:json)?\s*([\s\S]*?)```/);
  const raw = fenceMatch ? fenceMatch[1].trim() : text.trim();
  return JSON.parse(raw) as T;
}

// ─── A2UI descriptor generator ────────────────────────────────────────────────
// Uses Gemini to generate an A2UI-compatible descriptor JSON from natural language

export async function generateA2UIDescriptor(description: string): Promise<Record<string, unknown>> {
  const prompt = `You are an A2UI descriptor generator. Given a UI description, output ONLY valid JSON matching one of these A2UI types:
- dashboard: { type, title, summary, charts[], metrics[], insights[], agentId }
- scoring: { type, projectName, criteria[], overallScore, maxScore, recommendation, agentId }
- insights: { type, title, items[{id, type, title, body, priority}], agentId }
- declarative: { type, title, layout, columns, items[{catalogId, props, gridSpan}], agentId }

UI description: "${description}"

Available catalogIds for declarative type: bar-chart, line-chart, pie-chart, metric-card, data-table, card, alert, badge, text-input, slider

Respond with ONLY the JSON object. No explanation. No markdown fences.`;

  const text = await generateText(prompt, { temperature: 0.2 });

  try {
    return JSON.parse(text.trim()) as Record<string, unknown>;
  } catch {
    return extractJSON<Record<string, unknown>>(text);
  }
}
