import { NextRequest, NextResponse } from "next/server";
import { generateText, generateA2UIDescriptor, extractJSON } from "@/lib/gemini";

export const runtime = "nodejs";

/**
 * POST /api/gemini
 * Body: { mode: "text" | "a2ui" | "json", prompt: string, config?: object }
 *
 * mode "text"  — raw text generation
 * mode "a2ui"  — generates an A2UI descriptor JSON from a description
 * mode "json"  — generates and parses JSON from a prompt
 */
export async function POST(req: NextRequest) {
  try {
    const { mode = "text", prompt, config } = await req.json();

    if (!prompt || typeof prompt !== "string") {
      return NextResponse.json({ error: "prompt is required" }, { status: 400 });
    }

    if (!process.env.GOOGLE_AI_KEY) {
      return NextResponse.json({ error: "GOOGLE_AI_KEY not configured" }, { status: 503 });
    }

    switch (mode) {
      case "a2ui": {
        const descriptor = await generateA2UIDescriptor(prompt);
        return NextResponse.json({ descriptor });
      }

      case "json": {
        const text = await generateText(prompt, config);
        const parsed = extractJSON(text);
        return NextResponse.json({ result: parsed });
      }

      default: {
        const text = await generateText(prompt, config);
        return NextResponse.json({ text });
      }
    }
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function GET() {
  const hasKey = !!process.env.GOOGLE_AI_KEY;
  const model = process.env.GEMINI_MODEL ?? "gemini-2.0-flash";
  return NextResponse.json({
    status: hasKey ? "configured" : "missing GOOGLE_AI_KEY",
    model,
    endpoints: {
      "POST /api/gemini": { modes: ["text", "a2ui", "json"] },
    },
  });
}
