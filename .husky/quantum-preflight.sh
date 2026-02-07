#!/usr/bin/env bash

# Advanced quantum pre-flight checks
# Run with: ./quantum-preflight.sh

echo "🚀 QUANTUM PREFLIGHT CHECKLIST"

check_quantum_dependencies() {
    echo "1. Checking Quantum Dependencies..."
    
    # Qiskit for quantum simulation
    if ! python3 -c "import qiskit" 2>/dev/null; then
        echo "   ⚠️  Qiskit not found (optional for quantum simulation)"
    fi
    
    # WebAssembly tools
    if ! command -v wasm-pack &> /dev/null; then
        echo "   ⚠️  wasm-pack not found"
    fi
    
    # Solidity compiler
    if ! command -v solc &> /dev/null; then
        echo "   ⚠️  solc not found"
    fi
}

check_thread_resources() {
    echo "2. Checking Thread Resources..."
    
    # Memory check
    TOTAL_MEM=$(free -g | awk '/^Mem:/{print $2}')
    if [ "$TOTAL_MEM" -lt 16 ]; then
        echo "   ⚠️  Low memory (${TOTAL_MEM}G), 16G+ recommended for quantum simulation"
    fi
    
    # CPU check
    CPU_CORES=$(nproc)
    if [ "$CPU_CORES" -lt 8 ]; then
        echo "   ⚠️  Limited CPU cores ($CPU_CORES), 8+ recommended"
    fi
    
    # GPU check (for quantum ML)
    if command -v nvidia-smi &> /dev/null; then
        GPU_MEM=$(nvidia-smi --query-gpu=memory.total --format=csv,noheader,nounits | head -1)
        if [ "$GPU_MEM" -lt 8000 ]; then
            echo "   ⚠️  GPU memory limited (${GPU_MEM}MB), 8GB+ recommended for quantum neural networks"
        fi
    fi
}

check_quantum_environment() {
    echo "3. Checking Quantum Environment..."
    
    # Quantum simulator port
    if nc -z localhost 8081 2>/dev/null; then
        echo "   ✅ Quantum simulator running on port 8081"
    else
        echo "   ⚠️  Quantum simulator not detected on port 8081"
    fi
    
    # Blockchain node
    if nc -z localhost 8545 2>/dev/null; then
        echo "   ✅ Ethereum node running on port 8545"
    else
        echo "   ⚠️  Ethereum node not detected on port 8545"
    fi
    
    # IoT broker
    if nc -z localhost 1883 2>/dev/null; then
        echo "   ✅ MQTT broker running on port 1883"
    else
        echo "   ⚠️  MQTT broker not detected on port 1883"
    fi
}

run_quantum_smoke_tests() {
    echo "4. Running Quantum Smoke Tests..."
    
    # Test quantum SDK
    if pnpm run test:quantum-smoke 2>/dev/null; then
        echo "   ✅ Quantum SDK smoke test passed"
    else
        echo "   ❌ Quantum SDK smoke test failed"
    fi
    
    # Test AI thread
    if pnpm run test:ai-smoke 2>/dev/null; then
        echo "   ✅ AI thread smoke test passed"
    else
        echo "   ❌ AI thread smoke test failed"
    fi
    
    # Test blockchain thread
    if pnpm run test:blockchain-smoke 2>/dev/null; then
        echo "   ✅ Blockchain thread smoke test passed"
    else
        echo "   ❌ Blockchain thread smoke test failed"
    fi
}

# Run all checks
check_quantum_dependencies
check_thread_resources
check_quantum_environment
run_quantum_smoke_tests

echo ""
echo "📊 QUANTUM PREFLIGHT SUMMARY"
echo "Run 'pnpm quantum:setup' to fix any issues"
echo "Run 'pnpm quantum:doctor' for detailed diagnostics"