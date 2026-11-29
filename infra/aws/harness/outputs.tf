output "agent" {
  description = "Server-side integration settings; invocation requires an OAuth access token."
  value = {
    account_id       = data.aws_caller_identity.current.account_id
    region           = var.aws_region
    model_id         = var.model_id
    model_api_format = "chat_completions"
    harness_id       = aws_bedrockagentcore_harness.this.harness_id
    harness_arn      = aws_bedrockagentcore_harness.this.arn
    runtime_id       = local.runtime_id
    invoke_url       = "https://bedrock-agentcore.${var.aws_region}.amazonaws.com/harnesses/invoke?harnessArn=${urlencode(aws_bedrockagentcore_harness.this.arn)}"
    authentication   = "OAUTH_JWT"
    log_group        = aws_cloudwatch_log_group.runtime.name
    project_tag      = "Project=mobywatelai"
    max_iterations   = var.max_iterations
    tokens_per_call  = var.max_output_tokens_per_call
    tokens_per_turn  = var.max_output_tokens_per_turn
    timeout_seconds  = var.timeout_seconds
  }
}

output "caller_policy_json" {
  description = "Reference policy for the previous IAM variant only; the active OAuth authorizer does not accept SigV4."
  value       = data.aws_iam_policy_document.invoker.json
}
