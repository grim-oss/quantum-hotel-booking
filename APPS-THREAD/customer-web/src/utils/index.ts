// Quantum Utilities
export * from './quantum/quantum-client';
export * from './quantum/quantum-hooks';
export * from './quantum/quantum-operations';
export * from './quantum/quantum-formatters';
export * from './quantum/quantum-cache';
export * from './quantum/quantum-session';

// Blockchain Utilities
export * from './blockchain/wallet-operations';
export * from './blockchain/nft-operations';
export * from './blockchain/transaction-utils';

// AI Utilities
export * from './ai/ai-client';
export * from './ai/emotion-processor';
export * from './ai/recommendation-engine';

// Spatial Utilities
export * from './spatial/ar-vr-utils';
export * from './spatial/iot-utils';
export * from './spatial/spatial-coordinates';

// Validation Utilities
export * from './validation/quantum-validators';
export * from './validation/form-validators';

// Localization Utilities
export * from './localization/quantum-locale';
export * from './localization/translation-manager';

// Security Utilities
export * from './security/quantum-crypto';
export * from './security/session-manager';

// Core Utilities
export * from './constants';
export * from './helpers';
export * from './types';

// Singleton instances for easy access
export { quantumClient } from './quantum/quantum-client';
export { quantumWallet } from './blockchain/wallet-operations';
export { quantumAI } from './ai/ai-client';
export { quantumSpatial } from './spatial/ar-vr-utils';

// Helper functions re-export
export {
  ComplexNumber,
  QuantumStateHelper,
  QuantumTimeHelper,
  QuantumCurrencyHelper,
  QuantumValidator,
  QuantumURLHelper,
  QuantumPerformanceMonitor,
  QuantumStringHelper
} from './helpers';