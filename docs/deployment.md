# Deployment

## Development (Docker Compose)

Docker Compose orchestrates three services: the Next.js app, the Marketplace MCP server, and the Shadcn MCP server.

```bash
# 1. Copy environment file
cp .env.example .env

# 2. Set your Gemini API key
# Edit .env → GOOGLE_AI_KEY=your_key_from_google_ai_studio

# 3. Start all services
docker compose up --build

# Services:
#   Next.js app      → http://localhost:3000
#   Marketplace MCP  → http://localhost:3001
#   Shadcn MCP       → http://localhost:3002
```

### docker-compose.yml Services

| Service | Port | Command | Health Check |
|---------|------|---------|-------------|
| `app` | 3000 | `npm run dev` (Turbopack) | `GET /api/health` |
| `mcp-marketplace` | 3001 | `ts-node mcp/marketplace-server.ts` | `GET /health` |
| `mcp-shadcn` | 3002 | `ts-node mcp/shadcn-server.ts` | `GET /health` |

The `app` service depends on both MCP services being healthy before starting. Environment variables `MCP_SERVER_URL=http://mcp-marketplace:3001` and `SHADCN_MCP_URL=http://mcp-shadcn:3002` are injected automatically by Docker Compose using container hostnames.

## Without Docker (bare Node.js)

```bash
# Install dependencies
npm install

# Terminal 1 — MCP servers
npx ts-node mcp/marketplace-server.ts   # port 3001
npx ts-node mcp/shadcn-server.ts        # port 3002

# Terminal 2 — Next.js
npm run dev
```

## Environment Variables

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `GOOGLE_AI_KEY` | ✅ | — | Gemini API key (Google AI Studio) |
| `GEMINI_MODEL` | No | `gemini-2.5-flash` | LLM model name override |
| `MCP_SERVER_URL` | No | `http://localhost:3001` | Marketplace MCP URL |
| `SHADCN_MCP_URL` | No | `http://localhost:3002` | Shadcn MCP URL |
| `BUILD_STANDALONE` | No | `false` | Set `"true"` for Next.js standalone Docker build |
| `PORT` | No | 3000 / 8080 | HTTP server port |

## Production (GCP Cloud Run)

### Build

The Dockerfile uses a multi-stage build (Node 20 Alpine). The `BUILD_STANDALONE=true` flag enables Next.js `output: "standalone"` for a minimal, self-contained image optimised for Cloud Run.

```bash
docker build \
  --build-arg BUILD_STANDALONE=true \
  -t us-central1-docker.pkg.dev/PROJECT/ein-marketplace/app:latest \
  .

docker push us-central1-docker.pkg.dev/PROJECT/ein-marketplace/app:latest
```

### Terraform

Infrastructure is defined in `terraform/`:

```
terraform/
├── main.tf       # Cloud Run service + Artifact Registry + Secret Manager
├── variables.tf  # project_id, region (us-central1), billing_account
└── outputs.tf    # service URL
```

```bash
cd terraform
terraform init
terraform plan -var="project_id=YOUR_GCP_PROJECT_ID"
terraform apply
```

**Key resource details:**
- **Region:** `us-central1`
- **Billing account:** `018912-04FE70-E6B83A` (update in `variables.tf`)
- **Port:** 8080 (Cloud Run default)
- **Scaling:** Min 0 instances (scales to zero when idle)
- **Secrets:** `GOOGLE_AI_KEY` stored in Secret Manager, mounted as env var in Cloud Run

### Production Notes

In the production Cloud Run deployment:
- Both MCP servers are **embedded in the same container** (started as child processes alongside Next.js)
- `MCP_SERVER_URL=http://localhost:3001` and `SHADCN_MCP_URL=http://localhost:3002` point to localhost
- There is no separate Docker Compose networking needed
