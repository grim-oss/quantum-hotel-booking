# blockchain.tf
# =============
resource "aws_instance" "blockchain_node" {
  count = var.enable_blockchain ? var.blockchain_nodes : 0
  
  ami                    = data.aws_ami.ubuntu.id
  instance_type          = "c6i.4xlarge"
  subnet_id              = element(module.vpc.private_subnets, count.index)
  vpc_security_group_ids = [aws_security_group.blockchain.id]
  
  root_block_device {
    volume_size = 500
    volume_type = "gp3"
    encrypted   = true
  }
  
  user_data = templatefile("${path.module}/templates/blockchain-setup.sh", {
    node_index   = count.index
    total_nodes  = var.blockchain_nodes
    network_type = local.blockchain_config.network
  })
  
  tags = merge(local.tags, {
    Name        = "${local.name}-blockchain-node-${count.index}"
    Blockchain  = "enabled"
    NodeType    = "full"
  })
}

data "aws_ami" "ubuntu" {
  most_recent = true
  owners      = ["099720109477"] # Canonical
  
  filter {
    name   = "name"
    values = ["ubuntu/images/hvm-ssd/ubuntu-jammy-22.04-amd64-server-*"]
  }
  
  filter {
    name   = "virtualization-type"
    values = ["hvm"]
  }
}

# Blockchain load balancer
resource "aws_lb" "blockchain" {
  count = var.enable_blockchain ? 1 : 0
  
  name               = "${local.name}-blockchain"
  internal           = true
  load_balancer_type = "network"
  subnets            = module.vpc.private_subnets
  
  tags = merge(local.tags, {
    Name = "${local.name}-blockchain"
  })
}

# Blockchain state storage
resource "aws_s3_bucket" "blockchain_state" {
  count = var.enable_blockchain ? 1 : 0
  
  bucket = "${local.name}-blockchain-state-${random_string.blockchain_suffix.result}"
  
  tags = merge(local.tags, {
    Name        = "${local.name}-blockchain-state"
    StorageType = "blockchain"
  })
}

resource "random_string" "blockchain_suffix" {
  length  = 8
  special = false
  upper   = false
}