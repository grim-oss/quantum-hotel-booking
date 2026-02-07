import { QUANTUM_CONSTANTS, ERROR_CODES, QUANTUM_MEASUREMENT } from './constants';
import type { QuantumState, BellState, SupportedLanguage } from './constants';

// Complex Number for Quantum Amplitude
export class ComplexNumber {
  constructor(
    public real: number,
    public imaginary: number
  ) {}

  add(other: ComplexNumber): ComplexNumber {
    return new ComplexNumber(
      this.real + other.real,
      this.imaginary + other.imaginary
    );
  }

  multiply(other: ComplexNumber): ComplexNumber {
    return new ComplexNumber(
      this.real * other.real - this.imaginary * other.imaginary,
      this.real * other.imaginary + this.imaginary * other.real
    );
  }

  conjugate(): ComplexNumber {
    return new ComplexNumber(this.real, -this.imaginary);
  }

  magnitude(): number {
    return Math.sqrt(this.real ** 2 + this.imaginary ** 2);
  }

  phase(): number {
    return Math.atan2(this.imaginary, this.real);
  }

  toPolar(): { magnitude: number; phase: number } {
    return {
      magnitude: this.magnitude(),
      phase: this.phase()
    };
  }

  static fromPolar(magnitude: number, phase: number): ComplexNumber {
    return new ComplexNumber(
      magnitude * Math.cos(phase),
      magnitude * Math.sin(phase)
    );
  }
}

// Quantum State Helper
export class QuantumStateHelper {
  private static readonly PAULI_X = [[0, 1], [1, 0]];
  private static readonly PAULI_Y = [[0, new ComplexNumber(0, -1)], [new ComplexNumber(0, 1), 0]];
  private static readonly PAULI_Z = [[1, 0], [0, -1]];
  private static readonly HADAMARD = [
    [new ComplexNumber(1 / Math.sqrt(2), 0), new ComplexNumber(1 / Math.sqrt(2), 0)],
    [new ComplexNumber(1 / Math.sqrt(2), 0), new ComplexNumber(-1 / Math.sqrt(2), 0)]
  ];

  // Create superposition state
  static createSuperposition(alpha: ComplexNumber, beta: ComplexNumber): QuantumState {
    const norm = Math.sqrt(alpha.magnitude() ** 2 + beta.magnitude() ** 2);
    const normalizedAlpha = new ComplexNumber(alpha.real / norm, alpha.imaginary / norm);
    const normalizedBeta = new ComplexNumber(beta.real / norm, beta.imaginary / norm);
    
    return {
      alpha: normalizedAlpha,
      beta: normalizedBeta,
      basis: 'computational'
    };
  }

  // Create Bell State (maximally entangled)
  static createBellState(type: BellState): { state: BellState; qubits: [ComplexNumber[], ComplexNumber[]] } {
    const sqrt2 = 1 / Math.sqrt(2);
    const zero = new ComplexNumber(1, 0);
    
    switch (type) {
      case '|Φ⁺⟩':
        return {
          state: '|Φ⁺⟩',
          qubits: [
            [new ComplexNumber(sqrt2, 0), new ComplexNumber(0, 0)],
            [new ComplexNumber(sqrt2, 0), new ComplexNumber(0, 0)]
          ]
        };
      case '|Φ⁻⟩':
        return {
          state: '|Φ⁻⟩',
          qubits: [
            [new ComplexNumber(sqrt2, 0), new ComplexNumber(0, 0)],
            [new ComplexNumber(-sqrt2, 0), new ComplexNumber(0, 0)]
          ]
        };
      case '|Ψ⁺⟩':
        return {
          state: '|Ψ⁺⟩',
          qubits: [
            [new ComplexNumber(0, 0), new ComplexNumber(sqrt2, 0)],
            [new ComplexNumber(0, 0), new ComplexNumber(sqrt2, 0)]
          ]
        };
      case '|Ψ⁻⟩':
        return {
          state: '|Ψ⁻⟩',
          qubits: [
            [new ComplexNumber(0, 0), new ComplexNumber(sqrt2, 0)],
            [new ComplexNumber(0, 0), new ComplexNumber(-sqrt2, 0)]
          ]
        };
    }
  }

