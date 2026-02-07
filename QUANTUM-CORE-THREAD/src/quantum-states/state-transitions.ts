/**
 * Quantum State Transition Graph for Thread Orchestration
 * CONNECTS TO: Transitions between threads in quantum architecture
 */

import { ThreadState, ComplexNumber, QuantumGate, ThreadQuantumState } from './thread-states';

export interface Transition {
  gate: QuantumGate;
  probability: number;
  timestamp: number;
  cost: number;
  errorRate: number;
  description: string;
}

export interface TransitionPath {
  fromThread: string;
  toThread: string;
  transitions: Transition[];
  totalCost: number;
  successProbability: number;
  quantumSpeedup: number;
}

export interface QuantumCircuit {
  id: string;
  gates: QuantumGate[];
  qubits: number;
  depth: number;
  cost: number;
  executionTime: number;
}

export class StateTransitionGraph {
  private transitions = new Map<string, Transition[]>();
  private threads = new Map<string, ThreadQuantumState>();
  private adjacencyMatrix: Map<string, Map<string, number>> = new Map();
  private transitionHistory: TransitionPath[] = [];
  private quantumCircuits: Map<string, QuantumCircuit> = new Map();

  constructor() {
    this.initializeDefaultGates();
  }

  /**
   * Add a quantum transition between threads
   */
  addTransition(
    fromThread: string,
    toThread: string,
    gate: QuantumGate,
    probability: number,
    cost: number = 1,
    errorRate: number = 0.01
  ): void {
    const key = `${fromThread}→${toThread}`;
    
    if (!this.transitions.has(key)) {
      this.transitions.set(key, []);
    }
    
    const transition: Transition = {
      gate,
      probability,
      timestamp: Date.now(),
      cost,
      errorRate,
      description: `${gate.name} transition from ${fromThread} to ${toThread}`
    };
    
    this.transitions.get(key)!.push(transition);
    
    // Update adjacency matrix
    this.updateAdjacencyMatrix(fromThread, toThread, probability);
    
    // Log transition
    console.log(`Quantum transition added: ${key} with probability ${probability}`);
  }

  /**
   * Find optimal transition path between threads
   */
  findOptimalPath(
    startThread: string,
    targetThread: string,
    constraints: PathConstraints = {}
  ): TransitionPath | null {
    const visited = new Set<string>();
    const queue: Array<{
      thread: string;
      path: Transition[];
      cost: number;
      probability: number;
    }> = [{ thread: startThread, path: [], cost: 0, probability: 1 }];

    let bestPath: TransitionPath | null = null;

    while (queue.length > 0) {
      const current = queue.shift()!;
      
      if (current.thread === targetThread) {
        const path: TransitionPath = {
          fromThread: startThread,
          toThread: targetThread,
          transitions: current.path,
          totalCost: current.cost,
          successProbability: current.probability,
          quantumSpeedup: this.calculateQuantumSpeedup(current.path)
        };

        if (!bestPath || this.isBetterPath(path, bestPath, constraints)) {
          bestPath = path;
        }
        continue;
      }

      if (visited.has(current.thread)) continue;
      visited.add(current.thread);

      // Get all possible transitions from current thread
      for (const [transitionKey, transList] of this.transitions) {
        const [from, to] = transitionKey.split('→');
        if (from !== current.thread) continue;

        for (const transition of transList) {
          // Check constraints
          if (constraints.maxCost && current.cost + transition.cost > constraints.maxCost) continue;
          if (constraints.minProbability && current.probability * transition.probability < constraints.minProbability) continue;

          queue.push({
            thread: to,
            path: [...current.path, transition],
            cost: current.cost + transition.cost,
            probability: current.probability * transition.probability
          });
        }
      }
    }

    if (bestPath) {
      this.transitionHistory.push(bestPath);
    }

    return bestPath;
  }

