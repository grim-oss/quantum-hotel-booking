// APPS-THREAD/customer-web/src/hooks/useQuantum.ts
import { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import { QuantumCore, QuantumThread, QuantumState, EntanglementLink, QuantumProof, QuantumMeasurement } from '../../../SHARED/types';
import { quantumClient, QuantumConnection } from '../lib/quantum/quantum-client';
import { startQuantumThread, measureQuantumState, collapseSuperposition, createEntanglement, destroyEntanglement } from '../lib/quantum/quantum-operations';
import { useWebSocket } from './useWebSocket';
import { useEventEmitter } from './useEventEmitter';
import { useDebounce } from './useDebounce';

export const useQuantum = () => {
  const [quantumState, setQuantumState] = useState<QuantumState>({
    status: 'initializing',
    qubits: 0,
    entanglementCount: 0,
    superpositionDepth: 0,
    measurementHistory: []
  });
  
  const [entanglementLinks, setEntanglementLinks] = useState<EntanglementLink[]>([]);
  const [measurements, setMeasurements] = useState<QuantumMeasurement[]>([]);
  const [quantumError, setQuantumError] = useState<string | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [activeThreads, setActiveThreads] = useState<string[]>([]);
  
  const quantumRef = useRef<QuantumConnection | null>(null);
  const measurementQueue = useRef<QuantumMeasurement[]>([]);
  const entanglementCache = useRef<Map<string, EntanglementLink>>(new Map());
  
  // Quantum WebSocket Connection
  const { connect: connectWS, send: sendWS, status: wsStatus } = useWebSocket({
    url: process.env.REACT_APP_QUANTUM_WS_URL || 'wss://quantum-core.eviabook.com/ws',
    protocols: ['quantum-protocol-v2']
  });
  
  // Quantum Event Emitter
  const { emit, on, off } = useEventEmitter();
  
  // Initialize Quantum Core
  useEffect(() => {
    const initializeQuantum = async () => {
      try {
        console.log('🟣 Initializing Quantum Core Thread...');
        
        // Connect to Quantum WebSocket
        await connectWS();
        
        // Initialize quantum client
        quantumRef.current = await quantumClient.initialize({
          apiKey: process.env.REACT_APP_QUANTUM_API_KEY,
          environment: process.env.NODE_ENV,
          maxQubits: 2048,
          enableEntanglement: true,
          enableSuperposition: true
        });
        
        // Register event handlers
        on('quantum:measurement', handleQuantumMeasurement);
        on('quantum:entanglement', handleEntanglementUpdate);
        on('quantum:stateChange', handleStateChange);
        on('quantum:error', handleQuantumError);
        
        // Start quantum monitoring
        startQuantumMonitoring();
        
        setIsConnected(true);
        setQuantumState(prev => ({ ...prev, status: 'ready' }));
        
        console.log('✅ Quantum Core Thread Initialized');
      } catch (error) {
        console.error('❌ Quantum initialization failed:', error);
        setQuantumError('Failed to initialize quantum core');
        setIsConnected(false);
        setQuantumState(prev => ({ ...prev, status: 'error' }));
      }
    };
    
    initializeQuantum();
    
    // Cleanup
    return () => {
      if (quantumRef.current) {
        quantumRef.current.disconnect();
      }
      off('quantum:measurement', handleQuantumMeasurement);
      off('quantum:entanglement', handleEntanglementUpdate);
      off('quantum:stateChange', handleStateChange);
      off('quantum:error', handleQuantumError);
    };
  }, []);
  
  // Quantum Monitoring
  const startQuantumMonitoring = useCallback(() => {
    const monitor = setInterval(async () => {
      if (!quantumRef.current || !isConnected) return;
      
      try {
        // Update quantum state
        const state = await quantumRef.current.getState();
        setQuantumState(state);
        
        // Check entanglement health
        const health = await checkEntanglementHealth();
        if (health.status !== 'healthy') {
          emit('quantum:warning', {
            type: 'entanglement_health',
            message: `Entanglement health: ${health.status}`,
            details: health
          });
        }
        
        // Process measurement queue
        processMeasurementQueue();
        
      } catch (error) {
        console.error('Quantum monitoring error:', error);
      }
    }, 1000); // Update every second
    
    return () => clearInterval(monitor);
  }, [isConnected]);
  
  // Handle Quantum Measurements
  const handleQuantumMeasurement = useCallback((measurement: QuantumMeasurement) => {
    console.log('📊 Quantum measurement received:', measurement);
    
    // Add to queue for batch processing
    measurementQueue.current.push(measurement);
    
    // Update state
    setMeasurements(prev => [...prev.slice(-99), measurement]); // Keep last 100
    
    // Emit measurement event
    emit('measurement:processed', measurement);
  }, []);
  
  // Handle Entanglement Updates
  const handleEntanglementUpdate = useCallback((link: EntanglementLink) => {
    console.log('🔗 Entanglement update:', link);
    
    // Update cache
    entanglementCache.current.set(link.id, link);
    
    // Update state
    setEntanglementLinks(prev => {
      const index = prev.findIndex(l => l.id === link.id);
      if (index >= 0) {
        const updated = [...prev];
        updated[index] = link;
        return updated;
      } else {
        return [...prev, link];
      }
    });
    
    // If entanglement is broken, handle cleanup
    if (link.status === 'broken') {
      handleBrokenEntanglement(link);
    }
  }, []);
  
  // Handle State Changes
  const handleStateChange = useCallback((state: QuantumState) => {
    console.log('⚛️ Quantum state changed:', state.status);
    setQuantumState(state);
  }, []);
  
  // Handle Quantum Errors
  const handleQuantumError = useCallback((error: any) => {
    console.error('💥 Quantum error:', error);
    setQuantumError(error.message || 'Quantum operation failed');
    
    // Attempt recovery
    setTimeout(() => {
      attemptQuantumRecovery();
    }, 5000);
  }, []);
  
  // Process Measurement Queue
  const processMeasurementQueue = useCallback(async () => {
    if (measurementQueue.current.length === 0) return;
    
    const batch = [...measurementQueue.current];
    measurementQueue.current = [];
    
    try {
      // Send batch to quantum core
      if (quantumRef.current) {
        await quantumRef.current.processMeasurements(batch);
      }
      
      console.log(`📦 Processed ${batch.length} measurements`);
    } catch (error) {
      console.error('Failed to process measurement batch:', error);
      // Requeue failed batch
      measurementQueue.current = [...batch, ...measurementQueue.current];
    }
  }, []);
  
  // Check Entanglement Health
  const checkEntanglementHealth = useCallback(async (): Promise<{
    status: 'healthy' | 'degraded' | 'broken';
    brokenLinks: EntanglementLink[];
    avgStrength: number;
  }> => {
    if (!quantumRef.current) {
      return { status: 'broken', brokenLinks: [], avgStrength: 0 };
    }
    
    try {
      const health = await quantumRef.current.checkEntanglementHealth();
      
      // Update active threads
      setActiveThreads(health.activeThreads);
      
      return health;
    } catch (error) {
      console.error('Entanglement health check failed:', error);
      return { status: 'broken', brokenLinks: [], avgStrength: 0 };
    }
  }, []);
  
  // Handle Broken Entanglement
  const handleBrokenEntanglement = useCallback(async (link: EntanglementLink) => {
    console.warn(`⚠️ Entanglement broken: ${link.source} ↔ ${link.target}`);
    
    // Attempt to recreate entanglement
    try {
      const newLink = await createEntanglement(link.source, link.target);
      console.log(`🔄 Recreated entanglement: ${newLink.id}`);
      
      // Update cache and state
      entanglementCache.current.set(newLink.id, newLink);
      setEntanglementLinks(prev => 
        prev.map(l => l.id === link.id ? newLink : l)
      );
    } catch (error) {
      console.error(`Failed to recreate entanglement: ${error}`);
      
      // Remove from cache
      entanglementCache.current.delete(link.id);
      setEntanglementLinks(prev => prev.filter(l => l.id !== link.id));
      
      // Emit broken entanglement event
      emit('entanglement:broken', {
        link,
        timestamp: Date.now(),
        autoRecovery: false
      });
    }
  }, []);
  
  // Attempt Quantum Recovery
  const attemptQuantumRecovery = useCallback(async () => {
    console.log('🔄 Attempting quantum recovery...');
    
    try {
      if (quantumRef.current) {
        await quantumRef.current.reconnect();
        setIsConnected(true);
        setQuantumError(null);
        console.log('✅ Quantum recovery successful');
      }
    } catch (error) {
      console.error('❌ Quantum recovery failed:', error);
      setQuantumError('Quantum system recovery failed');
    }
  }, []);
  
  // Public API
  const createUserQubit = useCallback(async (userId: string): Promise<string> => {
    if (!quantumRef.current) throw new Error('Quantum not connected');
    
    try {
      const qubitId = await quantumRef.current.createQubit({
        type: 'user',
        userId,
        metadata: { created: Date.now() }
      });
      
      console.log(`🟣 Created user qubit: ${qubitId}`);
      return qubitId;
    } catch (error) {
      console.error('Failed to create user qubit:', error);
      throw error;
    }
  }, []);
  
  const entangleQubits = useCallback(async (qubitA: string, qubitB: string): Promise<EntanglementLink> => {
    if (!quantumRef.current) throw new Error('Quantum not connected');
    
    try {
      const link = await quantumRef.current.entangleQubits(qubitA, qubitB);
      
      // Update state
      setEntanglementLinks(prev => [...prev, link]);
      entanglementCache.current.set(link.id, link);
      
      console.log(`🔗 Entangled qubits: ${qubitA} ↔ ${qubitB}`);
      return link;
    } catch (error) {
      console.error('Failed to entangle qubits:', error);
      throw error;
    }
  }, []);
  
  const measureSelection = useCallback(async (data: any): Promise<QuantumMeasurement> => {
    if (!quantumRef.current) throw new Error('Quantum not connected');
    
    try {
      const measurement = await quantumRef.current.measure({
        data,
        collapse: true,
        includeEntanglement: true
      });
      
      // Add to measurements
      setMeasurements(prev => [...prev, measurement]);
      
      console.log(`📏 Measured selection: ${measurement.id}`);
      return measurement;
    } catch (error) {
      console.error('Measurement failed:', error);
      throw error;
    }
  }, []);
  
  const generateQuantumProof = useCallback(async (data: any): Promise<QuantumProof> => {
    if (!quantumRef.current) throw new Error('Quantum not connected');
    
    try {
      const proof = await quantumRef.current.createProof({
        data,
        type: 'booking',
        timestamp: Date.now()
      });
      
      console.log(`🔐 Generated quantum proof: ${proof.id}`);
      return proof;
    } catch (error) {
      console.error('Failed to generate quantum proof:', error);
      throw error;
    }
  }, []);
  
  const shareBooking = useCallback(async (booking: any) => {
    if (!quantumRef.current) throw new Error('Quantum not connected');
    
    try {
      // Create quantum proof for sharing
      const proof = await generateQuantumProof(booking);
      
      // Create shareable entanglement
      const shareLink = await quantumRef.current.createShareableLink({
        proof,
        booking,
        expires: Date.now() + 86400000 // 24 hours
      });
      
      console.log(`📤 Created shareable quantum link: ${shareLink.id}`);
      return shareLink;
    } catch (error) {
      console.error('Failed to share booking:', error);
      throw error;
    }
  }, [generateQuantumProof]);
  
  const cleanupSession = useCallback(async () => {
    if (!quantumRef.current) return;
    
    try {
      // Cleanup user qubits
      await quantumRef.current.cleanupUserQubits();
      
      // Destroy temporary entanglements
      const tempLinks = entanglementLinks.filter(l => l.temporary);
      for (const link of tempLinks) {
        await destroyEntanglement(link.id);
      }
      
      // Clear measurements
      setMeasurements([]);
      measurementQueue.current = [];
      
      console.log('🧹 Cleaned up quantum session');
    } catch (error) {
      console.error('Session cleanup failed:', error);
    }
  }, [entanglementLinks]);
  
  const getBookingState = useCallback(async (bookingId: string): Promise<QuantumState> => {
    if (!quantumRef.current) throw new Error('Quantum not connected');
    
    try {
      return await quantumRef.current.getBookingState(bookingId);
    } catch (error) {
      console.error('Failed to get booking state:', error);
      throw error;
    }
  }, []);
  
  const measureSpatialInteraction = useCallback(async (interaction: any): Promise<QuantumMeasurement> => {
    if (!quantumRef.current) throw new Error('Quantum not connected');
    
    try {
      return await quantumRef.current.measureSpatial(interaction);
    } catch (error) {
      console.error('Failed to measure spatial interaction:', error);
      throw error;
    }
  }, []);
  
  const getSpatialState = useCallback(async (): Promise<QuantumState> => {
    if (!quantumRef.current) throw new Error('Quantum not connected');
    
    try {
      return await quantumRef.current.getSpatialState();
    } catch (error) {
      console.error('Failed to get spatial state:', error);
      throw error;
    }
  }, []);
  
  const triggerMeasurement = useCallback(async (): Promise<void> => {
    if (!quantumRef.current) throw new Error('Quantum not connected');
    
    try {
      await quantumRef.current.triggerGlobalMeasurement();
      console.log('⚡ Triggered global quantum measurement');
    } catch (error) {
      console.error('Failed to trigger measurement:', error);
      throw error;
    }
  }, []);
  
  // Hook state and methods
  const quantum = useMemo(() => ({
    // State
    state: quantumState,
    entanglementLinks,
    measurements,
    error: quantumError,
    isConnected,
    activeThreads,
    
    // Core operations
    createUserQubit,
    entangleQubits,
    measureSelection,
    generateQuantumProof,
    shareBooking,
    cleanupSession,
    getBookingState,
    measureSpatialInteraction,
    getSpatialState,
    triggerMeasurement,
    
    // Event management
    on,
    off,
    emit,
    
    // Health check
    checkHealth: checkEntanglementHealth,
    
    // Recovery
    attemptRecovery: attemptQuantumRecovery
  }), [
    quantumState,
    entanglementLinks,
    measurements,
    quantumError,
    isConnected,
    activeThreads,
    createUserQubit,
    entangleQubits,
    measureSelection,
    generateQuantumProof,
    shareBooking,
    cleanupSession,
    getBookingState,
    measureSpatialInteraction,
    getSpatialState,
    triggerMeasurement,
    on,
    off,
    emit,
    checkEntanglementHealth,
    attemptQuantumRecovery
  ]);
  
  return quantum;
};