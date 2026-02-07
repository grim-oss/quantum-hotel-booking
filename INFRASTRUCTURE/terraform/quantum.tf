# quantum.tf
# ==========
# Quantum-specific resources

# Quantum Simulator Service
resource "aws_service_discovery_service" "quantum_simulator" {
  name = "quantum-simulator"
  
  dns_config {
    namespace_id = aws_service_discovery_private_dns_namespace.quantum.id
    
    dns_records {
      ttl  = 10
      type = "A"
    }
    
    routing_policy = "MULTIVALUE"
  }
  
  health_check_custom_config {
    failure_threshold = 1
  }
  
  tags = local.tags
}

resource "aws_service_discovery_private_dns_namespace" "quantum" {
  name        = "quantum.${aws_route53_zone.quantum.name}"
  description = "Quantum service discovery namespace"
  vpc         = module.vpc.vpc_id
  
  tags = local.tags
}

# Quantum Key Management
resource "aws_kms_key" "quantum_keys" {
  description             = "KMS key for quantum key management"
  deletion_window_in_days = 30
  enable_key_rotation     = true
  key_usage              = "ENCRYPT_DECRYPT"
  customer_master_key_spec = "RSA_4096"
  
  policy = data.aws_iam_policy_document.quantum_kms.json
  
  tags = merge(local.tags, {
    Quantum = "enabled"
  })
}

data "aws_iam_policy_document" "quantum_kms" {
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
    sid    = "Allow quantum services to use KMS key"
    effect = "Allow"
    principals {
      type        = "AWS"
      identifiers = [aws_iam_role.quantum_core.arn]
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

# Quantum Entanglement Network Configuration
resource "aws_networkmanager_site" "quantum_site" {
  global_network_id = aws_networkmanager_global_network.quantum.id
  description       = "Quantum Hotel Booking Site"
  
  location {
    address   = "Quantum Computing Center"
    latitude  = "37.7749"
    longitude = "-122.4194"
  }
  
  tags = local.tags
}

resource "aws_networkmanager_global_network" "quantum" {
  description = "Global network for quantum entanglement"
  
  tags = local.tags
}

# Quantum Compute Resources
resource "aws_batch_compute_environment" "quantum_compute" {
  compute_environment_name = "${local.name}-quantum-compute"
  
  compute_resources {
    instance_role = aws_iam_role.quantum_batch_instance.arn
    instance_type = [var.quantum_instance_type]
    
    max_vcpus = 256
    min_vcpus = 8
    
    security_group_ids = [aws_security_group.quantum_core.id]
    subnets           = module.vpc.private_subnets
    
    type = "EC2"
  }
  
  service_role = aws_iam_role.quantum_batch_service.arn
  type         = "MANAGED"
  
  tags = local.tags
}

resource "aws_batch_job_queue" "quantum_jobs" {
  name     = "${local.name}-quantum-jobs"
  state    = "ENABLED"
  priority = 100
  
  compute_environments = [aws_batch_compute_environment.quantum_compute.arn]
  
  tags = local.tags
}

# IAM roles for quantum batch computing
resource "aws_iam_role" "quantum_batch_service" {
  name = "${local.name}-batch-service"
  
  assume_role_policy = jsonencode({
    Version = "2012-10-17"
    Statement = [
      {
        Action = "sts:AssumeRole"
        Effect = "Allow"
        Principal = {
          Service = "batch.amazonaws.com"
        }
      }
    ]
  })
  
  tags = local.tags
}

resource "aws_iam_role" "quantum_batch_instance" {
  name = "${local.name}-batch-instance"
  
  assume_role_policy = jsonencode({
    Version = "2012-10-17"
    Statement = [
      {
        Action = "sts:AssumeRole"
        Effect = "Allow"
        Principal = {
          Service = "ec2.amazonaws.com"
        }
      }
    ]
  })
  
  tags = local.tags
}