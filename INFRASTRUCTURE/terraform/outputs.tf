# outputs.tf
# ==========
output "cluster_name" {
  description = "EKS cluster name"
  value       = module.eks.cluster_name
}

output "cluster_endpoint" {
  description = "EKS cluster endpoint"
  value       = module.eks.cluster_endpoint
}

output "cluster_certificate_authority_data" {
  description = "EKS cluster CA certificate"
  value       = module.eks.cluster_certificate_authority_data
  sensitive   = true
}

output "quantum_api_endpoint" {
  description = "Quantum API endpoint"
  value       = "https://${aws_lb.quantum_api.dns_name}"
}

output "ai_models_bucket" {
  description = "S3 bucket for AI models"
  value       = aws_s3_bucket.ai_models.bucket
}

output "quantum_states_bucket" {
  description = "S3 bucket for quantum states"
  value       = aws_s3_bucket.quantum_states.bucket
}

output "post_quantum_database_endpoint" {
  description = "Post-quantum database endpoint"
  value       = module.aurora_postgresql.cluster_endpoint
}

output "quantum_cache_endpoint" {
  description = "Quantum cache endpoint"
  value       = "${aws_elasticache_cluster.quantum_cache.cache_nodes[0].address}:${aws_elasticache_cluster.quantum_cache.cache_nodes[0].port}"
}

output "vpc_id" {
  description = "VPC ID"
  value       = module.vpc.vpc_id
}

output "private_subnets" {
  description = "Private subnet IDs"
  value       = module.vpc.private_subnets
}

output "public_subnets" {
  description = "Public subnet IDs"
  value       = module.vpc.public_subnets
}

output "grafana_password" {
  description = "Grafana admin password"
  value       = random_password.grafana.result
  sensitive   = true
}

output "database_password" {
  description = "Database password"
  value       = random_password.database.result
  sensitive   = true
}

output "redis_auth_token" {
  description = "Redis authentication token"
  value       = random_password.redis_auth.result
  sensitive   = true
}

output "kubeconfig" {
  description = "Kubectl config file"
  value       = module.eks.kubeconfig
  sensitive   = true
}

output "blockchain_node_ips" {
  description = "Blockchain node IP addresses"
  value       = var.enable_blockchain ? aws_instance.blockchain_node[*].private_ip : []
}

output "quantum_config_map" {
  description = "Quantum configuration map"
  value       = kubernetes_config_map.quantum_config.metadata[0].name
}

output "iam_role_quantum_core" {
  description = "IAM role for quantum core"
  value       = aws_iam_role.quantum_core.arn
}

output "efs_id" {
  description = "EFS file system ID"
  value       = aws_efs_file_system.quantum_compute.id
}