# database.tf
# ===========
# Post-Quantum Database (Aurora PostgreSQL)
module "aurora_postgresql" {
  source  = "terraform-aws-modules/rds-aurora/aws"
  version = "~> 8.0"
  
  name           = "${local.name}-post-quantum"
  engine         = "aurora-postgresql"
  engine_version = "15.3"
  engine_mode    = "provisioned"
  
  # Quantum database instance classes
  instance_class = "db.r6g.2xlarge"
  instances = {
    1 = {
      instance_class = "db.r6g.2xlarge"
    }
    2 = {
      instance_class = "db.r6g.2xlarge"
      promotion_tier = 1
    }
  }
  
  # Quantum security settings
  storage_encrypted   = true
  kms_key_id          = aws_kms_key.database.arn
  master_username     = "quantum_admin"
  master_password     = random_password.database.result
  manage_master_user_password = false
  
  # Network configuration
  vpc_id               = module.vpc.vpc_id
  db_subnet_group_name = module.vpc.database_subnet_group_name
  security_group_rules = {
    vpc_ingress = {
      cidr_blocks = [module.vpc.vpc_cidr_block]
    }
  }
  
  # Performance settings for quantum workloads
  performance_insights_enabled = true
  monitoring_interval          = 60
  
  # Quantum extensions
  parameters = [
    {
      name  = "shared_preload_libraries"
      value = "pg_stat_statements,auto_explain,pgaudit,pg_cron,pg_partman"
    },
    {
      name  = "max_connections"
      value = "1000"
    },
    {
      name  = "work_mem"
      value = "32MB"
    },
    {
      name  = "maintenance_work_mem"
      value = "256MB"
    }
  ]
  
  tags = local.tags
}

# Quantum Cache (ElastiCache for Redis with quantum extensions)
resource "aws_elasticache_cluster" "quantum_cache" {
  cluster_id           = "${local.name}-quantum-cache"
  engine              = "redis"
  node_type           = "cache.r6g.2xlarge"
  num_cache_nodes     = 3
  parameter_group_name = "default.redis7"
  port                = 6379
  subnet_group_name   = aws_elasticache_subnet_group.quantum.name
  security_group_ids  = [aws_security_group.quantum_cache.id]
  
  # Quantum cache settings
  snapshot_retention_limit = 7
  snapshot_window         = "03:00-04:00"
  maintenance_window      = "sun:04:00-sun:05:00"
  
  # Enable encryption
  at_rest_encryption_enabled  = true
  transit_encryption_enabled  = true
  auth_token                  = random_password.redis_auth.result
  
  tags = local.tags
}

resource "aws_elasticache_subnet_group" "quantum" {
  name       = "${local.name}-quantum-cache-subnet"
  subnet_ids = module.vpc.private_subnets
  
  tags = local.tags
}

# Time-series database for quantum metrics
resource "aws_timestreamwrite_database" "quantum_metrics" {
  database_name = "${local.name}-quantum-metrics"
  
  tags = local.tags
}

resource "aws_timestreamwrite_table" "quantum_telemetry" {
  database_name = aws_timestreamwrite_database.quantum_metrics.database_name
  table_name    = "quantum_telemetry"
  
  retention_properties {
    magnetic_store_retention_period_in_days = 365
    memory_store_retention_period_in_hours  = 24
  }
  
  tags = local.tags
}

# Secrets for database credentials
resource "random_password" "database" {
  length           = 32
  special          = true
  override_special = "!@#$%^&*()-_=+[]{}|;:,.<>?"
}

resource "random_password" "redis_auth" {
  length           = 64
  special          = true
  override_special = "!@#$%^&*()-_=+[]{}|;:,.<>?"
}

# KMS key for database encryption
resource "aws_kms_key" "database" {
  description             = "KMS key for quantum database encryption"
  deletion_window_in_days = 30
  enable_key_rotation     = true
  policy                  = data.aws_iam_policy_document.kms_database.json
  
  tags = local.tags
}

resource "aws_kms_alias" "database" {
  name          = "alias/${local.name}-database"
  target_key_id = aws_kms_key.database.key_id
}