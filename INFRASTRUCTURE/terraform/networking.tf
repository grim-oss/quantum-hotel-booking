# networking.tf
# =============
# ALB for Quantum API
resource "aws_lb" "quantum_api" {
  name               = "${local.name}-quantum-api"
  internal           = false
  load_balancer_type = "application"
  security_groups    = [aws_security_group.alb.id]
  subnets            = module.vpc.public_subnets
  
  enable_deletion_protection = true
  
  tags = merge(local.tags, {
    Name = "${local.name}-quantum-api"
  })
}

resource "aws_lb_target_group" "quantum_api" {
  name        = "${local.name}-quantum-api"
  port        = 9100
  protocol    = "HTTP"
  vpc_id      = module.vpc.vpc_id
  target_type = "ip"
  
  health_check {
    enabled             = true
    interval            = 30
    path                = "/health"
    port                = "traffic-port"
    protocol            = "HTTP"
    timeout             = 5
    healthy_threshold   = 2
    unhealthy_threshold = 2
    matcher             = "200"
  }
  
  tags = local.tags
}

resource "aws_lb_listener" "quantum_api" {
  load_balancer_arn = aws_lb.quantum_api.arn
  port              = "443"
  protocol          = "HTTPS"
  ssl_policy        = "ELBSecurityPolicy-TLS13-1-2-2021-06"
  certificate_arn   = aws_acm_certificate.quantum_api.arn
  
  default_action {
    type             = "forward"
    target_group_arn = aws_lb_target_group.quantum_api.arn
  }
}

# NLB for AI Services
resource "aws_lb" "ai_services" {
  name               = "${local.name}-ai-services"
  internal           = true
  load_balancer_type = "network"
  subnets            = module.vpc.private_subnets
  
  tags = merge(local.tags, {
    Name = "${local.name}-ai-services"
  })
}

# Route53 for quantum domains
resource "aws_route53_zone" "quantum" {
  name = "quantum-hotel.${var.environment}.internal"
  
  vpc {
    vpc_id = module.vpc.vpc_id
  }
  
  tags = local.tags
}

resource "aws_route53_record" "quantum_api" {
  zone_id = aws_route53_zone.quantum.zone_id
  name    = "quantum-api"
  type    = "CNAME"
  ttl     = 300
  records = [aws_lb.quantum_api.dns_name]
}

# ACM Certificate for quantum API
resource "aws_acm_certificate" "quantum_api" {
  domain_name       = "quantum-api.${local.name}.com"
  validation_method = "DNS"
  
  subject_alternative_names = [
    "*.quantum-api.${local.name}.com"
  ]
  
  tags = local.tags
  
  lifecycle {
    create_before_destroy = true
  }
}

# VPC Peering for blockchain nodes (if needed)
resource "aws_vpc_peering_connection" "blockchain" {
  count = var.enable_blockchain ? 1 : 0
  
  vpc_id        = module.vpc.vpc_id
  peer_vpc_id   = var.blockchain_vpc_id
  auto_accept   = true
  
  tags = merge(local.tags, {
    Name = "${local.name}-blockchain-peering"
  })
}