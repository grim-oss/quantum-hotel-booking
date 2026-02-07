# templates/blockchain-setup.sh
#!/bin/bash
# Blockchain node setup script

set -e

NODE_INDEX=${node_index}
TOTAL_NODES=${total_nodes}
NETWORK_TYPE=${network_type}

# Install dependencies
apt-get update
apt-get install -y docker.io docker-compose nodejs npm python3 python3-pip git

# Install Geth
wget https://gethstore.blob.core.windows.net/builds/geth-linux-amd64-1.12.0-5f019bd5.tar.gz
tar -xvf geth-linux-amd64-1.12.0-5f019bd5.tar.gz
mv geth-linux-amd64-1.12.0-5f019bd5/geth /usr/local/bin/

# Create blockchain directory
mkdir -p /blockchain/data
cd /blockchain

# Initialize genesis block
if [ "$NODE_INDEX" = "0" ]; then
  geth --datadir ./data init genesis.json
fi

# Start blockchain node
geth --datadir ./data \
  --port 30303 \
  --http \
  --http.addr 0.0.0.0 \
  --http.port 8545 \
  --http.api "eth,net,web3,personal,miner,admin" \
  --networkid 137 \
  --nat "extip:$(curl -s ifconfig.me)" \
  --syncmode "full" \
  --mine \
  --miner.threads 2 \
  --miner.etherbase "0x0000000000000000000000000000000000000000" \
  --verbosity 3