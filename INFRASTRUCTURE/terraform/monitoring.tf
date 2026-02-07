# monitoring.tf
# =============
# CloudWatch for quantum metrics
resource "aws_cloudwatch_log_group" "quantum_core" {
  name              = "/aws/eks/${local.name}/quantum-core"
  retention_in_days = 30
  
  tags = local.tags
}

resource "aws_cloudwatch_log_group" "ai_services" {
  name              = "/aws/eks/${local.name}/ai-services"
  retention_in_days = 30
  
  tags = local.tags
}

# CloudWatch Alarms
resource "aws_cloudwatch_metric_alarm" "quantum_cpu" {
  alarm_name          = "${local.name}-quantum-cpu-high"
  comparison_operator = "GreaterThanThreshold"
  evaluation_periods  = "2"
  metric_name         = "CPUUtilization"
  namespace           = "AWS/EC2"
  period              = "300"
  statistic           = "Average"
  threshold           = "80"
  alarm_description   = "This metric monitors quantum node cpu utilization"
  
  dimensions = {
    AutoScalingGroupName = module.eks.eks_managed_node_groups["quantum"].node_group_name
  }
  
  tags = local.tags
}

resource "aws_cloudwatch_metric_alarm" "quantum_memory" {
  alarm_name          = "${local.name}-quantum-memory-high"
  comparison_operator = "GreaterThanThreshold"
  evaluation_periods  = "2"
  metric_name         = "MemoryUtilization"
  namespace           = "AWS/EC2"
  period              = "300"
  statistic           = "Average"
  threshold           = "85"
  alarm_description   = "This metric monitors quantum node memory utilization"
  
  dimensions = {
    AutoScalingGroupName = module.eks.eks_managed_node_groups["quantum"].node_group_name
  }
  
  tags = local.tags
}

# CloudWatch Dashboard for quantum observability
resource "aws_cloudwatch_dashboard" "quantum" {
  dashboard_name = "${local.name}-quantum-dashboard"
  
  dashboard_body = jsonencode({
    widgets = [
      {
        type   = "metric"
        x      = 0
        y      = 0
        width  = 12
        height = 6
        properties = {
          metrics = [
            ["AWS/EC2", "CPUUtilization", "AutoScalingGroupName", module.eks.eks_managed_node_groups["quantum"].node_group_name]
          ]
          period = 300
          stat   = "Average"
          region = var.aws_region
          title  = "Quantum Core CPU Utilization"
        }
      },
      {
        type   = "metric"
        x      = 12
        y      = 0
        width  = 12
        height = 6
        properties = {
          metrics = [
            ["AWS/EC2", "MemoryUtilization", "AutoScalingGroupName", module.eks.eks_managed_node_groups["quantum"].node_group_name]
          ]
          period = 300
          stat   = "Average"
          region = var.aws_region
          title  = "Quantum Core Memory Utilization"
        }
      }
    ]
  })
}

# Prometheus for quantum metrics collection
resource "helm_release" "prometheus" {
  name       = "prometheus"
  repository = "https://prometheus-community.github.io/helm-charts"
  chart      = "kube-prometheus-stack"
  namespace  = "monitoring"
  create_namespace = true
  
  values = [
    file("${path.module}/values/prometheus-values.yaml")
  ]
  
  depends_on = [module.eks]
}

# Grafana for quantum dashboards
resource "helm_release" "grafana" {
  name       = "grafana"
  repository = "https://grafana.github.io/helm-charts"
  chart      = "grafana"
  namespace  = "monitoring"
  
  set {
    name  = "adminPassword"
    value = random_password.grafana.result
  }
  
  set {
    name  = "persistence.enabled"
    value = "true"
  }
  
  set {
    name  = "persistence.size"
    value = "10Gi"
  }
  
  depends_on = [helm_release.prometheus]
}

resource "random_password" "grafana" {
  length           = 16
  special          = true
  override_special = "!@#$%^&*()-_=+[]{}|;:,.<>?"
}

# AWS Distro for OpenTelemetry for quantum telemetry
resource "aws_resourcegroups_group" "quantum_telemetry" {
  name = "${local.name}-telemetry-resources"
  
  resource_query {
    query = jsonencode({
      ResourceTypeFilters = ["AWS::AllSupported"]
      TagFilters = [
        {
          Key    = "Project"
          Values = [var.project_name]
        },
        {
          Key    = "Environment"
          Values = [var.environment]
        }
      ]
    })
  }
  
  tags = local.tags
}