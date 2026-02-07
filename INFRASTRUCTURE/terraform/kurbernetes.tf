# kubernetes.tf
# =============
# Kubernetes manifests for quantum services

data "aws_eks_cluster_auth" "this" {
  name = module.eks.cluster_name
}

# Namespaces for quantum threads
resource "kubernetes_namespace" "quantum_core" {
  metadata {
    name = "quantum-core"
    
    labels = {
      thread     = "quantum"
      quantum    = "enabled"
      managed-by = "terraform"
    }
  }
  
  depends_on = [module.eks]
}

resource "kubernetes_namespace" "ai_thread" {
  metadata {
    name = "ai-thread"
    
    labels = {
      thread     = "ai"
      gpu        = "required"
      managed-by = "terraform"
    }
  }
  
  depends_on = [module.eks]
}

resource "kubernetes_namespace" "blockchain_thread" {
  metadata {
    name = "blockchain-thread"
    
    labels = {
      thread     = "blockchain"
      quantum-safe = "true"
      managed-by  = "terraform"
    }
  }
  
  depends_on = [module.eks]
}

resource "kubernetes_namespace" "spatial_thread" {
  metadata {
    name = "spatial-thread"
    
    labels = {
      thread     = "spatial"
      ar-vr      = "enabled"
      managed-by = "terraform"
    }
  }
  
  depends_on = [module.eks]
}

resource "kubernetes_namespace" "apps_thread" {
  metadata {
    name = "apps-thread"
    
    labels = {
      thread     = "apps"
      frontend   = "true"
      managed-by = "terraform"
    }
  }
  
  depends_on = [module.eks]
}

# ConfigMaps for quantum configuration
resource "kubernetes_config_map" "quantum_config" {
  metadata {
    name      = "quantum-config"
    namespace = kubernetes_namespace.quantum_core.metadata[0].name
  }
  
  data = {
    "quantum-config.yaml" = yamlencode({
      core = {
        qubits        = local.quantum_config.qubits_per_node
        entanglement  = local.quantum_config.entanglement_nodes
        simulation    = local.quantum_config.simulation_mode
        cryptography  = local.quantum_config.crypto_mode
      }
      
      storage = {
        s3_bucket    = aws_s3_bucket.quantum_states.bucket
        efs_id       = aws_efs_file_system.quantum_compute.id
      }
      
      database = {
        host         = module.aurora_postgresql.cluster_endpoint
        port         = module.aurora_postgresql.cluster_port
        name         = "quantum_hotel"
      }
      
      cache = {
        endpoint     = "${aws_elasticache_cluster.quantum_cache.cache_nodes[0].address}:${aws_elasticache_cluster.quantum_cache.cache_nodes[0].port}"
        auth_token   = random_password.redis_auth.result
      }
    })
  }
  
  depends_on = [kubernetes_namespace.quantum_core]
}

# Secrets for quantum services
resource "kubernetes_secret" "quantum_secrets" {
  metadata {
    name      = "quantum-secrets"
    namespace = kubernetes_namespace.quantum_core.metadata[0].name
  }
  
  data = {
    database_password = random_password.database.result
    redis_auth_token = random_password.redis_auth.result
    quantum_api_key  = var.quantum_api_key
  }
  
  type = "Opaque"
  
  depends_on = [kubernetes_namespace.quantum_core]
}

# Storage Classes for quantum workloads
resource "kubernetes_storage_class" "quantum_fast" {
  metadata {
    name = "quantum-fast"
  }
  
  storage_provisioner = "ebs.csi.aws.com"
  
  parameters = {
    type      = "gp3"
    encrypted = "true"
    fsType    = "ext4"
  }
  
  reclaim_policy = "Retain"
  volume_binding_mode = "WaitForFirstConsumer"
  
  depends_on = [module.eks]
}

resource "kubernetes_storage_class" "quantum_gpu" {
  metadata {
    name = "quantum-gpu"
  }
  
  storage_provisioner = "ebs.csi.aws.com"
  
  parameters = {
    type      = "io2"
    iops      = "16000"
    encrypted = "true"
    fsType    = "ext4"
  }
  
  reclaim_policy = "Retain"
  volume_binding_mode = "WaitForFirstConsumer"
  
  depends_on = [module.eks]
}

# Service Accounts for threads
resource "kubernetes_service_account" "quantum_core_sa" {
  metadata {
    name      = "quantum-core-sa"
    namespace = kubernetes_namespace.quantum_core.metadata[0].name
    
    annotations = {
      "eks.amazonaws.com/role-arn" = aws_iam_role.quantum_core.arn
    }
  }
  
  automount_service_account_token = true
  
  depends_on = [kubernetes_namespace.quantum_core]
}

# Network Policies for thread isolation
resource "kubernetes_network_policy" "quantum_isolation" {
  metadata {
    name      = "quantum-isolation"
    namespace = kubernetes_namespace.quantum_core.metadata[0].name
  }
  
  spec {
    pod_selector {
      match_labels = {
        thread = "quantum"
      }
    }
    
    policy_types = ["Ingress", "Egress"]
    
    ingress {
      from {
        namespace_selector {
          match_labels = {
            thread = "quantum"
          }
        }
      }
      
      ports {
        port = "9100"
        protocol = "TCP"
      }
      
      ports {
        port = "9101"
        protocol = "TCP"
      }
    }
    
    egress {
      to {
        ip_block {
          cidr = "0.0.0.0/0"
        }
      }
    }
  }
  
  depends_on = [kubernetes_namespace.quantum_core]
}