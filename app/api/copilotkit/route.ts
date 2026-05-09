import {
  CopilotRuntime,
  copilotRuntimeNextJSAppRouterEndpoint,
  EmptyAdapter,
} from "@copilotkit/runtime";
import { BuiltInAgent } from "@copilotkit/runtime/v2";
import { getApiKey } from "@/lib/api-key-store";

function buildRuntime() {
  const model =
    (process.env.GEMINI_MODEL as `google/${string}`) ||
    "google/gemini-2.5-flash";

  const apiKey = getApiKey();

  const agent = new BuiltInAgent({
    model: model.startsWith("google/") ? model : `google/${model}`,
    apiKey,
    forwardSystemMessages: true,
  });

  const mcpUrl = process.env.MCP_SERVER_URL || "http://localhost:3001";
  return new CopilotRuntime({
    agents: { default: agent },
    remoteEndpoints: [{ url: `${mcpUrl}/mcp` }],
  });
}

export async function POST(req: Request) {
  const runtime = buildRuntime();
  const { handleRequest } = copilotRuntimeNextJSAppRouterEndpoint({
    runtime,
    serviceAdapter: new EmptyAdapter(),
    endpoint: "/api/copilotkit",
  });
  return handleRequest(req);
}

export async function GET(req: Request) {
  const runtime = buildRuntime();
  const { handleRequest } = copilotRuntimeNextJSAppRouterEndpoint({
    runtime,
    serviceAdapter: new EmptyAdapter(),
    endpoint: "/api/copilotkit",
  });
  return handleRequest(req);
}
