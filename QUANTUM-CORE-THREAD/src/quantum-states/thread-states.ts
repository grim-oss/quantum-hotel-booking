/**
 * Quantum Thread State Management System
 * CONNECTS TO: All thread states in the quantum orchestration architecture
 */

// Quantum computational basis and entangled states
export enum ThreadState {
  // Computational basis states
  ZERO = '|0⟩',
  ONE = '|1⟩',
  PLUS = '|+⟩',
  MINUS = '|-⟩',
  
  // Bell states (maximally entangled)
  BELL_PLUS = '|Φ⁺⟩',
  BELL_MINUS = '|Φ⁻⟩',
  BELL_PSI_PLUS = '|Ψ⁺⟩',
  BELL_PSI_MINUS = '|Ψ⁻⟩',
  
  // Thread-specific quantum states
  AI_THINKING = '|AI_Ψ⟩',
  BLOCKCHAIN_VALIDATING = '|BC_Φ⟩',
  SPATIAL_RENDERING = '|SP_Θ⟩',
  IOT_SENSING = '|IoT_Λ⟩',
  
  // Error and superposition states
  SUPERPOSITION = '|α0⟩ + |β1⟩',
  ERROR_STATE = '|ε⟩',
  MEASURING = '|M⟩',
  COHERENT = '|C⟩',
  DECOHERED = '|D⟩'
}

// Complex number representation for quantum amplitudes
export class ComplexNumber {
  constructor(
    public real: number,
    public imag: number
  ) {}

  get magnitude(): number {
    return Math.sqrt(this.real ** 2 + this.imag ** 2);
  }

  get phase(): number {
    return Math.atan2(this.imag, this.real);
  }

  add(other: ComplexNumber): ComplexNumber {
    return new ComplexNumber(
      this.real + other.real,
      this.imag + other.imag
    );
  }

  multiply(other: ComplexNumber): ComplexNumber {
    return new ComplexNumber(
      this.real * other.real - this.imag * other.imag,
      this.real * other.imag + this.imag * other.real
    );
  }

  conjugate(): ComplexNumber {
    return new ComplexNumber(this.real, -this.imag);
  }

  toString(): string {
    return `${this.real} ${this.imag >= 0 ? '+' : ''}${this.imag}i`;
  }
}

// Quantum thread state with entanglement capabilities
export class ThreadQuantumState {
  private entangledThreads: Set<string> = new Set();
  private measurementHistory: Measurement[] = [];
  private coherenceTime: number = 0;
  
  constructor(
    public threadId: string,
    public state: ThreadState,
    public amplitude: ComplexNumber,
    public connections: string[] = [],
    public qubits: QuantumBit[] = []
  ) {
    this.coherenceTime = Date.now();
  }

  /**
   * Create entanglement with another thread
   */
  entangleWith(threadId: string, bellState: ThreadState): void {
    this.entangledThreads.add(threadId);
    
    // Apply Bell state transformation
    switch (bellState) {
      case ThreadState.BELL_PLUS:
        this.applyBellPlus();
        break;
      case ThreadState.BELL_MINUS:
        this.applyBellMinus();
        break;
      case ThreadState.BELL_PSI_PLUS:
        this.applyBellPsiPlus();
        break;
      case ThreadState.BELL_PSI_MINUS:
        this.applyBellPsiMinus();
        break;
    }
  }

  /**
   * Break entanglement with a thread
   */
  disentangleFrom(threadId: string): void {
    this.entangledThreads.delete(threadId);
    this.state = this.collapseToBaseState();
  }

  /**
   * Apply quantum gate to the state
   */
  applyGate(gate: QuantumGate): void {
    this.amplitude = gate.transform(this.amplitude);
    this.qubits = this.qubits.map(qubit => gate.applyToQubit(qubit));
    
    // Update coherence time
    this.coherenceTime = Date.now();
  }

  /**
   * Measure the quantum state
   */
  measure(): MeasurementResult {
    const probability = this.amplitude.magnitude ** 2;
    const result = Math.random() < probability ? 1 : 0;
    
    const measurement: Measurement = {
      timestamp: Date.now(),
      result,
      probability,
      threadId: this.threadId,
      state: this.state
    };
    
    this.measurementHistory.push(measurement);
    
    // Collapse state based on measurement
    this.collapse(result);
    
    return {
      value: result,
      measurement,
      entangledThreads: Array.from(this.entangledThreads)
    };
  }

  /**
   * Create superposition of multiple states
   */
  createSuperposition(states: ThreadState[], weights: ComplexNumber[]): void {
    if (states.length !== weights.length) {
      throw new Error('States and weights must have same length');
    }
    
    // Normalize weights
    const totalWeight = weights.reduce((sum, w) => 
      sum.add(w.multiply(w.conjugate())), new ComplexNumber(0, 0)
    );
    
    const normalizedWeights = weights.map(w => 
      w.multiply(new ComplexNumber(1 / Math.sqrt(totalWeight.magnitude), 0))
    );
    
    this.state = ThreadState.SUPERPOSITION;
    this.amplitude = normalizedWeights[0];
  }

  /**
   * Get state fidelity (closeness to ideal state)
   */
  getFidelity(idealState: ThreadState): number {
    // Calculate quantum state fidelity
    const idealAmplitude = this.getIdealAmplitude(idealState);
    const overlap = this.amplitude.multiply(idealAmplitude.conjugate());
    return overlap.magnitude ** 2;
  }

