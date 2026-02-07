/**
 * Core Quantum Type Definitions
 */

export interface QuantumState {
  amplitude: { real: number; imag: number };
  phase: number;
  fidelity: number;
  coherenceTime: number;
}

export interface QuantumGate {
  name: string;
  matrix: any[][];
  transform: (amplitude: any) => any;
  applyToQubit: (qubit: any) => any;
}

export interface QuantumCircuit {
  id: string;
  gates: QuantumGate[];
  qubits: number;
  depth: number;
  cost: number;
  executionTime: number;
}

export interface ThreadConnection {
  from: string;
  to: string;
  strength: number;
  type: 'entanglement' | 'communication' | 'data';
}

export interface EntanglementPair {
  id: string;
  threadA: string;
  threadB: string;
  state: string;
  created: number;
  lastUsed: number;
  strength: number;
}

export interface Superposition {
  states: string[];
  amplitudes: any[];
  probabilities: number[];
  collapsedState?: string;
}

export interface MeasurementResult {
  value: number;
  probability: number;
  timestamp: number;
  threadId: string;
  error?: string;
}