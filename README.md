# Agentic Marketplace

**Generative UI Global Hackathon · AI Tinkerers EIN · May 9, 2026**

A runtime-generated agent app store where specialized AI agents discover, compose, and render interactive UIs for data analysis, code review, project evaluation, and intelligent task routing—**no pre-built dashboards or static interfaces**.

Powered exclusively by **Google Gemini 2.5 Flash** via CopilotKit, A2UI, and Model Context Protocol (MCP).

---

## 🎯 The Mission

Build an AI application where the agent generates interactive UI at runtime.

> **The One Question That Matters:**  
> Would this have been impossible with a chat interface?
>
> **Answer:** Yes. Every component you see was generated at runtime by an agent calling a typed A2UI descriptor. The agent IS the frontend.

This proves that AI interfaces can be as rich, specific, and interactive as anything designed by hand—except generated dynamically based on real data and context.

---

## 📊 The Four Agents

### 📊 **Data Analyst**
Ingests raw CSV or JSON data and produces an interactive dashboard at runtime.

- **Capability:** Parses data, computes statistics, recommends chart types
- **UI Output:** Recharts dashboard with bar charts, line graphs, metrics cards
- **MCP Tools:** `analyze_data`, `generate_chart_config`
- **Why it's not a chatbot:** Users interact with a live, rendered dashboard—not a text summary

**Demo Prompt:**
```
I have Q1–Q4 sales data: Q1: $120k, Q2: $145k, Q3: $132k, Q4: $189k. 
Show me a dashboard with quarterly trends, total revenue, average performance, 
and peak quarter identified.
```

---

### 🏆 **Hackathon Evaluator**
Scores project submissions across five weighted criteria using interactive UI.

- **Criteria:** Innovation (25%) · Technical Execution (25%) · UI/UX (20%) · Business Impact (15%) · Demo Quality (15%)
- **UI Output:** Radar chart + star-slider interface + approval flow
- **MCP Tools:** `evaluate_project`
- **Why it's not a chatbot:** Evaluation logic lives in the UI; the approval flow suspends the agent until the user acts

**Demo Prompt:**
```
Evaluate this hackathon submission:
- Project: "Real-time Collaboration AI"
- Innovation: Vector-based semantic intent detection (novel)
- Technical Execution: React, Node.js, PostgreSQL; 89% test coverage
- UI/UX: WCAG 2.1 AA accessible, responsive, dark mode
- Business Impact: TAM $12B+ enterprise security; 3 Fortune 500 early adopters
- Demo Quality: Live walkthrough with real data, smooth transitions

Generate a scoring dashboard and let me decide next steps.
```

---

### 🔍 **Code Reviewer**
Analyzes code for security vulnerabilities and quality issues with visual annotations.

- **Capability:** Severity-rated issues (critical, error, warning, info) with line numbers and suggestions
- **UI Output:** Annotated code diff with inline colored annotations + approval flow
- **MCP Tools:** `analyze_code`
- **Why it's not a chatbot:** Issues are highlighted visually in code context—not listed as text

**Demo Prompt:**
```
Review this Python payment service for security vulnerabilities:

def process_payment():
    user_id = request.data.get('user_id')
    query = f"SELECT * FROM users WHERE id = {user_id}"  # SQL injection
    db.execute(query)
    
    STRIPE_KEY = "sk_live_123456"  # Hardcoded secret
    with open('transactions.txt', 'a') as f:
        f.write(f"{user_id},{card_token},{amount}\n")  # Unencrypted storage

Flag all issues with severity, line numbers, and remediation steps.
```

---

### 🧭 **Orchestrator**
Routes incoming requests to the best-matched specialist agent using LangGraph.

- **Capability:** Intent classification + agent selection + context chaining
- **UI Output:** Insight panel with routing decision + confidence score + navigation
- **MCP Tools:** `route_request`
- **Why it's not a chatbot:** Multi-agent routing and composition happen in the UI layer, not conversation

**Demo Prompt (from Marketplace homepage):**
```
I have a CSV with customer churn data from the last 6 months. 
I need to visualize trends, identify at-risk segments, and evaluate 
whether our support response process is adequate.
```

→ Orchestrator detects data analysis + evaluation intent  
→ Routes to **Data Analyst** first (confidence 92%)  
→ User sees dashboard render live  

---

## 🏗️ Architecture

### System Architecture Diagram

