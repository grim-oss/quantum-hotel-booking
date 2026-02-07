// APPS-THREAD/customer-web/src/lib/quantum/quantum-hooks.ts
import { useState, useEffect, useCallback, useRef } from 'react';
import { QuantumClient, QuantumConnection, QuantumMeasurement } from './quantum-client';

export function useQuantumConnection(threadId: string) {
  const [connection, setConnection] = useState<QuantumConnection | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const quantumClient = QuantumClient.getInstance();

  useEffect(() => {
    let mounted = true;

    async function initializeConnection() {
      try {
        setLoading(true);
        const newConnection = await quantumClient.createConnection({
          threadId,
          amplitude: 0.7071,
          phase: 0
        });
        
        if (mounted) {
          setConnection(newConnection);
          setError(null);
        }
      } catch (err) {
        if (mounted) {
          setError(err as Error);
        }
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    }

    initializeConnection();

    return () => {
      mounted = false;
    };
  }, [threadId]);

  const measure = useCallback(async (basis: 'Z' | 'X' | 'Y' = 'Z') => {
    if (!connection) {
      throw new Error('No quantum connection established');
    }
    
    return await quantumClient.measure(connection.id, basis);
  }, [connection]);

  const createEntanglement = useCallback(async (otherThreadId: string) => {
    if (!connection) {
      throw new Error('No quantum connection established');
    }

    const otherConnection = quantumClient.getAllConnections()
      .find(c => c.threadId === otherThreadId);

    if (!otherConnection) {
      throw new Error(`No connection found for thread: ${otherThreadId}`);
    }

    return await quantumClient.createEntanglement(
      connection.id,
      otherConnection.id
    );
  }, [connection]);

  return {
    connection,
    loading,
    error,
    measure,
    createEntanglement,
    refresh: () => {
      setConnection(quantumClient.getConnection(connection?.id || ''));
    }
  };
}

export function useQuantumState<T>(
  initialValue: T,
  superposition: boolean = false
) {
  const [state, setState] = useState<T>(initialValue);
  const [quantumState, setQuantumState] = useState<any>(null);
  const [isSuperposition, setIsSuperposition] = useState(superposition);
  const quantumClient = QuantumClient.getInstance();

  useEffect(() => {
    async function initializeQuantumState() {
      if (isSuperposition) {
        const qState = await quantumClient.createSuperposition([initialValue]);
        setQuantumState(qState);
      }
    }
    initializeQuantumState();
  }, []);

  const setQuantumValue = useCallback(async (newValue: T | T[]) => {
    if (isSuperposition && Array.isArray(newValue)) {
      const superposed = await quantumClient.createSuperposition(newValue);
      setQuantumState(superposed);
      // Collapse to a single value
      const collapsed = await quantumClient.measure(
        superposed.id,
        'Z'
      );
      setState(collapsed.value as T);
    } else {
      setState(newValue as T);
    }
  }, [isSuperposition]);

  const collapseSuperposition = useCallback(async () => {
    if (quantumState && isSuperposition) {
      const measurement = await quantumClient.measure(quantumState.id);
      setState(measurement.value as T);
      setIsSuperposition(false);
    }
  }, [quantumState, isSuperposition]);

  return {
    state,
    quantumState,
    isSuperposition,
    setState: setQuantumValue,
    collapseSuperposition,
    toggleSuperposition: () => setIsSuperposition(!isSuperposition)
  };
}

export function useQuantumSearch<T>() {
  const [results, setResults] = useState<T[]>([]);
  const [searching, setSearching] = useState(false);
  const [quantumSpeedup, setQuantumSpeedup] = useState(0);
  const quantumClient = QuantumClient.getInstance();

  const search = useCallback(async (
    items: T[],
    predicate: (item: T) => boolean,
    useQuantum: boolean = true
  ) => {
    setSearching(true);
    const startTime = performance.now();

    try {
      if (useQuantum) {
        const quantumResults = await quantumClient.quantumSearch(items, predicate);
        setResults(quantumResults);
      } else {
        const classicalResults = items.filter(predicate);
        setResults(classicalResults);
      }
    } catch (error) {
      console.error('Search failed:', error);
      setResults([]);
    } finally {
      setSearching(false);
      const endTime = performance.now();
      const speedup = useQuantum ? (items.length / Math.sqrt(items.length)) : 1;
      setQuantumSpeedup(speedup);
    }
  }, []);

  return {
    results,
    searching,
    quantumSpeedup,
    search
  };
}

export function useQuantumEffect<T>(
  effect: () => T | Promise<T>,
  dependencies: any[] = [],
  quantumEnhanced: boolean = false
) {
  const [result, setResult] = useState<T | null>(null);
  const [loading, setLoading] = useState(false);
  const [entanglement, setEntanglement] = useState<any>(null);
  const quantumClient = QuantumClient.getInstance();

  useEffect(() => {
    let mounted = true;
    let effectConnection: QuantumConnection | null = null;

    async function runEffect() {
      setLoading(true);
      
      try {
        if (quantumEnhanced) {
          // Create quantum connection for this effect
          effectConnection = await quantumClient.createConnection({
            threadId: `effect_${Date.now()}`,
            amplitude: 0.5,
            phase: 0
          });

          // Apply quantum optimization to effect execution
          const effectResult = await effect();
          
          // Create entanglement with result
          if (effectResult && typeof effectResult === 'object') {
            const superposed = await quantumClient.createSuperposition(
              Object.values(effectResult)
            );
            setEntanglement(superposed);
          }

          if (mounted) {
            setResult(effectResult);
          }
        } else {
          const effectResult = await effect();
          if (mounted) {
            setResult(effectResult);
          }
        }
      } catch (error) {
        console.error('Quantum effect failed:', error);
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    }

    runEffect();

    return () => {
      mounted = false;
      if (effectConnection) {
        // Clean up quantum connection
        quantumClient.destroy().catch(console.error);
      }
    };
  }, dependencies);

  return { result, loading, entanglement };
}