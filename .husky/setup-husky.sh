#!/usr/bin/env bash

echo "⚛️  Setting up Quantum Husky Configuration..."

# Install husky
pnpm add -D husky lint-staged

# Initialize husky
pnpm husky install

# Make scripts executable
chmod +x .husky/*
chmod +x .husky/_/*

# Create backup of quantum state
if [ -f ".quantum-state.json" ]; then
    cp ".quantum-state.json" ".quantum-state-backup.json"
fi

# Install quantum-specific tools
pnpm add -D \
    @quantum-lint/core \
    @quantum-commit/validator \
    @thread-dependency/checker \
    @quantum-circuit/validator \
    @ai-model/validator \
    @blockchain-network/validator \
    @quantum-deployment/checker \
    @thread-communication/validator \
    @quantum-test/runner \
    @quantum-bundle/analyzer \
    @wasm-safety/checker \
    @quantum-security/scanner \
    @quantum-benchmark/runner

echo "✅ Quantum Husky setup complete!"
echo ""
echo "🔧 Available commands:"
echo "   pnpm quantum:preflight  - Run quantum preflight checks"
echo "   pnpm thread:health      - Check thread health"
echo "   pnpm quantum:doctor     - Diagnose quantum issues"