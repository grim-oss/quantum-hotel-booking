# backend.tf
# ==========
terraform {
  backend "s3" {
    bucket         = "quantum-hotel-terraform-state"
    key            = "infrastructure/terraform.tfstate"
    region         = "us-east-1"
    encrypt        = true
    dynamodb_table = "quantum-hotel-terraform-locks"
  }
}

# Data sources
data "aws_caller_identity" "current" {}

data "aws_region" "current" {}