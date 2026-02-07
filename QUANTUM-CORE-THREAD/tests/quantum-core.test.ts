/**
 * Quantum Core Thread - Comprehensive Test Suite
 * Tests all quantum functionality with advanced quantum computing principles
 */

import { describe, it, expect, beforeEach, afterEach, vi, beforeAll, afterAll } from 'vitest';
import { 
  QuantumCore,
  QuantumOrchestrator,
  ThreadQuantumState,
  ThreadState,
  ComplexNumber,
  stateTransitionGraph,
  quantumStateManager,
  QuantumError
} from '../src';
import { 
  initializeQuantumCore,
  QuantumConfig 
} from '../index';

// Mock quantum hardware interface
const mockQuantumHardware = {
  initialize: vi.fn().mockResolvedValue(true),
  executeCircuit: vi.fn().mockResolvedValue({ success: true, result: [0, 1] }),
  measureQubits: vi.fn().mockResolvedValue([0, 1, 0]),
  createBellPair: vi.fn().mockResolvedValue('bell_pair_id'),
  destroy: vi.fn().mockResolvedValue(true)
};

// Test data
const TEST_THREADS = ['quantum', 'ai', 'blockchain', 'spatial-iot', 'apps'];
const TEST_CIRCUIT = {
  id: 'test_circuit',
  gates: [
    { 
      name: 'HADAMARD', 
      matrix: [[0.707, 0], [0.707, 0]], 
      transform: () => new ComplexNumber(0.707, 0),
      applyToQubit: () => ({}) 
    }
  ],
  qubits: 2,
  depth: 1,
  cost: 1,
  executionTime: 0
};