  /**
   * Execute a quantum circuit across multiple threads
   */
  async executeQuantumCircuit(
    circuit: QuantumCircuit,
    threadIds: string[]
  ): Promise<CircuitExecutionResult> {
    const startTime = Date.now();
    const results: ThreadExecutionResult[] = [];
    
    try {
      // Distribute qubits across threads
      const qubitAllocation = this.allocateQubits(circuit.qubits, threadIds);
      
      // Execute gates in parallel where possible
      const gatePromises = circuit.gates.map(async (gate, index) => {
        const affectedThreads = this.getAffectedThreads(gate, qubitAllocation);
        
        const executionResults = await Promise.all(
          affectedThreads.map(threadId => 
            this.applyGateToThread(threadId, gate, index)
          )
        );
        
        results.push(...executionResults);
        return executionResults;
      });

      await Promise.all(gatePromises);

      const executionTime = Date.now() - startTime;
      
      // Calculate metrics
      const successRate = this.calculateSuccessRate(results);
      const quantumSpeedup = this.calculateCircuitSpeedup(circuit, executionTime);
      const entanglementCreated = this.checkEntanglement(results);

      const executionResult: CircuitExecutionResult = {
        circuitId: circuit.id,
        success: successRate > 0.8,
        executionTime,
        successRate,
        quantumSpeedup,
        entanglementCreated,
        threadResults: results,
        qubitAllocation
      };

      // Store circuit execution
      this.quantumCircuits.set(circuit.id, {
        ...circuit,
        executionTime
      });

      return executionResult;

    } catch (error) {
      return {
        circuitId: circuit.id,
        success: false,
        executionTime: Date.now() - startTime,
        successRate: 0,
        quantumSpeedup: 1,
        entanglementCreated: false,
        threadResults: results,
        error: error instanceof Error ? error.message : 'Unknown error'
      };
    }
  }

  /**
   * Analyze thread entanglement network
   */
  analyzeEntanglementNetwork(): EntanglementAnalysis {
    const nodes = Array.from(this.threads.keys());
    const edges: EntanglementEdge[] = [];
    const entanglementMatrix: number[][] = [];
    
    // Build adjacency matrix for entanglement
    for (let i = 0; i < nodes.length; i++) {
      entanglementMatrix[i] = [];
      const threadA = this.threads.get(nodes[i])!;
      
      for (let j = 0; j < nodes.length; j++) {
        if (i === j) {
          entanglementMatrix[i][j] = 1; // Self-entanglement (identity)
          continue;
        }
        
        const threadB = this.threads.get(nodes[j])!;
        const transitionKey = `${nodes[i]}→${nodes[j]}`;
        const transitions = this.transitions.get(transitionKey) || [];
        
        // Calculate entanglement strength
        const entanglementStrength = transitions.reduce((max, trans) => {
          return Math.max(max, trans.gate.name.includes('CNOT') || 
            trans.gate.name.includes('SWAP') ? trans.probability : 0);
        }, 0);
        
        entanglementMatrix[i][j] = entanglementStrength;
        
        if (entanglementStrength > 0) {
          edges.push({
            from: nodes[i],
            to: nodes[j],
            strength: entanglementStrength,
            type: entanglementStrength > 0.7 ? 'strong' : 
                  entanglementStrength > 0.3 ? 'medium' : 'weak'
          });
        }
      }
    }
    
    // Calculate network metrics
    const connectivity = this.calculateConnectivity(entanglementMatrix);
    const clusteringCoefficient = this.calculateClusteringCoefficient(entanglementMatrix);
    const averagePathLength = this.calculateAveragePathLength(entanglementMatrix);
    
    return {
      nodes,
      edges,
      entanglementMatrix,
      connectivity,
      clusteringCoefficient,
      averagePathLength,
      quantumSpeedup: this.calculateNetworkSpeedup(connectivity, clusteringCoefficient)
    };
  }

  /**
   * Get transition statistics
   */
  getTransitionStatistics(): TransitionStatistics {
    let totalTransitions = 0;
    let totalCost = 0;
    let totalProbability = 0;
    const threadTransitions = new Map<string, number>();
    
    for (const [key, transitions] of this.transitions) {
      const [fromThread] = key.split('→');
      totalTransitions += transitions.length;
      totalCost += transitions.reduce((sum, t) => sum + t.cost, 0);
      totalProbability += transitions.reduce((sum, t) => sum + t.probability, 0);
      
      threadTransitions.set(
        fromThread,
        (threadTransitions.get(fromThread) || 0) + transitions.length
      );
    }
    
    return {
      totalTransitions,
      averageCost: totalTransitions > 0 ? totalCost / totalTransitions : 0,
      averageProbability: totalTransitions > 0 ? totalProbability / totalTransitions : 0,
      threadTransitions: Object.fromEntries(threadTransitions),
      mostActiveTransition: this.getMostActiveTransition(),
      transitionHistory: this.transitionHistory.slice(-10) // Last 10 transitions
    };
  }