```mermaid
graph TB
    User["👤 User Browser<br/>Next.js 15"]
    
    subgraph Frontend["🎨 Frontend Layer"]
        Marketplace["Marketplace<br/>Homepage"]
        AgentWorkspace["Agent Workspace<br/>/agent/:id"]
        Canvas["Gen UI Canvas<br/>/canvas"]
        Library["Component Library<br/>/library"]
    end
    
    subgraph NextJS["⚙️ Next.js Application :3000"]
        CopilotKit["CopilotKit Runtime<br/>/api/copilotkit"]
        LangGraph["LangGraph Orchestrator<br/>/api/agent/langgraph"]
        GeminiAPI["Gemini Wrapper<br/>/api/gemini"]
    end
    
    subgraph AIEngine["🤖 AI & LLM"]
        Gemini["Google Gemini<br/>2.5 Flash"]
    end
    
    subgraph MCPServers["🔧 MCP Servers"]
        Marketplace_MCP["Marketplace MCP<br/>:3001<br/>analyze_data<br/>evaluate_project<br/>analyze_code<br/>route_request"]
        Shadcn_MCP["Shadcn MCP<br/>:3002<br/>list_components<br/>build_declarative_ui<br/>get_design_tokens"]
    end
    
    subgraph A2UI["🎯 A2UI Descriptors"]
        Dashboard["Dashboard"]
        Scoring["Scoring"]
        CodeReview["Code Review"]
        Approval["Approval Flow"]
        Form["Form"]
    end
    
    subgraph UIComponents["⚛️ React Components"]
        DynamicDash["DynamicDashboard"]
        ScoringDash["ScoringDashboard"]
        CodePanel["CodeReviewPanel"]
        ApprovalFlow["ApprovalFlow"]
        DynForm["DynamicForm"]
    end
    
    User -->|Chat Input| Frontend
    Frontend -->|HTTP| NextJS
    CopilotKit -->|Request| Gemini
    Gemini -->|Response| CopilotKit
    CopilotKit -->|Call Tools| MCPServers
    MCPServers -->|Results| CopilotKit
    CopilotKit -->|A2UI Actions| A2UI
    A2UI -->|Render| UIComponents
    UIComponents -->|Display| User
```

### Data Flow: Request to Interactive UI

```mermaid
sequenceDiagram
    participant User as 👤 User
    participant Chat as 💬 CopilotChat
    participant Gemini as 🤖 Gemini
    participant MCP as 🔧 MCP Tools
    participant Renderer as 🎯 GenerativeUIRenderer
    participant React as ⚛️ React Components

    User->>Chat: "Analyze this sales data..."
    Chat->>Gemini: Request + Agent System Prompt
    Gemini->>MCP: analyze_data(csv)
    MCP-->>Gemini: {stats, insights, recommendations}
    Gemini->>Chat: renderDataDashboard({charts, metrics})
    Chat->>Renderer: A2UI Descriptor (JSON)
    Renderer->>React: Dispatch to DynamicDashboard
    React-->>User: Interactive Dashboard Rendered
    User->>React: Hover, zoom, interact
    React-->>User: Live chart updates
```

### Agent Orchestration Flow

```mermaid
graph TB
    Request["👤 User Request"]
    
    Request -->|Enter via Marketplace| Orchestrator["🧭 Orchestrator<br/>Intent Classification"]
    
    Orchestrator -->|LangGraph StateGraph| Analysis{Intent Type?}
    
    Analysis -->|Data Analysis| DataAnalyst["📊 Data Analyst<br/>Dashboard Generation"]
    Analysis -->|Code Review| CodeReviewer["🔍 Code Reviewer<br/>Vulnerability Detection"]
    Analysis -->|Project Eval| Evaluator["🏆 Hackathon Evaluator<br/>Scoring System"]
    Analysis -->|Ambiguous| Compound["🔀 Multi-Agent Chain<br/>Sequential Execution"]
    
    DataAnalyst -->|A2UI: dashboard| RenderDA["DynamicDashboard"]
    CodeReviewer -->|A2UI: code-review| RenderCR["CodeReviewPanel"]
    Evaluator -->|A2UI: scoring| RenderEval["ScoringDashboard"]
    Compound -->|A2UI: insights| RenderComp["InsightPanel + Navigation"]
    
    RenderDA -->|Interactive UI| User["👤 User Interacts"]
    RenderCR -->|Interactive UI| User
    RenderEval -->|Interactive UI| User
    RenderComp -->|Then Navigate| Agent2["Route to Agent 2..."]
    
    User -->|Approval/Input| Response["User Action"]
    Response -->|renderAndWaitForResponse| Gemini["Resume Agent"]
    Gemini -->|New Action| RenderNext["Render Next UI"]
    
    style Orchestrator fill:#8b5cf6
    style DataAnalyst fill:#06b6d4
    style CodeReviewer fill:#ec4899
    style Evaluator fill:#f59e0b
    style User fill:#10b981
```

