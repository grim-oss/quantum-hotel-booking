/**
 * Quantum Core Thread - Central Orchestration Module
 * Core foundation for quantum-threaded hotel booking system
 * Version: 1.0.0
 */

// Re-export all quantum core functionality
export * from './src/quantum/quantum-orchestrator';
export * from './src/quantum/quantum-core';
export * from './src/quantum/quantum-gates';

// Re-export entanglement management
export * from './src/entanglement/thread-entanglement';
export * from './src/entanglement/superposition-manager';

// Re-export quantum states
export * from './src/quantum-states/thread-states';
export * from './src/quantum-states/state-transitions';
export * from './src/quantum-states/quantum-state-manager';

// Export quantum utilities
export { QuantumError } from './src/utils/quantum-error';
export { QuantumLogger } from './src/utils/quantum-logger';
export { QuantumMetrics } from './src/utils/quantum-metrics';

// Export types
export type {
  QuantumState,
  QuantumGate,
  QuantumCircuit,
  ThreadConnection,
  EntanglementPair,
  Superposition,
  MeasurementResult
} from './src/types/quantum-types';

// Main quantum orchestrator initialization
import { QuantumOrchestrator } from './src/quantum/quantum-orchestrator';
import { quantumStateManager } from './src/quantum-states/quantum-state-manager';

/**
 * Initialize the Quantum Core Thread with all dependencies
 */
export async function initializeQuantumCore(config: QuantumConfig = {}): Promise<QuantumOrchestrator> {
  const logger = new QuantumLogger('QuantumCore');
  
  try {
    logger.info('🚀 Initializing Quantum Core Thread...');
    
    // Initialize quantum orchestrator
    const orchestrator = QuantumOrchestrator.getInstance();
    
    // Configure quantum settings
    await orchestrator.configure({
      quantumBits: config.quantumBits || 2048,
      maxEntanglements: config.maxEntanglements || 100,
      measurementPrecision: config.measurementPrecision || 0.001,
      enableSuperposition: config.enableSuperposition ?? true,
      enableEntanglement: config.enableEntanglement ?? true,
      threadConfig: config.threadConfig || {
        quantum: { connectsTo: ['ai', 'blockchain', 'spatial-iot', 'apps'] },
        ai: { connectsTo: ['quantum', 'blockchain', 'apps'] },
        blockchain: { connectsTo: ['quantum', 'ai', 'apps'] },
        'spatial-iot': { connectsTo: ['quantum', 'apps'] },
        apps: { connectsTo: ['quantum', 'ai', 'blockchain', 'spatial-iot'] }
      }
    });
    
    // Initialize quantum state manager
    await quantumStateManager.initialize();
    
    // Create initial entanglements
    if (config.autoEntangle !== false) {
      await orchestrator.autoEntangleThreads();
    }
    
    // Start quantum monitoring
    if (config.enableMonitoring !== false) {
      await orchestrator.startMonitoring();
    }
    
    logger.success('✅ Quantum Core Thread initialized successfully');
    logger.info(`📊 Quantum Bits: ${orchestrator.getQuantumBits()}`);
    logger.info(`🔗 Active Entanglements: ${orchestrator.getEntanglementCount()}`);
    
    return orchestrator;
    
  } catch (error) {
    logger.error('❌ Failed to initialize Quantum Core Thread', error);
    throw new QuantumError('QUANTUM_INIT_FAILED', 'Failed to initialize quantum core', error);
  }
}

/**
 * Quantum Core Thread API
 */
export const QuantumCore = {
  // Initialization
  initialize: initializeQuantumCore,
  
  // Orchestrator access
  getOrchestrator: () => QuantumOrchestrator.getInstance(),
  
  // State management
  getStateManager: () => quantumStateManager,
  
  // Quick access methods
  async createEntanglement(threadA: string, threadB: string, state: string = 'BELL_PLUS') {
    return quantumStateManager.createEntanglement(threadA, threadB, state);
  },
  
  async executeCircuit(circuit: QuantumCircuit, threadIds: string[]) {
    return quantumStateManager.executeCircuit(`circuit_${Date.now()}`, circuit);
  },
  
  getMetrics() {
    const orchestrator = QuantumOrchestrator.getInstance();
    return {
      quantumBits: orchestrator.getQuantumBits(),
      entanglements: orchestrator.getEntanglementCount(),
      activeThreads: orchestrator.getActiveThreadCount(),
      circuitExecutions: orchestrator.getCircuitExecutionCount(),
      averageSpeedup: orchestrator.getAverageSpeedup()
    };
  },
  
  // Visualization
  getVisualizationData() {
    return quantumStateManager.getAllStates();
  },
  
  // Health check
  async healthCheck(): Promise<QuantumHealth> {
    const orchestrator = QuantumOrchestrator.getInstance();
    const stateManager = quantumStateManager;
    
    try {
      
      const states = stateManager.getAllStates();
      const coherentStates = Object.values(states).filter(s => 
        s.coherenceStatus?.isCoherent
      ).length;
      
   
      const entanglementAnalysis = stateManager.getEntanglementAnalysis();
      
      
      const testCircuit: QuantumCircuit = {
        id: 'health_check',
        gates: [{ name: 'HADAMARD', matrix: [], transform: () => ({} as any), applyToQubit: () => ({}) as any }],
        qubits: 1,
        depth: 1,
        cost: 1,
        executionTime: 0
      };
      
      const testResult = await stateManager.executeCircuit('health_check', testCircuit);
      
      return {
        status: 'healthy',
        timestamp: Date.now(),
        quantumBits: orchestrator.getQuantumBits(),
        coherentStates,
        totalThreads: Object.keys(states).length,
        entanglementStrength: entanglementAnalysis.connectivity,
        quantumSpeedup: entanglementAnalysis.quantumSpeedup,
        lastCircuitSuccess: testResult.success,
        uptime: process.uptime(),
        version: '1.0.0'
      };
      
    } catch (error) {
      return {
        status: 'unhealthy',
        timestamp: Date.now(),
        error: error instanceof Error ? error.message : 'Unknown error',
        uptime: process.uptime(),
        version: '1.0.0'
      };
    }
  }
};

export interface QuantumConfig {
  quantumBits?: number;
  maxEntanglements?: number;
  measurementPrecision?: number;
  enableSuperposition?: boolean;
  enableEntanglement?: boolean;
  enableMonitoring?: boolean;
  autoEntangle?: boolean;
  threadConfig?: Record<string, any>;
}

export interface QuantumHealth {
  status: 'healthy' | 'degraded' | 'unhealthy';
  timestamp: number;
  quantumBits?: number;
  coherentStates?: number;
  totalThreads?: number;
  entanglementStrength?: number;
  quantumSpeedup?: number;
  lastCircuitSuccess?: boolean;
  uptime: number;
  version: string;
  error?: string;
}

export default QuantumCore;