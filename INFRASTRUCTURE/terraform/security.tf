# security.tf
# ===========
# IAM Roles for Quantum Services
resource "aws_iam_role" "quantum_core" {
  name = "${local.name}-quantum-core"
  
  assume_role_policy = jsonencode({
    Version = "2012-10-17"
    Statement = [
      {
        Action = "sts:AssumeRole"
        Effect = "Allow"
        Principal = {
          Service = "ec2.amazonaws.com"
        }
      },
      {
        Action = "sts:AssumeRoleWithWebIdentity"
        Effect = "Allow"
        Principal = {
          Federated = module.eks.oidc_provider_arn
        }
        Condition = {
          StringEquals = {
            "${module.eks.oidc_provider}:sub" = "system:serviceaccount:quantum-core:quantum-core-sa"
          }
        }
      }
    ]
  })
  
  tags = local.tags
}

resource "aws_iam_role_policy_attachment" "quantum_s3" {
  role       = aws_iam_role.quantum_core.name
  policy_arn = aws_iam_policy.quantum_s3_access.arn
}

resource "aws_iam_policy" "quantum_s3_access" {
  name        = "${local.name}-quantum-s3-access"
  description = "S3 access policy for quantum services"
  
  policy = jsonencode({
    Version = "2012-10-17"
    Statement = [
      {
        Effect = "Allow"
        Action = [
          "s3:GetObject",
          "s3:PutObject",
          "s3:ListBucket",
          "s3:DeleteObject"
        ]
        Resource = [
          aws_s3_bucket.ai_models.arn,
          "${aws_s3_bucket.ai_models.arn}/*",
          aws_s3_bucket.quantum_states.arn,
          "${aws_s3_bucket.quantum_states.arn}/*"
        ]
      }
    ]
  })
}

# Security Groups
resource "aws_security_group" "quantum_core" {
  name        = "${local.name}-quantum-core"
  description = "Security group for quantum core nodes"
  vpc_id      = module.vpc.vpc_id
  
  tags = merge(local.tags, {
    Name = "${local.name}-quantum-core"
  })
}

resource "aws_security_group_rule" "quantum_core_ingress" {
  type              = "ingress"
  from_port         = 9100
  to_port           = 9101
  protocol          = "tcp"
  cidr_blocks       = [module.vpc.vpc_cidr_block]
  security_group_id = aws_security_group.quantum_core.id
}

resource "aws_security_group" "ai_services" {
  name        = "${local.name}-ai-services"
  description = "Security group for AI services"
  vpc_id      = module.vpc.vpc_id
  
  tags = merge(local.tags, {
    Name = "${local.name}-ai-services"
  })
}

resource "aws_security_group" "blockchain" {
  name        = "${local.name}-blockchain"
  description = "Security group for blockchain nodes"
  vpc_id      = module.vpc.vpc_id
  
  tags = merge(local.tags, {
    Name = "${local.name}-blockchain"
  })
}

resource "aws_security_group" "spatial" {
  name        = "${local.name}-spatial"
  description = "Security group for spatial/IoT services"
  vpc_id      = module.vpc.vpc_id
  
  tags = merge(local.tags, {
    Name = "${local.name}-spatial"
  })
}

resource "aws_security_group" "alb" {
  name        = "${local.name}-alb"
  description = "Security group for ALB"
  vpc_id      = module.vpc.vpc_id
  
  tags = merge(local.tags, {
    Name = "${local.name}-alb"
  })
}

resource "aws_security_group" "vpc_endpoints" {
  name        = "${local.name}-vpc-endpoints"
  description = "Security group for VPC endpoints"
  vpc_id      = module.vpc.vpc_id
  
  tags = merge(local.tags, {
    Name = "${local.name}-vpc-endpoints"
  })
}

resource "aws_security_group" "quantum_cache" {
  name        = "${local.name}-quantum-cache"
  description = "Security group for quantum cache"
  vpc_id      = module.vpc.vpc_id
  
  tags = merge(local.tags, {
    Name = "${local.name}-quantum-cache"
  })
}

resource "aws_security_group" "efs" {
  name        = "${local.name}-efs"
  description = "Security group for EFS"
  vpc_id      = module.vpc.vpc_id
  
  tags = merge(local.tags, {
    Name = "${local.name}-efs"
  })
}

# KMS Policy for database encryption
data "aws_iam_policy_document" "kms_database" {
  statement {
    sid    = "Enable IAM User Permissions"
    effect = "Allow"
    principals {
      type        = "AWS"
      identifiers = ["arn:aws:iam::${data.aws_caller_identity.current.account_id}:root"]
    }
    actions   = ["kms:*"]
    resources = ["*"]
  }
  
  statement {
    sid    = "Allow Aurora to use KMS key"
    effect = "Allow"
    principals {
      type        = "Service"
      identifiers = ["rds.amazonaws.com"]
    }
    actions = [
      "kms:Encrypt",
      "kms:Decrypt",
      "kms:ReEncrypt*",
      "kms:GenerateDataKey*",
      "kms:DescribeKey"
    ]
    resources = ["*"]
  }
}