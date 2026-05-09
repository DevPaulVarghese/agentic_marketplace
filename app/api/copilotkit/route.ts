import {
  CopilotRuntime,
  AnthropicAdapter,
  copilotRuntimeNextJSAppRouterEndpoint,
} from "@copilotkit/runtime";

const MODEL = "claude-sonnet-4-6";

// ─── MCP Tool Bridge ──────────────────────────────────────────────────────────
// Fetches tools from the MCP server and registers them in the runtime.
// The MCP server runs separately on MCP_SERVER_URL (default: http://localhost:3001).

async function getMCPTools() {
  const mcpUrl = process.env.MCP_SERVER_URL || "http://localhost:3001";
  try {
    const res = await fetch(`${mcpUrl}/tools/list`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "tools/list", params: {} }),
      signal: AbortSignal.timeout(2000),
    });
    if (!res.ok) return [];
    const data = await res.json();
    return data.result?.tools ?? [];
  } catch {
    // MCP server not running — continue without MCP tools
    return [];
  }
}

// ─── Runtime Factory ──────────────────────────────────────────────────────────

function buildRuntime() {
  return new CopilotRuntime({
    // Remote MCP endpoint — CopilotKit will forward tool calls to the MCP server
    // when the server is available
    remoteEndpoints: process.env.MCP_SERVER_URL
      ? [
          {
            url: `${process.env.MCP_SERVER_URL}/mcp`,
          },
        ]
      : [],
  });
}

// ─── Route Handler ────────────────────────────────────────────────────────────

const { handleRequest } = copilotRuntimeNextJSAppRouterEndpoint({
  runtime: buildRuntime(),
  serviceAdapter: new AnthropicAdapter({
    model: MODEL,
  }),
  endpoint: "/api/copilotkit",
});

export const POST = handleRequest;
export const GET = handleRequest;
