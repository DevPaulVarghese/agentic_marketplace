import {
  CopilotRuntime,
  copilotRuntimeNextJSAppRouterEndpoint,
  EmptyAdapter,
} from "@copilotkit/runtime";
import { BuiltInAgent } from "@copilotkit/runtime/v2";

// ─── Default agent ────────────────────────────────────────────────────────────
// CopilotKit v1.57+ requires an explicit `agents.default` entry — the bare
// service-adapter mode no longer satisfies the runtime sync that the React
// `useAgent('default')` hook performs on every page load.

function buildDefaultAgent() {
  const model =
    (process.env.GEMINI_MODEL as `google/${string}`) ||
    "google/gemini-2.5-flash";

  return new BuiltInAgent({
    model: model.startsWith("google/") ? model : `google/${model}`,
    apiKey: process.env.GOOGLE_AI_KEY,
    forwardSystemMessages: true,
  });
}

// ─── Runtime factory ──────────────────────────────────────────────────────────

function buildRuntime() {
  const mcpUrl = process.env.MCP_SERVER_URL || "http://localhost:3001";
  return new CopilotRuntime({
    agents: { default: buildDefaultAgent() },
    remoteEndpoints: [{ url: `${mcpUrl}/mcp` }],
  });
}

// ─── Route handler ────────────────────────────────────────────────────────────

const { handleRequest } = copilotRuntimeNextJSAppRouterEndpoint({
  runtime: buildRuntime(),
  serviceAdapter: new EmptyAdapter(),
  endpoint: "/api/copilotkit",
});

export const POST = handleRequest;
export const GET = handleRequest;