### A2UI Type System

```mermaid
graph TD
    A2UI["A2UIDescriptor<br/>(Discriminated Union)"]
    
    A2UI -->|type: dashboard| Dashboard["DashboardDescriptor<br/>→ DynamicDashboard<br/><br/>📊 Charts + Metrics<br/>Recharts Visualization"]
    
    A2UI -->|type: scoring| Scoring["ScoringDescriptor<br/>→ ScoringDashboard<br/><br/>🏆 Radar Chart<br/>Star Sliders (1-5)"]
    
    A2UI -->|type: code-review| CodeReview["CodeReviewDescriptor<br/>→ CodeReviewPanel<br/><br/>🔍 Diff Viewer<br/>Severity Annotations"]
    
    A2UI -->|type: approval| Approval["ApprovalDescriptor<br/>→ ApprovalFlow<br/><br/>✅ Decision Buttons<br/>renderAndWaitForResponse"]
    
    A2UI -->|type: form| Form["FormDescriptor<br/>→ DynamicForm<br/><br/>📋 10 Field Types<br/>Runtime Validation"]
    
    A2UI -->|type: insights| Insights["InsightsDescriptor<br/>→ InsightPanel<br/><br/>💡 Finding Cards<br/>Color-Coded Types"]
    
    A2UI -->|type: controlled| Controlled["ControlledDescriptor<br/>→ ControlledComponentView<br/><br/>🎛️ Component + Controls<br/>Live Parameter Edit"]
    
    A2UI -->|type: declarative| Declarative["DeclarativeDescriptor<br/>→ DeclarativeUIView<br/><br/>🎨 Grid/Stack Layout<br/>Multi-Component Views"]
    
    A2UI -->|type: canvas-item| Canvas["CanvasItemDescriptor<br/>→ CanvasItemWidget<br/><br/>📍 Positioned Items<br/>Drag-and-Drop Canvas"]
    
    A2UI -->|type: iframe| Iframe["IframeDescriptor<br/>→ IframeAppShell<br/><br/>🔒 Sandboxed iframe<br/>postMessage Bridge"]
    
    style Dashboard fill:#06b6d4
    style Scoring fill:#f59e0b
    style CodeReview fill:#ec4899
    style Approval fill:#10b981
    style Form fill:#8b5cf6
    style Insights fill:#6366f1
    style Controlled fill:#14b8a6
    style Declarative fill:#d946ef
    style Canvas fill:#ea580c
    style Iframe fill:#999999
```

### MCP Tool Architecture

```mermaid
graph TB
    Agent["🤖 Agent<br/>System Prompt"]
    
    Agent -->|Tool Call| MCP["MCP Servers<br/>JSON-RPC 2.0"]
    
    subgraph Marketplace["Marketplace MCP :3001"]
        AD["analyze_data<br/>CSV/JSON → Stats<br/>+ Recommendations"]
        EP["evaluate_project<br/>Description → Scores<br/>+ Feedback"]
        AC["analyze_code<br/>Code → Issues<br/>+ Suggestions"]
        RR["route_request<br/>Message → Agent<br/>+ Confidence"]
        GC["generate_chart_config<br/>Data → Chart Type<br/>+ Config"]
    end
    
    subgraph Shadcn["Shadcn MCP :3002"]
        LC["list_components<br/>Query → Components<br/>Filtered"]
        SC["search_components<br/>Keyword → Results<br/>Ranked"]
        GC2["get_component<br/>ID → Definition<br/>+ Schema"]
        SGC["suggest_components<br/>Description → NLP<br/>Recommendations"]
        BDU["build_declarative_ui<br/>Description → A2UI<br/>Declarative"]
        GDT["get_design_tokens<br/>Query → Tokens<br/>Current Theme"]
    end
    
    MCP -->|Tool Results| Agent
    Agent -->|A2UI Actions| Renderer["GenerativeUIRenderer"]
    Renderer -->|Component Map| UI["React Components"]
    UI -->|Display| User["👤 User"]
    
    style Marketplace fill:#06b6d4,color:#fff
    style Shadcn fill:#8b5cf6,color:#fff
```

