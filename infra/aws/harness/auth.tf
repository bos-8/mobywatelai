# Backend-to-backend authentication only. No end-user accounts or browser secrets.
resource "aws_cognito_user_pool" "harness" {
  name                = "mobywatelai-harness-auth"
  user_pool_tier      = "LITE"
  deletion_protection = "INACTIVE"
  tags                = local.tags

  admin_create_user_config {
    allow_admin_create_user_only = true
  }
}

resource "aws_cognito_user_pool_domain" "harness" {
  domain       = "mobywatelai-${var.aws_account_id}"
  user_pool_id = aws_cognito_user_pool.harness.id
}

resource "aws_cognito_resource_server" "harness" {
  identifier   = "mobywatelai"
  name         = "mObywatel.ai Harness"
  user_pool_id = aws_cognito_user_pool.harness.id

  scope {
    scope_name        = "invoke"
    scope_description = "Invoke the shared application Harness from its backend"
  }
}

resource "aws_cognito_user_pool_client" "harness" {
  name                                 = "mobywatelai-server"
  user_pool_id                         = aws_cognito_user_pool.harness.id
  generate_secret                      = true
  allowed_oauth_flows_user_pool_client = true
  allowed_oauth_flows                  = ["client_credentials"]
  allowed_oauth_scopes                 = ["${aws_cognito_resource_server.harness.identifier}/invoke"]
  access_token_validity                = 1
  enable_token_revocation              = true

  token_validity_units {
    access_token = "hours"
  }
}

output "oauth" {
  description = "Server-only OAuth configuration. The client secret is sensitive and must never enter browser bundles or Docker images."
  sensitive   = true
  value = {
    token_url     = "https://${aws_cognito_user_pool_domain.harness.domain}.auth.${var.aws_region}.amazoncognito.com/oauth2/token"
    client_id     = aws_cognito_user_pool_client.harness.id
    client_secret = aws_cognito_user_pool_client.harness.client_secret
    scope         = "${aws_cognito_resource_server.harness.identifier}/invoke"
  }
}
