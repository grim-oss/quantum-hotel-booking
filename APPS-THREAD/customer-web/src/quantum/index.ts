/**
 * QUANTUM MODULE EXPORTS
 * Main entry point for quantum functionality in customer web app
 */

export { default as Quantum } from './quantum-client';

// Re-export commonly used components
export { QuantumProvider, useQuantum } from './quantum-client';
export { QuantumVisualizer } from './quantum-client';
export { QuantumSearchComponent } from './quantum-client';
export { QuantumEntanglementGraph } from './quantum-client';
export { QuantumTeleportationVisualizer } from './quantum-client';

// Export types
export type {
  QuantumState,
  QuantumCircuit,
  QuantumMeasurement,
  QuantumEntanglement,
  QuantumSuperposition,
  QuantumTeleportation,
  EntanglementGraph
} from './quantum-client';

// Export utilities
export { QuantumUtils } from './quantum-client';

// Export error types
export { QuantumError, QuantumErrorCode } from './quantum-client';