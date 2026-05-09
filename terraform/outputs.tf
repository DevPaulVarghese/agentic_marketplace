output "marketplace_url" {
  description = "Public URL of the deployed marketplace"
  value       = google_cloud_run_v2_service.marketplace.uri
}

output "mcp_server_url" {
  description = "URL of the MCP server"
  value       = google_cloud_run_v2_service.mcp_server.uri
}

output "image_registry" {
  description = "Artifact Registry URI for pushing images"
  value       = "${var.region}-docker.pkg.dev/${var.project_id}/agentic-marketplace"
}

output "service_account_email" {
  description = "Service account email for CI/CD"
  value       = google_service_account.marketplace_sa.email
}

output "deploy_command" {
  description = "Docker push + deploy command"
  value       = <<-EOT
    # Build and push image:
    docker build -t ${var.region}-docker.pkg.dev/${var.project_id}/agentic-marketplace/marketplace:${var.image_tag} .
    docker push ${var.region}-docker.pkg.dev/${var.project_id}/agentic-marketplace/marketplace:${var.image_tag}

    # Update Cloud Run:
    gcloud run services update agentic-marketplace --region=${var.region} --image=${var.region}-docker.pkg.dev/${var.project_id}/agentic-marketplace/marketplace:${var.image_tag}
  EOT
}