  /**
   * Export graph for visualization
   */
  exportForVisualization(): GraphVisualization {
    const nodes = Array.from(this.threads.entries()).map(([id, state]) => ({
      id,
      label: id,
      state: state.state,
      amplitude: state.amplitude,
      size: Math.max(20, state.connections.length * 10),
      color: this.getThreadColor(id)
    }));
    
    const edges: VisualizationEdge[] = [];
    
    for (const [key, transitions] of this.transitions) {
      const [from, to] = key.split('→');
      const avgProbability = transitions.reduce((sum, t) => sum + t.probability, 0) / transitions.length;
      
      edges.push({
        from,
        to,
        label: `${(avgProbability * 100).toFixed(1)}%`,
        width: avgProbability * 5,
        color: this.getEdgeColor(avgProbability),
        transitions: transitions.length
      });
    }
    
    return { nodes, edges, metadata: this.getTransitionStatistics() };
  }

  // Private helper methods

  private initializeDefaultGates(): void {
    // Initialize with standard quantum gates
    const defaultGates = this.createDefaultGates();
    
    // Set up default transitions between core threads
    const coreThreads = ['quantum', 'ai', 'blockchain', 'spatial-iot', 'apps'];
    
    for (const fromThread of coreThreads) {
      for (const toThread of coreThreads) {
        if (fromThread !== toThread) {
          const gate = defaultGates[Math.floor(Math.random() * defaultGates.length)];
          const probability = 0.8 + Math.random() * 0.2; // 80-100% probability
          
          this.addTransition(
            fromThread,
            toThread,
            gate,
            probability,
            1,
            0.01
          );
        }
      }
    }
  }

  private createDefaultGates(): QuantumGate[] {
    return [
      {
        name: 'HADAMARD',
        matrix: [
          [new ComplexNumber(1 / Math.sqrt(2), 0), new ComplexNumber(1 / Math.sqrt(2), 0)],
          [new ComplexNumber(1 / Math.sqrt(2), 0), new ComplexNumber(-1 / Math.sqrt(2), 0)]
        ],
        transform: (amp) => new ComplexNumber(
          (amp.real + amp.imag) / Math.sqrt(2),
          (amp.real - amp.imag) / Math.sqrt(2)
        ),
        applyToQubit: (qubit) => ({ ...qubit, state: ThreadState.PLUS })
      },
      {
        name: 'CNOT',
        matrix: [
          [new ComplexNumber(1, 0), new ComplexNumber(0, 0), new ComplexNumber(0, 0), new ComplexNumber(0, 0)],
          [new ComplexNumber(0, 0), new ComplexNumber(1, 0), new ComplexNumber(0, 0), new ComplexNumber(0, 0)],
          [new ComplexNumber(0, 0), new ComplexNumber(0, 0), new ComplexNumber(0, 0), new ComplexNumber(1, 0)],
          [new ComplexNumber(0, 0), new ComplexNumber(0, 0), new ComplexNumber(1, 0), new ComplexNumber(0, 0)]
        ],
        transform: (amp) => amp, // CNOT affects two qubits
        applyToQubit: (qubit) => qubit
      },
      {
        name: 'SWAP',
        matrix: [
          [new ComplexNumber(1, 0), new ComplexNumber(0, 0), new ComplexNumber(0, 0), new ComplexNumber(0, 0)],
          [new ComplexNumber(0, 0), new ComplexNumber(0, 0), new ComplexNumber(1, 0), new ComplexNumber(0, 0)],
          [new ComplexNumber(0, 0), new ComplexNumber(1, 0), new ComplexNumber(0, 0), new ComplexNumber(0, 0)],
          [new ComplexNumber(0, 0), new ComplexNumber(0, 0), new ComplexNumber(0, 0), new ComplexNumber(1, 0)]
        ],
        transform: (amp) => amp,
        applyToQubit: (qubit) => qubit
      },
      {
        name: 'PHASE',
        matrix: [
          [new ComplexNumber(1, 0), new ComplexNumber(0, 0)],
          [new ComplexNumber(0, 0), new ComplexNumber(0, 1)]
        ],
        transform: (amp) => new ComplexNumber(amp.real, -amp.imag),
        applyToQubit: (qubit) => ({ ...qubit, amplitude: new ComplexNumber(qubit.amplitude.real, -qubit.amplitude.imag) })
      }
    ];
  }

  private updateAdjacencyMatrix(fromThread: string, toThread: string, weight: number): void {
    if (!this.adjacencyMatrix.has(fromThread)) {
      this.adjacencyMatrix.set(fromThread, new Map());
    }
    this.adjacencyMatrix.get(fromThread)!.set(toThread, weight);
  }

  private isBetterPath(
    pathA: TransitionPath,
    pathB: TransitionPath,
    constraints: PathConstraints
  ): boolean {
    // Multi-objective optimization
    const scores = {
      a: this.calculatePathScore(pathA, constraints),
      b: this.calculatePathScore(pathB, constraints)
    };
    
    return scores.a > scores.b;
  }

