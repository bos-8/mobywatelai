terraform {
  required_version = ">= 1.9.0, < 2.0.0"

  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "6.74.0"
    }
  }

  # Independent from the future Lightsail root. Keep this ignored local state.
  backend "local" {
    path = "terraform.tfstate"
  }
}
