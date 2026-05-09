import { NextRequest, NextResponse } from "next/server";
import { getApiKey, setApiKey, hasApiKey } from "@/lib/api-key-store";

export async function GET() {
  const key = getApiKey();
  return NextResponse.json({
    configured: hasApiKey(),
    keyPreview: key ? `${key.slice(0, 8)}...${key.slice(-4)}` : null,
  });
}

export async function POST(req: NextRequest) {
  const { apiKey } = await req.json();
  if (!apiKey || typeof apiKey !== "string" || !apiKey.startsWith("AIza")) {
    return NextResponse.json(
      { error: "Invalid key format. Google AI Studio keys start with AIzaSy..." },
      { status: 400 }
    );
  }
  setApiKey(apiKey);
  return NextResponse.json({ success: true, keyPreview: `${apiKey.slice(0, 8)}...${apiKey.slice(-4)}` });
}
