# ai.tf
# =====
# SageMaker for AI model training
resource "aws_sagemaker_domain" "quantum_ai" {
  domain_name = "${local.name}-ai"
  auth_mode   = "IAM"
  vpc_id      = module.vpc.vpc_id
  subnet_ids  = module.vpc.private_subnets
  
  default_user_settings {
    execution_role = aws_iam_role.sagemaker_execution.arn
    
    jupyter_server_app_settings {
      default_resource_spec {
        instance_type = "ml.t3.medium"
      }
    }
    
    kernel_gateway_app_settings {
      default_resource_spec {
        instance_type = "ml.t3.medium"
      }
    }
  }
  
  tags = local.tags
}

# SageMaker Notebook for quantum AI development
resource "aws_sagemaker_notebook_instance" "quantum_research" {
  name          = "${local.name}-quantum-research"
  role_arn      = aws_iam_role.sagemaker_execution.arn
  instance_type = "ml.g4dn.2xlarge"
  
  root_access = "Enabled"
  
  tags = local.tags
}

# IAM role for SageMaker
resource "aws_iam_role" "sagemaker_execution" {
  name = "${local.name}-sagemaker-execution"
  
  assume_role_policy = jsonencode({
    Version = "2012-10-17"
    Statement = [
      {
        Action = "sts:AssumeRole"
        Effect = "Allow"
        Principal = {
          Service = "sagemaker.amazonaws.com"
        }
      }
    ]
  })
  
  tags = local.tags
}

resource "aws_iam_role_policy_attachment" "sagemaker_s3" {
  role       = aws_iam_role.sagemaker_execution.name
  policy_arn = "arn:aws:iam::aws:policy/AmazonS3FullAccess"
}

resource "aws_iam_role_policy_attachment" "sagemaker_ecr" {
  role       = aws_iam_role.sagemaker_execution.name
  policy_arn = "arn:aws:iam::aws:policy/AmazonEC2ContainerRegistryFullAccess"
}

# Comprehend for quantum NLP
resource "aws_comprehend_entity_recognizer" "quantum_entities" {
  name      = "${local.name}-quantum-entities"
  language_code = "en"
  data_access_role_arn = aws_iam_role.comprehend_role.arn
  
  input_data_config {
    data_format = "COMPREHEND_CSV"
    s3_uri      = "${aws_s3_bucket.ai_models.bucket}/training/entities.csv"
  }
  
  tags = local.tags
}

resource "aws_iam_role" "comprehend_role" {
  name = "${local.name}-comprehend-role"
  
  assume_role_policy = jsonencode({
    Version = "2012-10-17"
    Statement = [
      {
        Action = "sts:AssumeRole"
        Effect = "Allow"
        Principal = {
          Service = "comprehend.amazonaws.com"
        }
      }
    ]
  })
  
  tags = local.tags
}