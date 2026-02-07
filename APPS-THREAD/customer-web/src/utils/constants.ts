// Quantum Hotel Booking Constants - Enhanced with Quantum Entanglement Parameters
export const QUANTUM_CONSTANTS = {
  // Core Quantum Configuration
  QUANTUM_BITS: 2048,
  ENTANGLEMENT_DEPTH: 3,
  SUPERPOSITION_STATES: ['|0⟩', '|1⟩', '|+⟩', '|-⟩'] as const,
  BELL_STATES: ['|Φ⁺⟩', '|Φ⁻⟩', '|Ψ⁺⟩', '|Ψ⁻⟩'] as const,
  
  // Quantum Computation Limits
  MAX_QUBITS_PER_OPERATION: 512,
  QUANTUM_CIRCUIT_DEPTH_LIMIT: 1000,
  MEASUREMENT_PRECISION: 1e-12,
  
  // Thread Connection Timeouts (ms)
  THREAD_CONNECTION_TIMEOUTS: {
    QUANTUM_CORE: 5000,
    AI_THREAD: 3000,
    BLOCKCHAIN_THREAD: 7000,
    SPATIAL_THREAD: 4000,
    RECONNECTION_ATTEMPTS: 3,
    ENTANGLEMENT_STABILIZATION: 10000
  },
  
  // Quantum Error Correction
  ERROR_CORRECTION: {
    SURFACE_CODE_DISTANCE: 5,
    MAX_ERROR_RATE: 0.001,
    STABILIZER_MEASUREMENTS: 100
  },
  
  // Quantum AI Parameters
  AI_QUANTUM_PARAMS: {
    GROVER_ITERATIONS: Math.sqrt(Math.PI / 4),
    SHOR_FACTORIZATION_BITS: 1024,
    HHL_PRECISION: 1e-6,
    QUANTUM_NEURAL_LAYERS: 3
  },
  
  // Blockchain Quantum Integration
  BLOCKCHAIN_CONFIG: {
    QUANTUM_SAFE_SIGNATURE: 'LATTICE_CRYPTO',
    NFT_ENTANGLEMENT_DEPTH: 2,
    TRANSACTION_SUPERPOSITION: true,
    SMART_CONTRACT_QUBITS: 128
  },
  
  // Spatial & IoT Quantum Settings
  SPATIAL_CONFIG: {
    QUANTUM_ROOM_STATES: 4,
    AR_QUANTUM_RENDER_QUALITY: 'entangled',
    VR_TELEPORTATION_FIDELITY: 0.99,
    IOT_DEVICE_ENTANGLEMENT: true
  },
  
  // Application Constants
  APP: {
    MAX_BOOKING_DAYS: 365,
    MIN_BOOKING_ADVANCE: 0,
    MAX_GUESTS_PER_ROOM: 10,
    CURRENCY_PRECISION: 2,
    TIMEZONE_SUPPORT: true
  },
  
  // Localization & Languages
  SUPPORTED_LANGUAGES: [
    { code: 'en', name: 'English', nativeName: 'English', quantumEncoding: '|en⟩' },
    { code: 'or', name: 'Oromo', nativeName: 'Oromoo', quantumEncoding: '|or⟩' },
    { code: 'so', name: 'Somali', nativeName: 'Soomaali', quantumEncoding: '|so⟩' },
    { code: 'tr', name: 'Turkish', nativeName: 'Türkçe', quantumEncoding: '|tr⟩' },
    { code: 'am', name: 'Amharic', nativeName: 'አማርኛ', quantumEncoding: '|am⟩' }
  ] as const,
  
  // Quantum Theme Configuration
  QUANTUM_THEME: {
    PRIMARY_QUBIT: '#6366f1',
    SECONDARY_QUBIT: '#8b5cf6',
    ENTANGLEMENT_COLOR: '#10b981',
    SUPERPOSITION_GRADIENT: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    MEASUREMENT_SHADOW: '0 20px 60px rgba(99, 102, 241, 0.3)',
    QUANTUM_GLOW: '0 0 40px rgba(139, 92, 246, 0.5)'
  }
} as const;