### Real-Time Approval Flow Pattern

```mermaid
sequenceDiagram
    actor User
    participant Chat as CopilotChat
    participant Gemini as Gemini LLM
    participant UI as ApprovalFlow

    Gemini->>Chat: "Review complete. Approve for submission?"
    Chat->>UI: renderAndWaitForResponse<br/>ApprovalDescriptor
    UI->>User: [Approve] [Request Changes] [Escalate]
    Note over UI,User: Agent is SUSPENDED here
    User->>UI: Click [Approve]
    UI->>Chat: Response captured
    Chat->>Gemini: Tool result: {action: 'approve'}
    Note over Gemini: Agent RESUMES
    Gemini->>Chat: "Project advanced to finals."
    Chat->>User: Confirmation UI rendered
```

### Key Technologies

- **Frontend:** Next.js 15, React, TailwindCSS, Shadcn UI
- **Generative UI:** CopilotKit AG-UI runtime, A2UI protocol
- **AI Engine:** Google Gemini 2.5 Flash (locked to sponsor platform)
- **Agent Routing:** LangGraph StateGraph orchestrator
- **Tools:** MCP servers (Marketplace :3001 + Shadcn :3002)
- **State:** Zustand (canvas store)
- **Visualization:** Recharts, Radix UI
- **Deployment:** Docker containerized, Terraform IaC for GCP Cloud Run

### File Structure

```
ai_thinkers_ein_agentic_marketplace/
│
├── app/                              # Next.js App Router
│   ├── page.tsx                     # Marketplace homepage (/)
│   ├── layout.tsx                   # Root layout + CopilotKit provider
│   ├── agent/[id]/page.tsx          # Agent workspace (/agent/:id)
│   ├── canvas/page.tsx              # Gen UI canvas (/canvas)
│   ├── library/page.tsx             # Component library (/library)
│   ├── docs/page.tsx                # Documentation (/docs)
│   └── api/
│       ├── copilotkit/route.ts      # CopilotKit AG-UI runtime
│       ├── agent/langgraph/route.ts # LangGraph orchestrator
│       ├── gemini/route.ts          # Gemini API wrapper
│       ├── health/route.ts          # Health check
│       └── mcp/route.ts             # MCP proxy (Docker)
│
├── components/
│   ├── AgentWorkspace.tsx           # 20+ useCopilotAction hooks
│   ├── GenerativeUIRenderer.tsx     # A2UI type dispatcher
│   ├── GenUICanvas.tsx              # @dnd-kit canvas + zoom
│   ├── CanvasItemWidget.tsx         # Canvas item renderers
│   ├── Navbar.tsx                   # Navigation bar
│   ├── AgentCard.tsx                # Marketplace card
│   ├── IframeAppShell.tsx           # Sandboxed iframe bridge
│   └── ui/                          # Shadcn + Custom UI
│       ├── DynamicDashboard.tsx     # Recharts dashboard
│       ├── ScoringDashboard.tsx     # RadarChart + sliders
│       ├── ApprovalFlow.tsx         # Approval/rejection UI
│       ├── CodeReviewPanel.tsx      # Diff + annotations
│       ├── DynamicForm.tsx          # Runtime forms
│       └── ...
│
├── lib/
│   ├── a2ui-types.ts                # A2UI discriminated union
│   ├── agent-registry.ts            # Agent definitions
│   ├── canvas-types.ts              # Canvas item types (Zod)
│   ├── canvas-store.ts              # Zustand store
│   ├── component-catalog.ts         # 35+ components
│   ├── design-tokens.ts             # Themes + tokens
│   ├── langgraph-orchestrator.ts    # StateGraph pipeline
│   └── gemini.ts                    # Gemini helpers
│
├── mcp/
│   ├── marketplace-server.ts        # Express + JSON-RPC 2.0 (:3001)
│   └── shadcn-server.ts             # Express + JSON-RPC 2.0 (:3002)
│
├── docs/                            # Full documentation
│   ├── index.md
│   ├── architecture.md
│   ├── agents.md
│   ├── a2ui-protocol.md
│   ├── api-reference.md
│   ├── canvas-library.md
│   ├── mcp-servers.md
│   └── deployment.md
│
├── terraform/                       # GCP Cloud Run IaC
├── docker-compose.yml               # Full stack definition
├── Dockerfile                       # Multi-stage Next.js build
└── .mcp.json                        # MCP server discovery
```

