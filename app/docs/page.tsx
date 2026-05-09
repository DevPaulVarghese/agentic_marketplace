'use client'

import { useEffect, useRef, useState } from 'react'
import Script from 'next/script'
import Link from 'next/link'
import Navbar from '@/components/Navbar'
import { Map, Building2, RefreshCw, Radio, Bot, Compass, Frame, TreePine, Plug, ClipboardList, Rocket, BookOpen, Lightbulb, Info, AlertTriangle, ChevronRight } from 'lucide-react'

declare global {
  interface Window {
    mermaid: {
      initialize: (cfg: Record<string, unknown>) => void
      render: (id: string, text: string) => Promise<{ svg: string }>
    }
  }
}

// ── Diagram definitions ───────────────────────────────────────────────────────

const D_SYSTEM_ARCH = `
graph TB
    subgraph Browser["🌐 Browser Client"]
        U(("👤 User"))
    end

    subgraph App["Next.js Application · port 3000"]
        CKR["/api/copilotkit\\nCopilotKit Runtime"]
        APLG["/api/agent/langgraph\\nLangGraph API"]
        APGM["/api/gemini\\nGemini Wrapper"]
        APHX["/api/health\\nHealth Check"]
    end

    subgraph MCP1["Marketplace MCP Server · port 3001"]
        M1["analyze_data"]
        M2["evaluate_project"]
        M3["analyze_code"]
        M4["route_request"]
        M5["generate_chart_config"]
    end

    subgraph MCP2["Shadcn MCP Server · port 3002"]
        S1["list_components"]
        S2["search_components"]
        S3["get_component"]
        S4["suggest_components"]
        S5["build_declarative_ui"]
    end

    Gemini["☁️ Google Gemini 2.5 Flash"]
    LGS["LangGraph State Machine"]

    U --> App
    CKR --> Gemini
    CKR --> MCP1
    CKR --> MCP2
    APLG --> LGS
    LGS --> Gemini
    APGM --> Gemini
`

const D_REQUEST_FLOW = `
sequenceDiagram
    actor U as User
    participant CK as CopilotKit Runtime
    participant GM as Gemini LLM
    participant MCP as Marketplace MCP :3001
    participant AW as AgentWorkspace
    participant GR as GenerativeUIRenderer

    U->>CK: Send chat message
    CK->>GM: System prompt + tools + user message
    GM->>MCP: Invoke tool (analyze_data / evaluate_project / analyze_code)
    MCP-->>GM: Tool result (stats / scores / annotations)
    GM->>CK: Call action renderDataDashboard(descriptor)
    CK->>AW: Execute useCopilotAction handler
    AW->>AW: Build A2UI Descriptor JSON
    AW-->>GR: Set activeDescriptor
    GR-->>U: Render interactive UI component

    Note over U,GR: Approval flows use renderAndWaitForResponse — user response loops back to LLM
`

const D_A2UI_PROTOCOL = `
graph LR
    A["A2UIDescriptor\\n(Discriminated Union)"]

    A --> D["'dashboard'"]
    A --> S["'scoring'"]
    A --> AP["'approval'"]
    A --> F["'form'"]
    A --> CR["'code-review'"]
    A --> I["'insights'"]
    A --> CT["'controlled'"]
    A --> DC["'declarative'"]
    A --> CI["'canvas-item'"]
    A --> IF["'iframe'"]

    D --> DD["DynamicDashboard\\nRecharts charts + metrics"]
    S --> SD["ScoringDashboard\\nRadarChart + star sliders"]
    AP --> AF["ApprovalFlow\\nrenderAndWaitForResponse"]
    F --> DF["DynamicForm\\nRuntime field generation"]
    CR --> CRP["CodeReviewPanel\\nDiff + inline comments"]
    I --> IP["InsightPanel\\nFindings + recommendations"]
    CT --> CCV["ControlledComponentView\\nLive param tuning"]
    DC --> DUV["DeclarativeUIView\\nCatalog-based layout"]
    CI --> CIW["CanvasItemWidget\\nDraggable canvas item"]
    IF --> IAS["IframeAppShell\\nSandboxed MCP app"]
`

const D_AGENTS = `
graph TD
    OA["🧭 Orchestrator\\norchestrator"]
    DA["📊 Data Analyst\\ndata-analyst"]
    HE["🏆 Hackathon Evaluator\\nhackathon-evaluator"]
    CR2["🔍 Code Reviewer\\ncode-reviewer"]

    OA -->|route_request tool| DA
    OA -->|route_request tool| HE
    OA -->|route_request tool| CR2

    DA --> DD2["renderDataDashboard\\nrenderInsightPanel"]
    HE --> SD2["renderScoringDashboard\\npresentApprovalFlow"]
    CR2 --> CRP2["renderCodeReview\\npresentApprovalFlow"]
    OA --> IA["renderAgentSuggestion\\nnavigateToAgent"]
`

const D_LANGGRAPH = `
graph LR
    MSG(["💬 User Message"]) --> DI["detectIntent\\nClassify into 4 categories"]

    DI -->|data_analysis| RA["routeToAgent\\nMap intent to agent ID"]
    DI -->|project_evaluation| RA
    DI -->|code_review| RA
    DI -->|general| RA

    RA --> GU["generateUIDescriptor\\nBuild routing insights UI"]
    GU --> OUT(["✅ targetAgent\\n+ uiDescriptor\\n+ routingReason"])

    style DI fill:#ffffff,color:#000,stroke:#94a3b8
    style RA fill:#0891b2,color:#fff,stroke:#0e7490
    style GU fill:#d97706,color:#fff,stroke:#b45309
`

const D_CANVAS = `
graph TB
    subgraph ZS["Zustand Canvas Store · lib/canvas-store.ts"]
        Items["items: CanvasItem[]"]
        Tokens2["tokens: DesignTokens"]
        Ops2["addItem · updateItem · removeItem\\nbringToFront · sendToBack · setTokens"]
    end

    subgraph CP["/canvas Page"]
        Chat["CopilotChat Sidebar"]
        DndC["GenUICanvas\\n@dnd-kit · 1600×2400px · zoom 25–200%"]
        Widget2["CanvasItemWidget\\nchart · metric · text · table · code · alert"]
    end

    subgraph LP["/library Page"]
        Catalog["ComponentCatalog · 35+ components"]
        TE["Design Token Editor\\nCSS var export"]
        PThemes["5 Preset Themes"]
    end

    Chat -->|addCanvasItem action| Ops2
    Chat -->|buildDashboard action| Ops2
    Catalog -->|add component| Ops2
    TE -->|setTokens| Tokens2
    PThemes -->|applyPreset| Tokens2

    Items --> DndC
    DndC --> Widget2
`

