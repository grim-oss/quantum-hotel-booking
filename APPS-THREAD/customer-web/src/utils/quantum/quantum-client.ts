import { API_ENDPOINTS, QUANTUM_CONSTANTS, ERROR_CODES } from '../constants';
import type { QuantumState, BellState } from '../constants';
import { ComplexNumber, QuantumStateHelper } from '../helpers';

export interface QuantumOperation {
  id: string;
  type: 'entanglement' | 'superposition' | 'measurement' | 'teleportation';
  qubits: number;
  circuitDepth: number;
  timestamp: number;
  result?: any;
}

export interface EntanglementPair {
  id: string;
  qubitA: string;
  qubitB: string;
  fidelity: number;
  state: BellState;
  created: number;
  expires?: number;
}

export interface SuperpositionState {
  states: any[];
  amplitudes: ComplexNumber[];
  basis: string;
  collapsed?: any;
}

export class QuantumClient {
  private static instance: QuantumClient;
  private operations: Map<string, QuantumOperation> = new Map();
  private entangledPairs: Map<string, EntanglementPair> = new Map();
  private superpositionStates: Map<string, SuperpositionState> = new Map();
  private quantumSocket?: WebSocket;

  private constructor() {
    this.initializeQuantumConnection();
  }

  static getInstance(): QuantumClient {
    if (!QuantumClient.instance) {
      QuantumClient.instance = new QuantumClient();
    }
    return QuantumClient.instance;
  }

  // Initialize quantum WebSocket connection
  private initializeQuantumConnection(): void {
    const wsUrl = API_ENDPOINTS.QUANTUM_CORE.BASE.replace('http', 'ws') + '/quantum/ws';
    
    try {
      this.quantumSocket = new WebSocket(wsUrl);
      
      this.quantumSocket.onopen = () => {
        console.log('Quantum connection established');
        this.emitQuantumEvent('connection', { connected: true });
      };
      
      this.quantumSocket.onmessage = (event) => {
        this.handleQuantumMessage(JSON.parse(event.data));
      };
      
      this.quantumSocket.onclose = () => {
        console.log('Quantum connection closed');
        this.emitQuantumEvent('connection', { connected: false });
        
        // Attempt reconnection
        setTimeout(() => this.initializeQuantumConnection(), 5000);
      };
      
      this.quantumSocket.onerror = (error) => {
        console.error('Quantum connection error:', error);
        this.emitQuantumEvent('error', { error: ERROR_CODES.QUANTUM.DECOHERENCE });
      };
    } catch (error) {
      console.error('Failed to initialize quantum connection:', error);
    }
  }

  // Create entanglement between two threads
  async createEntanglement(
    threadA: string,
    threadB: string,
    state: BellState = '|Φ⁺⟩'
  ): Promise<EntanglementPair> {
    const operationId = this.generateOperationId('entanglement');
    
    try {
      const response = await fetch(`${API_ENDPOINTS.QUANTUM_CORE.BASE}${API_ENDPOINTS.QUANTUM_CORE.ENTANGLEMENT}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Quantum-Operation': operationId
        },
        body: JSON.stringify({
          threadA,
          threadB,
          bellState: state,
          timestamp: Date.now()
        })
      });

      if (!response.ok) {
        throw new Error(`Entanglement failed: ${response.statusText}`);
      }

      const data = await response.json();
      const pair: EntanglementPair = {
        id: data.pairId,
        qubitA: data.qubitA,
        qubitB: data.qubitB,
        fidelity: data.fidelity,
        state: data.state,
        created: Date.now(),
        expires: data.expires ? Date.now() + data.expires : undefined
      };

      this.entangledPairs.set(pair.id, pair);
      this.emitQuantumEvent('entanglement-created', { pair });
      
      return pair;
    } catch (error) {
      console.error('Entanglement creation failed:', error);
      throw new Error(ERROR_CODES.QUANTUM.ENTANGLEMENT_BREAK);
    }
  }

  // Create quantum superposition of multiple states
  async createSuperposition<T>(
    states: T[],
    weights?: number[],
    basis: string = 'computational'
  ): Promise<SuperpositionState> {
    const operationId = this.generateOperationId('superposition');
    
    try {
      const response = await fetch(`${API_ENDPOINTS.QUANTUM_CORE.BASE}${API_ENDPOINTS.QUANTUM_CORE.SUPERPOSITION}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Quantum-Operation': operationId
        },
        body: JSON.stringify({
          states,
          weights,
          basis,
          qubits: Math.ceil(Math.log2(states.length)),
          timestamp: Date.now()
        })
      });

      if (!response.ok) {
        throw new Error(`Superposition failed: ${response.statusText}`);
      }

      const data = await response.json();
      const superposition: SuperpositionState = {
        states: data.states,
        amplitudes: data.amplitudes.map((a: any) => 
          new ComplexNumber(a.real, a.imaginary)
        ),
        basis: data.basis,
        collapsed: data.collapsed
      };

      const stateId = `superposition_${operationId}`;
      this.superpositionStates.set(stateId, superposition);
      
      this.emitQuantumEvent('superposition-created', { 
        stateId, 
        state: superposition,
        operationId 
      });
      
