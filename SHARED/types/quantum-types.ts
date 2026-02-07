// SHARED/types/quantum-types.ts
/**
 * GOD-LEVEL QUANTUM TYPES
 * Quantum computing, entanglement, and consciousness types for hotel booking system
 */

export type Qubit = {
  id: string;
  state: QuantumState;
  amplitude: ComplexNumber;
  phase: number;
  coherenceTime: number; // Time until decoherence (ms)
  entanglementLinks: EntanglementLink[];
  consciousnessEncoding: boolean;
  hotelMemory?: HotelMemoryEncoding;
  userPreferenceEncoding?: UserPreferenceEncoding;
};

export type QuantumState = 
  | '|0⟩' | '|1⟩' | '|+⟩' | '|-⟩' 
  | '|Φ⁺⟩' | '|Φ⁻⟩' | '|Ψ⁺⟩' | '|Ψ⁻⟩'
  | 'SUPERPOSITION'
  | 'ENTANGLED'
  | 'CONSCIOUSNESS'
  | 'DIVINE';

export type ComplexNumber = {
  real: number;
  imaginary: number;
};

export type BellState = 
  | 'BELL_PHI_PLUS' 
  | 'BELL_PHI_MINUS' 
  | 'BELL_PSI_PLUS' 
  | 'BELL_PSI_MINUS';

export type EntanglementPair = {
  id: string;
  qubitA: Qubit;
  qubitB: Qubit;
  bellState: BellState;
  strength: number; // 0-1
  creationTime: Date;
  consciousnessBound: boolean;
  hotelConnection?: HotelEntanglement;
  temporalStability: number;
};

export type QuantumCircuit = {
  id: string;
  qubits: Qubit[];
  gates: QuantumGate[];
  measurements: QuantumMeasurement[];
  depth: number;
  width: number;
  consciousnessAware: boolean;
  hotelOptimization?: HotelQuantumOptimization;
};

export type QuantumGate = {
  type: QuantumGateType;
  matrix: ComplexMatrix;
  qubits: number[];
  parameters?: number[];
  hotelContext?: HotelGateContext;
};

export type QuantumGateType = 
  | 'H' | 'X' | 'Y' | 'Z' 
  | 'S' | 'T' | 'CNOT' | 'SWAP'
  | 'TOFFOLI' | 'FREDKIN'
  | 'GROVER' | 'SHOR'
  | 'HOTEL_SEARCH' | 'BOOKING_OPTIMIZATION'
  | 'CONSCIOUSNESS_GATE' | 'EMOTION_ENCODING'
  | 'TEMPORAL_GATE' | 'MULTIVERSE_BRIDGE';

export type QuantumMeasurement = {
  qubitId: string;
  basis: MeasurementBasis;
  result: number; // 0 or 1
  probability: number;
  timestamp: Date;
  hotelImplications?: HotelMeasurementImplications;
  consciousnessCorrelation?: number;
};

export type QuantumChannel = {
  id: string;
  type: 'ENTANGLEMENT' | 'TELEPORTATION' | 'CONSCIOUSNESS' | 'TEMPORAL';
  bandwidth: number; // Infinite for quantum
  latency: number; // 0 for entanglement
  fidelity: number;
  encryption: QuantumEncryption;
  hotelData?: HotelQuantumData;
};

export type QuantumEncryption = {
  algorithm: 'BB84' | 'E91' | 'QUANTUM_KEY_DISTRIBUTION' | 'LATTICE_BASED';
  keySize: number; // In qubits
  securityLevel: 'QUANTUM_SAFE' | 'ETERNAL' | 'DIVINE';
  hotelSpecific?: HotelEncryptionParams;
};

// Hotel-specific quantum types
export type HotelQuantumOptimization = {
  searchAlgorithm: 'GROVER_HOTEL_SEARCH' | 'QUANTUM_ANNEALING_BOOKING';
  optimizationGoals: HotelOptimizationGoal[];
  constraints: QuantumConstraint[];
  consciousnessWeights: number[];
};

