# compute.tf
# ==========
# EKS Cluster
module "eks" {
  source  = "terraform-aws-modules/eks/aws"
  version = "~> 19.0"
  
  cluster_name    = local.name
  cluster_version = var.eks_version
  
  vpc_id     = module.vpc.vpc_id
  subnet_ids = module.vpc.private_subnets
  
  # Quantum security settings
  cluster_endpoint_public_access  = true
  cluster_endpoint_private_access = true
  
  # Enable quantum-aware logging
  cluster_enabled_log_types = [
    "api",
    "audit",
    "authenticator",
    "controllerManager",
    "scheduler"
  ]
  
  # Quantum IAM role for cluster
  cluster_iam_role_name = "${local.name}-cluster"
  
  # Node groups for different workloads
  eks_managed_node_groups = {
    for name, config in var.node_groups : name => {
      name           = "${local.name}-${name}"
      instance_types = config.instance_types
      min_size       = config.min_size
      max_size       = config.max_size
      desired_size   = config.desired_size
      
      subnet_ids = module.vpc.private_subnets
      
      labels = config.labels
      taints = config.taints
      
      # Quantum-specific node configurations
      block_device_mappings = {
        xvda = {
          device_name = "/dev/xvda"
          ebs = {
            volume_size           = 100
            volume_type           = "gp3"
            encrypted             = true
            delete_on_termination = true
          }
        }
      }
      
      # GPU-specific configuration for AI nodes
      pre_bootstrap_user_data = name == "ai" ? templatefile("${path.module}/templates/gpu-setup.sh", {
        nvidia_version = "525.125.06"
      }) : ""
      
      update_config = {
        max_unavailable_percentage = 33
      }
      
      tags = merge(local.tags, {
        "k8s.io/cluster-autoscaler/enabled"             = "true"
        "k8s.io/cluster-autoscaler/${local.name}" = "owned"
      })
    }
  }
  
  # Fargate profiles for serverless quantum workloads
  fargate_profiles = {
    quantum-serverless = {
      name = "quantum-serverless"
      selectors = [
        {
          namespace = "quantum-serverless"
          labels = {
            workload = "serverless-quantum"
          }
        }
      ]
      
      subnet_ids = module.vpc.private_subnets
      tags       = local.tags
    }
  }
  
  tags = local.tags
}

# Karpenter for quantum-aware autoscaling
module "karpenter" {
  source  = "terraform-aws-modules/eks/aws//modules/karpenter"
  version = "~> 19.0"
  
  cluster_name           = module.eks.cluster_name
  irsa_oidc_provider_arn = module.eks.oidc_provider_arn
  
  # Quantum-specific node templates
  node_iam_role_additional_policies = {
    AmazonSSMManagedInstanceCore = "arn:aws:iam::aws:policy/AmazonSSMManagedInstanceCore"
    QuantumS3Access              = aws_iam_policy.quantum_s3_access.arn
  }
  
  tags = local.tags
}

# NVIDIA GPU Operator for AI workloads
resource "helm_release" "nvidia_gpu_operator" {
  name       = "nvidia-gpu-operator"
  repository = "https://nvidia.github.io/gpu-operator"
  chart      = "gpu-operator"
  namespace  = "gpu-operator"
  create_namespace = true
  
  set {
    name  = "operator.defaultRuntime"
    value = "containerd"
  }
  
  set {
    name  = "driver.enabled"
    value = "true"
  }
  
  depends_on = [module.eks]
}

# Quantum Load Balancer Controller
resource "helm_release" "aws_lb_controller" {
  name       = "aws-load-balancer-controller"
  repository = "https://aws.github.io/eks-charts"
  chart      = "aws-load-balancer-controller"
  namespace  = "kube-system"
  
  set {
    name  = "clusterName"
    value = module.eks.cluster_name
  }
  
  set {
    name  = "serviceAccount.create"
    value = "false"
  }
  
  set {
    name  = "serviceAccount.name"
    value = "aws-load-balancer-controller"
  }
  
  depends_on = [module.eks]
}

# Quantum Metrics Server
resource "helm_release" "metrics_server" {
  name       = "metrics-server"
  repository = "https://kubernetes-sigs.github.io/metrics-server/"
  chart      = "metrics-server"
  namespace  = "kube-system"
  
  set {
    name  = "args[0]"
    value = "--kubelet-insecure-tls"
  }
}