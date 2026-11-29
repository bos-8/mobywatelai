data "aws_iam_policy_document" "trust" {
  statement {
    actions = ["sts:AssumeRole"]
    principals {
      type        = "Service"
      identifiers = ["bedrock-agentcore.amazonaws.com"]
    }
    condition {
      test     = "StringEquals"
      variable = "aws:SourceAccount"
      values   = [var.aws_account_id]
    }
    condition {
      test     = "ArnLike"
      variable = "aws:SourceArn"
      values   = ["${local.account_arn_prefix}:bedrock-agentcore:${var.aws_region}:${var.aws_account_id}:*"]
    }
  }
}

resource "aws_iam_role" "execution" {
  name               = "mobywatelai-agent-execution"
  description        = "Shared Frankfurt Harness; no administrative or registry mutation permissions."
  assume_role_policy = data.aws_iam_policy_document.trust.json
  tags               = local.tags
}

data "aws_iam_policy_document" "execution" {
  statement {
    sid       = "QwenMantleInference"
    actions   = ["bedrock-mantle:CreateInference"]
    resources = ["${local.account_arn_prefix}:bedrock-mantle:${var.aws_region}:${var.aws_account_id}:project/*"]
    condition {
      test     = "StringEquals"
      variable = "bedrock-mantle:Model"
      values   = [var.model_id]
    }
  }
  statement {
    sid       = "MantleBearerToken"
    actions   = ["bedrock-mantle:CallWithBearerToken"]
    resources = ["*"] # Permission-only action; AWS does not support resource scoping.
  }
  statement {
    sid       = "ManagedPublicImageToken"
    actions   = ["ecr-public:GetAuthorizationToken"]
    resources = ["*"] # This action has no resource-level authorization.
  }
  statement {
    sid       = "ManagedPublicImageBearerToken"
    actions   = ["sts:GetServiceBearerToken"]
    resources = ["*"]
    condition {
      test     = "StringEquals"
      variable = "sts:AWSServiceName"
      values   = ["ecr-public.amazonaws.com"]
    }
  }
  statement {
    sid       = "RuntimeLogs"
    actions   = ["logs:DescribeLogStreams", "logs:CreateLogStream", "logs:PutLogEvents"]
    resources = ["${local.account_arn_prefix}:logs:${var.aws_region}:${var.aws_account_id}:log-group:${local.log_group_prefix}*"]
  }
  statement {
    sid       = "DiscoverLogGroups"
    actions   = ["logs:DescribeLogGroups"]
    resources = ["${local.account_arn_prefix}:logs:${var.aws_region}:${var.aws_account_id}:log-group:*"]
  }
  statement {
    sid       = "RuntimeTracing"
    actions   = ["xray:PutTraceSegments", "xray:PutTelemetryRecords", "xray:GetSamplingRules", "xray:GetSamplingTargets"]
    resources = ["*"]
  }
  statement {
    sid       = "RuntimeMetrics"
    actions   = ["cloudwatch:PutMetricData"]
    resources = ["*"]
    condition {
      test     = "StringEquals"
      variable = "cloudwatch:namespace"
      values   = ["bedrock-agentcore"]
    }
  }
}

# Inline role policies cannot be tagged; ownership is by named role and state.
resource "aws_iam_role_policy" "execution" {
  name   = "mobywatelai-agent-execution"
  role   = aws_iam_role.execution.id
  policy = data.aws_iam_policy_document.execution.json
}

# An attachable document, NOT a new IAM user or a long-lived access key.
data "aws_iam_policy_document" "invoker" {
  statement {
    actions   = ["bedrock-agentcore:InvokeHarness", "bedrock-agentcore:InvokeAgentRuntime"]
    resources = [aws_bedrockagentcore_harness.this.arn]
  }
}
