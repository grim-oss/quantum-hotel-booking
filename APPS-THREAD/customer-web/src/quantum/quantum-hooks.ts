/**
 * QUANTUM REACT HOOKS
 * Custom hooks for quantum operations in React components
 */

import { useState, useEffect, useCallback, useRef } from 'react';
import { QuantumClient, QuantumState, QuantumMeasurement, QuantumEntanglement } from './quantum-client';

/**
 * Hook for quantum state management
 */
export const useQuantumState = (initialQubits: number = 1) => {
  const [client, setClient] = useState<QuantumClient | null>(null);
  const [state, setState] = useState<QuantumState>(new Map());
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    const initClient = async () => {
      try {
        setIsLoading(true);
        const quantumClient = new QuantumClient({
          quantumCoreUrl: process.env.REACT_APP_QUANTUM_CORE_URL || 'wss://quantum-core.evia.ai',
          apiKey: process.env.REACT_APP_QUANTUM_API_KEY || 'default_key',
          userId: 'anonymous'
        });

        // Create initial circuit
        quantumClient.createCircuit('main', initialQubits);
        
        // Listen for state updates
        quantumClient.on('quantum-state-updated', (data) => {
          if (data.quantumState) {
            const newState = new Map();
            data.quantumState.forEach(({ qubitId, alpha, beta }: any) => {
              newState.set(qubitId, [
                new Complex(alpha.re, alpha.im),
                new Complex(beta.re, beta.im)
              ]);
            });
            setState(newState);
          }
        });

        setClient(quantumClient);
      } catch (err) {
        setError(err as Error);
      } finally {
        setIsLoading(false);
      }
    };

    initClient();

    return () => {
      if (client) {
        client.disconnect();
      }
    };
  }, [initialQubits]);

  const applyGate = useCallback(async (
    gate: string,
    targetQubits: string[],
    parameters?: Map<string, number>
  ) => {
    if (!client) throw new Error('Quantum client not initialized');
    
    try {
      setIsLoading(true);
      await client.applyGate('main', gate as any, targetQubits, parameters);
    } catch (err) {
      setError(err as Error);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, [client]);

  const measure = useCallback(async (qubitId: string, basis?: 'Z' | 'X' | 'Y') => {
    if (!client) throw new Error('Quantum client not initialized');
    
    try {
      setIsLoading(true);
      const measurement = await client.measure(qubitId, basis);
      return measurement;
    } catch (err) {
      setError(err as Error);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, [client]);

  const createEntanglement = useCallback(async (
    qubitA: string,
    qubitB: string,
    bellState?: 'Φ⁺' | 'Φ⁻' | 'Ψ⁺' | 'Ψ⁻'
  ) => {
    if (!client) throw new Error('Quantum client not initialized');
    
    try {
      setIsLoading(true);
      const entanglement = await client.createEntanglement(qubitA, qubitB, bellState);
      return entanglement;
    } catch (err) {
      setError(err as Error);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, [client]);

  const reset = useCallback(() => {
    if (client) {
      client.resetState();
      setState(new Map());
    }
  }, [client]);

  return {
    client,
    state,
    isLoading,
    error,
    applyGate,
    measure,
    createEntanglement,
    reset
  };
};

/**
 * Hook for quantum search functionality
 */
export const useQuantumSearch = () => {
  const [results, setResults] = useState<any[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [searchTime, setSearchTime] = useState<number | null>(null);

  const search = useCallback(async (query: string, options?: {
    databaseSize?: number;
    maxResults?: number;
    quantumSpeed?: number;
  }) => {
    setIsSearching(true);
    setResults([]);
    const startTime = Date.now();

    try {
      const client = new QuantumClient({
        quantumCoreUrl: process.env.REACT_APP_QUANTUM_CORE_URL || 'wss://quantum-core.evia.ai',
        apiKey: process.env.REACT_APP_QUANTUM_API_KEY || 'search_key',
        userId: 'search_user'
      });

      const databaseSize = options?.databaseSize || 1000;
      const maxResults = options?.maxResults || 10;
      const quantumSpeed = options?.quantumSpeed || 1;

      // Perform quantum search
      const searchResults = await client.groverSearch(
        databaseSize,
        (index) => {
          // This would be replaced with actual search logic
          const mockData = Array.from({ length: databaseSize }, (_, i) => 
            `Quantum Result ${i} for "${query}"`
          );
          return mockData[index].toLowerCase().includes(query.toLowerCase());
        },
        Math.floor((Math.PI / 4) * Math.sqrt(databaseSize) * quantumSpeed)
      );

      // Format results
      const formattedResults = searchResults.slice(0, maxResults).map((index, i) => ({
        id: index,
        title: `Quantum Match ${i + 1}`,
        description: `Found using quantum algorithm at position ${index}`,
        relevance: Math.random() * 100,
        quantumBoost: quantumSpeed * 100,
        index
      }));

      setResults(formattedResults);

      client.disconnect();
    } catch (error) {
      console.error('Quantum search failed:', error);
    } finally {
      setIsSearching(false);
      setSearchTime(Date.now() - startTime);
    }
  }, []);

  return {
    results,
    isSearching,
    searchTime,
    search
  };
};

/**
 * Hook for quantum teleportation
 */
export const useQuantumTeleportation = () => {
  const [teleportation, setTeleportation] = useState<any>(null);
  const [isTeleporting, setIsTeleporting] = useState(false);
  const [progress, setProgress] = useState(0);

  const teleport = useCallback(async (source: string, destination: string) => {
    setIsTeleporting(true);
    setProgress(0);

    try {
      const client = new QuantumClient({
        quantumCoreUrl: process.env.REACT_APP_QUANTUM_CORE_URL || 'wss://quantum-core.evia.ai',
        apiKey: process.env.REACT_APP_QUANTUM_API_KEY || 'teleport_key',
        userId: 'teleport_user',
        enableTeleportation: true
      });

      // Create circuit
      client.createCircuit('teleportation', 2);

      // Animate progress
      const progressInterval = setInterval(() => {
        setProgress(prev => {
          if (prev >= 90) {
            clearInterval(progressInterval);
            return 90;
          }
          return prev + 10;
        });
      }, 200);

      // Perform teleportation
      const teleportationResult = await client.teleportState(source, destination);
      
      clearInterval(progressInterval);
      setProgress(100);
      setTeleportation(teleportationResult);

      setTimeout(() => {
        setIsTeleporting(false);
        setProgress(0);
      }, 1000);

      client.disconnect();

      return teleportationResult;
    } catch (error) {
      console.error('Teleportation failed:', error);
      setIsTeleporting(false);
      setProgress(0);
      throw error;
    }
  }, []);

  const cancel = useCallback(() => {
    setIsTeleporting(false);
    setProgress(0);
  }, []);

  return {
    teleportation,
    isTeleporting,
    progress,
    teleport,
    cancel
  };
};

/**
 * Hook for quantum entanglement visualization
 */
export const useQuantumEntanglement = () => {
  const [entanglements, setEntanglements] = useState<QuantumEntanglement[]>([]);
  const [graph, setGraph] = useState<Map<string, string[]>>(new Map());
  const [client, setClient] = useState<QuantumClient | null>(null);

  useEffect(() => {
    const initClient = () => {
      const quantumClient = new QuantumClient({
        quantumCoreUrl: process.env.REACT_APP_QUANTUM_CORE_URL || 'wss://quantum-core.evia.ai',
        apiKey: process.env.REACT_APP_QUANTUM_API_KEY || 'entanglement_key',
        userId: 'entanglement_user'
      });

      quantumClient.on('entanglement-created', (entanglement) => {
        setEntanglements(prev => [...prev, entanglement]);
        
        // Update graph
        const newGraph = new Map(graph);
        if (!newGraph.has(entanglement.qubitA)) {
          newGraph.set(entanglement.qubitA, []);
        }
        if (!newGraph.has(entanglement.qubitB)) {
          newGraph.set(entanglement.qubitB, []);
        }
        
        newGraph.get(entanglement.qubitA)!.push(entanglement.qubitB);
        newGraph.get(entanglement.qubitB)!.push(entanglement.qubitA);
        
        setGraph(newGraph);
      });

      quantumClient.on('entanglement-broken', ({ entanglementId }) => {
        setEntanglements(prev => prev.filter(e => e.id !== entanglementId));
        
        // Update graph
        const entanglement = entanglements.find(e => e.id === entanglementId);
        if (entanglement) {
          const newGraph = new Map(graph);
          
          if (newGraph.has(entanglement.qubitA)) {
            newGraph.set(entanglement.qubitA, 
              newGraph.get(entanglement.qubitA)!.filter(q => q !== entanglement.qubitB)
            );
          }
          
          if (newGraph.has(entanglement.qubitB)) {
            newGraph.set(entanglement.qubitB, 
              newGraph.get(entanglement.qubitB)!.filter(q => q !== entanglement.qubitA)
            );
          }
          
          setGraph(newGraph);
        }
      });

      setClient(quantumClient);
    };

    initClient();

    return () => {
      if (client) {
        client.disconnect();
      }
    };
  }, []);

  const createEntanglement = useCallback(async (
    qubitA: string,
    qubitB: string,
    bellState?: 'Φ⁺' | 'Φ⁻' | 'Ψ⁺' | 'Ψ⁻'
  ) => {
    if (!client) throw new Error('Quantum client not initialized');
    
    return await client.createEntanglement(qubitA, qubitB, bellState);
  }, [client]);

  const breakEntanglement = useCallback((entanglementId: string) => {
    setEntanglements(prev => prev.filter(e => e.id !== entanglementId));
    
    // Update graph
    const entanglement = entanglements.find(e => e.id === entanglementId);
    if (entanglement) {
      const newGraph = new Map(graph);
      
      if (newGraph.has(entanglement.qubitA)) {
        newGraph.set(entanglement.qubitA, 
          newGraph.get(entanglement.qubitA)!.filter(q => q !== entanglement.qubitB)
        );
      }
      
      if (newGraph.has(entanglement.qubitB)) {
        newGraph.set(entanglement.qubitB, 
          newGraph.get(entanglement.qubitB)!.filter(q => q !== entanglement.qubitA)
        );
      }
      
      setGraph(newGraph);
    }
  }, [entanglements, graph]);

  const clearAll = useCallback(() => {
    setEntanglements([]);
    setGraph(new Map());
  }, []);

  return {
    entanglements,
    graph,
    createEntanglement,
    breakEntanglement,
    clearAll
  };
};

/**
 * Hook for quantum superposition management
 */
export const useQuantumSuperposition = () => {
  const [superpositions, setSuperpositions] = useState<any[]>([]);
  const [activeSuperposition, setActiveSuperposition] = useState<any>(null);
  const [measurement, setMeasurement] = useState<any>(null);

  const createSuperposition = useCallback(async (states: string[], amplitudes?: any[]) => {
    const client = new QuantumClient({
      quantumCoreUrl: process.env.REACT_APP_QUANTUM_CORE_URL || 'wss://quantum-core.evia.ai',
      apiKey: process.env.REACT_APP_QUANTUM_API_KEY || 'superposition_key',
      userId: 'superposition_user'
    });

    try {
      const superposition = await client.createSuperposition(states, amplitudes);
      setSuperpositions(prev => [...prev, superposition]);
      setActiveSuperposition(superposition);
      
      client.disconnect();
      return superposition;
    } catch (error) {
      console.error('Failed to create superposition:', error);
      throw error;
    }
  }, []);

  const measureSuperposition = useCallback(async (superpositionId: string) => {
    const client = new QuantumClient({
      quantumCoreUrl: process.env.REACT_APP_QUANTUM_CORE_URL || 'wss://quantum-core.evia.ai',
      apiKey: process.env.REACT_APP_QUANTUM_API_KEY || 'superposition_key',
      userId: 'superposition_user'
    });

    try {
      // This would involve measuring all qubits in the superposition
      // For now, we'll simulate measurement
      const superposition = superpositions.find(s => s.id === superpositionId);
      if (!superposition) throw new Error('Superposition not found');

      const randomIndex = Math.floor(Math.random() * superposition.states.length);
      const measuredState = superposition.states[randomIndex];
      const probability = Math.pow(superposition.amplitudes[randomIndex].abs(), 2);

      const measurementResult = {
        state: measuredState,
        probability,
        timestamp: Date.now(),
        superpositionId
      };

      setMeasurement(measurementResult);
      
      // Update superposition
      setSuperpositions(prev => prev.map(s => 
        s.id === superpositionId 
          ? { ...s, measured: true, measurement: measurementResult }
          : s
      ));

      client.disconnect();
      return measurementResult;
    } catch (error) {
      console.error('Failed to measure superposition:', error);
      throw error;
    }
  }, [superpositions]);

  const clearMeasurement = useCallback(() => {
    setMeasurement(null);
  }, []);

  return {
    superpositions,
    activeSuperposition,
    measurement,
    createSuperposition,
    measureSuperposition,
    clearMeasurement
  };
};

// Import Complex class for type safety
import { Complex } from 'complex.js';