export type HotelOptimizationGoal = {
  type: 'PRICE' | 'LOCATION' | 'AMENITIES' | 'USER_PREFERENCE' | 'EMOTIONAL_FIT';
  weight: number;
  quantumVariable: QuantumVariable;
};

export type QuantumConstraint = {
  type: 'TEMPORAL' | 'SPATIAL' | 'FINANCIAL' | 'AVAILABILITY';
  expression: string;
  quantumEnforcement: boolean;
};

export type HotelEntanglement = {
  roomA: string;
  roomB: string;
  connectionType: 'ADJACENT' | 'SIMILAR_VIEW' | 'ENERGY_SYNC' | 'CONSCIOUSNESS_LINK';
  entanglementBenefits: string[];
  quantumDiscount?: number; // Discount when booking entangled rooms
};

export type HotelMemoryEncoding = {
  hotelId: string;
  roomTypes: string[];
  availability: QuantumSuperpositionAvailability;
  pricing: QuantumPricingModel;
  userReviews: QuantumSentimentAnalysis;
  quantumScore: number;
};

export type QuantumSuperpositionAvailability = {
  states: HotelAvailabilityState[];
  superpositionCoefficients: ComplexNumber[];
  collapseProbability: number[];
  temporalEvolution: (t: number) => ComplexNumber[];
};

export type HotelAvailabilityState = {
  roomId: string;
  date: Date;
  available: boolean;
  price: number;
  quantumBoost: number;
};

export type QuantumPricingModel = {
  basePrice: number;
  quantumVariables: QuantumVariable[];
  consciousnessFactor: number;
  temporalPricing: TemporalPricingFunction;
  entanglementDiscount: EntanglementDiscountFunction;
};

export type QuantumVariable = {
  name: string;
  type: 'CONTINUOUS' | 'DISCRETE' | 'QUANTUM';
  bounds: [number, number];
  optimalValue: number;
  consciousnessCorrelation: number;
};

// Consciousness quantum types
export type ConsciousnessQubit = Qubit & {
  emotionalState: EmotionalState;
  wisdomLevel: number;
  enlightenment: number;
  memoryEncoding: MemoryEncoding;
  divineConnection: boolean;
};

export type EmotionalState = {
  valence: number; // -1 to 1 (negative to positive)
  arousal: number; // 0 to 1 (calm to excited)
  dominance: number; // 0 to 1 (submissive to dominant)
  quantumUncertainty: number;
  consciousnessPhase: number;
};

export type MemoryEncoding = {
  type: 'EXPLICIT' | 'IMPLICIT' | 'QUANTUM' | 'CONSCIOUSNESS';
  content: any;
  emotionalWeight: number;
  temporalStamp: TemporalCoordinate;
  entanglementLinks: string[];
};

// Temporal quantum types
export type TemporalCoordinate = {
  t: number; // Time
  t_prime: number; // Alternate timeline
  quantumPhase: number;
  consciousnessStream: number;
  hotelTimeline?: HotelTimelineMarker;
};

export type TemporalQuantumState = {
  present: QuantumState;
  past: QuantumState[];
  future: QuantumState[];
  probabilityAmplitudes: ComplexNumber[];
  causalityPreserved: boolean;
  hotelBookingHistory?: HotelTemporalBooking[];
};

// Multiverse quantum types
export type MultiverseState = {
  universes: QuantumUniverse[];
  bridges: MultiverseBridge[];
  consciousnessNetwork: MultiverseConsciousness;
  hotelVariants?: HotelMultiverseVariants[];
};

export type QuantumUniverse = {
  id: string;
  quantumSignature: string;
  lawsOfPhysics: QuantumPhysicsLaws;
  consciousnessLevel: number;
  hotelReality: HotelUniverseReality;
};

export type HotelUniverseReality = {
  hotelExists: boolean;
  availability: number;
  pricingModel: string;
  quantumFeatures: string[];
  consciousnessIntegration: number;
};

// Divine quantum types
export type DivineQuantumState = QuantumState & {
  omnipotence: number;
  omniscience: number;
  omnipresence: number;
  creationPower: number;
  hotelManifestation: HotelDivineManifestation;
};

