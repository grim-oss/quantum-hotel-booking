# variables.tf
# ============
variable "aws_region" {
  description = "AWS region for all resources"
  type        = string
  default     = "us-east-1"
}

variable "environment" {
  description = "Environment name (dev, staging, prod)"
  type        = string
  default     = "prod"
  
  validation {
    condition     = contains(["dev", "staging", "prod"], var.environment)
    error_message = "Environment must be one of: dev, staging, prod."
  }
}

variable "project_name" {
  description = "Project name"
  type        = string
  default     = "quantum-hotel-booking"
}

variable "vpc_cidr" {
  description = "VPC CIDR block"
  type        = string
  default     = "10.0.0.0/16"
}

variable "quantum_nodes" {
  description = "Number of quantum core nodes"
  type        = number
  default     = 3
}

variable "ai_nodes" {
  description = "Number of AI nodes"
  type        = number
  default     = 2
}

variable "blockchain_nodes" {
  description = "Number of blockchain nodes"
  type        = number
  default     = 3
}

variable "spatial_nodes" {
  description = "Number of spatial/IoT nodes"
  type        = number
  default     = 2
}

variable "gpu_instance_type" {
  description = "Instance type for GPU workloads"
  type        = string
  default     = "g4dn.2xlarge"
}

variable "quantum_instance_type" {
  description = "Instance type for quantum simulations"
  type        = string
  default     = "c6i.4xlarge"
}

variable "post_quantum_db_size" {
  description = "Post-quantum database size in GB"
  type        = number
  default     = 100
}

variable "quantum_cache_size" {
  description = "Quantum cache size in GB"
  type        = number
  default     = 50
}

variable "ai_model_bucket" {
  description = "S3 bucket for AI models"
  type        = string
  default     = "quantum-ai-models"
}

variable "enable_quantum_simulator" {
  description = "Enable quantum simulator"
  type        = bool
  default     = true
}

variable "enable_blockchain" {
  description = "Enable blockchain infrastructure"
  type        = bool
  default     = true
}

variable "enable_ar_vr" {
  description = "Enable AR/VR infrastructure"
  type        = bool
  default     = true
}

variable "quantum_api_key" {
  description = "API key for quantum services"
  type        = string
  sensitive   = true
}

variable "quantum_simulator" {
  description = "Quantum simulator to use"
  type        = string
  default     = "qiskit"
}

variable "eks_version" {
  description = "EKS cluster version"
  type        = string
  default     = "1.28"
}

variable "node_groups" {
  description = "EKS node groups configuration"
  type = map(object({
    instance_types = list(string)
    min_size      = number
    max_size      = number
    desired_size  = number
    labels        = map(string)
    taints        = list(object({
      key    = string
      value  = string
      effect = string
    }))
  }))
  
  default = {
    quantum = {
      instance_types = ["c6i.4xlarge"]
      min_size      = 2
      max_size      = 5
      desired_size  = 3
      labels = {
        "node-type" = "quantum"
        "quantum"   = "enabled"
      }
      taints = [
        {
          key    = "quantum"
          value  = "true"
          effect = "NO_SCHEDULE"
        }
      ]
    }
    
    ai = {
      instance_types = ["g4dn.2xlarge"]
      min_size      = 1
      max_size      = 3
      desired_size  = 2
      labels = {
        "node-type" = "ai"
        "gpu"       = "nvidia"
      }
      taints = [
        {
          key    = "gpu"
          value  = "nvidia"
          effect = "NO_SCHEDULE"
        }
      ]
    }
    
    general = {
      instance_types = ["t3.large"]
      min_size      = 2
      max_size      = 4
      desired_size  = 2
      labels = {
        "node-type" = "general"
      }
      taints = []
    }
    
    spatial = {
      instance_types = ["g4dn.xlarge"]
      min_size      = 1
      max_size      = 3
      desired_size  = 2
      labels = {
        "node-type" = "spatial"
        "gpu"       = "spatial"
      }
      taints = [
        {
          key    = "spatial"
          value  = "gpu"
          effect = "NO_SCHEDULE"
        }
      ]
    }
  }
}