  /**
   * Get coherence status
   */
  getCoherenceStatus(): CoherenceStatus {
    const timeElapsed = Date.now() - this.coherenceTime;
    const isCoherent = timeElapsed < 1000; // 1 second coherence time
    
    return {
      isCoherent,
      coherenceTime: timeElapsed,
      decoherenceProbability: Math.min(timeElapsed / 10000, 1)
    };
  }

  /**
   * Export state for persistence
   */
  toJSON(): ThreadStateJSON {
    return {
      threadId: this.threadId,
      state: this.state,
      amplitude: {
        real: this.amplitude.real,
        imag: this.amplitude.imag
      },
      connections: this.connections,
      entangledThreads: Array.from(this.entangledThreads),
      coherenceTime: this.coherenceTime,
      measurementCount: this.measurementHistory.length
    };
  }

  private applyBellPlus(): void {
    // |Φ⁺⟩ = (|00⟩ + |11⟩)/√2
    this.amplitude = new ComplexNumber(1 / Math.sqrt(2), 0);
  }

  private applyBellMinus(): void {
    // |Φ⁻⟩ = (|00⟩ - |11⟩)/√2
    this.amplitude = new ComplexNumber(1 / Math.sqrt(2), 0);
  }

  private applyBellPsiPlus(): void {
    // |Ψ⁺⟩ = (|01⟩ + |10⟩)/√2
    this.amplitude = new ComplexNumber(1 / Math.sqrt(2), 0);
  }

  private applyBellPsiMinus(): void {
    // |Ψ⁻⟩ = (|01⟩ - |10⟩)/√2
    this.amplitude = new ComplexNumber(1 / Math.sqrt(2), 0);
  }

  private collapseToBaseState(): ThreadState {
    // Collapse to |0⟩ or |1⟩ based on current amplitude
    const probability = this.amplitude.magnitude ** 2;
    return Math.random() < probability ? ThreadState.ONE : ThreadState.ZERO;
  }

  private collapse(result: number): void {
    this.state = result === 1 ? ThreadState.ONE : ThreadState.ZERO;
    this.amplitude = new ComplexNumber(result, 0);
  }

  private getIdealAmplitude(state: ThreadState): ComplexNumber {
    const amplitudes: Record<ThreadState, ComplexNumber> = {
      [ThreadState.ZERO]: new ComplexNumber(1, 0),
      [ThreadState.ONE]: new ComplexNumber(0, 1),
      [ThreadState.PLUS]: new ComplexNumber(1 / Math.sqrt(2), 0),
      [ThreadState.MINUS]: new ComplexNumber(1 / Math.sqrt(2), 0),
      [ThreadState.BELL_PLUS]: new ComplexNumber(1 / Math.sqrt(2), 0),
      [ThreadState.BELL_MINUS]: new ComplexNumber(1 / Math.sqrt(2), 0),
      [ThreadState.BELL_PSI_PLUS]: new ComplexNumber(1 / Math.sqrt(2), 0),
      [ThreadState.BELL_PSI_MINUS]: new ComplexNumber(1 / Math.sqrt(2), 0),
      [ThreadState.AI_THINKING]: new ComplexNumber(0.7, 0.3),
      [ThreadState.BLOCKCHAIN_VALIDATING]: new ComplexNumber(0.5, 0.5),
      [ThreadState.SPATIAL_RENDERING]: new ComplexNumber(0.8, 0.2),
      [ThreadState.IOT_SENSING]: new ComplexNumber(0.6, 0.4),
      [ThreadState.SUPERPOSITION]: new ComplexNumber(1 / Math.sqrt(2), 1 / Math.sqrt(2)),
      [ThreadState.ERROR_STATE]: new ComplexNumber(0, 0),
      [ThreadState.MEASURING]: new ComplexNumber(0.5, 0.5),
      [ThreadState.COHERENT]: new ComplexNumber(1, 0),
      [ThreadState.DECOHERED]: new ComplexNumber(0, 1)
    };
    
    return amplitudes[state] || new ComplexNumber(1, 0);
  }
}

// Supporting types and interfaces
export interface QuantumBit {
  id: string;
  state: ThreadState;
  amplitude: ComplexNumber;
  errorRate: number;
  t1Time: number; // Energy relaxation time
  t2Time: number; // Phase coherence time
}

export interface Measurement {
  timestamp: number;
  result: number;
  probability: number;
  threadId: string;
  state: ThreadState;
}

export interface MeasurementResult {
  value: number;
  measurement: Measurement;
  entangledThreads: string[];
}

export interface CoherenceStatus {
  isCoherent: boolean;
  coherenceTime: number;
  decoherenceProbability: number;
}

export interface ThreadStateJSON {
  threadId: string;
  state: ThreadState;
  amplitude: { real: number; imag: number };
  connections: string[];
  entangledThreads: string[];
  coherenceTime: number;
  measurementCount: number;
}

export interface QuantumGate {
  name: string;
  matrix: ComplexNumber[][];
  transform(amplitude: ComplexNumber): ComplexNumber;
  applyToQubit(qubit: QuantumBit): QuantumBit;
}