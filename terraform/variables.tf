variable "project_id" {
  description = "GCP project ID"
  type        = string
}

variable "region" {
  description = "GCP region for Cloud Run services"
  type        = string
  default     = "us-central1"
}

variable "billing_account" {
  description = "GCP billing account ID"
  type        = string
  default     = "018912-04FE70-E6B83A"
}

variable "image_tag" {
  description = "Docker image tag to deploy"
  type        = string
  default     = "latest"
}

variable "google_ai_key" {
  description = "Google AI Studio (Gemini) API key (sensitive)"
  type        = string
  sensitive   = true
}

variable "gemini_model" {
  description = "Gemini model name to use"
  type        = string
  default     = "gemini-2.5-flash"
}

variable "min_instances" {
  description = "Minimum number of Cloud Run instances (0 = scale to zero)"
  type        = number
  default     = 0
}

variable "max_instances" {
  description = "Maximum number of Cloud Run instances"
  type        = number
  default     = 3
}

variable "memory" {
  description = "Memory allocation per instance"
  type        = string
  default     = "1Gi"
}

variable "cpu" {
  description = "CPU allocation per instance"
  type        = string
  default     = "1"
}
