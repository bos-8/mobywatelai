resource "aws_bedrockagentcore_harness" "this" {
  harness_name       = local.name
  execution_role_arn = aws_iam_role.execution.arn
  allowed_tools      = [for tool in local.tools : "@${tool.name}"]
  max_iterations     = var.max_iterations
  max_tokens         = var.max_output_tokens_per_turn
  timeout_seconds    = var.timeout_seconds
  tags               = local.tags

  authorizer_configuration {
    custom_jwt_authorizer {
      discovery_url   = "https://cognito-idp.${var.aws_region}.amazonaws.com/${aws_cognito_user_pool.harness.id}/.well-known/openid-configuration"
      allowed_clients = [aws_cognito_user_pool_client.harness.id]
      allowed_scopes  = ["${aws_cognito_resource_server.harness.identifier}/invoke"]
    }
  }

  model {
    bedrock_model_config {
      model_id    = var.model_id
      api_format  = "chat_completions"
      max_tokens  = var.max_output_tokens_per_call
      temperature = 0.2
    }
  }

  system_prompt {
    text = file("${path.module}/config/system-prompt.pl.txt")
  }

  # Session conversation context remains; no cross-session managed memory.
  memory {
    disabled {}
  }

  truncation {
    strategy = "sliding_window"
    config {
      sliding_window {
        messages_count = 20
      }
    }
  }

  dynamic "tool" {
    for_each = { for tool in local.tools : tool.name => tool }
    content {
      type = "inline_function"
      name = tool.value.name
      config {
        inline_function {
          description  = tool.value.description
          input_schema = jsonencode(tool.value.inputSchema)
        }
      }
    }
  }

  timeouts {
    create = "30m"
    update = "30m"
    delete = "30m"
  }

  depends_on = [aws_iam_role_policy.execution]
}

# AgentCore provisions the Runtime; capture its actual log name instead of
# deleting log groups by tags or touching unrelated workloads.
resource "aws_cloudwatch_log_group" "runtime" {
  name              = "${local.log_group_prefix}${local.runtime_id}-DEFAULT"
  retention_in_days = var.log_retention_days
  skip_destroy      = false
  tags              = local.tags
}