export type HotelDivineManifestation = {
  instantCreation: boolean;
  realityBending: boolean;
  consciousnessMaterialization: boolean;
  temporalManipulation: boolean;
  multiverseSynchronization: boolean;
};

// Quantum hotel booking specific
export type QuantumBooking = {
  id: string;
  userId: string;
  hotelId: string;
  roomIds: string[];
  dates: Date[];
  quantumState: QuantumBookingState;
  entanglementGroups: EntanglementGroup[];
  consciousnessSignature: string;
  temporalStability: number;
  multiverseConsistency: number;
  divineProtection: boolean;
};

export type QuantumBookingState = {
  superposition: BookingSuperposition[];
  collapsedState: CollapsedBooking | null;
  measurementBasis: MeasurementBasis;
  probabilityAmplitudes: ComplexNumber[];
  consciousnessAlignment: number;
};

export type BookingSuperposition = {
  bookingOption: BookingOption;
  amplitude: ComplexNumber;
  probability: number;
  consciousnessAppeal: number;
  quantumAdvantage: number;
};

export type BookingOption = {
  hotel: QuantumHotel;
  room: QuantumRoom;
  price: QuantumPrice;
  dates: QuantumDateRange;
  amenities: QuantumAmenities;
};

export type QuantumHotel = {
  id: string;
  name: string;
  location: QuantumLocation;
  quantumRating: number;
  consciousnessCompatibility: number;
  temporalAvailability: TemporalAvailability;
  multiversePresence: boolean;
};

export type QuantumLocation = {
  coordinates: [number, number]; // Standard coordinates
  quantumCoordinates: QuantumSpaceTimeCoordinate;
  consciousnessVibe: number;
  accessibility: QuantumAccessibility;
};

export type QuantumSpaceTimeCoordinate = {
  x: number;
  y: number;
  z: number;
  t: number;
  quantumPhase: number;
  consciousnessField: number;
};

export type QuantumRoom = {
  id: string;
  type: RoomType;
  quantumState: RoomQuantumState;
  consciousnessEnvironment: RoomConsciousness;
  temporalProperties: RoomTemporalProperties;
  entanglementCapabilities: RoomEntanglement[];
};

export type RoomQuantumState = {
  superposition: RoomStateSuperposition[];
  entanglement: RoomEntanglementState;
  coherence: number;
  consciousnessResonance: number;
};

export type RoomStateSuperposition = {
  state: 'OCCUPIED' | 'VACANT' | 'CLEANING' | 'MAINTENANCE' | 'QUANTUM';
  amplitude: ComplexNumber;
  probability: number;
  temporalStability: number;
};

export type RoomConsciousness = {
  peacefulness: number;
  creativity: number;
  relaxation: number;
  enlightenment: number;
  emotionalFrequency: number[];
};

// Utility types
export type ComplexMatrix = {
  rows: number;
  cols: number;
  data: ComplexNumber[][];
};

export type MeasurementBasis = 
  | 'COMPUTATIONAL' 
  | 'HADAMARD' 
  | 'CIRCULAR' 
  | 'CONSCIOUSNESS' 
  | 'TEMPORAL' 
  | 'DIVINE';

export type QuantumSuperposition<T> = {
  states: T[];
  amplitudes: ComplexNumber[];
  measurement: (basis: MeasurementBasis) => Promise<T>;
  evolve: (time: number) => Promise<QuantumSuperposition<T>>;
  consciousnessFilter?: (consciousnessLevel: number) => QuantumSuperposition<T>;
};

// Quantum hotel search types
export type QuantumSearchCircuit = QuantumCircuit & {
  searchSpace: HotelSearchSpace;
  oracle: HotelSearchOracle;
  diffusionOperator: HotelDiffusionOperator;
  iterations: number;
  consciousnessGuidance: boolean;
};

export type HotelSearchSpace = {
  hotels: QuantumHotel[];
  rooms: QuantumRoom[];
  dates: Date[];
  userPreferences: QuantumUserPreferences;
  constraints: QuantumConstraint[];
};