const D_COMPONENT_TREE = `
graph TD
    Layout2["app/layout.tsx\\nCopilotKit Provider + Inter font"]

    Layout2 --> PH["/ Marketplace\\nAgent card grid + orchestrator chat"]
    Layout2 --> PA["/agent/:id\\nAgent workspace split view"]
    Layout2 --> PC["/canvas\\nGen UI canvas builder"]
    Layout2 --> PL["/library\\nComponent library + design tokens"]
    Layout2 --> PD["/docs\\nDocumentation viewer"]

    PA --> AW2["AgentWorkspace.tsx"]
    AW2 --> GUR3["GenerativeUIRenderer\\nA2UI type dispatcher"]
    AW2 --> CKC["CopilotChat\\nright panel"]

    GUR3 --> DDB["DynamicDashboard"]
    GUR3 --> SDB["ScoringDashboard"]
    GUR3 --> AFW["ApprovalFlow"]
    GUR3 --> DFM["DynamicForm"]
    GUR3 --> CRV["CodeReviewPanel"]
    GUR3 --> ISP["InsightPanel"]
    GUR3 --> CCV3["ControlledComponentView"]
    GUR3 --> DUV3["DeclarativeUIView"]
    GUR3 --> IFS["IframeAppShell"]

    PC --> GNC3["GenUICanvas · @dnd-kit"]
    GNC3 --> CIW3["CanvasItemWidget"]
`

const D_MCP = `
graph TB
    subgraph CKR2["CopilotKit Runtime · /api/copilotkit"]
        CKN["LangChainAdapter + Gemini 2.5 Flash\\nJSON-RPC 2.0 client"]
    end

    subgraph MMCP["Marketplace MCP Server · port 3001"]
        MA1["analyze_data\\nCSV/JSON parsing, statistics, chart recommendations"]
        MA2["evaluate_project\\n5-criterion scoring (1–5), written feedback"]
        MA3["analyze_code\\nSecurity + quality, severity-rated issues"]
        MA4["route_request\\nIntent classification, best-agent selection"]
        MA5["generate_chart_config\\nOptimal chart type for dataset shape"]
    end

    subgraph SMCP["Shadcn MCP Server · port 3002"]
        SA1["list_components\\nFilter by category or source"]
        SA2["search_components\\nFull-text keyword search"]
        SA3["get_component\\nFull definition + param schema"]
        SA4["suggest_components\\nNLP-based recommendation"]
        SA5["build_declarative_ui\\nA2UI descriptor from description"]
        SA6["get_design_tokens\\nReturn active theme tokens"]
    end

    CKN -->|JSON-RPC 2.0 POST| MMCP
    CKN -->|JSON-RPC 2.0 POST| SMCP
`

const D_DEPLOYMENT = `
graph TB
    subgraph Dev["🐳 Development · docker-compose"]
        AppDev["Next.js dev server\\nport 3000 · Turbopack"]
        MCPD1["Marketplace MCP\\nport 3001"]
        MCPD2["Shadcn MCP\\nport 3002"]
        AppDev <-->|MCP_SERVER_URL| MCPD1
        AppDev <-->|SHADCN_MCP_URL| MCPD2
    end

    subgraph BuildP["📦 Production Build"]
        DF2["Dockerfile · multi-stage\\nNode 20 Alpine"]
        SA2X["Next.js standalone\\nBUILD_STANDALONE=true"]
        DF2 --> SA2X
    end

    subgraph GCP["☁️ GCP Cloud Run · via Terraform"]
        AR2["Artifact Registry\\nDocker image store"]
        CR3["Cloud Run Service\\nport 8080 · auto-scale to 0"]
        SM2["Secret Manager\\nGOOGLE_AI_KEY"]
        AR2 --> CR3
        SM2 --> CR3
    end

    SA2X --> AR2
    CR3 -->|HTTPS| GemAPI["Google Gemini API"]
`

// ── Helper components ─────────────────────────────────────────────────────────

function MermaidDiagram({ id, chart }: { id: string; chart: string }) {
  const ref = useRef<HTMLDivElement>(null)
  const [status, setStatus] = useState<'loading' | 'done' | 'error'>('loading')
  const mounted = useRef(true)

  useEffect(() => {
    mounted.current = true
    let attempts = 0

    const tryRender = async () => {
      if (!mounted.current) return
      if (typeof window === 'undefined' || !window.mermaid) {
        if (attempts++ < 60) setTimeout(tryRender, 250)
        return
      }
      try {
        const uid = `d-${id}-${Date.now()}`
        const { svg } = await window.mermaid.render(uid, chart.trim())
        if (!mounted.current || !ref.current) return
        ref.current.innerHTML = svg
        const svgEl = ref.current.querySelector('svg')
        if (svgEl) {
          svgEl.setAttribute('width', '100%')
          svgEl.style.maxWidth = '100%'
          svgEl.style.height = 'auto'
        }
        setStatus('done')
      } catch {
        if (mounted.current) setStatus('error')
      }
    }

    setTimeout(tryRender, 600)
    return () => { mounted.current = false }
  }, [id, chart])

  return (
    <div className="bg-[#050a18] border border-slate-800 rounded-xl my-6 overflow-hidden">
      <div className="flex items-center gap-2 px-4 py-2 border-b border-slate-800/50 bg-[#080e1e]">
        <div className="flex gap-1">
          <span className="w-2.5 h-2.5 rounded-full bg-red-500/50" />
          <span className="w-2.5 h-2.5 rounded-full bg-yellow-500/50" />
          <span className="w-2.5 h-2.5 rounded-full bg-green-500/50" />
        </div>
        <span className="text-xs text-slate-500 font-mono ml-1">mermaid</span>
        {status === 'loading' && (
          <span className="ml-auto flex items-center gap-1.5 text-xs text-slate-600">
            <span className="w-3 h-3 border border-white/30 border-t-transparent rounded-full animate-spin" />
            rendering…
          </span>
        )}
      </div>
      <div className="p-6 flex justify-center overflow-x-auto">
        {status === 'error' ? (
          <pre className="text-xs text-slate-400 whitespace-pre-wrap">{chart}</pre>
        ) : (
          <div ref={ref} className="w-full min-h-[80px] [&>svg]:mx-auto" />
        )}
      </div>
    </div>
  )
}