  private calculatePathScore(path: TransitionPath, constraints: PathConstraints): number {
    let score = path.successProbability * 100;
    score -= path.totalCost * 10;
    score += path.quantumSpeedup * 50;
    
    // Apply constraints
    if (constraints.maxCost && path.totalCost > constraints.maxCost) score -= 1000;
    if (constraints.minProbability && path.successProbability < constraints.minProbability) score -= 1000;
    
    return score;
  }

  private calculateQuantumSpeedup(transitions: Transition[]): number {
    // Calculate theoretical quantum speedup
    const classicalCost = transitions.reduce((sum, t) => sum + t.cost, 0);
    const quantumCost = transitions.filter(t => 
      t.gate.name.includes('HADAMARD') || 
      t.gate.name.includes('CNOT') ||
      t.gate.name.includes('SWAP')
    ).length;
    
    return classicalCost / Math.max(quantumCost, 1);
  }

  private allocateQubits(totalQubits: number, threadIds: string[]): QubitAllocation {
    const allocation: QubitAllocation = {};
    const qubitsPerThread = Math.ceil(totalQubits / threadIds.length);
    
    let qubitIndex = 0;
    for (const threadId of threadIds) {
      allocation[threadId] = {
        startQubit: qubitIndex,
        endQubit: Math.min(qubitIndex + qubitsPerThread - 1, totalQubits - 1),
        qubitCount: Math.min(qubitsPerThread, totalQubits - qubitIndex)
      };
      qubitIndex += qubitsPerThread;
    }
    
    return allocation;
  }

  private getAffectedThreads(gate: QuantumGate, allocation: QubitAllocation): string[] {
    // Determine which threads are affected by this gate
    // For multi-qubit gates, find all threads containing affected qubits
    const affectedThreads = new Set<string>();
    
    // Simplified: assume all threads are affected for multi-qubit gates
    if (gate.name.includes('CNOT') || gate.name.includes('SWAP')) {
      return Object.keys(allocation);
    }
    
    // Single-qubit gates affect a subset
    return Object.keys(allocation).slice(0, Math.ceil(Object.keys(allocation).length / 2));
  }

  private async applyGateToThread(
    threadId: string,
    gate: QuantumGate,
    gateIndex: number
  ): Promise<ThreadExecutionResult> {
    const startTime = Date.now();
    
    // Simulate gate application with potential error
    const errorProbability = 0.01; // 1% error rate
    const success = Math.random() > errorProbability;
    
    const executionTime = Date.now() - startTime;
    
    return {
      threadId,
      gateName: gate.name,
      gateIndex,
      success,
      executionTime,
      timestamp: Date.now()
    };
  }

  private calculateSuccessRate(results: ThreadExecutionResult[]): number {
    const successful = results.filter(r => r.success).length;
    return results.length > 0 ? successful / results.length : 0;
  }

  private calculateCircuitSpeedup(circuit: QuantumCircuit, executionTime: number): number {
    // Compare with classical execution time
    const classicalTime = circuit.depth * circuit.qubits * 10; // Arbitrary classical cost
    return classicalTime / Math.max(executionTime, 1);
  }

  private checkEntanglement(results: ThreadExecutionResult[]): boolean {
    // Check if entanglement was created during execution
    return results.some(r => r.gateName.includes('CNOT') || r.gateName.includes('SWAP'));
  }

