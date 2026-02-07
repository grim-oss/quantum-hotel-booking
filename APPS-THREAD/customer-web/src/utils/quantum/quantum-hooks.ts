import { useState, useEffect, useCallback, useRef } from 'react';
import { quantumClient, type QuantumOperation, type EntanglementPair, type SuperpositionState } from './quantum-client';
import { QUANTUM_CONSTANTS, ERROR_CODES } from '../constants';
import { QuantumPerformanceMonitor } from '../helpers';

export interface UseQuantumStateOptions {
  autoMeasure?: boolean;
  measurementBasis?: 'X' | 'Y' | 'Z';
  onMeasurement?: (result: any) => void;
  onError?: (error: string) => void;
}

export function useQuantumState<T>(
  initialState: T[],
  options: UseQuantumStateOptions = {}
) {
  const [superposition, setSuperposition] = useState<SuperpositionState | null>(null);
  const [collapsedState, setCollapsedState] = useState<T | null>(null);
  const [measurementProbability, setMeasurementProbability] = useState<number>(0);
  const [isMeasuring, setIsMeasuring] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const superpositionIdRef = useRef<string | null>(null);

  // Create superposition
  const createSuperposition = useCallback(async () => {
    try {
      setIsMeasuring(true);
      setError(null);
      
      const result = await QuantumPerformanceMonitor.measureOperation(
        () => quantumClient.createSuperposition<T>(initialState),
        'create-superposition',
        'quantum-operation'
      );
      
      setSuperposition(result.result);
      superpositionIdRef.current = `superposition_${Date.now()}`;
      
      // Auto-measure if enabled
      if (options.autoMeasure && result.result) {
        await measureState();
      }
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'Unknown error';
      setError(errorMsg);
      options.onError?.(errorMsg);
    } finally {
      setIsMeasuring(false);
    }
  }, [initialState, options]);

  // Measure state
  const measureState = useCallback(async () => {
    if (!superpositionIdRef.current || !superposition) {
      setError('No superposition to measure');
      return;
    }

    try {
      setIsMeasuring(true);
      setError(null);
      
      const result = await QuantumPerformanceMonitor.measureOperation(
        () => quantumClient.measureState<T>(
          superpositionIdRef.current!,
          options.measurementBasis || 'Z'
        ),
        'measure-state',
        'quantum-operation'
      );
      
      setCollapsedState(result.result.result);
      setMeasurementProbability(result.result.probability);
      options.onMeasurement?.(result.result.result);
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'Measurement failed';
      setError(errorMsg);
      options.onError?.(errorMsg);
    } finally {
      setIsMeasuring(false);
    }
  }, [superposition, options]);

  // Reset to initial state
  const reset = useCallback(() => {
    setSuperposition(null);
    setCollapsedState(null);
    setMeasurementProbability(0);
    setError(null);
    superpositionIdRef.current = null;
  }, []);

  // Effect for initial superposition
  useEffect(() => {
    if (initialState.length > 0) {
      createSuperposition();
    }
  }, [initialState.length]); // Only recreate when number of states changes

  return {
    superposition,
    collapsedState,
    measurementProbability,
    isMeasuring,
    error,
    createSuperposition,
    measureState,
    reset,
    hasSuperposition: superposition !== null,
    isCollapsed: collapsedState !== null
  };
}

export interface UseEntanglementOptions {
  autoCreate?: boolean;
  targetThread?: string;
  bellState?: '|Φ⁺⟩' | '|Φ⁻⟩' | '|Ψ⁺⟩' | '|Ψ⁻⟩';
  onCreated?: (pair: EntanglementPair) => void;
  onBroken?: (pairId: string) => void;
}

