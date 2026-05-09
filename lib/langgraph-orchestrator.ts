import { StateGraph, Annotation, END, START } from "@langchain/langgraph";
import { ChatGoogleGenerativeAI } from "@langchain/google-genai";
import { HumanMessage, AIMessage, BaseMessage } from "@langchain/core/messages";

// ─── State ─────────────────────────────────────────────────────────────────────

const OrchestratorState = Annotation.Root({
  messages: Annotation<BaseMessage[]>({
    reducer: (existing, incoming) => [...existing, ...incoming],
    default: () => [],
  }),
  intent: Annotation<string | null>({
    reducer: (_, v) => v,
    default: () => null,
  }),
  targetAgent: Annotation<string | null>({
    reducer: (_, v) => v,
    default: () => null,
  }),
  uiDescriptor: Annotation<Record<string, unknown> | null>({
    reducer: (_, v) => v,
    default: () => null,
  }),
  routingReason: Annotation<string | null>({
    reducer: (_, v) => v,
    default: () => null,
  }),
});

type OrchestratorStateType = typeof OrchestratorState.State;

// ─── Model factory ────────────────────────────────────────────────────────────

function getModel() {
  return new ChatGoogleGenerativeAI({
    model: process.env.GEMINI_MODEL ?? "gemini-2.5-flash",
    apiKey: process.env.GOOGLE_AI_KEY,
    temperature: 0,
  });
}

// ─── Nodes ─────────────────────────────────────────────────────────────────────

async function detectIntent(state: OrchestratorStateType): Promise<Partial<OrchestratorStateType>> {
  const model = getModel();
  const lastMessage = state.messages[state.messages.length - 1];
  const userText = lastMessage instanceof HumanMessage ? (lastMessage.content as string) : "";

  const response = await model.invoke([
    new HumanMessage(`Classify the user's request into one of: data_analysis, project_evaluation, code_review, general_orchestration.

User message: "${userText}"

Respond with JSON only: {"intent": "...", "confidence": 0-1, "summary": "one-sentence summary"}`),
  ]);

  const text = typeof response.content === "string" ? response.content : JSON.stringify(response.content);

  try {
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      const parsed = JSON.parse(jsonMatch[0]);
      return {
        intent: parsed.intent ?? "general_orchestration",
        messages: [new AIMessage(`Detected intent: ${parsed.intent} (${Math.round((parsed.confidence ?? 0) * 100)}% confidence)`)],
      };
    }
  } catch {
    // fall through to default
  }

  return { intent: "general_orchestration", messages: [] };
}

async function routeToAgent(state: OrchestratorStateType): Promise<Partial<OrchestratorStateType>> {
  const routingMap: Record<string, string> = {
    data_analysis: "data-analyst",
    project_evaluation: "hackathon-evaluator",
    code_review: "code-reviewer",
    general_orchestration: "orchestrator",
  };

  const targetAgent = routingMap[state.intent ?? "general_orchestration"] ?? "orchestrator";
  const reasons: Record<string, string> = {
    "data-analyst": "User has data to visualize or analyze",
    "hackathon-evaluator": "User wants their project scored or evaluated",
    "code-reviewer": "User has code to review or audit",
    "orchestrator": "General request — orchestrator will clarify",
  };

  return {
    targetAgent,
    routingReason: reasons[targetAgent],
    messages: [new AIMessage(`Routing to ${targetAgent}: ${reasons[targetAgent]}`)],
  };
}

async function generateUIDescriptor(state: OrchestratorStateType): Promise<Partial<OrchestratorStateType>> {
  const descriptor: Record<string, unknown> = {
    type: "insights",
    title: "Orchestrator Routing Decision",
    items: [
      {
        id: "routing",
        type: "recommendation",
        title: `Routing to: ${state.targetAgent}`,
        body: state.routingReason ?? "Best match for your request",
        priority: "high",
      },
      {
        id: "intent",
        type: "info",
        title: "Detected intent",
        body: state.intent ?? "general_orchestration",
        priority: "medium",
      },
    ],
    agentId: "langgraph-orchestrator",
  };

  return {
    uiDescriptor: descriptor,
    messages: [new AIMessage("UI descriptor generated")],
  };
}

// ─── Graph ─────────────────────────────────────────────────────────────────────

export function buildOrchestratorGraph() {
  const graph = new StateGraph(OrchestratorState)
    .addNode("detect_intent", detectIntent)
    .addNode("route_to_agent", routeToAgent)
    .addNode("generate_ui", generateUIDescriptor)
    .addEdge(START, "detect_intent")
    .addEdge("detect_intent", "route_to_agent")
    .addEdge("route_to_agent", "generate_ui")
    .addEdge("generate_ui", END);

  return graph.compile();
}

// ─── Run helper ───────────────────────────────────────────────────────────────

export async function runOrchestrator(userMessage: string) {
  const graph = buildOrchestratorGraph();
  const result = await graph.invoke({
    messages: [new HumanMessage(userMessage)],
  });
  return {
    targetAgent: result.targetAgent,
    routingReason: result.routingReason,
    uiDescriptor: result.uiDescriptor,
    messages: result.messages.map((m: BaseMessage) => ({
      role: m instanceof HumanMessage ? "human" : "ai",
      content: typeof m.content === "string" ? m.content : JSON.stringify(m.content),
    })),
  };
}