### Protocols Used

| Protocol | Role |
|---|---|
| **A2UI** | Typed component descriptors agents emit at runtime |
| **AG-UI** (CopilotKit) | Streaming transport — agent state → frontend events |
| **CopilotKit** | React framework wiring agents to generative UI |
| **MCP** | Model Context Protocol providing agent tools & capabilities |
| **LangGraph** | Multi-agent orchestration & intent routing |

---

### Component Rendering Pipeline

```mermaid
graph LR
    A["A2UI Descriptor<br/>{type: 'dashboard',<br/>title: '...',<br/>charts: [...],<br/>metrics: [...]}"]
    
    B["GenerativeUIRenderer<br/>Switch on descriptor.type"]
    
    C{"Type Check"}
    
    D["DynamicDashboard<br/>Props: DashboardDescriptor"]
    E["ScoringDashboard<br/>Props: ScoringDescriptor"]
    F["CodeReviewPanel<br/>Props: CodeReviewDescriptor"]
    G["ApprovalFlow<br/>Props: ApprovalDescriptor"]
    H["DynamicForm<br/>Props: FormDescriptor"]
    
    I["Recharts"]
    J["RadarChart + Sliders"]
    K["Diff Viewer"]
    L["Buttons + Handler"]
    M["Input Fields"]
    
    N["Interactive React<br/>Components in Browser"]
    
    A --> B
    B --> C
    C -->|dashboard| D
    C -->|scoring| E
    C -->|code-review| F
    C -->|approval| G
    C -->|form| H
    
    D --> I
    E --> J
    F --> K
    G --> L
    H --> M
    
    I --> N
    J --> N
    K --> N
    L --> N
    M --> N
    
    style A fill:#8b5cf6,color:#fff
    style B fill:#06b6d4,color:#fff
    style N fill:#10b981,color:#fff
    style D fill:#f59e0b
    style E fill:#ec4899
    style F fill:#fbbf24
    style G fill:#34d399
    style H fill:#818cf8
```

### Agent System Prompt Architecture

```mermaid
graph TD
    Gemini["Google Gemini 2.5 Flash"]
    
    SystemPrompt["System Prompt<br/>from agent-registry.ts"]
    
    SystemPrompt --> Identity["Identity<br/>Agent name, description<br/>Role in marketplace"]
    SystemPrompt --> Goals["Goals<br/>What the agent should do<br/>Success criteria"]
    SystemPrompt --> Tools["Available Tools<br/>MCP tool list<br/>Tool input/output specs"]
    SystemPrompt --> Actions["CopilotKit Actions<br/>renderDataDashboard<br/>renderScoringDashboard<br/>renderCodeReview<br/>renderAndWaitForResponse"]
    SystemPrompt --> Constraints["Constraints<br/>What NOT to do<br/>Safety guardrails"]
    
    Identity --> Gemini
    Goals --> Gemini
    Tools --> Gemini
    Actions --> Gemini
    Constraints --> Gemini
    
    Gemini --> Decision["Decide:<br/>Call MCP tool?<br/>Call A2UI action?<br/>Return text?"]
    
    Decision -->|MCP Tool| MCPCall["Call MCP Server<br/>Get structured result"]
    Decision -->|A2UI Action| A2UICall["Emit A2UI Descriptor<br/>Render in frontend"]
    Decision -->|Text| TextResp["Return markdown<br/>Display in chat"]
    
    MCPCall --> Loop["Loop: Next action?"]
    A2UICall --> Response["Wait for user<br/>interaction"]
    Response --> Loop
    
    style Gemini fill:#8b5cf6,color:#fff
    style SystemPrompt fill:#06b6d4,color:#fff
    style Decision fill:#f59e0b,color:#000
    style Loop fill:#10b981,color:#fff
```

### LangGraph Orchestration Pipeline