export function useEntanglement(
  sourceThread: string,
  options: UseEntanglementOptions = {}
) {
  const [entangledPairs, setEntangledPairs] = useState<EntanglementPair[]>([]);
  const [isCreating, setIsCreating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Create entanglement
  const createEntanglement = useCallback(async (targetThread?: string) => {
    const target = targetThread || options.targetThread;
    if (!target) {
      setError('Target thread required');
      return;
    }

    try {
      setIsCreating(true);
      setError(null);
      
      const result = await QuantumPerformanceMonitor.measureOperation(
        () => quantumClient.createEntanglement(
          sourceThread,
          target,
          options.bellState || '|Φ⁺⟩'
        ),
        'create-entanglement',
        'entanglement'
      );
      
      setEntangledPairs(prev => [...prev, result.result]);
      options.onCreated?.(result.result);
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'Entanglement creation failed';
      setError(errorMsg);
    } finally {
      setIsCreating(false);
    }
  }, [sourceThread, options]);

  // Break entanglement
  const breakEntanglement = useCallback((pairId: string) => {
    const success = quantumClient.breakEntanglement(pairId);
    if (success) {
      setEntangledPairs(prev => prev.filter(pair => pair.id !== pairId));
      options.onBroken?.(pairId);
    }
    return success;
  }, [options]);

  // Get entangled pair by ID
  const getEntangledPair = useCallback((pairId: string) => {
    return quantumClient.getEntangledPair(pairId);
  }, []);

  // Subscribe to entanglement events
  useEffect(() => {
    const unsubscribe = quantumClient.on('entanglement-updated', (data) => {
      if (data.pair) {
        setEntangledPairs(prev => {
          const index = prev.findIndex(p => p.id === data.pair.id);
          if (index >= 0) {
            const updated = [...prev];
            updated[index] = data.pair;
            return updated;
          }
          return [...prev, data.pair];
        });
      }
    });

    const unsubscribeBroken = quantumClient.on('entanglement-broken', (data) => {
      if (data.pairId) {
        setEntangledPairs(prev => prev.filter(pair => pair.id !== data.pairId));
      }
    });

    // Auto-create entanglement if specified
    if (options.autoCreate && options.targetThread) {
      createEntanglement();
    }

    return () => {
      unsubscribe();
      unsubscribeBroken();
    };
  }, [options.autoCreate, options.targetThread, createEntanglement]);

  return {
    entangledPairs,
    isCreating,
    error,
    createEntanglement,
    breakEntanglement,
    getEntangledPair,
    hasEntanglement: entangledPairs.length > 0
  };
}

export interface UseQuantumTeleportationOptions {
  autoTeleport?: boolean;
  useEntanglement?: boolean;
  onTeleported?: (result: any) => void;
}

export function useQuantumTeleportation<T>(
  fromThread: string,
  options: UseQuantumTeleportationOptions = {}
) {
  const [isTeleporting, setIsTeleporting] = useState(false);
  const [teleportationResult, setTeleportationResult] = useState<any>(null);
  const [fidelity, setFidelity] = useState<number>(0);
  const [error, setError] = useState<string | null>(null);

  // Teleport state
  const teleportState = useCallback(async (
    state: T,
    toThread: string,
    useEntanglement?: boolean
  ) => {
    try {
      setIsTeleporting(true);
      setError(null);
      
      const result = await QuantumPerformanceMonitor.measureOperation(
        () => quantumClient.teleportState(
          state,
          fromThread,
          toThread,
          useEntanglement ?? options.useEntanglement ?? true
        ),
        'teleport-state',
        'teleportation'
      );
      
      setTeleportationResult(result.result);
      setFidelity(result.result.fidelity);
      options.onTeleported?.(result.result);
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'Teleportation failed';
      setError(errorMsg);
    } finally {
      setIsTeleporting(false);
    }
  }, [fromThread, options]);

  // Subscribe to teleportation events
  useEffect(() => {
    const unsubscribe = quantumClient.on('teleportation-result', (data) => {
      if (data.fidelity) {
        setFidelity(data.fidelity);
      }
    });

    return unsubscribe;
  }, []);

  return {
    isTeleporting,
    teleportationResult,
    fidelity,
    error,
    teleportState,
    isSuccessful: teleportationResult?.success === true,
    hasHighFidelity: fidelity > QUANTUM_CONSTANTS.ENTANGLEMENT.ENTANGLEMENT_FIDELITY
  };
}

export interface UseQuantumPerformanceOptions {
  monitorOperations?: boolean;
  updateInterval?: number;
  onPerformanceChange?: (stats: any) => void;
}

export function useQuantumPerformance(
  options: UseQuantumPerformanceOptions = {}
) {
  const [performanceStats, setPerformanceStats] = useState<Record<string, any>>({});
  const [quantumEfficiency, setQuantumEfficiency] = useState<number>(0);
  const intervalRef = useRef<NodeJS.Timeout>();

  // Update performance stats
  const updateStats = useCallback(() => {
    const operations = ['create-superposition', 'measure-state', 'create-entanglement', 'teleport-state'];
    const stats: Record<string, any> = {};
    
    operations.forEach(op => {
      stats[op] = QuantumPerformanceMonitor.getPerformanceStats(op);
    });
    
    // Calculate overall quantum efficiency
    const efficiencies = Object.values(stats).map(s => s.quantumEfficiency || 0);
    const avgEfficiency = efficiencies.length > 0 
      ? efficiencies.reduce((sum, eff) => sum + eff, 0) / efficiencies.length
      : 0;
    
    setPerformanceStats(stats);
    setQuantumEfficiency(avgEfficiency);
    options.onPerformanceChange?.(stats);
  }, [options]);

  // Setup monitoring interval
  useEffect(() => {
    if (options.monitorOperations) {
      updateStats();
      
      intervalRef.current = setInterval(
        updateStats,
        options.updateInterval || 5000
      );
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [options.monitorOperations, options.updateInterval, updateStats]);

  // Subscribe to performance events
  useEffect(() => {
    const handlePerformanceEvent = () => {
      if (options.monitorOperations) {
        updateStats();
      }
    };

    window.addEventListener('quantum-performance', handlePerformanceEvent);
    
    return () => {
      window.removeEventListener('quantum-performance', handlePerformanceEvent);
    };
  }, [options.monitorOperations, updateStats]);

  return {
    performanceStats,
    quantumEfficiency,
    updateStats,
    isEfficient: quantumEfficiency > 80,
    needsOptimization: quantumEfficiency < 50
  };
}

export interface UseQuantumEventOptions {
  events: string[];
  onEvent?: (event: string, data: any) => void;
}

export function useQuantumEvents(options: UseQuantumEventOptions) {
  const [lastEvent, setLastEvent] = useState<{ event: string; data: any; timestamp: number } | null>(null);
  const [eventHistory, setEventHistory] = useState<Array<{ event: string; data: any; timestamp: number }>>([]);

  useEffect(() => {
    const handler = (e: CustomEvent) => {
      if (options.events.includes(e.detail.event)) {
        const eventData = {
          event: e.detail.event,
          data: e.detail.data,
          timestamp: Date.now()
        };
        
        setLastEvent(eventData);
        setEventHistory(prev => [eventData, ...prev.slice(0, 9)]); // Keep last 10 events
        options.onEvent?.(e.detail.event, e.detail.data);
      }
    };

    window.addEventListener('quantum-event', handler as EventListener);
    
    return () => {
      window.removeEventListener('quantum-event', handler as EventListener);
    };
  }, [options.events, options.onEvent]);

  const clearHistory = useCallback(() => {
    setEventHistory([]);
    setLastEvent(null);
  }, []);

  return {
    lastEvent,
    eventHistory,
    clearHistory,
    hasEvents: eventHistory.length > 0
  };
}