  private calculateConnectivity(matrix: number[][]): number {
    let totalConnections = 0;
    const n = matrix.length;
    
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < n; j++) {
        if (i !== j && matrix[i][j] > 0) {
          totalConnections++;
        }
      }
    }
    
    return totalConnections / (n * (n - 1));
  }

  private calculateClusteringCoefficient(matrix: number[][]): number {
    const n = matrix.length;
    let totalCoefficient = 0;
    let nodesWithNeighbors = 0;
    
    for (let i = 0; i < n; i++) {
      const neighbors: number[] = [];
      for (let j = 0; j < n; j++) {
        if (i !== j && matrix[i][j] > 0) {
          neighbors.push(j);
        }
      }
      
      if (neighbors.length > 1) {
        let triangles = 0;
        for (let j = 0; j < neighbors.length; j++) {
          for (let k = j + 1; k < neighbors.length; k++) {
            if (matrix[neighbors[j]][neighbors[k]] > 0) {
              triangles++;
            }
          }
        }
        const possibleTriangles = (neighbors.length * (neighbors.length - 1)) / 2;
        totalCoefficient += triangles / possibleTriangles;
        nodesWithNeighbors++;
      }
    }
    
    return nodesWithNeighbors > 0 ? totalCoefficient / nodesWithNeighbors : 0;
  }

  private calculateAveragePathLength(matrix: number[][]): number {
    const n = matrix.length;
    const distances: number[][] = Array.from({ length: n }, () => Array(n).fill(Infinity));
    
    // Initialize distances
    for (let i = 0; i < n; i++) {
      distances[i][i] = 0;
      for (let j = 0; j < n; j++) {
        if (i !== j && matrix[i][j] > 0) {
          distances[i][j] = 1;
        }
      }
    }
    
    // Floyd-Warshall algorithm
    for (let k = 0; k < n; k++) {
      for (let i = 0; i < n; i++) {
        for (let j = 0; j < n; j++) {
          if (distances[i][j] > distances[i][k] + distances[k][j]) {
            distances[i][j] = distances[i][k] + distances[k][j];
          }
        }
      }
    }
    
    // Calculate average path length
    let totalDistance = 0;
    let pathCount = 0;
    
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < n; j++) {
        if (i !== j && distances[i][j] < Infinity) {
          totalDistance += distances[i][j];
          pathCount++;
        }
      }
    }
    
    return pathCount > 0 ? totalDistance / pathCount : 0;
  }

  private calculateNetworkSpeedup(connectivity: number, clustering: number): number {
    // Quantum networks provide speedup based on connectivity and clustering
    return 1 + (connectivity * 2) + (clustering * 3);
  }

  private getMostActiveTransition(): { from: string; to: string; count: number } {
    let maxCount = 0;
    let mostActive = { from: '', to: '', count: 0 };
    
    for (const [key, transitions] of this.transitions) {
      if (transitions.length > maxCount) {
        const [from, to] = key.split('→');
        maxCount = transitions.length;
        mostActive = { from, to, count: transitions.length };
      }
    }
    
    return mostActive;
  }

  private getThreadColor(threadId: string): string {
    const colors: Record<string, string> = {
      quantum: '#4f46e5',
      ai: '#10b981',
      blockchain: '#f59e0b',
      'spatial-iot': '#ef4444',
      apps: '#8b5cf6',
      default: '#6b7280'
    };
    
    return colors[threadId] || colors.default;
  }

  private getEdgeColor(probability: number): string {
    if (probability > 0.9) return '#10b981'; // Green for high probability
    if (probability > 0.7) return '#f59e0b'; // Yellow for medium
    return '#ef4444'; // Red for low
  }
}

// Supporting types and interfaces
export interface PathConstraints {
  maxCost?: number;
  minProbability?: number;
  maxTransitions?: number;
  requiredThreads?: string[];
}

export interface ThreadExecutionResult {
  threadId: string;
  gateName: string;
  gateIndex: number;
  success: boolean;
  executionTime: number;
  timestamp: number;
  error?: string;
}

export interface CircuitExecutionResult {
  circuitId: string;
  success: boolean;
  executionTime: number;
  successRate: number;
  quantumSpeedup: number;
  entanglementCreated: boolean;
  threadResults: ThreadExecutionResult[];
  qubitAllocation: QubitAllocation;
  error?: string;
}

export interface QubitAllocation {
  [threadId: string]: {
    startQubit: number;
    endQubit: number;
    qubitCount: number;
  };
}

export interface EntanglementEdge {
  from: string;
  to: string;
  strength: number;
  type: 'strong' | 'medium' | 'weak';
}

export interface EntanglementAnalysis {
  nodes: string[];
  edges: EntanglementEdge[];
  entanglementMatrix: number[][];
  connectivity: number;
  clusteringCoefficient: number;
  averagePathLength: number;
  quantumSpeedup: number;
}

export interface TransitionStatistics {
  totalTransitions: number;
  averageCost: number;
  averageProbability: number;
  threadTransitions: Record<string, number>;
  mostActiveTransition: { from: string; to: string; count: number };
  transitionHistory: TransitionPath[];
}

export interface GraphVisualization {
  nodes: VisualizationNode[];
  edges: VisualizationEdge[];
  metadata: TransitionStatistics;
}

export interface VisualizationNode {
  id: string;
  label: string;
  state: ThreadState;
  amplitude: ComplexNumber;
  size: number;
  color: string;
}

export interface VisualizationEdge {
  from: string;
  to: string;
  label: string;
  width: number;
  color: string;
  transitions: number;
}

// Export default instance
export const stateTransitionGraph = new StateTransitionGraph();