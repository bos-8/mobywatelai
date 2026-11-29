variable "aws_profile" {
  description = "Optional explicit AWS profile. The lifecycle helper forwards the same profile used for its STS preflight."
  type        = string
  default     = null
}

variable "aws_account_id" {
  description = "Expected target AWS account. The provider refuses any other account."
  type        = string
  validation {
    condition     = can(regex("^[0-9]{12}$", var.aws_account_id))
    error_message = "Set the 12-digit AWS account ID in terraform.tfvars (never credentials)."
  }
}

variable "aws_region" {
  description = "This root is intentionally restricted to Frankfurt."
  type        = string
  default     = "eu-central-1"
  validation {
    condition     = var.aws_region == "eu-central-1"
    error_message = "The shared agent must stay in eu-central-1 (Frankfurt)."
  }
}

variable "model_id" {
  description = "Bedrock Mantle Qwen model ID; verify Frankfurt availability before changing."
  type        = string
  default     = "qwen.qwen3-next-80b-a3b-instruct"
  validation {
    condition     = startswith(var.model_id, "qwen.") && !strcontains(var.model_id, "*")
    error_message = "Use a concrete Qwen model ID, without wildcard permissions."
  }
}

variable "max_output_tokens_per_call" {
  description = "Maximum generated tokens per model call, not the account TPM quota."
  type        = number
  default     = 1000
  validation {
    condition     = var.max_output_tokens_per_call >= 128 && var.max_output_tokens_per_call <= 8192 && floor(var.max_output_tokens_per_call) == var.max_output_tokens_per_call
    error_message = "Use an integer from 128 through 8192."
  }
}

variable "max_output_tokens_per_turn" {
  description = "Harness output-token budget across all model calls in one invocation."
  type        = number
  default     = 4000
  validation {
    condition     = var.max_output_tokens_per_turn >= var.max_output_tokens_per_call && var.max_output_tokens_per_turn <= 16000 && floor(var.max_output_tokens_per_turn) == var.max_output_tokens_per_turn
    error_message = "Use an integer at least as large as the per-call limit and at most 16000."
  }
}

variable "max_iterations" {
  description = "Maximum agent-loop iterations per invocation."
  type        = number
  default     = 4
  validation {
    condition     = var.max_iterations >= 1 && var.max_iterations <= 10 && floor(var.max_iterations) == var.max_iterations
    error_message = "Use an integer from 1 through 10."
  }
}

variable "timeout_seconds" {
  description = "Execution timeout, independently of browser/HTTP timeouts."
  type        = number
  default     = 30
  validation {
    condition     = var.timeout_seconds >= 10 && var.timeout_seconds <= 120 && floor(var.timeout_seconds) == var.timeout_seconds
    error_message = "Use an integer from 10 through 120."
  }
}

variable "log_retention_days" {
  description = "CloudWatch retention; destroy also removes the Terraform-owned log group."
  type        = number
  default     = 7
  validation {
    condition     = contains([1, 3, 5, 7, 14, 30], var.log_retention_days)
    error_message = "Allowed retention: 1, 3, 5, 7, 14 or 30 days."
  }
}

variable "additional_tags" {
  description = "Optional tags. Required project/layer/management tags cannot be overridden."
  type        = map(string)
  default     = {}
}