function Code({ children }: { children: string }) {
  return (
    <pre className="bg-[#050a18] border border-slate-800/60 rounded-xl p-4 my-4 overflow-x-auto">
      <code className="text-sm text-slate-300 font-mono leading-relaxed">{children}</code>
    </pre>
  )
}

function InlineCode({ children }: { children: string }) {
  return (
    <code className="bg-white/10 text-white text-xs px-1.5 py-0.5 rounded font-mono">
      {children}
    </code>
  )
}

function Badge({ children, color = 'slate' }: { children: string; color?: 'violet' | 'cyan' | 'amber' | 'green' | 'slate' }) {
  const cls = {
    violet: 'bg-white/10 text-white border-white/20',
    cyan: 'bg-cyan-500/15 text-cyan-300 border-cyan-500/30',
    amber: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
    green: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
    slate: 'bg-slate-500/15 text-slate-300 border-slate-500/30',
  }[color]
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium border ${cls}`}>
      {children}
    </span>
  )
}

function SectionHeading({ id, children }: { id: string; children: React.ReactNode }) {
  return (
    <h2 id={id} className="group flex items-center gap-3 text-2xl font-bold text-white mt-16 mb-6 scroll-mt-20">
      <span className="w-1 h-7 bg-gradient-to-b from-white to-slate-400 rounded-full shrink-0" />
      {children}
      <a href={`#${id}`} className="opacity-0 group-hover:opacity-100 transition-opacity text-slate-600 text-base font-normal">#</a>
    </h2>
  )
}

function SubHeading({ children }: { children: React.ReactNode }) {
  return <h3 className="text-lg font-semibold text-slate-200 mt-10 mb-4">{children}</h3>
}

function Callout({ type = 'info', children }: { type?: 'info' | 'warning' | 'tip'; children: React.ReactNode }) {
  const styles = {
    info: 'border-cyan-500/30 bg-cyan-500/5 text-cyan-200',
    warning: 'border-amber-500/30 bg-amber-500/5 text-amber-200',
    tip: 'border-white/30/30 bg-white/5 text-slate-200',
  }[type]
  const iconMap = { info: Info, warning: AlertTriangle, tip: Lightbulb } as const
  const IconComponent = iconMap[type]
  return (
    <div className={`border rounded-xl p-4 my-4 flex gap-3 text-sm ${styles}`}>
      <IconComponent className="w-4 h-4 shrink-0 mt-0.5" />
      <div>{children}</div>
    </div>
  )
}

interface TableProps {
  headers: string[]
  rows: (string | React.ReactNode)[][]
}

