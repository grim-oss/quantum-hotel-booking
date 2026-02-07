#!/usr/bin/env sh
. "$(dirname -- "$0")/_/husky.sh"
. "$(dirname -- "$0")/_/quantum-check.sh"

echo "🔄 QUANTUM POST-CHECKOUT STATE RECOVERY"

# Recover quantum thread states after checkout
if [ -f ".quantum-state-backup.json" ]; then
    echo "⚛️  Restoring Quantum Thread States..."
    cp ".quantum-state-backup.json" ".quantum-state.json"
fi

# Rebuild thread dependencies
echo "🔗 Rebuilding Thread Dependencies..."
QUANTUM_RECOVERY=1 pnpm install --frozen-lockfile

# Recompile quantum circuits
echo "⚡ Recompiling Quantum Circuits..."
npx turbo run build:circuits --concurrency=$(nproc)

# Re-initialize thread connections
echo "📡 Reinitializing Thread Connections..."
QUANTUM_INIT=1 pnpm run init:threads

# Run thread health check
echo "🏥 Running Thread Health Check..."
pnpm run thread:health-check

echo "✅ Quantum state recovery complete!"