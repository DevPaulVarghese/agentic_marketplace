import { NextRequest, NextResponse } from "next/server";

// Proxy for the MCP server — forwards JSON-RPC calls from the frontend.
// The MCP server itself runs at MCP_SERVER_URL (npm run mcp).

const MCP_URL = process.env.MCP_SERVER_URL || "http://localhost:3001";

export async function POST(req: NextRequest) {
  const body = await req.json();

  try {
    const upstream = await fetch(`${MCP_URL}/mcp`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(15000),
    });

    const data = await upstream.json();
    return NextResponse.json(data);
  } catch (err) {
    // Return a valid JSON-RPC error so callers can handle gracefully
    return NextResponse.json(
      {
        jsonrpc: "2.0",
        id: body?.id ?? null,
        error: {
          code: -32603,
          message: "MCP server unavailable",
          data: String(err),
        },
      },
      { status: 503 }
    );
  }
}

// Direct tool-call endpoint used by agent workspace components
export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const tool = searchParams.get("tool");

  if (!tool) {
    return NextResponse.json({ error: "Missing tool parameter" }, { status: 400 });
  }

  try {
    const upstream = await fetch(`${MCP_URL}/tools/${tool}`, {
      signal: AbortSignal.timeout(5000),
    });
    const data = await upstream.json();
    return NextResponse.json(data);
  } catch {
    return NextResponse.json({ error: "MCP server unavailable" }, { status: 503 });
  }
}
