# 22. deployment-scripts/apply-quantum-system.sh
#!/bin/bash
# Quantum Hotel Booking System Kubernetes Deployment Script

set -e

echo "🚀 Deploying Quantum Hotel Booking System..."

# Create namespace
echo "📦 Creating quantum-hotel namespace..."
kubectl apply -f namespace.yaml

# Create configmaps and secrets
echo "🔧 Applying configurations..."
kubectl apply -f configmaps.yaml
kubectl apply -f secrets.yaml

# Create storage
echo "💾 Setting up persistent storage..."
kubectl apply -f persistent-volumes.yaml

# Create service accounts and RBAC
echo "🔐 Setting up service accounts..."
kubectl apply -f service-accounts.yaml

# Deploy quantum core thread
echo "⚛️  Deploying Quantum Core Thread..."
kubectl apply -f quantum-core-deployment.yaml
kubectl apply -f quantum-core-service.yaml

# Deploy AI thread
echo "🧠 Deploying AI Thread..."
kubectl apply -f ai-thread-deployment.yaml
kubectl apply -f ai-thread-service.yaml

# Deploy blockchain thread
echo "⛓️  Deploying Blockchain Thread..."
kubectl apply -f blockchain-thread-deployment.yaml
kubectl apply -f blockchain-thread-service.yaml

# Deploy spatial-IoT thread
echo "🏠 Deploying Spatial-IoT Thread..."
kubectl apply -f spatial-iot-thread-deployment.yaml
kubectl apply -f spatial-iot-thread-service.yaml

# Deploy apps thread
echo "🌐 Deploying Apps Thread..."
kubectl apply -f apps-thread-deployment.yaml
kubectl apply -f apps-thread-service.yaml

# Apply network policies
echo "🛡️  Applying network policies..."
kubectl apply -f network-policies.yaml

# Apply auto-scaling
echo "📈 Applying auto-scaling configurations..."
kubectl apply -f horizontal-pod-autoscalers.yaml

# Apply ingress
echo "🌍 Setting up ingress..."
kubectl apply -f ingress.yaml

# Apply service mesh configs (if using Istio)
if [ "$ENABLE_ISTIO" = "true" ]; then
    echo "🕸️  Applying Istio configurations..."
    kubectl apply -f istio-virtualservices.yaml
fi

# Wait for deployments to be ready
echo "⏳ Waiting for all threads to be ready..."
kubectl wait --for=condition=available --timeout=600s deployment/quantum-core -n quantum-hotel
kubectl wait --for=condition=available --timeout=600s deployment/ai-thread -n quantum-hotel
kubectl wait --for=condition=available --timeout=600s deployment/blockchain-thread -n quantum-hotel
kubectl wait --for=condition=available --timeout=600s deployment/spatial-iot-thread -n quantum-hotel
kubectl wait --for=condition=available --timeout=600s deployment/apps-thread -n quantum-hotel

echo "✅ Quantum Hotel Booking System deployed successfully!"

# Display access information
echo ""
echo "================================================"
echo "🌐 ACCESS INFORMATION"
echo "================================================"
echo "Customer Portal: https://hotel.quantum-booking.com"
echo "Admin Dashboard: https://hotel.quantum-booking.com/admin"
echo "AR/VR Portal: https://ar.hotel.quantum-booking.com"
echo ""
echo "🔍 Monitoring:"
echo "  Quantum Core Metrics: http://quantum-core-service:9100/metrics"
echo "  AI Thread Metrics: http://ai-thread-service:9200/metrics"
echo "  Blockchain Metrics: http://blockchain-thread-service:9300/metrics"
echo "  Spatial-IoT Metrics: http://spatial-iot-thread-service:9400/metrics"
echo "  Apps Metrics: http://apps-thread-service:9500/metrics"
echo "================================================"

# Check system health
echo ""
echo "🔬 Running health checks..."
./health-check.sh