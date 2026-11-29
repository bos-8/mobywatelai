provider "aws" {
  profile             = var.aws_profile
  region              = var.aws_region
  allowed_account_ids = [var.aws_account_id]

  default_tags {
    tags = local.tags
  }
}

data "aws_caller_identity" "current" {}
data "aws_partition" "current" {}

locals {
  name = "mobywatelai_agent"
  tags = merge(var.additional_tags, {
    Project     = "mobywatelai"
    Layer       = "agent"
    Environment = "shared"
    ManagedBy   = "Terraform"
  })
  account_arn_prefix = "arn:${data.aws_partition.current.partition}"
  log_group_prefix   = "/aws/bedrock-agentcore/runtimes/"
  runtime_id         = aws_bedrockagentcore_harness.this.environment_actual[0].agentcore_runtime_environment[0].agent_runtime_id
  tools              = jsondecode(file("${path.module}/config/tools.json"))
}
