/// <reference types="vite/client" />
/// <reference types="vite-plugin-pwa/client" />

// Vite Environment Variables
interface ImportMetaEnv {
  // Core Configuration
  readonly VITE_APP_NAME: string;
  readonly VITE_APP_VERSION: string;
  readonly VITE_APP_ENV: 'development' | 'staging' | 'production';
  readonly VITE_APP_URL: string;
  
  // Quantum Core Configuration
  readonly VITE_QUANTUM_CORE_URL: string;
  readonly VITE_QUANTUM_CORE_WS_URL: string;
  readonly VITE_QUANTUM_MAX_QUBITS: string;
  readonly VITE_QUANTUM_ENTANGLEMENT_DEPTH: string;
  
  // AI Thread Configuration
  readonly VITE_AI_THREAD_URL: string;
  readonly VITE_AI_MODEL: string;
  readonly VITE_AI_MAX_TOKENS: string;
  readonly VITE_AI_TEMPERATURE: string;
  
  // Blockchain Thread Configuration
  readonly VITE_BLOCKCHAIN_URL: string;
  readonly VITE_BLOCKCHAIN_NETWORK: 'mainnet' | 'testnet' | 'local';
  readonly VITE_BLOCKCHAIN_CHAIN_ID: string;
  readonly VITE_CONTRACT_ADDRESS: string;
  readonly VITE_NFT_CONTRACT_ADDRESS: string;
  
  // Spatial Thread Configuration
  readonly VITE_SPATIAL_URL: string;
  readonly VITE_AR_ENABLED: string;
  readonly VITE_VR_ENABLED: string;
  readonly VITE_IOT_GATEWAY_URL: string;
  
  // Third-Party Services
  readonly VITE_GOOGLE_MAPS_API_KEY: string;
  readonly VITE_STRIPE_PUBLISHABLE_KEY: string;
  readonly VITE_SENTRY_DSN: string;
  readonly VITE_GA_TRACKING_ID: string;
  
  // Web3 Configuration
  readonly VITE_WALLET_CONNECT_PROJECT_ID: string;
  readonly VITE_INFURA_API_KEY: string;
  readonly VITE_ALCHEMY_API_KEY: string;
  
  // Security
  readonly VITE_JWT_SECRET: string;
  readonly VITE_CRYPTO_SECRET: string;
  readonly VITE_ENCRYPTION_KEY: string;
  
  // Feature Flags
  readonly VITE_FEATURE_QUANTUM: string;
  readonly VITE_FEATURE_AI: string;
  readonly VITE_FEATURE_BLOCKCHAIN: string;
  readonly VITE_FEATURE_AR: string;
  readonly VITE_FEATURE_VR: string;
  readonly VITE_FEATURE_IOT: string;
  
  // Performance
  readonly VITE_CACHE_TTL: string;
  readonly VITE_API_TIMEOUT: string;
  readonly VITE_QUANTUM_TIMEOUT: string;
  
  // Localization
  readonly VITE_DEFAULT_LANGUAGE: string;
  readonly VITE_SUPPORTED_LANGUAGES: string;
  
  // Analytics
  readonly VITE_MIXPANEL_TOKEN: string;
  readonly VITE_AMPLITUDE_API_KEY: string;
  
  // Monitoring
  readonly VITE_NEW_RELIC_LICENSE_KEY: string;
  readonly VITE_DATADOG_CLIENT_TOKEN: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}

// Global Window Extensions
interface Window {
  // Quantum Extensions
  quantum?: {
    core: any;
    operations: any;
    state: any;
  };
  
  // Web3 Extensions
  ethereum?: {
    isMetaMask?: boolean;
    isConnected: () => boolean;
    request: (args: { method: string; params?: any[] }) => Promise<any>;
    on: (event: string, callback: (params?: any) => void) => void;
    removeListener: (event: string, callback: (params?: any) => void) => void;
    chainId: string;
    selectedAddress: string | null;
  };
  
  // AR/VR Extensions
  AR?: {
    isSupported: boolean;
    startSession: (config: any) => Promise<any>;
    stopSession: () => void;
  };
  
  VR?: {
    isSupported: boolean;
    requestPresent: () => Promise<any>;
    exitPresent: () => void;
  };
  
  // Quantum WebAssembly
  QuantumModule?: {
    init: () => Promise<void>;
    createQuantumState: (qubits: number) => number;
    measure: (state: number, basis: number) => number;
    entangle: (stateA: number, stateB: number) => number;
  };
  
  // Performance Monitoring
  __QUANTUM_PERF__?: {
    mark: (name: string) => void;
    measure: (name: string, startMark: string, endMark: string) => void;
    getEntries: () => PerformanceEntry[];
  };
  
  // Error Tracking
  __QUANTUM_ERROR__?: {
    captureException: (error: Error, context?: any) => void;
    captureMessage: (message: string, level?: 'info' | 'warning' | 'error') => void;
  };
}

// Quantum CSS Properties
declare module 'csstype' {
  interface Properties {
    // Quantum CSS Custom Properties
    '--quantum-primary'?: string;
    '--quantum-secondary'?: string;
    '--quantum-entanglement'?: string;
    '--quantum-superposition'?: string;
    '--quantum-measurement'?: string;
    '--quantum-gradient'?: string;
    '--quantum-glow'?: string;
    
    // Quantum Animation Properties
    '--quantum-spin'?: string;
    '--quantum-oscillation'?: string;
    '--quantum-collapse'?: string;
    '--quantum-teleportation'?: string;
    