// Type-safe constants export
export type QuantumState = typeof QUANTUM_CONSTANTS.SUPERPOSITION_STATES[number];
export type BellState = typeof QUANTUM_CONSTANTS.BELL_STATES[number];
export type SupportedLanguage = typeof QUANTUM_CONSTANTS.SUPPORTED_LANGUAGES[number]['code'];

// Quantum Measurement Results
export const QUANTUM_MEASUREMENT = {
  PROBABILITY_THRESHOLD: 0.85,
  COLLAPSE_TIMEOUT: 1000,
  MEASUREMENT_BASIS: ['X', 'Y', 'Z'] as const,
  OBSERVER_EFFECT_DELAY: 100
} as const;

// Entanglement Constants
export const ENTANGLEMENT = {
  MAX_ENTANGLED_PAIRS: 1000,
  ENTANGLEMENT_FIDELITY: 0.999,
  DECOHERENCE_TIME: 30000,
  ENTANGLEMENT_SWAPPING: true
} as const;

// API Endpoints with Quantum Enhancement
export const API_ENDPOINTS = {
  QUANTUM_CORE: {
    BASE: import.meta.env.VITE_QUANTUM_CORE_URL || 'http://localhost:3001',
    ENTANGLEMENT: '/quantum/entanglement',
    SUPERPOSITION: '/quantum/superposition',
    MEASUREMENT: '/quantum/measure',
    TELEPORTATION: '/quantum/teleport'
  },
  
  AI_THREAD: {
    BASE: import.meta.env.VITE_AI_THREAD_URL || 'http://localhost:3002',
    CONSCIOUSNESS: '/ai/consciousness',
    EMOTION: '/ai/emotion',
    RECOMMENDATION: '/ai/recommend',
    MEMORY: '/ai/memory'
  },
  
  BLOCKCHAIN_THREAD: {
    BASE: import.meta.env.VITE_BLOCKCHAIN_URL || 'http://localhost:3003',
    NFT: '/blockchain/nft',
    TRANSACTION: '/blockchain/transaction',
    VERIFICATION: '/blockchain/verify',
    SMART_CONTRACT: '/blockchain/contract'
  },
  
  SPATIAL_THREAD: {
    BASE: import.meta.env.VITE_SPATIAL_URL || 'http://localhost:3004',
    AR: '/spatial/ar',
    VR: '/spatial/vr',
    IOT: '/spatial/iot',
    ROOM_STATE: '/spatial/room'
  }
} as const;

// Error Codes with Quantum Context
export const ERROR_CODES = {
  QUANTUM: {
    DECOHERENCE: 'QUANTUM_DECOHERENCE',
    MEASUREMENT_COLLAPSE: 'MEASUREMENT_COLLAPSE',
    ENTANGLEMENT_BREAK: 'ENTANGLEMENT_BREAK',
    SUPERPOSITION_LOSS: 'SUPERPOSITION_LOSS',
    QUBIT_ERROR: 'QUBIT_ERROR'
  },
  
  THREAD: {
    CONNECTION_LOST: 'THREAD_CONNECTION_LOST',
    ENTANGLEMENT_FAILED: 'ENTANGLEMENT_FAILED',
    COMMUNICATION_ERROR: 'THREAD_COMM_ERROR',
    THREAD_TIMEOUT: 'THREAD_TIMEOUT'
  },
  
  BLOCKCHAIN: {
    TRANSACTION_FAILED: 'TX_FAILED',
    NFT_MINT_FAILED: 'NFT_MINT_FAILED',
    SMART_CONTRACT_ERROR: 'CONTRACT_ERROR',
    WALLET_DISCONNECTED: 'WALLET_DISCONNECTED'
  }
} as const;

// Cache Configuration with Quantum Properties
export const CACHE_CONFIG = {
  QUANTUM_CACHE: {
    TTL: 300000, // 5 minutes
    MAX_ENTRIES: 1000,
    ENTANGLEMENT_TTL: 600000, // 10 minutes for entangled data
    SUPERPOSITION_CACHE: true
  },
  
  SESSION_CACHE: {
    USER_SESSION: 3600000, // 1 hour
    QUANTUM_STATE: 1800000, // 30 minutes
    ENTANGLEMENT_SESSION: 7200000 // 2 hours
  }
} as const;