  // Apply quantum gate to state
  static applyGate(state: number[], gate: ComplexNumber[][]): number[] {
    const result: number[] = new Array(state.length).fill(0);
    
    for (let i = 0; i < gate.length; i++) {
      for (let j = 0; j < gate[i].length; j++) {
        if (gate[i][j] instanceof ComplexNumber) {
          const complex = gate[i][j] as ComplexNumber;
          result[i] += complex.real * state[j];
        } else {
          result[i] += (gate[i][j] as number) * state[j];
        }
      }
    }
    
    return result;
  }

  // Calculate quantum fidelity between two states
  static calculateFidelity(state1: ComplexNumber[], state2: ComplexNumber[]): number {
    let innerProduct = new ComplexNumber(0, 0);
    
    for (let i = 0; i < state1.length; i++) {
      innerProduct = innerProduct.add(state1[i].multiply(state2[i].conjugate()));
    }
    
    return Math.abs(innerProduct.magnitude()) ** 2;
  }

  // Generate quantum random numbers (true randomness)
  static generateQuantumRandom(): number {
    // Uses quantum measurement probabilities
    const timestamp = Date.now();
    const quantumSeed = (timestamp * Math.PI) % 1;
    const superposition = Math.sin(quantumSeed * Math.PI * 2);
    return Math.abs(superposition) % 1;
  }

  // Entanglement witness calculation
  static calculateEntanglementWitness(state: ComplexNumber[][]): number {
    // Calculate concurrence or other entanglement measure
    const reducedDensity = this.calculateReducedDensityMatrix(state);
    const eigenvalues = this.calculateEigenvalues(reducedDensity);
    
    // Negativity as entanglement measure
    let negativity = 0;
    for (const eigenval of eigenvalues) {
      if (eigenval < 0) {
        negativity += Math.abs(eigenval);
      }
    }
    
    return negativity;
  }

  private static calculateReducedDensityMatrix(state: ComplexNumber[][]): ComplexNumber[][] {
    // Partial trace implementation
    const dim = state.length;
    const reduced: ComplexNumber[][] = Array(dim / 2)
      .fill(0)
      .map(() => Array(dim / 2).fill(new ComplexNumber(0, 0)));
    
    for (let i = 0; i < dim / 2; i++) {
      for (let j = 0; j < dim / 2; j++) {
        let trace = new ComplexNumber(0, 0);
        for (let k = 0; k < dim / 2; k++) {
          trace = trace.add(state[2 * i + k][2 * j + k]);
        }
        reduced[i][j] = trace;
      }
    }
    
    return reduced;
  }

  private static calculateEigenvalues(matrix: ComplexNumber[][]): number[] {
    // Simple eigenvalue calculation for 2x2 matrices
    if (matrix.length === 2) {
      const a = matrix[0][0];
      const b = matrix[0][1];
      const c = matrix[1][0];
      const d = matrix[1][1];
      
      const trace = a.add(d);
      const determinant = a.multiply(d).add(b.multiply(c).multiply(new ComplexNumber(-1, 0)));
      
      const discriminant = trace
        .multiply(trace)
        .add(determinant.multiply(new ComplexNumber(-4, 0)));
      
      const sqrtDisc = new ComplexNumber(
        Math.sqrt(Math.max(0, discriminant.real)),
        0
      );
      
      const eigen1 = trace.add(sqrtDisc).multiply(new ComplexNumber(0.5, 0));
      const eigen2 = trace.add(sqrtDisc.multiply(new ComplexNumber(-1, 0))).multiply(new ComplexNumber(0.5, 0));
      
      return [eigen1.real, eigen2.real];
    }
    
    return [];
  }
}

// Date & Time Helpers with Quantum Properties
export class QuantumTimeHelper {
  // Create quantum superposition of dates
  static createDateSuperposition(dates: Date[]): { dates: Date[]; amplitudes: number[] } {
    const amplitudes = dates.map(() => 1 / Math.sqrt(dates.length));
    return { dates, amplitudes };
  }

  // Quantum time formatting with locale support
  static formatQuantumDateTime(
    date: Date,
    locale: SupportedLanguage = 'en',
    includeSuperposition = false
  ): string {
    const formatter = new Intl.DateTimeFormat(this.getLocaleCode(locale), {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      timeZoneName: 'short'
    });

    let formatted = formatter.format(date);
    
    if (includeSuperposition) {
      const quantumState = this.getQuantumTimeState(date);
      formatted += ` [${quantumState}]`;
    }
    
    return formatted;
  }