    // Quantum Layout Properties
    '--quantum-grid'?: string;
    '--quantum-fractal'?: string;
    '--quantum-hologram'?: string;
  }
}

// Quantum Asset Declarations
declare module '*.qasm' {
  const content: string;
  export default content;
}

declare module '*.qubit' {
  const content: ArrayBuffer;
  export default content;
}

declare module '*.quantum' {
  const content: any;
  export default content;
}

// Quantum Image Formats
declare module '*.qimg' {
  const src: string;
  export default src;
}

declare module '*.qsvg' {
  const content: string;
  export default content;
}

// Quantum 3D Formats
declare module '*.qglb' {
  const src: string;
  export default src;
}

declare module '*.qgltf' {
  const src: string;
  export default src;
}

// Quantum Audio Formats
declare module '*.qaudio' {
  const src: string;
  export default src;
}

declare module '*.quantum-sound' {
  const src: string;
  export default src;
}

// Quantum WebAssembly Modules
declare module '*.wasm' {
  const content: ArrayBuffer;
  export default content;
}

declare module '*.qwasm' {
  const content: ArrayBuffer;
  export default content;
}

// Quantum JSON Schemas
declare module '*.qjson' {
  const content: any;
  export default content;
}

declare module '*.quantum-schema' {
  const content: any;
  export default content;
}

// PWA Web App Manifest
interface BeforeInstallPromptEvent extends Event {
  readonly platforms: string[];
  readonly userChoice: Promise<{
    outcome: 'accepted' | 'dismissed';
    platform: string;
  }>;
  prompt(): Promise<void>;
}

// Service Worker Types
interface ServiceWorkerRegistration {
  readonly quantum?: {
    entanglement: any;
    superposition: any;
  };
}

// Quantum Clipboard API
interface Clipboard {
  writeQuantum?(data: { type: string; data: any }[]): Promise<void>;
  readQuantum?(): Promise<any[]>;
}

// Quantum Sensors API
interface QuantumSensor extends Sensor {
  readonly qubits: number;
  readonly fidelity: number;
  readonly state: string;
  onquantumreading: (this: QuantumSensor, ev: Event) => any;
}

interface QuantumSensorOptions extends SensorOptions {
  qubits?: number;
  fidelity?: number;
}

declare class QuantumSensor extends Sensor {
  constructor(options?: QuantumSensorOptions);
}

// Quantum Network API
interface QuantumNetworkInformation extends NetworkInformation {
  readonly entanglement: number;
  readonly superposition: boolean;
  readonly quantumLatency: number;
}

// Quantum Payment API
interface QuantumPaymentRequest extends PaymentRequest {
  quantumProof?: string;
  nftToken?: string;
}

// Quantum Storage API
interface StorageManager {
  persistQuantum?(): Promise<boolean>;
  persistedQuantum?: Promise<boolean>;
}

// Quantum Performance API
interface PerformanceEntry {
  readonly quantumType?: string;
  readonly qubits?: number;
  readonly fidelity?: number;
}

interface PerformanceObserverInit {
  quantumTypes?: string[];
}

// Custom Event Types
interface QuantumEventMap {
  'quantum-ready': CustomEvent<{ qubits: number; state: string }>;
  'entanglement-created': CustomEvent<{ pairId: string; fidelity: number }>;
  'superposition-created': CustomEvent<{ stateId: string; amplitudes: number[] }>;
  'measurement-completed': CustomEvent<{ result: any; probability: number }>;
  'teleportation-completed': CustomEvent<{ from: string; to: string; fidelity: number }>;
  'quantum-error': CustomEvent<{ code: string; message: string; recoverable: boolean }>;
}

// Extend WindowEventMap with Quantum Events
interface WindowEventMap extends QuantumEventMap {
  'beforeinstallprompt': BeforeInstallPromptEvent;
}

// Quantum React Component Props
interface QuantumComponentProps {
  qubits?: number;
  entanglement?: string | string[];
  superposition?: boolean;
  onMeasurement?: (result: any) => void;
  onEntanglement?: (pairs: any[]) => void;
  onSuperposition?: (state: any) => void;
  quantumClassName?: string;
  quantumStyle?: React.CSSProperties;
}

// Quantum Hook Types
type QuantumState<T> = [T, (value: T | ((prev: T) => T)) => void, { superposition: any; collapsed: boolean }];
type QuantumEffect = (effect: () => void | (() => void), deps?: any[], quantumOptions?: { basis?: string; measurement?: boolean }) => void;

// Quantum Context Types
interface QuantumContextType {
  qubits: number;
  entanglement: Map<string, any>;
  superposition: Map<string, any>;
  measurements: Map<string, any>;
  createEntanglement: (a: string, b: string) => Promise<string>;
  createSuperposition: (states: any[]) => Promise<string>;
  measure: (stateId: string, basis?: string) => Promise<any>;
  teleport: (state: any, from: string, to: string) => Promise<boolean>;
}

// Quantum Redux Types
interface QuantumAction {
  type: string;
  payload?: any;
  quantum?: {
    entanglement?: string[];
    superposition?: boolean;
    measurement?: string;
  };
}

interface QuantumStateTree {
  classical: any;
  quantum: {
    states: Map<string, any>;
    entanglement: Map<string, any[]>;
    measurements: Map<string, any>;
  };
}

// Export global quantum types
export type {
  ImportMetaEnv,
  Window,
  QuantumSensor,
  QuantumNetworkInformation,
  QuantumPaymentRequest,
  QuantumComponentProps,
  QuantumContextType,
  QuantumAction,
  QuantumStateTree
};