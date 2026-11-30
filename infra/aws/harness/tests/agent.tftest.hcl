mock_provider "aws" {
  mock_data "aws_iam_policy_document" {
    defaults = { json = "{\"Version\":\"2012-10-17\",\"Statement\":[]}" }
  }
  mock_data "aws_caller_identity" {
    defaults = {
      account_id = "123456789012"
      arn        = "arn:aws:iam::123456789012:role/terraform-test"
      user_id    = "terraform-test"
    }
  }
  mock_data "aws_partition" {
    defaults = { partition = "aws" }
  }
  mock_resource "aws_iam_role" {
    defaults = {
      arn = "arn:aws:iam::123456789012:role/mobywatelai-agent-execution"
      id  = "mobywatelai-agent-execution"
    }
  }
  mock_resource "aws_bedrockagentcore_harness" {
    defaults = {
      arn        = "arn:aws:bedrock-agentcore:eu-central-1:123456789012:harness/mobywatelai_agent-Ab12345678"
      harness_id = "mobywatelai_agent-Ab12345678"
      environment_actual = [{
        agentcore_runtime_environment = [{
          agent_runtime_id = "harness_mobywatelai_agent-Ab12345678"
        }]
      }]
    }
  }
}

variables {
  aws_account_id = "123456789012"
}

run "bounded_frankfurt_agent" {
  command = apply # Mock provider only; no AWS calls or paid resources.

  assert {
    condition     = output.agent.region == "eu-central-1" && output.agent.model_api_format == "chat_completions"
    error_message = "The selected Qwen must use Frankfurt Mantle, not implicit Converse/global routing."
  }
  assert {
    condition     = toset(aws_bedrockagentcore_harness.this.allowed_tools) == toset(["@read_pesel_reservation_status", "@prepare_pesel_reservation", "@read_my_documents", "@read_citizen_check", "@read_health_card", "@prepare_preferences", "@prepare_document_restriction", "@prepare_report", "@search_app", "@offer_choices", "@read_calendar_deadlines", "@read_driver_documents", "@read_emergency_access", "@read_app_guide", "@read_app_settings", "@show_app_setting", "@read_app_context", "@show_context_action", "@prepare_reminder"])
    error_message = "Only explicit read/prepare tools are allowed; no shell or automatic mutation."
  }
  assert {
    condition     = length(aws_bedrockagentcore_harness.this.memory[0].disabled) == 1
    error_message = "Do not silently provision persistent managed memory."
  }
  assert {
    condition     = aws_bedrockagentcore_harness.this.max_tokens == 4000 && aws_bedrockagentcore_harness.this.max_iterations == 4 && aws_bedrockagentcore_harness.this.timeout_seconds == 30
    error_message = "Explicit token, iteration and time budgets are required."
  }
  assert {
    condition     = aws_cloudwatch_log_group.runtime.name == "/aws/bedrock-agentcore/runtimes/harness_mobywatelai_agent-Ab12345678-DEFAULT" && !aws_cloudwatch_log_group.runtime.skip_destroy
    error_message = "The managed Runtime log group must be in state and deletable by destroy."
  }
  assert {
    condition     = alltrue([for tool in local.tools : tool.inputSchema.additionalProperties == false && !contains(keys(tool.inputSchema.properties), "personaId") && !contains(keys(tool.inputSchema.properties), "pesel")])
    error_message = "The model must not supply another person's ID or arbitrary arguments."
  }
  assert {
    condition = length([for statement in data.aws_iam_policy_document.execution.statement : statement
      if statement.sid == "MantleBearerToken" && toset(statement.actions) == toset(["bedrock-mantle:CallWithBearerToken"]) && toset(statement.resources) == toset(["*"])
    ]) == 1
    error_message = "Mantle chat_completions requires the permission-only bearer-token action in addition to model-scoped CreateInference."
  }
  assert {
    condition     = length([for statement in data.aws_iam_policy_document.execution.statement : statement if statement.sid == "QwenMantleInference"]) == 1
    error_message = "Exactly one model invocation statement is required."
  }
  assert {
    condition = alltrue([
      for statement in data.aws_iam_policy_document.execution.statement :
      toset(statement.actions) == toset(["bedrock-mantle:CreateInference"]) &&
      toset(statement.resources) == toset(["arn:aws:bedrock-mantle:eu-central-1:123456789012:project/*"]) &&
      anytrue([for condition in statement.condition : condition.variable == "bedrock-mantle:Model" && toset(condition.values) == toset([var.model_id])])
      if statement.sid == "QwenMantleInference"
    ])
    error_message = "Inference permissions must be scoped to Frankfurt, this account and the chosen Qwen model."
  }
}

run "reserved_project_tags" {
  command = plan
  variables {
    additional_tags = { Project = "other", Layer = "other", ManagedBy = "other", Owner = "team" }
  }
  assert {
    condition     = local.tags.Project == "mobywatelai" && local.tags.Layer == "agent" && local.tags.ManagedBy == "Terraform" && local.tags.Owner == "team"
    error_message = "Ownership tags must survive additional tag overrides."
  }
}

run "server_only_oauth" {
  command = plan
  assert {
    condition = (
      aws_cognito_user_pool.harness.admin_create_user_config[0].allow_admin_create_user_only &&
      aws_cognito_user_pool_client.harness.generate_secret &&
      toset(aws_cognito_user_pool_client.harness.allowed_oauth_flows) == toset(["client_credentials"]) &&
      toset(aws_bedrockagentcore_harness.this.authorizer_configuration[0].custom_jwt_authorizer[0].allowed_scopes) == toset(["mobywatelai/invoke"])
    )
    error_message = "Only the confidential M2M backend client with the invoke scope may call the Harness."
  }
}

run "reject_other_region" {
  command = plan
  variables { aws_region = "eu-west-1" }
  expect_failures = [var.aws_region]
}

run "reject_invalid_account" {
  command = plan
  variables { aws_account_id = "wrong-account" }
  expect_failures = [var.aws_account_id]
}

run "reject_wildcard_model" {
  command = plan
  variables { model_id = "qwen.*" }
  expect_failures = [var.model_id]
}

run "reject_unbounded_turn" {
  command = plan
  variables { max_output_tokens_per_turn = 100000 }
  expect_failures = [var.max_output_tokens_per_turn]
}
