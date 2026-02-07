# Setup script: setup-docker.sh
#!/bin/bash

# Setup script for Quantum Hotel Booking Docker Infrastructure

set -e

echo "🚀 Setting up Quantum Hotel Booking Docker Infrastructure..."

# Check if Docker is installed
if ! command -v docker &> /dev/null; then
    echo "❌ Docker is not installed. Please install Docker first."
    exit 1
fi

# Check if Docker Compose is installed
if ! command -v docker-compose &> /dev/null; then
    echo "❌ Docker Compose is not installed. Please install Docker Compose first."
    exit 1
fi

# Create necessary directories
echo "📁 Creating directories..."
mkdir -p ./quantum-config
mkdir -p ./ai-config
mkdir -p ./blockchain-config
mkdir -p ./spatial-config
mkdir -p ./apps-config
mkdir -p ./admin-config
mkdir -p ./simulator-config
mkdir -p ./db-init
mkdir -p ./ssl
mkdir -p ./nginx
mkdir -p ./monitoring

# Generate SSL certificates
echo "🔐 Generating SSL certificates..."
openssl req -x509 -nodes -days 365 -newkey rsa:2048 \
    -keyout ./ssl/quantum.key \
    -out ./ssl/quantum.crt \
    -subj "/C=US/ST=Quantum/L=Hotel/O=Booking/CN=quantum-hotel.local"

# Create environment file if it doesn't exist
if [ ! -f .env.docker ]; then
    echo "📝 Creating .env.docker file..."
    cat > .env.docker << EOF
# Quantum Hotel Booking Docker Environment
QUANTUM_NODES=3
AI_MODEL_VERSION=quantum-2.0
BLOCKCHAIN_NETWORK=polygon
SPATIAL_IOT_NODES=5
POST_QUANTUM_DB_PASSWORD=$(openssl rand -hex 32)
RABBITMQ_PASSWORD=$(openssl rand -hex 16)
GRAFANA_PASSWORD=admin123
GRAFANA_PROD_PASSWORD=$(openssl rand -hex 16)
QUANTUM_CACHE_SIZE=10GB
EOF
fi

# Create PostgreSQL initialization scripts
echo "🗄️ Creating PostgreSQL initialization scripts..."
cat > ./db-init/01-init.sql << EOF
-- Enable post-quantum cryptography extensions
CREATE EXTENSION IF NOT EXISTS pgcrypto;
CREATE EXTENSION IF NOT EXISTS pqcrypto;