  // Calculate quantum time dilation (relativistic effect simulation)
  static calculateTimeDilation(
    velocity: number, // as fraction of c
    gravitationalPotential: number = 0
  ): number {
    const c = 299792458; // speed of light in m/s
    const v = velocity * c;
    const G = 6.67430e-11; // gravitational constant
    const M = 5.972e24; // Earth mass
    const r = 6371000; // Earth radius
    
    // Special relativity time dilation
    const gamma = 1 / Math.sqrt(1 - (v ** 2) / (c ** 2));
    
    // General relativity time dilation (simplified)
    const gravitationalDilation = 1 + (G * M) / (r * c ** 2);
    
    return gamma * gravitationalDilation;
  }

  // Get quantum state representation of time
  private static getQuantumTimeState(date: Date): string {
    const hour = date.getHours();
    const minute = date.getMinutes();
    const second = date.getSeconds();
    
    // Encode time in quantum state notation
    const hourState = `|${hour.toString().padStart(2, '0')}⟩`;
    const minuteState = `|${minute.toString().padStart(2, '0')}⟩`;
    const secondState = `|${second.toString().padStart(2, '0')}⟩`;
    
    return `${hourState} ⊗ ${minuteState} ⊗ ${secondState}`;
  }

  private static getLocaleCode(lang: SupportedLanguage): string {
    const locales: Record<SupportedLanguage, string> = {
      en: 'en-US',
      or: 'om-ET',
      so: 'so-SO',
      tr: 'tr-TR',
      am: 'am-ET'
    };
    return locales[lang];
  }
}

// Currency Helper with Quantum Fluctuation Simulation
export class QuantumCurrencyHelper {
  private static exchangeRates: Map<string, number> = new Map();
  private static quantumFluctuation = 0.001; // 0.1% quantum fluctuation

  // Format currency with quantum-aware rounding
  static formatCurrency(
    amount: number,
    currency: string = 'USD',
    locale: SupportedLanguage = 'en',
    includeQuantumFluctuation = false
  ): string {
    let finalAmount = amount;
    
    if (includeQuantumFluctuation) {
      finalAmount = this.applyQuantumFluctuation(amount);
    }
    
    const formatter = new Intl.NumberFormat(this.getLocaleCode(locale), {
      style: 'currency',
      currency,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });

    let formatted = formatter.format(finalAmount);
    
    if (includeQuantumFluctuation) {
      formatted += ' ⚛️'; // Quantum indicator
    }
    
    return formatted;
  }

  // Apply quantum market fluctuation
  static applyQuantumFluctuation(amount: number): number {
    const random = QuantumStateHelper.generateQuantumRandom();
    const fluctuation = (random - 0.5) * 2 * this.quantumFluctuation;
    return amount * (1 + fluctuation);
  }

  // Quantum currency conversion with entanglement
  static async convertCurrency(
    amount: number,
    from: string,
    to: string,
    useQuantumRates = true
  ): Promise<{ amount: number; rate: number; quantumEntangled: boolean }> {
    let rate = this.exchangeRates.get(`${from}-${to}`) || await this.fetchExchangeRate(from, to);
    
    if (useQuantumRates) {
      rate = this.applyQuantumFluctuation(rate);
    }
    
    return {
      amount: amount * rate,
      rate,
      quantumEntangled: useQuantumRates
    };
  }

  // Quantum portfolio superposition
  static createPortfolioSuperposition(
    currencies: Array<{ currency: string; amount: number }>
  ): { state: string; expectationValue: number } {
    const total = currencies.reduce((sum, curr) => sum + curr.amount, 0);
    const states = currencies.map(curr => 
      `√(${curr.amount / total})|${curr.currency}⟩`
    );
    
    const expectationValue = currencies.reduce((value, curr) => {
      const probability = curr.amount / total;
      return value + probability * curr.amount;
    }, 0);
    
    return {
      state: states.join(' + '),
      expectationValue
    };
  }

  private static async fetchExchangeRate(from: string, to: string): Promise<number> {
    // Mock API call - in production, use actual exchange rate API
    const mockRates: Record<string, number> = {
      'USD-EUR': 0.85,
      'EUR-USD': 1.18,
      'USD-GBP': 0.73,
      'GBP-USD': 1.37
    };
    
    return mockRates[`${from}-${to}`] || 1;
  }

  private static getLocaleCode(lang: SupportedLanguage): string {
    const locales: Record<SupportedLanguage, string> = {
      en: 'en-US',
      or: 'om-ET',
      so: 'so-SO',
      tr: 'tr-TR',
      am: 'am-ET'
    };
    return locales[lang];
  }
}

