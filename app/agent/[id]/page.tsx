import { notFound } from "next/navigation";
import { getAgent } from "@/lib/agent-registry";
import AgentWorkspace from "@/components/AgentWorkspace";

interface Props {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ context?: string }>;
}

export default async function AgentPage({ params, searchParams }: Props) {
  const { id } = await params;
  const { context } = await searchParams;

  const agent = getAgent(id);

  if (!agent || agent.status === "coming-soon") {
    notFound();
  }

  return <AgentWorkspace agent={agent} initialContext={context} />;
}

export async function generateStaticParams() {
  return [
    { id: "data-analyst" },
    { id: "hackathon-evaluator" },
    { id: "code-reviewer" },
    { id: "orchestrator" },
  ];
}