```mermaid
graph TB
    Start["User Message<br/>Marketplace Homepage"]
    
    Input["Input Node<br/>Message parsing<br/>Context extraction"]
    
    Intent["Intent Classifier<br/>LangGraph Node<br/>→ route_request MCP"]
    
    Route{Intent Type?}
    
    DA["Data Analyst Node<br/>System Prompt<br/>Available Tools"]
    CR["Code Reviewer Node<br/>System Prompt<br/>Available Tools"]
    HE["Hackathon Evaluator Node<br/>System Prompt<br/>Available Tools"]
    
    DA_Work["Process:<br/>call analyze_data<br/>emit dashboard<br/>wait for interaction"]
    CR_Work["Process:<br/>call analyze_code<br/>emit code-review<br/>wait for approval"]
    HE_Work["Process:<br/>call evaluate_project<br/>emit scoring<br/>wait for decision"]
    
    Merge["Merge Node<br/>Collect all results"]
    
    Output["Output Node<br/>Render final response<br/>Return to user"]
    
    Start --> Input
    Input --> Intent
    Intent --> Route
    
    Route -->|data_analysis| DA
    Route -->|code_review| CR
    Route -->|project_eval| HE
    Route -->|ambiguous| DA
    
    DA --> DA_Work
    CR --> CR_Work
    HE --> HE_Work
    
    DA_Work --> Merge
    CR_Work --> Merge
    HE_Work --> Merge
    
    Merge --> Output
    
    style Intent fill:#8b5cf6,color:#fff
    style Route fill:#f59e0b,color:#000
    style DA fill:#06b6d4,color:#fff
    style CR fill:#ec4899,color:#fff
    style HE fill:#fbbf24,color:#000
    style Merge fill:#10b981,color:#fff
```

## 🚀 Quick Start

### Option 1: Docker (Recommended)

```bash
# 1. Clone the repo and set up environment
git clone <repo>
cd ai_thinkers_ein_agentic_marketplace
cp .env.example .env.local

# 2. Add your Google AI Studio API key
# Edit .env.local and set: GOOGLE_AI_KEY=AIzaSy...

# 3. Start the full stack (app + 2 MCP servers)
docker compose up --build

# 4. Open http://localhost:3000
```

**Container Stack:**
- `agentic-marketplace-app` — Next.js 15 application (:3000)
- `agentic-marketplace-mcp` — Marketplace tools MCP server (:3001)
- `agentic-marketplace-shadcn` — Shadcn component MCP server (:3002)

### Option 2: Local Node.js

```bash
# 1. Install dependencies
npm install

# 2. Set up environment
cp .env.example .env.local
# Edit .env.local: GOOGLE_AI_KEY=AIzaSy...

# 3. Terminal 1 — Start MCP servers
npm run mcp:all

# 4. Terminal 2 — Start Next.js dev server
npm run dev

# Open http://localhost:3000
```

### Environment Variables

| Variable | Required | Default | Purpose |
|---|---|---|---|
| `GOOGLE_AI_KEY` | ✅ | — | Google AI Studio API key |
| `GEMINI_MODEL` | — | `gemini-2.5-flash` | Gemini model override |
| `MCP_SERVER_URL` | — | `http://localhost:3001` | Marketplace MCP endpoint |
| `SHADCN_MCP_URL` | — | `http://localhost:3002` | Shadcn MCP endpoint |

---

## 📖 Documentation

Full technical documentation is in the `/docs` folder:

- **[agents.md](docs/agents.md)** — Agent definitions, capabilities, MCP tools, and A2UI actions
- **[architecture.md](docs/architecture.md)** — System architecture, file structure, data flow
- **[a2ui-protocol.md](docs/a2ui-protocol.md)** — A2UI descriptor types and component mappings
- **[canvas-library.md](docs/canvas-library.md)** — Generative canvas and component library
- **[mcp-servers.md](docs/mcp-servers.md)** — MCP server definitions and tool schemas
- **[api-reference.md](docs/api-reference.md)** — API endpoints and response formats
- **[deployment.md](docs/deployment.md)** — Production deployment via Terraform + GCP Cloud Run

---

## 🎬 Demo Script (2–3 minutes)

### Setup
1. Open http://localhost:3000 (Marketplace homepage)
2. Have DevTools open → Network tab → filter `/api/copilotkit`

### Demo Flow

**[0:00–0:30] Marketplace Overview**
- Show all 4 agent cards
- Explain: "No chatbots anywhere. Each agent renders its own UI."

**[0:30–1:15] Data Analyst**
- Click Data Analyst card
- Paste: `Q1: $120k, Q2: $145k, Q3: $132k, Q4: $189k`
- Watch dashboard stream in real-time
- Point out: "This is not markdown—it's interactive React"

**[1:15–1:45] Hackathon Evaluator**
- Go to Hackathon Evaluator
- Paste project description
- Show radar chart appearing
- Interact with star sliders
- Click *Approve* → show approval flow response