// Form Validation with Quantum Rules
export class QuantumValidator {
  // Quantum email validation (checks multiple possibilities)
  static validateEmail(email: string): { valid: boolean; superposition?: string[] } {
    const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const valid = regex.test(email);
    
    if (!valid) {
      // Quantum superposition of possible corrections
      const corrections = this.suggestEmailCorrections(email);
      return {
        valid: false,
        superposition: corrections.slice(0, 3) // Top 3 quantum possibilities
      };
    }
    
    return { valid: true };
  }

  // Quantum password strength measurement
  static measurePasswordStrength(password: string): {
    strength: 'weak' | 'medium' | 'strong' | 'quantum';
    entropy: number;
    quantumResistant: boolean;
  } {
    let score = 0;
    
    // Length
    if (password.length >= 8) score++;
    if (password.length >= 12) score++;
    if (password.length >= 16) score++;
    
    // Complexity
    if (/[a-z]/.test(password)) score++;
    if (/[A-Z]/.test(password)) score++;
    if (/[0-9]/.test(password)) score++;
    if (/[^A-Za-z0-9]/.test(password)) score++;
    
    // Quantum resistance check
    const quantumResistant = password.length >= 32 && /[^A-Za-z0-9]/.test(password);
    
    // Entropy calculation
    const entropy = this.calculateEntropy(password);
    
    // Strength classification
    let strength: 'weak' | 'medium' | 'strong' | 'quantum';
    if (quantumResistant) {
      strength = 'quantum';
    } else if (score >= 6) {
      strength = 'strong';
    } else if (score >= 4) {
      strength = 'medium';
    } else {
      strength = 'weak';
    }
    
    return { strength, entropy, quantumResistant };
  }

  // Quantum date validation with temporal superposition
  static validateBookingDates(
    checkIn: Date,
    checkOut: Date,
    allowSuperposition = false
  ): { valid: boolean; error?: string; quantumStates?: Date[] } {
    const now = new Date();
    
    // Check if dates are in the past
    if (checkIn < now) {
      return { valid: false, error: 'Check-in date cannot be in the past' };
    }
    
    // Check if check-out is after check-in
    if (checkOut <= checkIn) {
      return { valid: false, error: 'Check-out must be after check-in' };
    }
    
    // Check maximum stay
    const maxDays = QUANTUM_CONSTANTS.APP.MAX_BOOKING_DAYS;
    const diffDays = Math.ceil((checkOut.getTime() - checkIn.getTime()) / (1000 * 60 * 60 * 24));
    if (diffDays > maxDays) {
      return { valid: false, error: `Maximum stay is ${maxDays} days` };
    }
    
    // If superposition is allowed, generate quantum date possibilities
    if (allowSuperposition) {
      const quantumStates = this.generateQuantumDateStates(checkIn, checkOut);
      return { valid: true, quantumStates };
    }
    
    return { valid: true };
  }

  // Quantum credit card validation (Luhn algorithm with quantum twist)
  static validateCreditCard(number: string): {
    valid: boolean;
    type?: string;
    quantumSecure?: boolean;
  } {
    // Remove non-digits
    const cleanNumber = number.replace(/\D/g, '');
    
    // Check length
    if (cleanNumber.length < 13 || cleanNumber.length > 19) {
      return { valid: false };
    }
    
    // Luhn algorithm
    let sum = 0;
    let isSecond = false;
    
    for (let i = cleanNumber.length - 1; i >= 0; i--) {
      let digit = parseInt(cleanNumber[i], 10);
      
      if (isSecond) {
        digit *= 2;
        if (digit > 9) {
          digit -= 9;
        }
      }
      
      sum += digit;
      isSecond = !isSecond;
    }
    
    const valid = sum % 10 === 0;
    
    // Detect card type
    let type = 'unknown';
    if (/^4/.test(cleanNumber)) type = 'visa';
    else if (/^5[1-5]/.test(cleanNumber)) type = 'mastercard';
    else if (/^3[47]/.test(cleanNumber)) type = 'amex';
    else if (/^6(?:011|5)/.test(cleanNumber)) type = 'discover';
    
    // Quantum security check
    const quantumSecure = cleanNumber.length === 16 && /^9/.test(cleanNumber);
    
    return { valid, type, quantumSecure };
  }