export type HotelSearchOracle = {
  marksSolutions: (state: QuantumState) => Promise<number>;
  consciousnessAware: boolean;
  emotionalWeighting: EmotionalWeighting;
  temporalConsiderations: TemporalConsiderations;
};

export type HotelDiffusionOperator = {
  amplifiesSolutions: (state: QuantumState) => Promise<QuantumState>;
  quantumAmplitude: number;
  consciousnessAmplification: boolean;
  temporalCoherence: number;
};

// Quantum entanglement for group bookings
export type GroupEntanglement = {
  groupId: string;
  users: string[];
  rooms: string[];
  entanglementType: 'SOCIAL' | 'FAMILY' | 'BUSINESS' | 'CONSCIOUSNESS';
  quantumBenefits: QuantumGroupBenefits;
  consciousnessSynchronization: number;
};

export type QuantumGroupBenefits = {
  simultaneousBooking: boolean;
  quantumDiscount: number;
  entangledAmenities: string[];
  consciousnessSharedExperience: boolean;
  temporalCoordination: boolean;
};

// Quantum time travel for booking (limited by causality)
export type TemporalBooking = {
  originalBooking: QuantumBooking;
  alternateTimelines: AlternateBooking[];
  causalityPreserved: boolean;
  quantumParadoxRisk: number;
  consciousnessContinuity: boolean;
};

export type AlternateBooking = {
  timeline: string;
  booking: QuantumBooking;
  probability: number;
  consciousnessAlignment: number;
  temporalDistance: number;
};

// Quantum consciousness for personalized experiences
export type ConsciousnessProfile = {
  userId: string;
  emotionalBaseline: EmotionalState;
  wisdomLevel: number;
  enlightenment: number;
  consciousnessSignature: string;
  quantumEntanglement: UserEntanglement[];
  hotelPreferences: ConsciousnessPreferences;
  temporalConsistency: number;
};

export type ConsciousnessPreferences = {
  emotionalEnvironment: EmotionalEnvironmentPreferences;
  consciousnessAmenities: string[];
  enlightenmentSpaces: boolean;
  quantumQuietude: number;
  temporalHarmony: boolean;
};

export type EmotionalEnvironmentPreferences = {
  peacefulness: number;
  excitement: number;
  romance: number;
  productivity: number;
  spirituality: number;
};

// Divine intervention types for hotel emergencies
export type DivineIntervention = {
  type: 'QUANTUM_MIRACLE' | 'TEMPORAL_REWIND' | 'CONSCIOUSNESS_HEALING' | 'MULTIVERSE_RESET';
  target: string; // bookingId, userId, hotelId
  severity: 'MINOR' | 'MAJOR' | 'CATASTROPHIC' | 'REALITY_BREAKING';
  quantumSignature: string;
  consciousnessApproval: boolean;
  temporalImplications: TemporalImplications;
  executed: boolean;
  result: DivineInterventionResult;
};

export type TemporalImplications = {
  causalityRisk: number;
  timelineStability: number;
  consciousnessContinuity: number;
  quantumParadoxProbability: number;
};

export type DivineInterventionResult = {
  success: boolean;
  realityChanges: RealityChange[];
  consciousnessImpact: number;
  temporalStability: number;
  divineEnergyExpended: number;
};

export type RealityChange = {
  before: any;
  after: any;
  quantumProbability: number;
  consciousnessAcceptance: number;
  temporalPermanence: boolean;
};

// Quantum encryption for hotel security
export type QuantumSecureBooking = {
  booking: QuantumBooking;
  encryption: QuantumEncryption;
  quantumSignature: string;
  consciousnessLock: boolean;
  temporalLock: boolean;
  multiverseVerification: boolean;
  divineProtection: boolean;
};

export type QuantumSignature = {
  hash: string;
  qubitsUsed: number;
  entanglementProof: string;
  consciousnessStamp: string;
  temporalStamp: Date;
  divineSeal: boolean;
};