**[1:45–2:15] Code Reviewer**
- Go to Code Reviewer
- Paste vulnerable Python code
- Show severity-colored annotations (red = critical, orange = warning)
- Point to DevTools: show A2UI JSON descriptor being sent

**[2:15–2:45] Orchestrator & Protocol Inspector**
- Return to Marketplace homepage
- Paste multi-intent request
- Show routing decision panel
- Click `</>` button to see A2UI event stream in real-time

### Key Talking Points

- **Why not a chatbot?** "These interfaces couldn't exist in a chat bubble. The agent is generating the UI itself."
- **Real-time generation:** "Watch the network tab—the agent sends a typed JSON descriptor, and the renderer maps it to React components."
- **Multi-agent coordination:** "The Orchestrator understands intent and routes to the specialist. It's like having a team of domain experts."

---

## ✨ Features

✅ **Multi-agent dispatch** — Orchestrator intelligently routes requests to specialists  
✅ **Runtime UI generation** — No pre-built dashboards; every UI is generated from data  
✅ **MCP-powered tools** — Agents call structured tools; results drive UI rendering  
✅ **Approval flows** — Inline interactive workflows that suspend and resume the agent  
✅ **Real-time visualization** — Recharts dashboards with live data  
✅ **Semantic routing** — LangGraph classifies intent and maps to agents  
✅ **Generative canvas** — `/canvas` page for building UI layouts in real-time  
✅ **Component library** — `/library` showcases 35+ component definitions agents can invoke  
✅ **First-visit onboarding** — Welcome dialog with 60-second guided tour  
✅ **Quick-start templates** — One-click example prompts for each agent  

---

### Complete Agent Execution Lifecycle

```mermaid
graph TD
    Start["👤 User Submits<br/>Prompt to Agent"]
    
    Chat["💬 CopilotChat<br/>Sends to Gemini"]
    
    Gemini["🤖 Gemini LLM<br/>Processes with<br/>System Prompt<br/>+ Available Tools"]
    
    Decide{"What to do?"}
    
    MCP["🔧 Call MCP Tool<br/>analyze_data<br/>evaluate_project<br/>analyze_code<br/>route_request"]
    
    MCPResp["Tool Result<br/>Structured JSON<br/>Stats, scores, issues, etc"]
    
    Gemini2["🤖 Gemini Processes<br/>Tool Result"]
    
    Decide2{"Call A2UI Action?"}
    
    A2UI["📤 Call useCopilotAction<br/>renderDataDashboard()<br/>renderScoringDashboard()<br/>presentApprovalFlow()<br/>etc."]
    
    Descriptor["A2UI Descriptor<br/>Typed JSON<br/>Discriminated Union"]
    
    Renderer["🎯 GenerativeUIRenderer<br/>Switch on type field"]
    
    Component["⚛️ React Component<br/>DynamicDashboard<br/>ScoringDashboard<br/>ApprovalFlow<br/>etc"]
    
    Render["✨ Render in Browser<br/>Interactive UI"]
    
    Wait{"renderAndWaitForResponse<br/>for approval flows?"}
    
    Suspend["⏸️ Agent SUSPENDED<br/>Waiting for user action"]
    
    UserAction["👤 User Interacts<br/>Click button<br/>Fill form<br/>Make decision"]
    
    Return["↩️ User Action<br/>Returns to Agent<br/>as Tool Result"]
    
    Gemini3["🤖 Gemini Resumes<br/>Processes user action"]
    
    Final["📝 Final Response<br/>Confirmation message<br/>Next steps"]
    
    End["✅ Complete"]
    
    Start --> Chat
    Chat --> Gemini
    Gemini --> Decide
    
    Decide -->|Yes| MCP
    Decide -->|No| Decide2
    
    MCP --> MCPResp
    MCPResp --> Gemini2
    Gemini2 --> Decide2
    
    Decide2 -->|Yes| A2UI
    Decide2 -->|No| Final
    
    A2UI --> Descriptor
    Descriptor --> Renderer
    Renderer --> Component
    Component --> Render
    
    Render --> Wait
    
    Wait -->|No<br/>render| Final
    Wait -->|Yes<br/>Approval| Suspend
    
    Suspend --> UserAction
    UserAction --> Return
    Return --> Gemini3
    Gemini3 --> Final
    
    Final --> End
    
    style Start fill:#10b981,color:#fff
    style Gemini fill:#8b5cf6,color:#fff
    style Gemini2 fill:#8b5cf6,color:#fff
    style Gemini3 fill:#8b5cf6,color:#fff
    style MCP fill:#06b6d4,color:#fff
    style A2UI fill:#fbbf24,color:#000
    style Renderer fill:#ec4899,color:#fff
    style Component fill:#34d399,color:#fff
    style Render fill:#10b981,color:#fff
    style Suspend fill:#f87171,color:#fff
    style UserAction fill:#10b981,color:#fff
    style End fill:#10b981,color:#fff
```