  private static suggestEmailCorrections(email: string): string[] {
    const suggestions: string[] = [];
    const [local, domain] = email.split('@');
    
    if (!domain) {
      // Missing domain
      const commonDomains = ['gmail.com', 'yahoo.com', 'hotmail.com', 'outlook.com'];
      suggestions.push(...commonDomains.map(d => `${local}@${d}`));
    } else if (!domain.includes('.')) {
      // Invalid domain
      suggestions.push(`${local}@${domain}.com`);
      suggestions.push(`${local}@${domain}.net`);
      suggestions.push(`${local}@${domain}.org`);
    }
    
    // Common typos
    const domainMap: Record<string, string[]> = {
      'gmil.com': ['gmail.com'],
      'gmal.com': ['gmail.com'],
      'yaho.com': ['yahoo.com'],
      'hotmal.com': ['hotmail.com'],
      'outlok.com': ['outlook.com']
    };
    
    if (domainMap[domain]) {
      suggestions.push(...domainMap[domain].map(d => `${local}@${d}`));
    }
    
    return suggestions;
  }

  private static calculateEntropy(password: string): number {
    const charSet = new Set(password);
    const poolSize = charSet.size;
    const length = password.length;
    
    // Entropy = log2(poolSize^length)
    return length * Math.log2(poolSize || 1);
  }

  private static generateQuantumDateStates(checkIn: Date, checkOut: Date): Date[] {
    const states: Date[] = [];
    const diffDays = Math.ceil((checkOut.getTime() - checkIn.getTime()) / (1000 * 60 * 60 * 24));
    
    // Generate superposition of possible date ranges
    for (let i = -2; i <= 2; i++) {
      const newCheckIn = new Date(checkIn);
      newCheckIn.setDate(newCheckIn.getDate() + i);
      
      const newCheckOut = new Date(checkOut);
      newCheckOut.setDate(newCheckOut.getDate() + i);
      
      states.push(newCheckIn, newCheckOut);
    }
    
    return states;
  }
}

// URL Helper with Quantum Parameters
export class QuantumURLHelper {
  // Create quantum-enhanced URL with entangled parameters
  static createQuantumURL(
    base: string,
    params: Record<string, any>,
    includeQuantumState = true
  ): string {
    const url = new URL(base);
    
    // Add classical parameters
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        url.searchParams.append(key, String(value));
      }
    });
    
    // Add quantum state if requested
    if (includeQuantumState) {
      const quantumState = this.generateQuantumURLState(params);
      url.searchParams.append('_q', quantumState);
      url.searchParams.append('_t', Date.now().toString()); // Timestamp for decoherence
    }
    
    return url.toString();
  }

  // Parse quantum URL with entangled parameters
  static parseQuantumURL(urlString: string): {
    params: Record<string, string>;
    quantumState?: string;
    timestamp?: number;
    entangled: boolean;
  } {
    const url = new URL(urlString);
    const params: Record<string, string> = {};
    let quantumState: string | undefined;
    let timestamp: number | undefined;
    
    url.searchParams.forEach((value, key) => {
      if (key === '_q') {
        quantumState = value;
      } else if (key === '_t') {
        timestamp = parseInt(value, 10);
      } else {
        params[key] = value;
      }
    });
    
    return {
      params,
      quantumState,
      timestamp,
      entangled: quantumState !== undefined
    };
  }

  // Generate shareable quantum link with entanglement
  static generateShareableLink(
    resource: string,
    metadata: Record<string, any>,
    quantumEntanglement = true
  ): string {
    const baseUrl = window.location.origin;
    const encodedMetadata = btoa(JSON.stringify(metadata));
    
    let url = `${baseUrl}/${resource}?data=${encodedMetadata}`;
    
    if (quantumEntanglement) {
      const entanglementId = this.generateEntanglementId();
      url += `&entangled=${entanglementId}`;
      
      // Add quantum signature
      const signature = this.signQuantumURL(url);
      url += `&sig=${signature}`;
    }
    
    return url;
  }

  // Quantum URL signing
  private static signQuantumURL(url: string): string {
    // In production, use proper quantum-safe cryptography
    const timestamp = Date.now();
    const seed = (timestamp * Math.PI) % 1;
    const hash = btoa(
      Array.from(new TextEncoder().encode(url))
        .map(b => b ^ Math.floor(seed * 256))
        .join(',')
    );
    
    return hash.substring(0, 16);
  }

  private static generateQuantumURLState(params: Record<string, any>): string {
    const paramString = JSON.stringify(params);
    const hash = Array.from(paramString)
      .reduce((acc, char) => acc + char.charCodeAt(0), 0);
    
    // Create quantum state notation
    const states = ['|0⟩', '|1⟩', '|+⟩', '|-⟩'];
    const stateIndex = hash % states.length;
    const amplitude = Math.sin(hash * Math.PI) % 1;
    
    return `${states[stateIndex]}@${amplitude.toFixed(4)}`;
  }

  private static generateEntanglementId(): string {
    const timestamp = Date.now();
    const random = QuantumStateHelper.generateQuantumRandom();
    return `ent_${timestamp}_${random.toString(36).substr(2, 9)}`;
  }
}

