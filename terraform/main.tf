terraform {
  required_version = ">= 1.5.0"
  required_providers {
    google = {
      source  = "hashicorp/google"
      version = "~> 5.0"
    }
  }
}

provider "google" {
  project = var.project_id
  region  = var.region
}

# ─── Enable required APIs ─────────────────────────────────────────────────────

resource "google_project_service" "run" {
  service            = "run.googleapis.com"
  disable_on_destroy = false
}

resource "google_project_service" "artifact_registry" {
  service            = "artifactregistry.googleapis.com"
  disable_on_destroy = false
}

resource "google_project_service" "secret_manager" {
  service            = "secretmanager.googleapis.com"
  disable_on_destroy = false
}

# ─── Artifact Registry ────────────────────────────────────────────────────────

resource "google_artifact_registry_repository" "marketplace" {
  location      = var.region
  repository_id = "agentic-marketplace"
  description   = "Agentic Marketplace container images"
  format        = "DOCKER"

  depends_on = [google_project_service.artifact_registry]
}

locals {
  image_uri = "${var.region}-docker.pkg.dev/${var.project_id}/agentic-marketplace/marketplace:${var.image_tag}"
}

# ─── Secrets ─────────────────────────────────────────────────────────────────

resource "google_secret_manager_secret" "google_ai_key" {
  secret_id = "google-ai-key"

  replication {
    auto {}
  }

  depends_on = [google_project_service.secret_manager]
}

resource "google_secret_manager_secret_version" "google_ai_key" {
  secret      = google_secret_manager_secret.google_ai_key.id
  secret_data = var.google_ai_key
}

# ─── Service Account ──────────────────────────────────────────────────────────

resource "google_service_account" "marketplace_sa" {
  account_id   = "agentic-marketplace-sa"
  display_name = "Agentic Marketplace Service Account"
}

resource "google_secret_manager_secret_iam_member" "sa_secret_access" {
  secret_id = google_secret_manager_secret.google_ai_key.id
  role      = "roles/secretmanager.secretAccessor"
  member    = "serviceAccount:${google_service_account.marketplace_sa.email}"
}

# ─── Cloud Run: Next.js App ───────────────────────────────────────────────────

resource "google_cloud_run_v2_service" "marketplace" {
  name     = "agentic-marketplace"
  location = var.region

  template {
    service_account = google_service_account.marketplace_sa.email

    scaling {
      min_instance_count = var.min_instances
      max_instance_count = var.max_instances
    }

    containers {
      image = local.image_uri

      resources {
        limits = {
          memory = var.memory
          cpu    = var.cpu
        }
        cpu_idle          = true
        startup_cpu_boost = true
      }

      env {
        name  = "NODE_ENV"
        value = "production"
      }

      env {
        name  = "PORT"
        value = "8080"
      }

      env {
        name  = "MCP_SERVER_URL"
        value = "http://localhost:3001"
      }

      env {
        name  = "GEMINI_MODEL"
        value = var.gemini_model
      }

      env {
        name = "GOOGLE_AI_KEY"
        value_source {
          secret_key_ref {
            secret  = google_secret_manager_secret.google_ai_key.secret_id
            version = "latest"
          }
        }
      }

      ports {
        container_port = 8080
      }

      liveness_probe {
        http_get {
          path = "/api/health"
        }
        initial_delay_seconds = 10
        period_seconds        = 30
      }
    }
  }

  depends_on = [google_project_service.run]
}

# ─── Cloud Run: MCP Server (marketplace tools) ────────────────────────────────

resource "google_cloud_run_v2_service" "mcp_server" {
  name     = "agentic-marketplace-mcp"
  location = var.region

  template {
    service_account = google_service_account.marketplace_sa.email

    scaling {
      min_instance_count = var.min_instances
      max_instance_count = 2
    }

    containers {
      image = local.image_uri

      command = ["node"]
      args    = ["-e", "require('./mcp/marketplace-server.ts')"]

      resources {
        limits = {
          memory = "512Mi"
          cpu    = "1"
        }
        cpu_idle = true
      }

      env {
        name  = "NODE_ENV"
        value = "production"
      }

      env {
        name  = "PORT"
        value = "3001"
      }

      ports {
        container_port = 3001
      }
    }
  }

  depends_on = [google_project_service.run]
}

# ─── Allow unauthenticated access ────────────────────────────────────────────

resource "google_cloud_run_v2_service_iam_member" "marketplace_public" {
  project  = var.project_id
  location = var.region
  name     = google_cloud_run_v2_service.marketplace.name
  role     = "roles/run.invoker"
  member   = "allUsers"
}