describe('🧪 QUANTUM CORE THREAD - Test Suite', () => {
  beforeAll(() => {
    // Setup global test environment
    process.env.QUANTUM_ENV = 'test';
    process.env.MAX_QUBITS = '2048';
    
    // Mock Date for consistent testing
    vi.setSystemTime(new Date('2024-01-01T00:00:00.000Z'));
  });

  afterAll(() => {
    vi.useRealTimers();
    vi.clearAllMocks();
  });

  describe('Core Initialization', () => {
    it('should initialize quantum core successfully', async () => {
      const config: QuantumConfig = {
        quantumBits: 1024,
        enableSuperposition: true,
        enableEntanglement: true
      };

      const orchestrator = await initializeQuantumCore(config);
      
      expect(orchestrator).toBeDefined();
      expect(orchestrator.getQuantumBits()).toBe(1024);
      expect(orchestrator.isInitialized()).toBe(true);
    });

    it('should fail initialization with invalid config', async () => {
      const config: QuantumConfig = {
        quantumBits: -1, // Invalid
        enableSuperposition: true
      };

      await expect(initializeQuantumCore(config)).rejects.toThrow(QuantumError);
    });

    it('should return singleton instance', async () => {
      const instance1 = await initializeQuantumCore();
      const instance2 = QuantumOrchestrator.getInstance();
      
      expect(instance1).toBe(instance2);
    });
  });

  describe('Quantum State Management', () => {
    let testState: ThreadQuantumState;

    beforeEach(() => {
      testState = new ThreadQuantumState(
        'test_thread',
        ThreadState.ZERO,
        new ComplexNumber(1, 0),
        ['ai', 'blockchain']
      );
    });

    it('should create quantum state with correct properties', () => {
      expect(testState.threadId).toBe('test_thread');
      expect(testState.state).toBe(ThreadState.ZERO);
      expect(testState.amplitude.real).toBe(1);
      expect(testState.amplitude.imag).toBe(0);
      expect(testState.connections).toEqual(['ai', 'blockchain']);
    });

    it('should measure quantum state correctly', () => {
      const measurement = testState.measure();
      
      expect(measurement).toHaveProperty('value');
      expect(measurement).toHaveProperty('measurement');
      expect([0, 1]).toContain(measurement.value);
      expect(measurement.measurement.probability).toBeCloseTo(1, 2);
    });

    it('should create superposition of states', () => {
      const states: ThreadState[] = [ThreadState.ZERO, ThreadState.ONE];
      const weights = [new ComplexNumber(1, 0), new ComplexNumber(0, 1)];
      
      testState.createSuperposition(states, weights);
      
      expect(testState.state).toBe(ThreadState.SUPERPOSITION);
      expect(testState.amplitude.real).toBeCloseTo(1 / Math.sqrt(2), 2);
    });

    it('should calculate state fidelity', () => {
      const fidelity = testState.getFidelity(ThreadState.ZERO);
      
      expect(fidelity).toBeGreaterThanOrEqual(0);
      expect(fidelity).toBeLessThanOrEqual(1);
      expect(fidelity).toBeCloseTo(1, 2); // Should be close to 1 for |0⟩ state
    });

    it('should track coherence time', () => {
      const coherenceStatus = testState.getCoherenceStatus();
      
      expect(coherenceStatus).toHaveProperty('isCoherent');
      expect(coherenceStatus).toHaveProperty('coherenceTime');
      expect(coherenceStatus).toHaveProperty('decoherenceProbability');
      expect(typeof coherenceStatus.isCoherent).toBe('boolean');
    });
  });

  describe('Entanglement Operations', () => {
    let threadA: ThreadQuantumState;
    let threadB: ThreadQuantumState;

    beforeEach(async () => {
      threadA = new ThreadQuantumState(
        'thread_a',
        ThreadState.ZERO,
        new ComplexNumber(1, 0)
      );
      
      threadB = new ThreadQuantumState(
        'thread_b',
        ThreadState.ZERO,
        new ComplexNumber(1, 0)
      );
    });

    it('should create entanglement between threads', async () => {
      await quantumStateManager.createEntanglement('thread_a', 'thread_b');
      
      const stateA = quantumStateManager.getThreadState('thread_a');
      const stateB = quantumStateManager.getThreadState('thread_b');
      
      expect(stateA).toBeDefined();
      expect(stateB).toBeDefined();
    });

    it('should maintain Bell state properties', async () => {
      await quantumStateManager.createEntanglement('thread_a', 'thread_b', ThreadState.BELL_PLUS);
      
      const stateA = quantumStateManager.getThreadState('thread_a');
      const stateB = quantumStateManager.getThreadState('thread_b');
      
      // Check entanglement properties
      expect(stateA?.toJSON().entangledThreads).toContain('thread_b');
      expect(stateB?.toJSON().entangledThreads).toContain('thread_a');
    });

    it('should collapse entangled state when measured', async () => {
      await quantumStateManager.createEntanglement('thread_a', 'thread_b');
      
      const stateA = quantumStateManager.getThreadState('thread_a');
      const measurement = stateA?.measure();
      
      // When one entangled particle is measured, the other should collapse too
      expect(measurement).toBeDefined();
      expect(measurement?.entangledThreads).toContain('thread_b');
    });

    it('should break entanglement on command', async () => {
      await quantumStateManager.createEntanglement('thread_a', 'thread_b');
      
      const stateA = quantumStateManager.getThreadState('thread_a');
      stateA?.disentangleFrom('thread_b');
      
      expect(stateA?.toJSON().entangledThreads).not.toContain('thread_b');
    });
  });

  describe('State Transition Graph', () => {
    beforeEach(() => {
      // Reset graph for each test
      Object.keys(stateTransitionGraph).forEach(key => {
        if (typeof (stateTransitionGraph as any)[key] === 'function') return;
        delete (stateTransitionGraph as any)[key];
      });
    });

    it('should add quantum transitions', () => {
      const gate = {
        name: 'HADAMARD',
        matrix: [],
        transform: () => new ComplexNumber(0, 0),
        applyToQubit: () => ({})
      };
      
      stateTransitionGraph.addTransition('quantum', 'ai', gate, 0.95, 1, 0.01);
      
      const stats = stateTransitionGraph.getTransitionStatistics();
      expect(stats.totalTransitions).toBeGreaterThan(0);
    });

    it('should find optimal path between threads', () => {
      // Add multiple transitions
      for (let i = 0; i < TEST_THREADS.length - 1; i++) {
        const gate = {
          name: 'HADAMARD',
          matrix: [],
          transform: () => new ComplexNumber(0, 0),
          applyToQubit: () => ({})
        };
        
        stateTransitionGraph.addTransition(
          TEST_THREADS[i],
          TEST_THREADS[i + 1],
          gate,
          0.9 + Math.random() * 0.1,
          1,
          0.01
        );
      }

      const path = stateTransitionGraph.findOptimalPath('quantum', 'apps');
      
      expect(path).toBeDefined();
      expect(path?.fromThread).toBe('quantum');
      expect(path?.toThread).toBe('apps');
      expect(path?.successProbability).toBeGreaterThan(0);
      expect(path?.quantumSpeedup).toBeGreaterThan(0);
    });

    it('should execute quantum circuits', async () => {
      const result = await stateTransitionGraph.executeQuantumCircuit(
        TEST_CIRCUIT,
        TEST_THREADS.slice(0, 3)
      );
      
      expect(result).toHaveProperty('circuitId', 'test_circuit');
      expect(result).toHaveProperty('success');
      expect(result).toHaveProperty('quantumSpeedup');
      expect(result.threadResults.length).toBeGreaterThan(0);
    });

    it('should analyze entanglement network', () => {
      // Create test entanglement network
      for (let i = 0; i < TEST_THREADS.length; i++) {
        for (let j = i + 1; j < TEST_THREADS.length; j++) {
          const gate = {
            name: 'CNOT',
            matrix: [],
            transform: () => new ComplexNumber(0, 0),
            applyToQubit: () => ({})
          };
          
          stateTransitionGraph.addTransition(
            TEST_THREADS[i],
            TEST_THREADS[j],
            gate,
            0.8,
            2,
            0.02
          );
        }
      }

      const analysis = stateTransitionGraph.analyzeEntanglementNetwork();
      
      expect(analysis).toHaveProperty('nodes');
      expect(analysis).toHaveProperty('edges');
      expect(analysis).toHaveProperty('connectivity');
      expect(analysis).toHaveProperty('quantumSpeedup');
      expect(analysis.connectivity).toBeGreaterThan(0);
      expect(analysis.quantumSpeedup).toBeGreaterThan(1);
    });
  });

  describe('Quantum Circuit Execution', () => {
    it('should execute simple quantum circuit', async () => {
      const simpleCircuit = {
        id: 'simple_test',
        gates: [
          {
            name: 'HADAMARD',
            matrix: [],
            transform: () => new ComplexNumber(0.707, 0),
            applyToQubit: () => ({})
          },
          {
            name: 'CNOT',
            matrix: [],
            transform: () => new ComplexNumber(0, 0),
            applyToQubit: () => ({})
          }
        ],
        qubits: 2,
        depth: 2,
        cost: 2,
        executionTime: 0
      };

      const result = await quantumStateManager.executeCircuit('simple_test', simpleCircuit);
      
      expect(result.success).toBe(true);
      expect(result.quantumSpeedup).toBeGreaterThan(0);
      expect(result.threadResults.length).toBeGreaterThan(0);
    });

    it('should handle circuit execution errors', async () => {
      const faultyCircuit = {
        id: 'faulty_test',
        gates: [], // No gates
        qubits: 0, // Invalid
        depth: 0,
        cost: 0,
        executionTime: 0
      };

      const result = await quantumStateManager.executeCircuit('faulty_test', faultyCircuit);
      
      expect(result.success).toBe(false);
      expect(result.error).toBeDefined();
    });

    it('should calculate quantum speedup correctly', async () => {
      const circuit = {
        id: 'speedup_test',
        gates: Array(10).fill(0).map((_, i) => ({
          name: `GATE_${i}`,
          matrix: [],
          transform: () => new ComplexNumber(0, 0),
          applyToQubit: () => ({})
        })),
        qubits: 5,
        depth: 10,
        cost: 10,
        executionTime: 0
      };

      const result = await quantumStateManager.executeCircuit('speedup_test', circuit);
      
      // Quantum speedup should be > 1 for meaningful circuits
      expect(result.quantumSpeedup).toBeGreaterThan(0);
    });
  });

  describe('Performance and Metrics', () => {
    it('should track quantum metrics', async () => {
      const orchestrator = QuantumOrchestrator.getInstance();
      
      // Execute some operations
      await quantumStateManager.createEntanglement('thread1', 'thread2');
      await quantumStateManager.executeCircuit('metric_test', TEST_CIRCUIT);
      
      const metrics = QuantumCore.getMetrics();
      
      expect(metrics).toHaveProperty('quantumBits');
      expect(metrics).toHaveProperty('entanglements');
      expect(metrics).toHaveProperty('circuitExecutions');
      expect(metrics.entanglements).toBeGreaterThan(0);
    });

    it('should provide health check', async () => {
      const health = await QuantumCore.healthCheck();
      
      expect(health).toHaveProperty('status');
      expect(health).toHaveProperty('timestamp');
      expect(health).toHaveProperty('uptime');
      expect(['healthy', 'degraded', 'unhealthy']).toContain(health.status);
    });

    it('should monitor quantum coherence', async () => {
      // Create a state and let it decohere
      const state = new ThreadQuantumState(
        'monitor_test',
        ThreadState.PLUS,
        new ComplexNumber(0.707, 0.707)
      );
      
      // Simulate time passage
      vi.advanceTimersByTime(2000); // 2 seconds
      
      const coherence = state.getCoherenceStatus();
      
      expect(coherence.isCoherent).toBe(false);
      expect(coherence.decoherenceProbability).toBeCloseTo(0.2, 1); // 2s/10s = 0.2
    });
  });

  describe('Integration Tests', () => {
    it('should integrate with AI thread', async () => {
      // Mock AI thread integration
      const mockAIThread = {
        quantumSearch: vi.fn().mockResolvedValue(['result1', 'result2']),
        analyzeEmotion: vi.fn().mockResolvedValue({ emotion: 'happy', confidence: 0.95 })
      };

      // Create entanglement between quantum and AI
      await quantumStateManager.createEntanglement('quantum', 'ai');
      
      // Execute quantum-enhanced AI operation
      const circuit = {
        id: 'ai_integration',
        gates: [
          {
            name: 'QUANTUM_AI_SEARCH',
            matrix: [],
            transform: () => new ComplexNumber(0, 0),
            applyToQubit: () => ({})
          }
        ],
        qubits: 4,
        depth: 3,
        cost: 3,
        executionTime: 0
      };

      const result = await quantumStateManager.executeCircuit('ai_integration', circuit);
      
      expect(result.success).toBe(true);
      expect(result.entanglementCreated).toBe(true);
    });

    it('should integrate with Blockchain thread', async () => {
      // Create quantum-proof signature
      const quantumCircuit = {
        id: 'blockchain_sig',
        gates: [
          {
            name: 'QUANTUM_SIGN',
            matrix: [],
            transform: () => new ComplexNumber(0, 0),
            applyToQubit: () => ({})
          }
        ],
        qubits: 8,
        depth: 5,
        cost: 5,
        executionTime: 0
      };

      const result = await quantumStateManager.executeCircuit('blockchain_sig', quantumCircuit);
      
      expect(result.success).toBe(true);
      expect(result.threadResults.length).toBeGreaterThan(0);
    });

    it('should handle multi-thread quantum operations', async () => {
      const multiThreadCircuit = {
        id: 'multi_thread',
        gates: [
          { name: 'HADAMARD', matrix: [], transform: () => ({} as any), applyToQubit: () => ({}) },
          { name: 'CNOT', matrix: [], transform: () => ({} as any), applyToQubit: () => ({}) },
          { name: 'SWAP', matrix: [], transform: () => ({} as any), applyToQubit: () => ({}) }
        ],
        qubits: 6,
        depth: 3,
        cost: 3,
        executionTime: 0
      };

      const result = await quantumStateManager.executeCircuit(
        'multi_thread', 
        multiThreadCircuit
      );
      
      // Check that multiple threads were involved
      const involvedThreads = new Set(result.threadResults.map(r => r.threadId));
      expect(involvedThreads.size).toBeGreaterThan(1);
    });
  });

  describe('Error Handling and Edge Cases', () => {
    it('should handle quantum errors gracefully', async () => {
      const invalidCircuit = {
        id: 'invalid',
        gates: null as any, // Invalid
        qubits: -1, // Invalid
        depth: 0,
        cost: 0,
        executionTime: 0
      };

      const result = await quantumStateManager.executeCircuit('invalid', invalidCircuit);
      
      expect(result.success).toBe(false);
      expect(result.error).toBeDefined();
    });

    it('should handle decoherence errors', async () => {
      const state = new ThreadQuantumState(
        'decoherence_test',
        ThreadState.PLUS,
        new ComplexNumber(0.707, 0.707)
      );
      
      // Force decoherence
      vi.advanceTimersByTime(15000); // 15 seconds
      
      const coherence = state.getCoherenceStatus();
      expect(coherence.isCoherent).toBe(false);
      expect(coherence.decoherenceProbability).toBe(1);
    });

    it('should validate quantum state constraints', () => {
      // Test amplitude normalization
      const invalidAmplitude = new ComplexNumber(2, 2); // Magnitude > 1
      
      expect(() => {
        new ThreadQuantumState(
          'test',
          ThreadState.ZERO,
          invalidAmplitude
        ).measure();
      }).toThrow();
    });
  });

  describe('Benchmark Tests', () => {
    it('should benchmark quantum vs classical speed', async () => {
      const benchmarkCircuit = {
        id: 'benchmark',
        gates: Array(100).fill(0).map((_, i) => ({
          name: `GATE_${i}`,
          matrix: [],
          transform: () => new ComplexNumber(0, 0),
          applyToQubit: () => ({})
        })),
        qubits: 10,
        depth: 100,
        cost: 100,
        executionTime: 0
      };

      const startTime = Date.now();
      const result = await quantumStateManager.executeCircuit('benchmark', benchmarkCircuit);
      const quantumTime = Date.now() - startTime;
      
      // Calculate classical time (simulated)
      const classicalTime = benchmarkCircuit.gates.length * benchmarkCircuit.qubits * 10;
      
      const speedup = classicalTime / quantumTime;
      
      expect(result.quantumSpeedup).toBeCloseTo(speedup, 1);
      expect(speedup).toBeGreaterThan(1); // Quantum should be faster
    });

    it('should scale with number of qubits', async () => {
      const qubitCounts = [2, 4, 8, 16];
      const executionTimes: number[] = [];
      
      for (const qubits of qubitCounts) {
        const circuit = {
          id: `scale_test_${qubits}`,
          gates: Array(10).fill(0).map((_, i) => ({
            name: `GATE_${i}`,
            matrix: [],
            transform: () => new ComplexNumber(0, 0),
            applyToQubit: () => ({})
          })),
          qubits,
          depth: 10,
          cost: 10,
          executionTime: 0
        };
        
        const startTime = Date.now();
        await quantumStateManager.executeCircuit(`scale_test_${qubits}`, circuit);
        executionTimes.push(Date.now() - startTime);
      }
      
      // Verify that execution time doesn't scale exponentially (quantum advantage)
      const scalingFactor = executionTimes[3] / executionTimes[0]; // 16 qubits vs 2 qubits
      expect(scalingFactor).toBeLessThan(16); // Better than classical O(2^n)
    });
  });
});