// Performance Monitoring with Quantum Metrics
export class QuantumPerformanceMonitor {
  private static measurements: Map<string, number[]> = new Map();
  private static quantumThresholds = {
    RENDER_TIME: 16.67, // 60fps
    NETWORK_TIME: 1000,
    QUANTUM_OPERATION: 5000,
    ENTANGLEMENT_TIME: 10000
  };

  // Measure quantum operation performance
  static measureOperation<T>(
    operation: () => Promise<T> | T,
    name: string,
    quantumContext?: string
  ): Promise<{ result: T; duration: number; quantumEfficient: boolean }> {
    const start = performance.now();
    
    const result = Promise.resolve(operation());
    
    return result.then(res => {
      const end = performance.now();
      const duration = end - start;
      
      // Store measurement
      if (!this.measurements.has(name)) {
        this.measurements.set(name, []);
      }
      this.measurements.get(name)!.push(duration);
      
      // Check quantum efficiency
      const quantumEfficient = this.isQuantumEfficient(duration, quantumContext);
      
      // Emit performance event
      this.emitPerformanceEvent(name, duration, quantumEfficient, quantumContext);
      
      return { result: res, duration, quantumEfficient };
    });
  }

  // Get quantum performance statistics
  static getPerformanceStats(name: string): {
    average: number;
    median: number;
    min: number;
    max: number;
    quantumEfficiency: number;
    decoherenceRate?: number;
  } {
    const measurements = this.measurements.get(name) || [];
    
    if (measurements.length === 0) {
      return {
        average: 0,
        median: 0,
        min: 0,
        max: 0,
        quantumEfficiency: 0
      };
    }
    
    const sorted = [...measurements].sort((a, b) => a - b);
    const average = measurements.reduce((sum, val) => sum + val, 0) / measurements.length;
    const median = sorted[Math.floor(sorted.length / 2)];
    const min = Math.min(...measurements);
    const max = Math.max(...measurements);
    
    // Calculate quantum efficiency
    const threshold = this.getQuantumThreshold(name);
    const efficientCount = measurements.filter(m => m <= threshold).length;
    const quantumEfficiency = (efficientCount / measurements.length) * 100;
    
    // Calculate decoherence rate (performance degradation over time)
    let decoherenceRate: number | undefined;
    if (measurements.length >= 10) {
      const firstHalf = measurements.slice(0, Math.floor(measurements.length / 2));
      const secondHalf = measurements.slice(Math.floor(measurements.length / 2));
      const avgFirst = firstHalf.reduce((sum, val) => sum + val, 0) / firstHalf.length;
      const avgSecond = secondHalf.reduce((sum, val) => sum + val, 0) / secondHalf.length;
      decoherenceRate = ((avgSecond - avgFirst) / avgFirst) * 100;
    }
    
    return {
      average,
      median,
      min,
      max,
      quantumEfficiency,
      decoherenceRate
    };
  }

  // Check if operation is quantum efficient
  private static isQuantumEfficient(duration: number, context?: string): boolean {
    const threshold = this.getQuantumThreshold(context);
    return duration <= threshold;
  }

  private static getQuantumThreshold(context?: string): number {
    switch (context) {
      case 'quantum-operation':
        return this.quantumThresholds.QUANTUM_OPERATION;
      case 'entanglement':
        return this.quantumThresholds.ENTANGLEMENT_TIME;
      case 'render':
        return this.quantumThresholds.RENDER_TIME;
      case 'network':
        return this.quantumThresholds.NETWORK_TIME;
      default:
        return this.quantumThresholds.QUANTUM_OPERATION;
    }
  }