-- Create quantum-specific tables
CREATE TABLE IF NOT EXISTS quantum_states (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    thread_id VARCHAR(255) NOT NULL,
    state_vector JSONB NOT NULL,
    entanglement_pairs TEXT[],
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS thread_connections (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    source_thread VARCHAR(255) NOT NULL,
    target_thread VARCHAR(255) NOT NULL,
    connection_type VARCHAR(50) NOT NULL,
    quantum_channel_id UUID REFERENCES quantum_states(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(source_thread, target_thread, connection_type)
);

CREATE INDEX idx_quantum_states_thread_id ON quantum_states(thread_id);
CREATE INDEX idx_thread_connections_source ON thread_connections(source_thread);
CREATE INDEX idx_thread_connections_target ON thread_connections(target_thread);
EOF

# Create nginx configuration
echo "🌐 Creating nginx configuration..."
cat > ./nginx/quantum.conf << EOF
upstream quantum_backend {
    least_conn;
    server quantum-core-1:9100;
    server quantum-core-2:9200;
}

upstream ai_backend {
    server ai-eva:8100;
}

upstream blockchain_backend {
    server blockchain-node-1:8545;
}

upstream spatial_backend {
    server spatial-server:7200;
}

server {
    listen 80;
    server_name quantum-hotel.local;
    return 301 https://\$server_name\$request_uri;
}

server {
    listen 443 ssl http2;
    server_name quantum-hotel.local;

    ssl_certificate /etc/nginx/ssl/quantum.crt;
    ssl_certificate_key /etc/nginx/ssl/quantum.key;
    
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers HIGH:!aNULL:!MD5;

    # Quantum API
    location /quantum/ {
        proxy_pass http://quantum_backend/;
        proxy_http_version 1.1;
        proxy_set_header Upgrade \$http_upgrade;
        proxy_set_header Connection "upgrade";
        proxy_set_header Host \$host;
        proxy_cache_bypass \$http_upgrade;
    }

    # AI API
    location /ai/ {
        proxy_pass http://ai_backend/;
        proxy_set_header Host \$host;
        proxy_set_header X-Real-IP \$remote_addr;
    }

    # Blockchain API
    location /blockchain/ {
        proxy_pass http://blockchain_backend/;
        proxy_set_header Host \$host;
    }

    # Spatial API
    location /spatial/ {
        proxy_pass http://spatial_backend/;
        proxy_set_header Host \$host;
    }

    # WebSocket for real-time quantum updates
    location /quantum-ws/ {
        proxy_pass http://quantum_backend/;
        proxy_http_version 1.1;
        proxy_set_header Upgrade \$http_upgrade;
        proxy_set_header Connection "upgrade";
        proxy_set_header Host \$host;
    }

    # Health check endpoint
    location /health {
        access_log off;
        return 200 "healthy\n";
        add_header Content-Type text/plain;
    }
}
EOF

# Create blockchain configuration
echo "⛓️ Creating blockchain configuration..."
cat > ./blockchain-config/geth.toml << EOF
[Eth]
NetworkId = 137
SyncMode = "full"
LightPeers = 50
UltraLightFraction = 75

[Node]
DataDir = "/root/.ethereum"
HTTPHost = "0.0.0.0"
HTTPPort = 8545
HTTPVirtualHosts = ["*"]
HTTPCors = ["*"]
WSHost = "0.0.0.0"
WSPort = 8546
WSOrigins = ["*"]

[Node.P2P]
MaxPeers = 50
NoDiscovery = false
ListenAddr = ":30303"

[Miner]
Enabled = true
Etherbase = "0x0000000000000000000000000000000000000000"
GasFloor = 8000000
GasCeil = 8000000
GasPrice = 1000000000
Recommit = 3000000000
Noverify = false

[Eth.Miner]
GasLimit = 8000000

[Eth.GPO]
Blocks = 20
Percentile = 60

[Metrics]
Enabled = true
HTTP = "0.0.0.0"
Port = 6060
EOF

# Create monitoring configuration
echo "📊 Creating monitoring configuration..."
cat > ./monitoring/prometheus.yml << EOF
global:
  scrape_interval: 15s
  evaluation_interval: 15s

scrape_configs:
  - job_name: 'quantum-core'
    static_configs:
      - targets: ['quantum-core-1:9100', 'quantum-core-2:9200']
    metrics_path: '/metrics'
    
  - job_name: 'ai-thread'
    static_configs:
      - targets: ['ai-eva:8100', 'ai-emotion:8102']
    metrics_path: '/metrics'
    
  - job_name: 'blockchain'
    static_configs:
      - targets: ['blockchain-node-1:8545', 'blockchain-verifier:8547']
    metrics_path: '/metrics'
    
  - job_name: 'spatial-iot'
    static_configs:
      - targets: ['spatial-server:7200']
    metrics_path: '/metrics'
    
  - job_name: 'post-quantum-db'
    static_configs:
      - targets: ['post-quantum-db:5432']
    
  - job_name: 'quantum-cache'
    static_configs:
      - targets: ['quantum-cache:6379']

  - job_name: 'docker'
    static_configs:
      - targets: ['host.docker.internal:9323']
EOF

echo "✅ Docker infrastructure setup complete!"
echo ""
echo "To start the Quantum Hotel Booking system:"
echo "1. Build images: docker-compose build"
echo "2. Start services: docker-compose up -d"
echo "3. Check logs: docker-compose logs -f"
echo ""
echo "Access services:"
echo "- Customer Web: https://localhost:3000"
echo "- Admin Dashboard: https://localhost:4000"
echo "- Quantum API: https://localhost:9100"
echo "- AI API: https://localhost:8100"
echo "- Blockchain RPC: https://localhost:8545"
echo "- Monitoring: https://localhost:3002"