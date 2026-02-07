#!/usr/bin/env node
// Quantum Doctor - Diagnostic tool for the quantum-threaded system

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

class QuantumDoctor {
  constructor() {
    this.diagnostics = [];
    this.issues = [];
  }

  async runDiagnostics() {
    console.log('🏥 QUANTUM DOCTOR - DIAGNOSTICS\n');

    await this.checkFileStructure();
    await this.checkDependencies();
    await this.checkThreads();
    await this.checkEntanglement();
    await this.checkSecurity();
    await this.checkPerformance();

    this.generateReport();
  }

  async checkFileStructure() {
    console.log('📁 Checking File Structure...');
    
    const requiredDirs = [
      'quantum-core-thread',
      'ai-thread', 
      'blockchain-thread',
      'spatial-iot-thread',
      'thread-orchestration',
      '.husky'
    ];

    for (const dir of requiredDirs) {
      if (fs.existsSync(dir)) {
        this.diagnostics.push(`✅ ${dir}: Present`);
      } else {
        this.issues.push(`❌ ${dir}: Missing`);
      }
    }
  }

  async checkDependencies() {
    console.log('📦 Checking Dependencies...');
    
    try {
      // Check if husky is installed
      execSync('husky --version', { stdio: 'pipe' });
      this.diagnostics.push('✅ Husky: Installed');
    } catch {
      this.issues.push('❌ Husky: Not installed. Run: pnpm add -D husky');
    }

    // Check quantum dependencies
    const pkg = JSON.parse(fs.readFileSync('package.json', 'utf8'));
    const quantumDeps = Object.keys(pkg.dependencies || {})
      .filter(dep => dep.includes('quantum') || dep.includes('ai') || dep.includes('blockchain'));
    
    quantumDeps.forEach(dep => {
      try {
        require.resolve(dep);
        this.diagnostics.push(`✅ ${dep}: Resolved`);
      } catch {
        this.issues.push(`❌ ${dep}: Cannot resolve. Run: pnpm install`);
      }
    });
  }

  async checkThreads() {
    console.log('🧵 Checking Threads...');
    
    const threads = ['quantum', 'ai', 'blockchain', 'spatial'];
    
    for (const thread of threads) {
      const threadPath = path.join(`${thread}-thread`, 'package.json');
      if (fs.existsSync(threadPath)) {
        const threadPkg = JSON.parse(fs.readFileSync(threadPath, 'utf8'));
        const hasQuantum = threadPkg.dependencies && 
          Object.keys(threadPkg.dependencies).some(d => d.includes('quantum'));
        
        if (hasQuantum) {
          this.diagnostics.push(`✅ ${thread} thread: Quantum-enhanced`);
        } else {
          this.issues.push(`⚠️ ${thread} thread: Not quantum-enhanced`);
        }
      }
    }
  }

  async checkEntanglement() {
    console.log('🔗 Checking Entanglement...');
    
    // Check if threads are properly connected
    const configPath = 'THREAD-CONFIGURATION/thread-config.ts';
    if (fs.existsSync(configPath)) {
      const content = fs.readFileSync(configPath, 'utf8');
      const connections = content.match(/connectsTo/g) || [];
      
      if (connections.length >= 4) {
        this.diagnostics.push('✅ Thread entanglement: Properly configured');
      } else {
        this.issues.push('⚠️ Thread entanglement: Insufficient connections');
      }
    }
  }

  async checkSecurity() {
    console.log('🛡️ Checking Security...');
    
    try {
      execSync('npm audit --audit-level=high', { stdio: 'pipe' });
      this.diagnostics.push('✅ Security audit: No high severity issues');
    } catch (error) {
      this.issues.push('⚠️ Security audit: High severity issues found');
    }
  }

  async checkPerformance() {
    console.log('📊 Checking Performance...');
    
    // Check memory usage
    const memory = process.memoryUsage();
    if (memory.heapUsed < 500 * 1024 * 1024) { // 500MB
      this.diagnostics.push('✅ Memory usage: Optimal');
    } else {
      this.issues.push('⚠️ Memory usage: High. Consider optimization');
    }
  }

  generateReport() {
    console.log('\n📋 DIAGNOSTIC REPORT');
    console.log('=' .repeat(50));
    
    this.diagnostics.forEach(d => console.log(d));
    
    if (this.issues.length > 0) {
      console.log('\n⚠️  ISSUES FOUND:');
      this.issues.forEach(i => console.log(i));
      
      console.log('\n🔧 RECOMMENDED FIXES:');
      console.log('1. Run: pnpm quantum:setup');
      console.log('2. Run: pnpm install --frozen-lockfile');
      console.log('3. Run: pnpm thread:entangle');
      console.log('4. Run: pnpm quantum:validate');
    } else {
      console.log('\n🎉 All systems optimal! Quantum threads ready.');
    }
  }
}

// Run diagnostics
const doctor = new QuantumDoctor();
doctor.runDiagnostics().catch(console.error);