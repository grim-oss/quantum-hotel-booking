# storage.tf
# ==========
# S3 Bucket for AI Models
resource "aws_s3_bucket" "ai_models" {
  bucket = "${local.name}-ai-models-${random_string.suffix.result}"
  
  tags = merge(local.tags, {
    Name        = "${local.name}-ai-models"
    StorageType = "ai-models"
  })
}

resource "aws_s3_bucket_versioning" "ai_models" {
  bucket = aws_s3_bucket.ai_models.id
  
  versioning_configuration {
    status = "Enabled"
  }
}

resource "aws_s3_bucket_server_side_encryption_configuration" "ai_models" {
  bucket = aws_s3_bucket.ai_models.id
  
  rule {
    apply_server_side_encryption_by_default {
      kms_master_key_id = aws_kms_key.s3.arn
      sse_algorithm     = "aws:kms"
    }
  }
}

resource "aws_s3_bucket_lifecycle_configuration" "ai_models" {
  bucket = aws_s3_bucket.ai_models.id
  
  rule {
    id     = "transition-to-glacier"
    status = "Enabled"
    
    transition {
      days          = 90
      storage_class = "GLACIER"
    }
    
    expiration {
      days = 365
    }
  }
}

# S3 Bucket for Quantum State Storage
resource "aws_s3_bucket" "quantum_states" {
  bucket = "${local.name}-quantum-states-${random_string.suffix.result}"
  
  tags = merge(local.tags, {
    Name        = "${local.name}-quantum-states"
    StorageType = "quantum-states"
  })
}

resource "aws_s3_bucket_versioning" "quantum_states" {
  bucket = aws_s3_bucket.quantum_states.id
  
  versioning_configuration {
    status = "Enabled"
  }
}

# EFS for shared quantum computation storage
resource "aws_efs_file_system" "quantum_compute" {
  creation_token = "${local.name}-quantum-compute"
  
  performance_mode = "maxIO"
  throughput_mode  = "provisioned"
  provisioned_throughput_in_mibps = 100
  
  encrypted = true
  kms_key_id = aws_kms_key.efs.arn
  
  lifecycle_policy {
    transition_to_ia = "AFTER_30_DAYS"
  }
  
  tags = merge(local.tags, {
    Name = "${local.name}-quantum-compute"
  })
}

resource "aws_efs_mount_target" "quantum_compute" {
  for_each = toset(module.vpc.private_subnets)
  
  file_system_id  = aws_efs_file_system.quantum_compute.id
  subnet_id       = each.value
  security_groups = [aws_security_group.efs.id]
}

# EBS Volumes for quantum database
resource "aws_ebs_volume" "quantum_data" {
  count = var.quantum_nodes
  
  availability_zone = element(local.azs, count.index)
  size              = 500
  type              = "gp3"
  encrypted         = true
  kms_key_id        = aws_kms_key.ebs.arn
  
  tags = merge(local.tags, {
    Name = "${local.name}-quantum-data-${count.index}"
  })
}

# KMS keys for storage encryption
resource "aws_kms_key" "s3" {
  description             = "KMS key for S3 encryption"
  deletion_window_in_days = 30
  enable_key_rotation     = true
  
  tags = local.tags
}

resource "aws_kms_key" "efs" {
  description             = "KMS key for EFS encryption"
  deletion_window_in_days = 30
  enable_key_rotation     = true
  
  tags = local.tags
}

resource "aws_kms_key" "ebs" {
  description             = "KMS key for EBS encryption"
  deletion_window_in_days = 30
  enable_key_rotation     = true
  
  tags = local.tags
}

# Random suffix for bucket names
resource "random_string" "suffix" {
  length  = 8
  special = false
  upper   = false
}