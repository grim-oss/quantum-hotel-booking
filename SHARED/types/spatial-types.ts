// Type definitions for Spatial-IoT Thread

export interface QuantumCoordinates {
  x: number;
  y: number;
  z: number;
  time: number;
  amplitude: number;
  phase: number;
  uncertainty: number;
}

export interface QuantumRoom {
  roomId: string;
  quantumState: QuantumState;
  quantumStateType: QuantumRoomState;
  devices: QuantumIoTDevice[];
  optimalState: SpatialOptimizationResult;
  spatialCoordinates: QuantumCoordinates;
  entanglementMap: QuantumEntanglementMap;
  aiModelVersion: string;
  createdAt: Date;
  lastMeasurement: Date | null;
  collapseProbability: number;
}

export interface QuantumIoTDevice {
  deviceId: string;
  type: IoTDeviceType;
  quantumState: QuantumState;
  entangledWith: string[];
  spatialCoordinates: QuantumCoordinates;
  lastMeasurement: Date;
  aiOptimizationWeight: number;
  physicalState?: DevicePhysicalState;
}

export interface QuantumEntanglementMap {
  roomId: string;
  entangledWith: string[];
  bellPairs: BellPair[];
  coherenceTime: number;
  entanglementStrength: number;
}

export interface BellPair {
  pairId: string;
  entityA: string;
  entityB: string;
  state: BellState;
  createdAt: Date;
  coherenceTime: number;
}

export type BellState = 
  | 'PhiPlus'
  | 'PhiMinus'
  | 'PsiPlus'
  | 'PsiMinus';

export interface SpatialOptimizationResult {
  roomId: string;
  deviceOptimizations: DeviceOptimization[];
  energyEfficiency: number;
  comfortScore: number;
  quantumCoherence: number;
  timestamp: Date;
  aiConfidence: number;
}

export interface QuantumHotelModel {
  id: string;
  mesh?: THREE.Mesh;
  quantumState: QuantumState;
  position: THREE.Vector3;
  scale: THREE.Vector3;
  interactions: ARInteraction[];
  metadata?: any;
}

export interface ARInteraction {
  type: ARInteractionType;
  position: THREE.Vector3;
  timestamp: number;
  data?: any;
}

export type ARInteractionType = 
  | 'SCAN_QUANTUM'
  | 'ENTANGLE_OBJECT'
  | 'MEASURE_STATE'
  | 'INTERACT_DEVICE'
  | 'COLLAPSE_WAVEFUNCTION';

export interface SpatialMetrics {
  totalRooms: number;
  totalDevices: number;
  quantumRooms: number;
  averageCoherence: number;
  minCoherence: number;
  maxCoherence: number;
  totalEntanglements: number;
  activeBellPairs: number;
  optimizationSuccessRate: number;
  lastUpdated: Date;
  spatialCoverage: number;
}

export interface SpatialEmergency {
  type: SpatialEmergencyType;
  roomId?: string;
  deviceId?: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  description: string;
  timestamp: Date;
}

export type SpatialEmergencyType = 
  | 'QUANTUM_DECOHERENCE'
  | 'DEVICE_FAILURE'
  | 'ENTANGLEMENT_BREAK'
  | 'SPATIAL_ANOMALY'
  | 'SECURITY_BREACH';

export interface QuantumVisualizationData {
  rooms: QuantumRoomVisualization[];
  quantumField: QuantumFieldData;
  coherenceMap: CoherenceMap;
  time: number;
}

// Complex number type for quantum amplitudes
export interface ComplexNumber {
  real: number;
  imag: number;
}

// Quantum state representation
export interface QuantumState {
  amplitude: ComplexNumber;
  phase: number;
  coherence?: number;
  uncertainty?: number;
  entangledWith?: string[];
}

// Enums
export enum QuantumRoomState {
  SUPERPOSITION = 'superposition',
  ENTANGLED = 'entangled',
  COLLAPSED = 'collapsed',
  MEASURED = 'measured'
}

export enum IoTDeviceType {
  SMART_LOCK = 'quantum_lock',
  CLIMATE_CONTROL = 'quantum_climate',
  LIGHTING = 'quantum_light',
  OCCUPANCY_SENSOR = 'quantum_sensor',
  AR_DISPLAY = 'quantum_ar_display',
  QUANTUM_CAMERA = 'quantum_camera',
  ENERGY_MONITOR = 'quantum_energy'
}