## 🔍 How to See the Generative Moment

1. Open **DevTools → Network → filter `/api/copilotkit`**
2. Type a prompt into any agent
3. When the agent calls an action (e.g., `renderDataDashboard`), you'll see a POST request
4. Click that request and inspect the response JSON

You'll see something like:

```json
{
  "name": "renderDataDashboard",
  "arguments": {
    "title": "Quarterly Sales Analysis",
    "charts": [
      { "type": "bar", "xKey": "quarter", "yKeys": ["revenue"] }
    ],
    "metrics": [
      { "label": "Total Revenue", "value": "$573k", "trend": "up" },
      { "label": "Peak Quarter", "value": "Q4", "trend": "neutral" }
    ]
  }
}
```

That JSON is what `GenerativeUIRenderer` maps to React components. **No pre-built templates. No markdown. Pure runtime generation.**

---

## 🏆 Hackathon Track

This project aligns with two hackathon tracks:

### **Agent App Store**
Multiple agents discovering and composing tools via MCP. The Orchestrator intelligently routes between specialists based on intent.

### **The Copilot That Ships**
Agents rendering interactive UIs for users to confirm and execute inline. Approval flows suspend the agent, capture user decisions, and resume with context.

---

## 📝 Submission Details

**Hackathon:** Generative UI Global Hackathon (AI Tinkerers)  
**Date:** May 9, 2026  
**Team:** Paul Varghese (solo)  
**Status:** Complete  

### Submission Checklist

- ✅ Project name: Agentic Marketplace
- ✅ One-sentence pitch: A runtime-generated agent app store where specialized AI agents render interactive UIs at runtime
- ✅ Description: See above (this README)
- ✅ GitHub repo: [Public link]
- ✅ Demo video: [2–3 minute working code demo]
- ✅ Protocols used: A2UI, AG-UI, CopilotKit, MCP, LangGraph
- ✅ Team members: Paul Varghese (full-stack developer)

---

## 🎓 What You'll Learn

Working with this codebase, you'll understand:

1. **Generative UI at scale** — How to emit typed A2UI descriptors from agents
2. **Multi-agent orchestration** — LangGraph pipeline for intent routing
3. **CopilotKit integration** — AG-UI runtime, useCopilotAction hooks, renderAndWaitForResponse pattern
4. **MCP tooling** — Building tools agents can call with structured contracts
5. **Runtime component dispatch** — GenerativeUIRenderer pattern
6. **State management for Gen UI** — Zustand store for canvas + interactive state

---

## 🔗 Resources

- **CopilotKit Docs:** https://docs.copilotkit.ai
- **A2UI Spec:** (included in `/docs`)
- **MCP Spec:** https://modelcontextprotocol.io
- **LangGraph:** https://langchain-ai.github.io/langgraph/
- **Gemini API:** https://ai.google.dev

---

## 🛠️ Build & Deploy

### Build for Production

```bash
# Build standalone Docker image
BUILD_STANDALONE=true npm run build
docker build -t agentic-marketplace:latest .
```

### Deploy to GCP Cloud Run

```bash
# Requires Terraform and gcloud CLI
cd terraform
terraform init
terraform apply -var="google_project_id=YOUR_PROJECT_ID"
```

See [deployment.md](docs/deployment.md) for full instructions.

---

## 📄 License

Built during Generative UI Global Hackathon, May 9, 2026. All IP owned by builder.

---

## 👤 Author

**Paul Varghese**  
AI Tinkerers · EIN Generative UI Hackathon  
biz.paulvarghese@gmail.com

---

## 🤝 Contributing

This was built during a 6-hour hackathon. Feedback and PRs welcome, but this is a finished submission—not an actively maintained project.

---

## 📞 Support

For questions about the architecture, demo scripts, or implementation details, refer to the `/docs` folder or reach out to the author.

---

**Built with Gemini, CopilotKit, A2UI, and LangGraph.**  
**One shared theme. One submission platform. One deadline.**  
**Shipping beats polish. Let's build.**
