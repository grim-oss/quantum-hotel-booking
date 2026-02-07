// IoT Device Types for Quantum IoT System

export interface IoTDevice {
  deviceId: string;
  type: IoTDeviceType;
  quantumIdentity: QuantumIdentity;
  blockchainRegistration: BlockchainRegistration;
  entanglements: DeviceEntanglement[];
  registrationTime: number;
  lastSeen: number;
  status: DeviceStatus;
  position?: DevicePosition;
  capabilities: DeviceCapabilities;
  metadata?: any;
}

export interface QuantumIdentity {
  hash: string;
  publicKey: string;
  privateKey: string; // Encrypted
  entanglementId: string;
  creationTime: number;
  coherenceTime: number;
}

export interface DeviceEntanglement {
  deviceId: string;
  bellPairId: string;
  type: EntanglementType;
  established: number;
  strength: number;
  lastUsed?: number;
}

export interface QuantumToken {
  hash: string;
  data: any;
  signature: string;
  publicKey: string;
  nonce: string;
  expiresAt: number;
  entangledWith?: string[];
}

export interface ClimateSettings {
  temperature: number;
  humidity: number;
  airflow: number;
  co2Target: number;
  vocTarget: number;
  appliedAt?: Date;
  quantumVerified?: boolean;
}

export interface EnvironmentalData {
  timestamp: number;
  sensors: {
    [key: string]: SensorReading;
  };
  comfortIndex?: number;
  airQualityIndex?: number;
  quantumCoherence?: number;
}

export interface SensorReading {
  value: number;
  uncertainty: number;
  quantumState?: QuantumState;
  calibrated: boolean;
}

export interface QuantumBiometricData {
  userId: string;
  quantumFingerprint: string;
  facialFeatures?: QuantumVector;
  voicePattern?: QuantumWaveform;
  gaitAnalysis?: QuantumPattern;
  entropy: number;
  timestamp: number;
}

export interface NetworkTopology {
  networkId: string;
  nodes: NetworkNode[];
  edges: NetworkEdge[];
  quantumChannels: QuantumChannel[];
  entanglementGroups: EntanglementGroup[];
  securityLevel: QuantumSecurityLevel;
  topologyType: TopologyType;
  creationTime: number;
  maxCoherence: number;
  currentCoherence: number;
}

export interface QuantumNetworkMetrics {
  deviceCount: number;
  onlineDevices: number;
  averageCoherence: number;
  entanglementCount: number;
  quantumBandwidth: number;
  classicalBandwidth: number;
  packetLoss: number;
  quantumErrorRate: number;
  securityScore: number;
}

export interface DeviceEntanglementMap {
  [key: string]: {
    deviceA: string;
    deviceB: string;
    bellPair: BellPair;
    quantumChannel: QuantumChannel;
    coherence: number;
    lastVerified: number;
  };
}

// Enums
export enum IoTDeviceType {
  SMART_LOCK = 'quantum_lock',
  CLIMATE_CONTROL = 'quantum_climate',
  LIGHTING = 'quantum_light',
  OCCUPANCY_SENSOR = 'quantum_sensor',
  AR_DISPLAY = 'quantum_ar_display',
  QUANTUM_CAMERA = 'quantum_camera',
  ENERGY_MONITOR = 'quantum_energy',
  SMART_WINDOW = 'quantum_window',
  ROBOTIC_ASSISTANT = 'quantum_robot'
}

export enum DeviceStatus {
  ONLINE = 'online',
  OFFLINE = 'offline',
  DEGRADED = 'degraded',
  EMERGENCY = 'emergency',
  MAINTENANCE = 'maintenance'
}

export enum EntanglementType {
  MAXIMALLY_ENTANGLED = 'maximally_entangled',
  PARTIALLY_ENTANGLED = 'partially_entangled',
  W_ENTANGLED = 'w_entangled',
  GHZ_ENTANGLED = 'ghz_entangled'
}

export enum QuantumSecurityLevel {
  QUANTUM_IMMUNE = 'quantum_immune',
  POST_QUANTUM = 'post_quantum',
  HYBRID = 'hybrid',
  LEGACY = 'legacy'
}

// Type guards and utility types
export type DevicePosition = {
  x: number;
  y: number;
  z: number;
  uncertainty: number;
  timestamp: number;
};

export type DeviceCapabilities = {
  quantum: boolean;
  entanglement: boolean;
  ai: boolean;
  sensors: string[];
  actuators: string[];
  maxEntanglements: number;
  quantumMemory: number; // in qubits
};

export type TopologyType = 
  | 'quantum_mesh'
  | 'quantum_star'
  | 'quantum_tree'
  | 'hybrid'
  | 'dynamic';

// Result types
export interface UnlockResult {
  success: boolean;
  message?: string;
  blockchainReceipt?: any;
  quantumProof?: any;
  coherenceLevel?: number;
  entanglementCount?: number;
}

export interface ClimateOptimizationResult {
  success: boolean;
  optimalSettings?: ClimateSettings;
  quantumState?: QuantumState;
  energySavings?: EnergySavings;
  comfortScore?: number;
  quantumMetrics?: QuantumOptimizationMetrics;
  aiConfidence?: number;
  error?: string;
  fallbackSettings?: ClimateSettings;
}

export interface DeviceRegistration {
  success: boolean;
  deviceId: string;
  quantumIdentity?: QuantumIdentity;
  blockchainReceipt?: any;
  entanglements?: DeviceEntanglement[];
  networkAddress?: string;
  error?: string;
}

export interface NetworkHealthReport {
  networkId: string;
  timestamp: number;
  deviceCount: number;
  onlineDevices: number;
  networkState: QuantumNetworkState;
  coherence: number;
  deviceHealth: DeviceHealth[];
  anomalies: AnomalyReport[];
  quantumMetrics: QuantumNetworkMetrics;
  securityStatus: SecurityStatus;
}

export interface AnomalyReport {
  type: AnomalyType;
  deviceId?: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  description: string;
  timestamp: number;
  suggestedAction?: string;
}

export type AnomalyType = 
  | 'QUANTUM_DECOHERENCE'
  | 'SECURITY_BREACH'
  | 'DEVICE_COMPROMISE'
  | 'NETWORK_PARTITION'
  | 'ENTANGLEMENT_BREAK'
  | 'BEHAVIOR_ANOMALY'
  | 'ENERGY_SPIKE'
  | 'TEMPERATURE_ANOMALY';