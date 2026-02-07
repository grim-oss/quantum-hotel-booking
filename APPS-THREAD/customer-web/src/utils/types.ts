// Quantum Types
export interface QuantumState {
  alpha: ComplexNumber;
  beta: ComplexNumber;
  basis: string;
}

export interface ComplexNumber {
  real: number;
  imaginary: number;
}

export type QuantumBasis = 'X' | 'Y' | 'Z';
export type QuantumMeasurement = '|0⟩' | '|1⟩' | '|+⟩' | '|-⟩';
export type BellState = '|Φ⁺⟩' | '|Φ⁻⟩' | '|Ψ⁺⟩' | '|Ψ⁻⟩';

// Thread Types
export interface ThreadConnection {
  id: string;
  type: 'quantum' | 'ai' | 'blockchain' | 'spatial' | 'apps';
  status: 'connected' | 'disconnected' | 'entangled';
  fidelity: number;
  lastPing: number;
}

export interface EntanglementGraph {
  nodes: ThreadNode[];
  edges: EntanglementEdge[];
}

export interface ThreadNode {
  id: string;
  type: string;
  qubits: number;
  state: QuantumMeasurement;
}

export interface EntanglementEdge {
  source: string;
  target: string;
  state: BellState;
  fidelity: number;
}

// Hotel Booking Types
export interface Hotel {
  id: string;
  name: string;
  description: string;
  location: SpatialCoordinates;
  price: number;
  currency: string;
  rating: number;
  amenities: string[];
  quantumVerified: boolean;
  nftCertificate?: string;
  arPreview?: string;
  vrTour?: string;
}

export interface Booking {
  id: string;
  hotelId: string;
  userId: string;
  checkIn: Date;
  checkOut: Date;
  guests: number;
  totalPrice: number;
  status: 'pending' | 'confirmed' | 'cancelled' | 'completed';
  quantumProof?: string;
  nftTicket?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface UserPreferences {
  language: SupportedLanguage;
  currency: string;
  theme: 'light' | 'dark' | 'quantum';
  notifications: boolean;
  quantumFeatures: boolean;
  privacyLevel: 'basic' | 'enhanced' | 'quantum';
}

// AI Types
export interface AIEmotion {
  type: EmotionType;
  intensity: number;
  confidence: number;
  quantumEncoding?: string;
}

export type EmotionType = 
  | 'joy' | 'trust' | 'fear' | 'surprise' 
  | 'sadness' | 'disgust' | 'anger' | 'anticipation'
  | 'quantum' | 'entangled' | 'superposition';

export interface AIRecommendation {
  item: any;
  score: number;
  quantumRank?: number;
  explanation?: string;
}

// Blockchain Types
export interface NFT {
  id: string;
  contractAddress: string;
  tokenId: string;
  owner: string;
  metadata: NFTMetadata;
  quantumHash: string;
  createdAt: Date;
  transactionHash: string;
}

export interface Transaction {
  hash: string;
  from: string;
  to: string;
  value: string;
  status: 'pending' | 'confirmed' | 'failed';
  blockNumber?: number;
  timestamp: number;
  quantumProof?: string;
}

// Spatial Types
export interface SpatialCoordinates {
  x: number;
  y: number;
  z: number;
  quantumState?: QuantumMeasurement;
  timestamp: number;
}

export interface ARMarker {
  id: string;
  type: 'image' | 'face' | 'object' | 'location';
  pattern: any;
  size?: number;
  quantumEncoded?: boolean;
}

export interface VRScene {
  id: string;
  objects: VRObject[];
  lighting: VRLighting;
  physics: VRPhysics;
  quantumState?: string;
}

// Utility Types
export type SupportedLanguage = 'en' | 'or' | 'so' | 'tr' | 'am';

export interface QuantumConfig {
  quantumBits: number;
  entanglementDepth: number;
  superpositionEnabled: boolean;
  teleportationEnabled: boolean;
}

// Event Types
export interface QuantumEvent {
  type: string;
  data: any;
  timestamp: number;
  quantumContext?: QuantumContext;
}

export interface QuantumContext {
  superpositionId?: string;
  entanglementPairs?: string[];
  measurementBasis?: string;
  collapsedState?: any;
}

// Error Types
export interface QuantumError {
  code: string;
  message: string;
  context?: any;
  timestamp: number;
  recoverable: boolean;
}

// Performance Types
export interface PerformanceMetrics {
  operation: string;
  duration: number;
  quantumEfficient: boolean;
  context?: string;
  timestamp: number;
}

// Cache Types
export interface QuantumCacheEntry<T> {
  key: string;
  value: T;
  timestamp: number;
  ttl: number;
  quantumState?: string;
  entangledWith?: string[];
}

// Export all types
export type {
  // Re-export from other files
  QuantumOperation,
  EntanglementPair,
  SuperpositionState,
  WalletConnection,
  TransactionRequest,
  TransactionResult,
  NFTMetadata,
  AIResponse,
  EmotionAnalysis,
  SentimentAnalysis,
  ConversationMemory,
  VRObject,
  VRLighting,
  VRPhysics
} from './quantum/quantum-client';