# providers.tf
# ============
provider "aws" {
  region = var.aws_region
  
  default_tags {
    tags = {
      Project     = "quantum-hotel-booking"
      Environment = var.environment
      ManagedBy   = "terraform"
      Quantum     = "enabled"
    }
  }
}

provider "kubernetes" {
  host                   = module.eks.cluster_endpoint
  cluster_ca_certificate = base64decode(module.eks.cluster_certificate_authority_data)
  token                  = data.aws_eks_cluster_auth.this.token
}

provider "helm" {
  kubernetes {
    host                   = module.eks.cluster_endpoint
    cluster_ca_certificate = base64decode(module.eks.cluster_certificate_authority_data)
    token                  = data.aws_eks_cluster_auth.this.token
  }
}

provider "kubectl" {
  host                   = module.eks.cluster_endpoint
  cluster_ca_certificate = base64decode(module.eks.cluster_certificate_authority_data)
  token                  = data.aws_eks_cluster_auth.this.token
  load_config_file       = false
}

# For quantum-specific resources (if needed)
provider "quantum" {
  api_key    = var.quantum_api_key
  endpoint   = "https://api.quantum-cloud.com/v1"
  simulator  = var.quantum_simulator
}