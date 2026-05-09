import { notFound } from "next/navigation";
import { getAgent } from "@/lib/agent-registry";
import AgentWorkspace from "@/components/AgentWorkspace";

interface Props {
  params: { id: string };
  searchParams: { context?: string };
}

export default function AgentPage({ params, searchParams }: Props) {
  const agent = getAgent(params.id);

  if (!agent || agent.status === "coming-soon") {
    notFound();
  }

  return (
    <AgentWorkspace
      agent={agent}
      initialContext={searchParams.context}
    />
  );
}

export async function generateStaticParams() {
  return [
    { id: "data-analyst" },
    { id: "hackathon-evaluator" },
    { id: "code-reviewer" },
    { id: "orchestrator" },
  ];
}