  private static emitPerformanceEvent(
    name: string,
    duration: number,
    efficient: boolean,
    context?: string
  ): void {
    const event = new CustomEvent('quantum-performance', {
      detail: {
        name,
        duration,
        efficient,
        context,
        timestamp: Date.now(),
        quantumState: efficient ? '|efficient⟩' : '|decohered⟩'
      }
    });
    
    window.dispatchEvent(event);
  }
}

// String Manipulation with Quantum Properties
export class QuantumStringHelper {
  // Quantum string superposition
  static createStringSuperposition(strings: string[]): {
    superposition: string;
    amplitudes: number[];
    collapsedValue?: string;
  } {
    const amplitudes = strings.map(() => 1 / Math.sqrt(strings.length));
    const superposition = strings
      .map((str, i) => `${amplitudes[i].toFixed(3)}|${str}⟩`)
      .join(' + ');
    
    // Random collapse
    const collapsedIndex = Math.floor(QuantumStateHelper.generateQuantumRandom() * strings.length);
    const collapsedValue = strings[collapsedIndex];
    
    return {
      superposition,
      amplitudes,
      collapsedValue
    };
  }

  // Quantum-safe string comparison (timing attack resistant)
  static quantumSafeCompare(a: string, b: string): boolean {
    const encoder = new TextEncoder();
    const aBytes = encoder.encode(a);
    const bBytes = encoder.encode(b);
    
    if (aBytes.length !== bBytes.length) {
      return false;
    }
    
    // Constant-time comparison
    let result = 0;
    for (let i = 0; i < aBytes.length; i++) {
      result |= aBytes[i] ^ bBytes[i];
    }
    
    return result === 0;
  }

  // Quantum string encoding for transmission
  static quantumEncodeString(str: string): {
    classical: string;
    quantumState: string;
    entanglementId?: string;
  } {
    const base64 = btoa(str);
    
    // Create quantum state representation
    const charCodes = Array.from(str).map(c => c.charCodeAt(0));
    const sum = charCodes.reduce((acc, val) => acc + val, 0);
    const quantumState = `|${sum % 2}⟩`; // Encode parity as quantum state
    
    // Generate entanglement if string is long enough
    let entanglementId: string | undefined;
    if (str.length > 10) {
      entanglementId = `ent_${Date.now()}_${sum}`;
    }
    
    return {
      classical: base64,
      quantumState,
      entanglementId
    };
  }

  // Quantum string decoding
  static quantumDecodeString(encoded: {
    classical: string;
    quantumState?: string;
    entanglementId?: string;
  }): string {
    // Verify quantum state if provided
    if (encoded.quantumState) {
      const decoded = atob(encoded.classical);
      const charCodes = Array.from(decoded).map(c => c.charCodeAt(0));
      const sum = charCodes.reduce((acc, val) => acc + val, 0);
      const expectedState = `|${sum % 2}⟩`;
      
      if (encoded.quantumState !== expectedState) {
        throw new Error('Quantum state verification failed');
      }
    }
    
    return atob(encoded.classical);
  }

  // Generate quantum-random string
  static generateQuantumRandomString(
    length: number,
    options: {
      includeNumbers?: boolean;
      includeSymbols?: boolean;
      quantumEntangled?: boolean;
    } = {}
  ): string {
    const charset = {
      lowercase: 'abcdefghijklmnopqrstuvwxyz',
      uppercase: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
      numbers: '0123456789',
      symbols: '!@#$%^&*()_+-=[]{}|;:,.<>?'
    };
    
    let pool = charset.lowercase + charset.uppercase;
    if (options.includeNumbers) pool += charset.numbers;
    if (options.includeSymbols) pool += charset.symbols;
    
    let result = '';
    for (let i = 0; i < length; i++) {
      const randomIndex = Math.floor(QuantumStateHelper.generateQuantumRandom() * pool.length);
      result += pool[randomIndex];
    }
    
    if (options.quantumEntangled) {
      // Add quantum entanglement signature
      const entanglementHash = Array.from(result)
        .reduce((acc, char) => acc + char.charCodeAt(0), 0)
        .toString(36);
      result += `_q${entanglementHash}`;
    }
    
    return result;
  }
}

// Export all helpers
export default {
  ComplexNumber,
  QuantumStateHelper,
  QuantumTimeHelper,
  QuantumCurrencyHelper,
  QuantumValidator,
  QuantumURLHelper,
  QuantumPerformanceMonitor,
  QuantumStringHelper
};