      return superposition;
    } catch (error) {
      console.error('Superposition creation failed:', error);
      throw new Error(ERROR_CODES.QUANTUM.SUPERPOSITION_LOSS);
    }
  }

  // Measure quantum state (collapse superposition)
  async measureState<T>(
    superpositionId: string,
    basis: 'X' | 'Y' | 'Z' = 'Z'
  ): Promise<{ result: T; probability: number; collapsedState: QuantumState }> {
    const superposition = this.superpositionStates.get(superpositionId);
    if (!superposition) {
      throw new Error('Superposition state not found');
    }

    const operationId = this.generateOperationId('measurement');
    
    try {
      const response = await fetch(`${API_ENDPOINTS.QUANTUM_CORE.BASE}${API_ENDPOINTS.QUANTUM_CORE.MEASUREMENT}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Quantum-Operation': operationId
        },
        body: JSON.stringify({
          superpositionId,
          basis,
          timestamp: Date.now()
        })
      });

      if (!response.ok) {
        throw new Error(`Measurement failed: ${response.statusText}`);
      }

      const data = await response.json();
      
      // Update superposition with collapsed state
      superposition.collapsed = data.result;
      this.superpositionStates.set(superpositionId, superposition);
      
      this.emitQuantumEvent('measurement-completed', {
        superpositionId,
        result: data.result,
        probability: data.probability,
        basis,
        operationId
      });
      
      return {
        result: data.result,
        probability: data.probability,
        collapsedState: data.collapsedState
      };
    } catch (error) {
      console.error('Measurement failed:', error);
      throw new Error(ERROR_CODES.QUANTUM.MEASUREMENT_COLLAPSE);
    }
  }

  // Quantum teleportation of state
  async teleportState(
    state: any,
    fromThread: string,
    toThread: string,
    useEntanglement: boolean = true
  ): Promise<{ success: boolean; fidelity: number; teleportationId: string }> {
    const operationId = this.generateOperationId('teleportation');
    
    try {
      const response = await fetch(`${API_ENDPOINTS.QUANTUM_CORE.BASE}${API_ENDPOINTS.QUANTUM_CORE.TELEPORTATION}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Quantum-Operation': operationId
        },
        body: JSON.stringify({
          state,
          fromThread,
          toThread,
          useEntanglement,
          timestamp: Date.now()
        })
      });

      if (!response.ok) {
        throw new Error(`Teleportation failed: ${response.statusText}`);
      }

      const data = await response.json();
      
      this.emitQuantumEvent('teleportation-completed', {
        fromThread,
        toThread,
        fidelity: data.fidelity,
        operationId
      });
      
      return {
        success: data.success,
        fidelity: data.fidelity,
        teleportationId: data.teleportationId
      };
    } catch (error) {
      console.error('Teleportation failed:', error);
      throw new Error(ERROR_CODES.QUANTUM.QUBIT_ERROR);
    }
  }

  // Get quantum operation status
  getOperationStatus(operationId: string): QuantumOperation | undefined {
    return this.operations.get(operationId);
  }

  // Get all entangled pairs
  getEntangledPairs(): EntanglementPair[] {
    return Array.from(this.entangledPairs.values());
  }

  // Get specific entangled pair
  getEntangledPair(pairId: string): EntanglementPair | undefined {
    return this.entangledPairs.get(pairId);
  }

  // Break entanglement (decoherence)
  breakEntanglement(pairId: string): boolean {
    const pair = this.entangledPairs.get(pairId);
    if (pair) {
      this.entangledPairs.delete(pairId);
      this.emitQuantumEvent('entanglement-broken', { pairId });
      return true;
    }
    return false;
  }

  // Subscribe to quantum events
  on(event: string, callback: (data: any) => void): () => void {
    const handler = (e: CustomEvent) => {
      if (e.detail?.event === event) {
        callback(e.detail.data);
      }
    };
    
    window.addEventListener('quantum-event', handler as EventListener);
    
    return () => {
      window.removeEventListener('quantum-event', handler as EventListener);
    };
  }

  private handleQuantumMessage(message: any): void {
    switch (message.type) {
      case 'entanglement-update':
        this.handleEntanglementUpdate(message.data);
        break;
      case 'superposition-update':
        this.handleSuperpositionUpdate(message.data);
        break;
      case 'measurement-result':
        this.handleMeasurementResult(message.data);
        break;
      case 'teleportation-result':
        this.handleTeleportationResult(message.data);
        break;
      case 'error':
        this.handleQuantumError(message.data);
        break;
    }
  }

  private handleEntanglementUpdate(data: any): void {
    if (data.pair) {
      this.entangledPairs.set(data.pair.id, data.pair);
      this.emitQuantumEvent('entanglement-updated', data);
    }
  }

  private handleSuperpositionUpdate(data: any): void {
    if (data.superpositionId && data.state) {
      this.superpositionStates.set(data.superpositionId, data.state);
      this.emitQuantumEvent('superposition-updated', data);
    }
  }

  private handleMeasurementResult(data: any): void {
    this.emitQuantumEvent('measurement-result', data);
  }

  private handleTeleportationResult(data: any): void {
    this.emitQuantumEvent('teleportation-result', data);
  }

  private handleQuantumError(data: any): void {
    console.error('Quantum error:', data);
    this.emitQuantumEvent('error', data);
  }

  private emitQuantumEvent(event: string, data: any): void {
    const customEvent = new CustomEvent('quantum-event', {
      detail: { event, data }
    });
    window.dispatchEvent(customEvent);
  }

  private generateOperationId(type: string): string {
    const timestamp = Date.now();
    const random = Math.floor(QuantumStateHelper.generateQuantumRandom() * 1000000);
    return `${type}_${timestamp}_${random}`;
  }
}

// Export singleton instance
export const quantumClient = QuantumClient.getInstance();