function DocTable({ headers, rows }: TableProps) {
  return (
    <div className="overflow-x-auto my-6 rounded-xl border border-slate-800/60">
      <table className="w-full text-sm border-collapse">
        <thead>
          <tr className="border-b border-slate-800/60 bg-[#080e1e]">
            {headers.map((h) => (
              <th key={h} className="text-left py-3 px-4 text-white font-semibold whitespace-nowrap">{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={i} className="border-b border-slate-800/30 hover:bg-white/5 transition-colors">
              {row.map((cell, j) => (
                <td key={j} className="py-3 px-4 text-slate-300 align-top">{cell}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

// ── Navigation ────────────────────────────────────────────────────────────────

const NAV_SECTIONS = [
  { id: 'overview', label: 'Overview', icon: Map },
  { id: 'architecture', label: 'System Architecture', icon: Building2 },
  { id: 'request-flow', label: 'Request Flow', icon: RefreshCw },
  { id: 'a2ui-protocol', label: 'A2UI Protocol', icon: Radio },
  { id: 'agents', label: 'AI Agents', icon: Bot },
  { id: 'langgraph', label: 'LangGraph Orchestrator', icon: Compass },
  { id: 'canvas', label: 'Canvas System', icon: Frame },
  { id: 'component-hierarchy', label: 'Component Hierarchy', icon: TreePine },
  { id: 'mcp-servers', label: 'MCP Servers', icon: Plug },
  { id: 'api-reference', label: 'API Reference', icon: ClipboardList },
  { id: 'deployment', label: 'Deployment', icon: Rocket },
]

// ── Page ──────────────────────────────────────────────────────────────────────

export default function DocsPage() {
  const [activeSection, setActiveSection] = useState('overview')
  const [mermaidInit, setMermaidInit] = useState(false)

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) setActiveSection(e.target.id)
        })
      },
      { rootMargin: '-15% 0px -70% 0px' }
    )
    NAV_SECTIONS.forEach(({ id }) => {
      const el = document.getElementById(id)
      if (el) observer.observe(el)
    })
    return () => observer.disconnect()
  }, [])

  return (
    <>
      <Script
        src="https://cdn.jsdelivr.net/npm/mermaid@10/dist/mermaid.min.js"
        onLoad={() => {
          window.mermaid.initialize({
            startOnLoad: false,
            theme: 'dark',
            themeVariables: {
              primaryColor: '#ffffff',
              primaryTextColor: '#e2e8f0',
              primaryBorderColor: '#94a3b8',
              lineColor: '#94a3b8',
              secondaryColor: '#0f1629',
              tertiaryColor: '#1e2a4a',
              background: '#020410',
              mainBkg: '#0f1629',
              nodeBorder: '#ffffff',
              clusterBkg: '#080e1e',
              clusterBorder: '#334155',
              titleColor: '#e2e8f0',
              edgeLabelBackground: '#0f1629',
              actorBkg: '#1e2a4a',
              actorBorder: '#ffffff',
              actorTextColor: '#e2e8f0',
              actorLineColor: '#94a3b8',
              signalColor: '#94a3b8',
              signalTextColor: '#e2e8f0',
              labelBoxBkgColor: '#0f1629',
              labelBoxBorderColor: '#ffffff',
              labelTextColor: '#e2e8f0',
              loopTextColor: '#e2e8f0',
              noteBorderColor: '#f59e0b',
              noteBkgColor: '#1c1500',
              noteTextColor: '#fbbf24',
              activationBorderColor: '#94a3b8',
              activationBkgColor: '#0c2233',
              fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace',
              fontSize: '13px',
            },
          })
          setMermaidInit(true)
        }}
      />

      <div className="min-h-screen bg-[#020410] text-slate-300">
        <Navbar />

        {/* Page header */}
        <div className="border-b border-slate-800/50 bg-gradient-to-r from-slate-900/80 to-slate-800/50">
          <div className="max-w-7xl mx-auto px-6 py-10">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-white to-slate-400 flex items-center justify-center shrink-0">
                <BookOpen className="w-6 h-6 text-slate-900" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-white">Documentation</h1>
                <p className="text-slate-400 mt-1.5 text-sm max-w-2xl">
                  Architecture, protocols, and component reference for the Agentic Marketplace —
                  a generative UI platform where AI agents render interactive interfaces at runtime.
                </p>
                <div className="flex flex-wrap gap-2 mt-3">
                  <Badge color="slate">Next.js 15</Badge>
                  <Badge color="cyan">CopilotKit 1.57</Badge>
                  <Badge color="green">Gemini 2.5 Flash</Badge>
                  <Badge color="amber">MCP Protocol</Badge>
                  <Badge color="slate">LangGraph</Badge>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="max-w-7xl mx-auto flex">
          {/* Sidebar */}
          <aside className="w-64 shrink-0 sticky top-14 h-[calc(100vh-3.5rem)] overflow-y-auto border-r border-slate-800/40 py-8 px-4">
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3 px-3">On this page</p>
            <nav className="space-y-0.5">
              {NAV_SECTIONS.map(({ id, label, icon: Icon }) => (
                <a
                  key={id}
                  href={`#${id}`}
                  className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm transition-all ${
                    activeSection === id
                      ? 'bg-white/10 text-white border border-white/30/20'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  {label}
                </a>
              ))}
            </nav>

            <div className="mt-8 px-3">
              <p className="text-xs text-slate-600 mb-2">Quick links</p>
              <div className="flex flex-col gap-1">
                <Link href="/" className="text-xs text-slate-500 hover:text-white transition-colors">← Marketplace</Link>
                <Link href="/canvas" className="text-xs text-slate-500 hover:text-white transition-colors">Canvas Builder</Link>
                <Link href="/library" className="text-xs text-slate-500 hover:text-white transition-colors">Component Library</Link>
              </div>
            </div>
          </aside>

          {/* Content */}
          <main className="flex-1 min-w-0 px-10 py-8 pb-32">

            {/* ── Overview ── */}
            <section id="overview">
              <SectionHeading id="overview">Overview</SectionHeading>
              <p className="text-slate-400 leading-relaxed mb-4">
                The <strong className="text-slate-200">Agentic Marketplace</strong> is a Next.js application built for the
                AI Tinkerers EIN Generative UI Global Hackathon. It demonstrates a paradigm where AI agents
                don&apos;t return text — they generate and render <em>interactive user interfaces</em> at runtime
                using the <strong className="text-white">A2UI (Agent-to-UI) protocol</strong>.
              </p>
              <p className="text-slate-400 leading-relaxed mb-6">
                Instead of chatboxes, each agent produces typed JSON descriptors — dashboards, scoring panels,
                approval flows, code reviews — that map directly to purpose-built React components. The user
                interacts with rich, domain-specific UI, not markdown text.
              </p>

              <SubHeading>Technology Stack</SubHeading>
              <DocTable
                headers={['Layer', 'Technology', 'Version', 'Purpose']}
                rows={[
                  ['Frontend', 'Next.js + React', '15.1 + 19', 'App Router, server/client components'],
                  ['AI Framework', 'CopilotKit', '1.57.1', 'Agent ↔ frontend bidirectional protocol (AG-UI)'],
                  ['LLM Provider', 'Google Gemini', '2.5 Flash', 'Language model for all agents'],
                  ['Orchestration', 'LangGraph', '0.2', 'State machine for agent routing pipeline'],
                  ['MCP Protocol', 'Model Context Protocol', '1.10', 'Tool calling to two MCP servers'],
                  ['State Management', 'Zustand', '5.0', 'Canvas store shared across routes'],
                  ['Charts', 'Recharts', '2.13', 'Bar, Line, Area, Pie, Radar charts'],
                  ['Drag & Drop', '@dnd-kit', '6.3', 'Canvas builder drag interactions'],
                  ['Styling', 'Tailwind CSS', '3.4', 'Utility-first dark theme'],
                  ['Forms', 'React Hook Form + Zod', '7.54 + 3.24', 'Dynamic form generation + validation'],
                  ['MCP Runtime', 'Express', '4.21', 'HTTP server for both MCP servers'],
                  ['Containerization', 'Docker Compose', '—', 'Orchestrates app + two MCP servers'],
                ]}
              />

              <SubHeading>Routes</SubHeading>
              <DocTable
                headers={['Route', 'Page', 'Description']}
                rows={[
                  [<InlineCode key="r1">/</InlineCode>, 'Marketplace', 'Agent card grid, orchestrator chat, protocol overview'],
                  [<InlineCode key="r2">/agent/:id</InlineCode>, 'Agent Workspace', 'Split-panel: AI-generated UI (left) + chat (right)'],
                  [<InlineCode key="r3">/canvas</InlineCode>, 'Gen UI Canvas', 'Draggable canvas with AI component placement'],
                  [<InlineCode key="r4">/library</InlineCode>, 'Component Library', '35+ component catalog + design token editor'],
                  [<InlineCode key="r5">/docs</InlineCode>, 'Documentation', 'This page'],
                ]}
              />
            </section>

            {/* ── Architecture ── */}
            <section id="architecture">
              <SectionHeading id="architecture">System Architecture</SectionHeading>
              <p className="text-slate-400 leading-relaxed mb-4">
                The system consists of a Next.js application on port 3000, two MCP servers (Marketplace on 3001,
                Shadcn on 3002), and Google Gemini as the external LLM. CopilotKit acts as the AG-UI transport
                layer, bridging the LLM&apos;s tool calls to the frontend&apos;s <InlineCode>useCopilotAction</InlineCode> hooks.
              </p>

              {mermaidInit ? (
                <MermaidDiagram id="sys-arch" chart={D_SYSTEM_ARCH} />
              ) : (
                <div className="bg-[#050a18] border border-slate-800/50 rounded-xl h-64 flex items-center justify-center my-6">
                  <span className="text-slate-600 text-sm">Loading diagram engine…</span>
                </div>
              )}

              <Callout type="info">
                The two MCP servers run as separate Node.js processes. In development, they&apos;re started via
                Docker Compose. In production, they&apos;re embedded in the same Cloud Run container.
              </Callout>

              <SubHeading>Key Architectural Decisions</SubHeading>
              <ul className="space-y-2 text-slate-400 text-sm">
                <li className="flex gap-2"><ChevronRight className="w-3.5 h-3.5 text-white mt-0.5 shrink-0" /> <span><strong className="text-slate-200">Zustand for canvas state</strong> — shared between <InlineCode>/canvas</InlineCode> and <InlineCode>/library</InlineCode> without prop drilling or Context re-renders</span></li>
                <li className="flex gap-2"><ChevronRight className="w-3.5 h-3.5 text-white mt-0.5 shrink-0" /> <span><strong className="text-slate-200">renderAndWaitForResponse</strong> — CopilotKit pattern for approval flows where user decisions must loop back to the LLM as tool results</span></li>
                <li className="flex gap-2"><ChevronRight className="w-3.5 h-3.5 text-white mt-0.5 shrink-0" /> <span><strong className="text-slate-200">@dnd-kit PointerSensor</strong> with 4px activation distance — prevents accidental drags during normal scrolling on the canvas</span></li>
                <li className="flex gap-2"><ChevronRight className="w-3.5 h-3.5 text-white mt-0.5 shrink-0" /> <span><strong className="text-slate-200">BUILD_STANDALONE=true</strong> env var gates <InlineCode>output: &quot;standalone&quot;</InlineCode> in next.config.ts — keeps the dev workflow fast while enabling optimised Docker builds</span></li>
                <li className="flex gap-2"><ChevronRight className="w-3.5 h-3.5 text-white mt-0.5 shrink-0" /> <span><strong className="text-slate-200">github_examples/ excluded from tsconfig</strong> — starter kit files contain type conflicts; isolation keeps <InlineCode>next build</InlineCode> clean</span></li>
              </ul>
            </section>

            {/* ── Request Flow ── */}
            <section id="request-flow">
              <SectionHeading id="request-flow">Request Flow</SectionHeading>
              <p className="text-slate-400 leading-relaxed mb-4">
                This sequence shows the complete lifecycle of a user message through the system — from chat input
                to rendered UI. Every rendered component originates from an LLM-triggered <InlineCode>useCopilotAction</InlineCode> handler.
              </p>

              {mermaidInit ? (
                <MermaidDiagram id="req-flow" chart={D_REQUEST_FLOW} />
              ) : (
                <div className="bg-[#050a18] border border-slate-800/50 rounded-xl h-64 flex items-center justify-center my-6">
                  <span className="text-slate-600 text-sm">Loading diagram engine…</span>
                </div>
              )}

              <SubHeading>Approval Loop (renderAndWaitForResponse)</SubHeading>
              <p className="text-slate-400 text-sm leading-relaxed mb-4">
                For flows that require user decisions (approvals, form submissions), CopilotKit&apos;s
                <InlineCode>renderAndWaitForResponse</InlineCode> renders a component <em>inline in the chat panel</em>
                and suspends the LLM until the user responds. The response is then passed back to the agent as a tool result.
              </p>
              <Code>{`// AgentWorkspace.tsx — approval action pattern
useCopilotAction({
  name: "presentApprovalFlow",
  renderAndWaitForResponse: ({ args, respond, status }) => (
    <ApprovalFlow
      context={args.context}
      actions={args.actions}
      onRespond={(choice) => respond(choice)}  // loops back to LLM
      status={status}
    />
  ),
})`}</Code>
            </section>

            {/* ── A2UI Protocol ── */}
            <section id="a2ui-protocol">
              <SectionHeading id="a2ui-protocol">A2UI Protocol</SectionHeading>
              <p className="text-slate-400 leading-relaxed mb-4">
                A2UI (Agent-to-UI) is the typed JSON descriptor protocol that agents emit to generate UIs.
                It is a TypeScript discriminated union defined in <InlineCode>lib/a2ui-types.ts</InlineCode>.
                Every descriptor has a <InlineCode>type</InlineCode> field that determines which React component
                the <InlineCode>GenerativeUIRenderer</InlineCode> dispatches to.
              </p>

              {mermaidInit ? (
                <MermaidDiagram id="a2ui-proto" chart={D_A2UI_PROTOCOL} />
              ) : (
                <div className="bg-[#050a18] border border-slate-800/50 rounded-xl h-64 flex items-center justify-center my-6">
                  <span className="text-slate-600 text-sm">Loading diagram engine…</span>
                </div>
              )}

              <SubHeading>Descriptor Type Reference</SubHeading>
              <DocTable
                headers={['Type', 'Component', 'Key Fields', 'Notes']}
                rows={[
                  ['dashboard', 'DynamicDashboard', 'charts[], metrics[], tables[], insights[]', 'Bar/Line/Area/Pie via Recharts'],
                  ['scoring', 'ScoringDashboard', 'criteria[], scores{}, feedback, totalScore', 'RadarChart + interactive star sliders'],
                  ['approval', 'ApprovalFlow', 'context, actions[], timeoutMs?', 'renderAndWaitForResponse pattern'],
                  ['form', 'DynamicForm', 'fields[], submitLabel, title', 'text/number/select/slider/toggle/file/date'],
                  ['code-review', 'CodeReviewPanel', 'diff, annotations[], severity, language', 'Inline comment anchors with severity ratings'],
                  ['insights', 'InsightPanel', 'findings[], type (finding/warning/recommendation)', 'Colour-coded by finding type'],
                  ['controlled', 'ControlledComponentView', 'componentId, params{}, paramSchema{}', 'Live parameter controls panel'],
                  ['declarative', 'DeclarativeUIView', 'components[], layout (grid/stack)', 'Catalog ID lookup with props'],
                  ['canvas-item', 'CanvasItemWidget', 'itemType, props{}, x, y, width, height', 'chart/metric/text/table/code/alert/divider'],
                  ['iframe', 'IframeAppShell', 'url, permissions[], title', 'Sandboxed with postMessage MCP bridge'],
                ]}
              />

              <SubHeading>Status Lifecycle</SubHeading>
              <p className="text-slate-400 text-sm leading-relaxed mb-3">
                Each descriptor is accompanied by a status field that reflects the agent&apos;s progress:
              </p>
              <Code>{`type A2UIStatus = "inProgress" | "executing" | "complete" | "error"

// Passed to every rendered component so it can show loading states:
<DynamicDashboard descriptor={descriptor} status={status} />`}</Code>

              <Callout type="tip">
                New descriptor types are added by: (1) extending the union in <InlineCode>lib/a2ui-types.ts</InlineCode>,
                (2) adding a new case in <InlineCode>GenerativeUIRenderer.tsx</InlineCode>, and
                (3) registering a <InlineCode>useCopilotAction</InlineCode> hook in <InlineCode>AgentWorkspace.tsx</InlineCode>.
              </Callout>
            </section>

            {/* ── Agents ── */}
            <section id="agents">
              <SectionHeading id="agents">AI Agents</SectionHeading>
              <p className="text-slate-400 leading-relaxed mb-4">
                Four agents are registered in <InlineCode>lib/agent-registry.ts</InlineCode>. Each agent has a
                unique ID, system prompt, set of MCP tools, and a set of <InlineCode>useCopilotAction</InlineCode> hooks
                that define what UI it can render. The Orchestrator acts as a router to the three specialist agents.
              </p>

              {mermaidInit ? (
                <MermaidDiagram id="agents-diag" chart={D_AGENTS} />
              ) : (
                <div className="bg-[#050a18] border border-slate-800/50 rounded-xl h-48 flex items-center justify-center my-6">
                  <span className="text-slate-600 text-sm">Loading diagram engine…</span>
                </div>
              )}

              <DocTable
                headers={['Agent', 'ID', 'MCP Tools', 'CopilotKit Actions', 'Output UI Types']}
                rows={[
                  ['📊 Data Analyst', 'data-analyst', 'analyze_data, generate_chart_config', 'renderDataDashboard, renderInsightPanel', 'dashboard, insights'],
                  ['🏆 Hackathon Evaluator', 'hackathon-evaluator', 'evaluate_project', 'renderScoringDashboard, presentApprovalFlow', 'scoring, approval'],
                  ['🔍 Code Reviewer', 'code-reviewer', 'analyze_code', 'renderCodeReview, presentApprovalFlow', 'code-review, approval'],
                  ['🧭 Orchestrator', 'orchestrator', 'route_request', 'routeViaLangGraph, renderAgentSuggestion, navigateToAgent', 'insights, navigation'],
                ]}
              />

              <SubHeading>Agent System Prompts</SubHeading>
              <p className="text-slate-400 text-sm leading-relaxed mb-3">
                Each agent&apos;s system prompt is injected via <InlineCode>useCopilotReadable</InlineCode> in
                <InlineCode>AgentWorkspace.tsx</InlineCode> when that agent&apos;s workspace is active. This gives
                the LLM the context it needs to call the correct actions.
              </p>
              <Code>{`// AgentWorkspace.tsx
useCopilotReadable({
  description: "Active agent configuration and rendering rules",
  value: JSON.stringify({
    agentId: agent.id,
    systemPrompt: agent.systemPrompt,
    availableActions: agent.actions,
    renderingRules: "Always call the appropriate render action. Never return plain text.",
  }),
})`}</Code>
            </section>

            {/* ── LangGraph ── */}
            <section id="langgraph">
              <SectionHeading id="langgraph">LangGraph Orchestrator</SectionHeading>
              <p className="text-slate-400 leading-relaxed mb-4">
                The LangGraph orchestrator is a state machine in <InlineCode>lib/langgraph-orchestrator.ts</InlineCode>
                that automatically routes a user&apos;s message to the best specialist agent. It runs via
                <InlineCode>POST /api/agent/langgraph</InlineCode> and is called by the Orchestrator agent&apos;s
                <InlineCode>routeViaLangGraph</InlineCode> action.
              </p>

              {mermaidInit ? (
                <MermaidDiagram id="langgraph-diag" chart={D_LANGGRAPH} />
              ) : (
                <div className="bg-[#050a18] border border-slate-800/50 rounded-xl h-48 flex items-center justify-center my-6">
                  <span className="text-slate-600 text-sm">Loading diagram engine…</span>
                </div>
              )}

              <SubHeading>Pipeline Stages</SubHeading>
              <DocTable
                headers={['Stage', 'Node Function', 'Input → Output', 'Description']}
                rows={[
                  ['1', 'detectIntent', 'user message → intent string', 'Classifies into: data_analysis / project_evaluation / code_review / general'],
                  ['2', 'routeToAgent', 'intent → targetAgent + reason', 'Maps intent string to agent ID and generates a human-readable routing reason'],
                  ['3', 'generateUIDescriptor', 'targetAgent → A2UI insights', 'Builds an insights-type A2UI descriptor showing the routing decision'],
                ]}
              />

              <Code>{`// lib/langgraph-orchestrator.ts
export async function runOrchestrator(userMessage: string): Promise<{
  targetAgent: string        // "data-analyst" | "hackathon-evaluator" | "code-reviewer"
  routingReason: string      // Human-readable explanation
  uiDescriptor: A2UIDescriptor | null  // insights panel to display
  messages: Array<{ role: string; content: string }>
}>`}</Code>
            </section>

            {/* ── Canvas ── */}
            <section id="canvas">
              <SectionHeading id="canvas">Canvas System</SectionHeading>
              <p className="text-slate-400 leading-relaxed mb-4">
                The <InlineCode>/canvas</InlineCode> route provides an open-ended drag-and-drop canvas where the AI
                can place components at specific coordinates. It uses <strong className="text-slate-200">Zustand</strong> for
                shared state so that components added via the <InlineCode>/library</InlineCode> page instantly appear on the canvas.
              </p>

              {mermaidInit ? (
                <MermaidDiagram id="canvas-diag" chart={D_CANVAS} />
              ) : (
                <div className="bg-[#050a18] border border-slate-800/50 rounded-xl h-64 flex items-center justify-center my-6">
                  <span className="text-slate-600 text-sm">Loading diagram engine…</span>
                </div>
              )}

              <SubHeading>Canvas Store API</SubHeading>
              <Code>{`// lib/canvas-store.ts — Zustand store
const { items, addItem, updateItem, removeItem, bringToFront, setTokens } = useCanvasStore()

// Add a component at position
addItem({ type: "chart", props: { chartType: "bar", data: [...] }, x: 100, y: 200, width: 480, height: 320 })

// Update position after drag
updateItem(id, { x: newX, y: newY })`}</Code>

              <SubHeading>Canvas AI Actions</SubHeading>
              <DocTable
                headers={['Action', 'Parameters', 'Description']}
                rows={[
                  ['addCanvasItem', 'type, props, x?, y?, width?, height?', 'Drop a single component at a position'],
                  ['buildDashboard', 'title, components[] (type + props)', 'Layout multiple components in a grid pattern'],
                  ['clearCanvas', '—', 'Remove all items from the canvas'],
                ]}
              />

              <SubHeading>Design Token System</SubHeading>
              <p className="text-slate-400 text-sm leading-relaxed mb-3">
                The <InlineCode>/library</InlineCode> page exposes a visual token editor. Tokens are stored in Zustand
                and applied as CSS custom properties via <InlineCode>tokensToCssVars()</InlineCode>:
              </p>
              <DocTable
                headers={['Theme', 'Primary', 'Secondary', 'Accent', 'Background']}
                rows={[
                  ['EIN Dark (default)', '#f8fafc white', '#94a3b8 slate', '#e2e8f0 accent', '#020410'],
                  ['Ocean Blue', '#3b82f6', '#06b6d4', '#f59e0b', '#020c1a'],
                  ['Forest', '#22c55e', '#10b981', '#f59e0b', '#020d08'],
                  ['Sunset', '#f97316', '#ef4444', '#fbbf24', '#120501'],
                  ['Minimal Light', '#f8fafc', '#3b82f6', '#f59e0b', '#ffffff'],
                ]}
              />
            </section>

            {/* ── Component Hierarchy ── */}
            <section id="component-hierarchy">
              <SectionHeading id="component-hierarchy">Component Hierarchy</SectionHeading>
              <p className="text-slate-400 leading-relaxed mb-4">
                The full React component tree, from the root layout through the agent workspace to every
                A2UI-rendered component.
              </p>

              {mermaidInit ? (
                <MermaidDiagram id="comp-tree" chart={D_COMPONENT_TREE} />
              ) : (
                <div className="bg-[#050a18] border border-slate-800/50 rounded-xl h-64 flex items-center justify-center my-6">
                  <span className="text-slate-600 text-sm">Loading diagram engine…</span>
                </div>
              )}

              <SubHeading>Key Component Files</SubHeading>
              <DocTable
                headers={['Component', 'File', 'Description']}
                rows={[
                  ['AgentWorkspace', 'components/AgentWorkspace.tsx', 'Main workspace: 20+ useCopilotAction hooks, split layout, event log inspector'],
                  ['GenerativeUIRenderer', 'components/GenerativeUIRenderer.tsx', 'Type-safe A2UI dispatcher — one switch/case per descriptor type'],
                  ['GenUICanvas', 'components/GenUICanvas.tsx', '@dnd-kit canvas with zoom, selection, z-index management'],
                  ['CanvasItemWidget', 'components/CanvasItemWidget.tsx', 'Sub-renderers for chart/metric/text/table/code/alert/divider'],
                  ['DynamicDashboard', 'components/ui/DynamicDashboard.tsx', 'Recharts dashboard: bar/line/area/pie + metric cards + tables'],
                  ['ScoringDashboard', 'components/ui/ScoringDashboard.tsx (inferred)', 'RadarChart + interactive star sliders for hackathon evaluation'],
                  ['ApprovalFlow', 'components/ui/ApprovalFlow.tsx (inferred)', 'renderAndWaitForResponse buttons for approve/reject/escalate decisions'],
                  ['DynamicForm', 'components/ui/DynamicForm.tsx', '10 field types, required validation, regex pattern support'],
                  ['ControlledComponentView', 'components/ui/ControlledComponentView.tsx', 'Live parameter controls panel for controlled descriptor type'],
                  ['DeclarativeUIView', 'components/ui/DeclarativeUIView.tsx', 'Renders component catalog entries from declarative descriptor'],
                  ['IframeAppShell', 'components/IframeAppShell.tsx', 'Sandboxed iframe with postMessage MCP bridge for iframe apps'],
                ]}
              />
            </section>

            {/* ── MCP Servers ── */}
            <section id="mcp-servers">
              <SectionHeading id="mcp-servers">MCP Servers</SectionHeading>
              <p className="text-slate-400 leading-relaxed mb-4">
                Two MCP (Model Context Protocol) servers expose specialised tools to the LLM via CopilotKit.
                Both use JSON-RPC 2.0 over HTTP and are Express.js applications with health check endpoints.
              </p>

              {mermaidInit ? (
                <MermaidDiagram id="mcp-diag" chart={D_MCP} />
              ) : (
                <div className="bg-[#050a18] border border-slate-800/50 rounded-xl h-64 flex items-center justify-center my-6">
                  <span className="text-slate-600 text-sm">Loading diagram engine…</span>
                </div>
              )}

              <SubHeading>Marketplace MCP · Port 3001</SubHeading>
              <DocTable
                headers={['Tool', 'Input', 'Output', 'Used By']}
                rows={[
                  ['analyze_data', 'data: string (CSV/JSON)', 'stats, chartRecommendations[], insights[]', 'Data Analyst'],
                  ['evaluate_project', 'description: string, criteria?: string[]', 'scores{criterion: 1-5}, feedback, totalScore', 'Hackathon Evaluator'],
                  ['analyze_code', 'code: string, language: string', 'issues[]{severity, line, message}, suggestions[]', 'Code Reviewer'],
                  ['route_request', 'message: string', 'targetAgent, confidence: 0-1, reason', 'Orchestrator'],
                  ['generate_chart_config', 'data: object[], dataType: string', 'chartType, xKey, yKeys[], config{}', 'Data Analyst'],
                ]}
              />

              <SubHeading>Shadcn MCP · Port 3002</SubHeading>
              <DocTable
                headers={['Tool', 'Input', 'Output', 'Used By']}
                rows={[
                  ['list_components', 'category?: string, source?: string', 'ComponentDefinition[]', 'Library page, Canvas AI'],
                  ['search_components', 'query: string', 'ComponentDefinition[]', 'Canvas AI'],
                  ['get_component', 'id: string', 'ComponentDefinition + paramSchema{}', 'ControlledComponentView'],
                  ['suggest_components', 'description: string', 'ComponentDefinition[]', 'Declarative UI builder'],
                  ['build_declarative_ui', 'description: string', 'A2UI declarative descriptor', 'Orchestrator, Canvas AI'],
                  ['get_design_tokens', '—', 'DesignTokens (current theme)', 'Any agent needing theme context'],
                ]}
              />

              <Callout type="info">
                MCP servers are configured in <InlineCode>.mcp.json</InlineCode> at the project root.
                CopilotKit discovers them automatically from this file when running in development.
              </Callout>

              <Code>{`// .mcp.json
{
  "mcpServers": {
    "marketplace": {
      "url": "http://localhost:3001",
      "description": "Agent tools: data analysis, project evaluation, code review, routing"
    },
    "shadcn": {
      "url": "http://localhost:3002",
      "description": "Component catalog: search, suggest, build declarative UI"
    }
  }
}`}</Code>
            </section>

            {/* ── API Reference ── */}
            <section id="api-reference">
              <SectionHeading id="api-reference">API Reference</SectionHeading>
              <p className="text-slate-400 leading-relaxed mb-4">
                All API routes live in <InlineCode>app/api/</InlineCode> and use Next.js App Router route handlers.
              </p>

              <DocTable
                headers={['Method', 'Route', 'Purpose', 'Key Behaviour']}
                rows={[
                  ['POST / GET', '/api/copilotkit', 'CopilotKit AG-UI runtime', 'LangChainAdapter → Gemini; connects to MCP servers; handles streaming'],
                  ['POST', '/api/agent/langgraph', 'LangGraph orchestrator', 'Body: { message }; Returns: { targetAgent, routingReason, uiDescriptor, messages }'],
                  ['POST / GET', '/api/gemini', 'Gemini text generation wrapper', 'Modes: "text" | "a2ui" | "json"; GET returns server status'],
                  ['GET', '/api/health', 'Health check', 'Returns: { status: "ok", version: "0.2.0", timestamp }'],
                  ['POST', '/api/mcp', 'MCP proxy (Docker networking)', 'Rewrites /mcp/* → http://mcp-marketplace:3001/*'],
                ]}
              />

              <SubHeading>CopilotKit Runtime</SubHeading>
              <Code>{`// app/api/copilotkit/route.ts — simplified
import { CopilotRuntime, LangChainAdapter } from "@copilotkit/runtime"
import { ChatGoogleGenerativeAI } from "@langchain/google-genai"

const runtime = new CopilotRuntime({
  middleware: {
    onBeforeRequest: ({ properties }) => ({
      // inject agent-specific context
    }),
  },
  remoteActions: [
    { url: process.env.MCP_SERVER_URL! },      // Marketplace MCP
    { url: process.env.SHADCN_MCP_URL! },       // Shadcn MCP
  ],
})

const adapter = new LangChainAdapter({
  chainFn: async ({ messages, tools }) => {
    const model = new ChatGoogleGenerativeAI({ model: "gemini-2.5-flash" })
    return model.bindTools(tools).stream(messages)
  },
})

export async function POST(req: Request) {
  return runtime.handleRequest(req, adapter)
}`}</Code>

              <SubHeading>Gemini API Wrapper</SubHeading>
              <Code>{`// POST /api/gemini
// Body:
{
  "prompt": "Analyse this dataset: ...",
  "mode": "text" | "a2ui" | "json",   // default: "text"
  "model": "gemini-2.5-flash"          // optional override
}

// Response (mode: "a2ui"):
{
  "descriptor": { "type": "dashboard", "charts": [...], "metrics": [...] }
}`}</Code>
            </section>

            {/* ── Deployment ── */}
            <section id="deployment">
              <SectionHeading id="deployment">Deployment</SectionHeading>
              <p className="text-slate-400 leading-relaxed mb-4">
                The project supports two deployment paths: <strong className="text-slate-200">Docker Compose</strong> for local
                development and <strong className="text-slate-200">GCP Cloud Run</strong> via Terraform for production.
              </p>

              {mermaidInit ? (
                <MermaidDiagram id="deploy-diag" chart={D_DEPLOYMENT} />
              ) : (
                <div className="bg-[#050a18] border border-slate-800/50 rounded-xl h-64 flex items-center justify-center my-6">
                  <span className="text-slate-600 text-sm">Loading diagram engine…</span>
                </div>
              )}

              <SubHeading>Quick Start (Docker Compose)</SubHeading>
              <Code>{`# 1. Copy environment variables
cp .env.example .env
# Edit .env — set GOOGLE_AI_KEY=your_gemini_api_key

# 2. Start all three services
docker compose up --build

# Services:
#   Next.js app      → http://localhost:3000
#   Marketplace MCP  → http://localhost:3001
#   Shadcn MCP       → http://localhost:3002`}</Code>

              <SubHeading>Environment Variables</SubHeading>
              <DocTable
                headers={['Variable', 'Required', 'Default', 'Description']}
                rows={[
                  ['GOOGLE_AI_KEY', '✅ Yes', '—', 'Gemini API key from Google AI Studio'],
                  ['GEMINI_MODEL', 'No', 'gemini-2.5-flash', 'LLM model name override'],
                  ['MCP_SERVER_URL', 'No', 'http://localhost:3001', 'Marketplace MCP server URL'],
                  ['SHADCN_MCP_URL', 'No', 'http://localhost:3002', 'Shadcn MCP server URL'],
                  ['BUILD_STANDALONE', 'No', 'false', 'Set to "true" for production Docker builds'],
                  ['PORT', 'No', '3000 (dev) / 8080 (Cloud Run)', 'HTTP server port'],
                ]}
              />

              <SubHeading>Production Build (Cloud Run)</SubHeading>
              <Code>{`# Terraform — provisions Cloud Run, Artifact Registry, Secret Manager
cd terraform
terraform init
terraform plan -var="project_id=YOUR_GCP_PROJECT"
terraform apply

# Manual Docker build + push
docker build --build-arg BUILD_STANDALONE=true -t gcr.io/PROJECT/ein-marketplace:latest .
docker push gcr.io/PROJECT/ein-marketplace:latest`}</Code>

              <Callout type="warning">
                The Terraform configuration targets GCP region <strong>us-central1</strong> and billing
                account <strong>018912-04FE70-E6B83A</strong>. Update <InlineCode>terraform/variables.tf</InlineCode> before
                deploying to a different project.
              </Callout>

              <SubHeading>Docker Compose Services</SubHeading>
              <DocTable
                headers={['Service', 'Port', 'Command', 'Health Check']}
                rows={[
                  ['app', '3000', 'npm run dev (Turbopack)', 'GET /api/health'],
                  ['mcp-marketplace', '3001', 'ts-node mcp/marketplace-server.ts', 'GET /health'],
                  ['mcp-shadcn', '3002', 'ts-node mcp/shadcn-server.ts', 'GET /health'],
                ]}
              />
            </section>

            {/* Footer */}
            <div className="mt-20 pt-8 border-t border-slate-800/50 flex items-center justify-between">
              <div className="text-xs text-slate-600">
                Agentic Marketplace · AI Tinkerers Generative UI Hackathon · 2026
              </div>
              <div className="flex gap-4">
                <Link href="/" className="text-xs text-slate-500 hover:text-white transition-colors">Marketplace →</Link>
                <Link href="/canvas" className="text-xs text-slate-500 hover:text-white transition-colors">Canvas →</Link>
                <Link href="/library" className="text-xs text-slate-500 hover:text-white transition-colors">Library →</Link>
              </div>
            </div>
          </main>
        </div>
      </div>
    </>
  )
}
