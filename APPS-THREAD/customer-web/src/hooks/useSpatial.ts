// APPS-THREAD/customer-web/src/hooks/useSpatial.ts
import { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import { 
  SpatialConnection, 
  ARSession, 
  SpatialObject, 
  QuantumRoom,
  DeviceCapabilities,
  SpatialMemory
} from '../../../SHARED/types';
import { spatialClient, SpatialConnection as SpatialClient } from '../lib/spatial/spatial-client';
import { quantumSpatial } from '../lib/quantum/quantum-spatial';
import { useWebSocket } from './useWebSocket';
import { useEventEmitter } from './useEventEmitter';
import { usePermission } from './usePermission';
import { useDeviceMotion } from './useDeviceMotion';

export const useSpatial = () => {
  const [spatialState, setSpatialState] = useState<{
    status: 'initializing' | 'ready' | 'tracking' | 'error';
    mode: 'ar' | 'vr' | 'desktop';
    trackingQuality: number;
    deviceCapabilities: DeviceCapabilities | null;
  }>({
    status: 'initializing',
    mode: 'ar',
    trackingQuality: 0,
    deviceCapabilities: null
  });
  
  const [arSession, setARSession] = useState<ARSession | null>(null);
  const [spatialObjects, setSpatialObjects] = useState<SpatialObject[]>([]);
  const [quantumRooms, setQuantumRooms] = useState<QuantumRoom[]>([]);
  const [spatialMemories, setSpatialMemories] = useState<SpatialMemory[]>([]);
  const [spatialError, setSpatialError] = useState<string | null>(null);
  const [isAvailable, setIsAvailable] = useState(false);
  const [userPosition, setUserPosition] = useState({ x: 0, y: 0, z: 0 });
  const [userRotation, setUserRotation] = useState({ x: 0, y: 0, z: 0 });
  
  const spatialRef = useRef<SpatialClient | null>(null);
  const objectCache = useRef<Map<string, SpatialObject>>(new Map());
  const roomCache = useRef<Map<string, QuantumRoom>>(new Map());
  
  // Spatial WebSocket Connection
  const { connect: connectWS, send: sendWS, status: wsStatus } = useWebSocket({
    url: process.env.REACT_APP_SPATIAL_WS_URL || 'wss://spatial-iot.eviabook.com/ws',
    protocols: ['spatial-protocol-v2']
  });
  
  // Spatial Event Emitter
  const { emit, on, off } = useEventEmitter();
  
  // Device Permissions
  const { request: requestPermissions, status: permissionStatus } = usePermission([
    'camera',
    'gyroscope',
    'accelerometer',
    'magnetometer'
  ]);
  
  // Device Motion
  const { motion, orientation } = useDeviceMotion();
  
  // Check Spatial Availability
  useEffect(() => {
    const checkAvailability = async () => {
      try {
        const available = await spatialClient.checkAvailability();
        setIsAvailable(available);
        
        if (!available) {
          setSpatialError('Spatial computing not available on this device');
          setSpatialState(prev => ({ ...prev, status: 'error' }));
        }
      } catch (error) {
        console.error('Spatial availability check failed:', error);
        setIsAvailable(false);
      }
    };
    
    checkAvailability();
  }, []);
  
  // Initialize Spatial Thread
  useEffect(() => {
    const initializeSpatial = async () => {
      if (!isAvailable) return;
      
      try {
        console.log('👓 Initializing Spatial-IoT Thread...');
        
        // Request device permissions
        const granted = await requestPermissions();
        if (!granted) {
          throw new Error('Device permissions not granted');
        }
        
        // Connect to Spatial WebSocket
        await connectWS();
        
        // Initialize spatial client
        spatialRef.current = await spatialClient.initialize({
          mode: 'ar',
          quantumEnhanced: true,
          enablePhysics: true,
          enableIoT: true
        });
        
        // Initialize quantum spatial
        await quantumSpatial.initialize();
        
        // Get device capabilities
        const capabilities = await spatialRef.current.getDeviceCapabilities();
        setSpatialState(prev => ({ ...prev, deviceCapabilities: capabilities }));
        
        // Register event handlers
        on('spatial:sessionStart', handleSessionStart);
        on('spatial:sessionEnd', handleSessionEnd);
        on('spatial:objectUpdate', handleObjectUpdate);
        on('spatial:roomUpdate', handleRoomUpdate);
        on('spatial:userMove', handleUserMove);
        on('spatial:error', handleSpatialError);
        on('spatial:memory', handleSpatialMemory);
        
        // Start spatial monitoring
        startSpatialMonitoring();
        
        setSpatialState(prev => ({ ...prev, status: 'ready' }));
        
        console.log('✅ Spatial-IoT Thread Initialized');
      } catch (error) {
        console.error('❌ Spatial initialization failed:', error);
        setSpatialError(error.message || 'Failed to initialize spatial system');
        setSpatialState(prev => ({ ...prev, status: 'error' }));
      }
    };
    
    initializeSpatial();
    
    // Cleanup
    return () => {
      if (spatialRef.current) {
        spatialRef.current.disconnect();
      }
      quantumSpatial.cleanup();
      off('spatial:sessionStart', handleSessionStart);
      off('spatial:sessionEnd', handleSessionEnd);
      off('spatial:objectUpdate', handleObjectUpdate);
      off('spatial:roomUpdate', handleRoomUpdate);
      off('spatial:userMove', handleUserMove);
      off('spatial:error', handleSpatialError);
      off('spatial:memory', handleSpatialMemory);
    };
  }, [isAvailable]);
  
  // Spatial Monitoring
  const startSpatialMonitoring = useCallback(() => {
    const monitor = setInterval(async () => {
      if (!spatialRef.current || spatialState.status !== 'ready') return;
      
      try {
        // Update tracking quality
        const quality = await spatialRef.current.getTrackingQuality();
        setSpatialState(prev => ({ ...prev, trackingQuality: quality }));
        
        // Update user position from device motion
        if (motion && orientation) {
          const newPosition = {
            x: userPosition.x + (motion.acceleration.x || 0) * 0.1,
            y: userPosition.y + (motion.acceleration.y || 0) * 0.1,
            z: userPosition.z + (motion.acceleration.z || 0) * 0.1
          };
          
          setUserPosition(newPosition);
          emit('spatial:positionUpdate', newPosition);
          
          setUserRotation({
            x: orientation.alpha || 0,
            y: orientation.beta || 0,
            z: orientation.gamma || 0
          });
        }
        
        // Sync spatial objects
        await syncSpatialObjects();
        
        // Update quantum room states
        await updateQuantumRooms();
        
      } catch (error) {
        console.error('Spatial monitoring error:', error);
      }
    }, 100); // Update every 100ms for smooth tracking
    
    return () => clearInterval(monitor);
  }, [spatialState.status, motion, orientation, userPosition]);
  
  // Handle Session Start
  const handleSessionStart = useCallback((session: ARSession) => {
    console.log('🎬 AR session started:', session.id);
    
    setARSession(session);
    setSpatialState(prev => ({ ...prev, status: 'tracking' }));
    
    // Initialize quantum spatial for session
    quantumSpatial.initializeSession(session);
    
    emit('session:started', session);
  }, []);
  
  // Handle Session End
  const handleSessionEnd = useCallback((sessionId: string) => {
    console.log('🛑 AR session ended:', sessionId);
    
    setARSession(null);
    setSpatialState(prev => ({ ...prev, status: 'ready' }));
    
    // Cleanup quantum spatial
    quantumSpatial.cleanupSession(sessionId);
    
    emit('session:ended', sessionId);
  }, []);
  
  // Handle Object Update
  const handleObjectUpdate = useCallback((object: SpatialObject) => {
    console.log('📦 Spatial object update:', object.id);
    
    // Update cache
    objectCache.current.set(object.id, object);
    
    // Update state
    setSpatialObjects(prev => {
      const index = prev.findIndex(o => o.id === object.id);
      if (index >= 0) {
        const updated = [...prev];
        updated[index] = object;
        return updated;
      } else {
        return [...prev, object];
      }
    });
    
    // Quantum spatial processing
    quantumSpatial.processObject(object);
  }, []);
  
  // Handle Room Update
  const handleRoomUpdate = useCallback((room: QuantumRoom) => {
    console.log('🚪 Quantum room update:', room.id);
    
    // Update cache
    roomCache.current.set(room.id, room);
    
    // Update state
    setQuantumRooms(prev => {
      const index = prev.findIndex(r => r.id === room.id);
      if (index >= 0) {
        const updated = [...prev];
        updated[index] = room;
        return updated;
      } else {
        return [...prev, room];
      }
    });
    
    // Quantum room state processing
    quantumSpatial.processRoom(room);
  }, []);
  
  // Handle User Movement
  const handleUserMove = useCallback((position: typeof userPosition) => {
    setUserPosition(position);
    emit('user:moved', position);
  }, []);
  
  // Handle Spatial Error
  const handleSpatialError = useCallback((error: any) => {
    console.error('💥 Spatial error:', error);
    setSpatialError(error.message || 'Spatial operation failed');
    
    // Attempt recovery
    setTimeout(() => {
      attemptSpatialRecovery();
    }, 3000);
  }, []);
  
  // Handle Spatial Memory
  const handleSpatialMemory = useCallback((memory: SpatialMemory) => {
    console.log('💾 Spatial memory:', memory.id);
    
    // Update state
    setSpatialMemories(prev => [memory, ...prev].slice(-50)); // Keep last 50
    
    // Quantum memory storage
    quantumSpatial.storeMemory(memory);
  }, []);
  
  // Sync Spatial Objects
  const syncSpatialObjects = useCallback(async () => {
    if (!spatialRef.current || !arSession) return;
    
    try {
      const objects = await spatialRef.current.getObjects(arSession.id);
      
      // Update cache
      objects.forEach(obj => {
        objectCache.current.set(obj.id, obj);
      });
      
      // Update state
      setSpatialObjects(objects);
    } catch (error) {
      console.error('Failed to sync spatial objects:', error);
    }
  }, [arSession]);
  
  // Update Quantum Rooms
  const updateQuantumRooms = useCallback(async () => {
    if (!spatialRef.current) return;
    
    try {
      const rooms = await quantumSpatial.getRooms();
      
      // Update cache
      rooms.forEach(room => {
        roomCache.current.set(room.id, room);
      });
      
      // Update state
      setQuantumRooms(rooms);
    } catch (error) {
      console.error('Failed to update quantum rooms:', error);
    }
  }, []);
  
  // Attempt Spatial Recovery
  const attemptSpatialRecovery = useCallback(async () => {
    console.log('🔄 Attempting spatial recovery...');
    
    try {
      if (spatialRef.current) {
        await spatialRef.current.reconnect();
        await quantumSpatial.reconnect();
        
        setSpatialError(null);
        console.log('✅ Spatial recovery successful');
      }
    } catch (error) {
      console.error('❌ Spatial recovery failed:', error);
      setSpatialError('Spatial system recovery failed');
    }
  }, []);
  
  // Public API
  const isAvailableDevice = useCallback((): boolean => {
    return isAvailable;
  }, [isAvailable]);
  
  const getDeviceCapabilities = useCallback(async (): Promise<DeviceCapabilities> => {
    if (!spatialRef.current) throw new Error('Spatial not initialized');
    
    try {
      return await spatialRef.current.getDeviceCapabilities();
    } catch (error) {
      console.error('Failed to get device capabilities:', error);
      throw error;
    }
  }, []);
  
  const createQuantumRoom = useCallback(async (roomData: any): Promise<QuantumRoom> => {
    if (!spatialRef.current) throw new Error('Spatial not connected');
    
    try {
      // Create quantum-enhanced room
      const room = await quantumSpatial.createRoom(roomData);
      
      // Update state and cache
      setQuantumRooms(prev => [...prev, room]);
      roomCache.current.set(room.id, room);
      
      console.log(`🚪 Created quantum room: ${room.id}`);
      return room;
    } catch (error) {
      console.error('Failed to create quantum room:', error);
      throw error;
    }
  }, []);
  
  const createARSession = useCallback(async (sessionData: any): Promise<ARSession> => {
    if (!spatialRef.current) throw new Error('Spatial not connected');
    
    try {
      // Create quantum-enhanced AR session
      const session = await quantumSpatial.createARSession(sessionData);
      
      // Update state
      setARSession(session);
      
      console.log(`🎬 Created AR session: ${session.id}`);
      return session;
    } catch (error) {
      console.error('Failed to create AR session:', error);
      throw error;
    }
  }, []);
  
  const initializeRenderer = useCallback(async (
    canvas: HTMLCanvasElement,
    session: ARSession,
    environment: any
  ): Promise<void> => {
    if (!spatialRef.current) throw new Error('Spatial not connected');
    
    try {
      await spatialRef.current.initializeRenderer(canvas, session, environment);
      console.log('🎨 Renderer initialized');
    } catch (error) {
      console.error('Failed to initialize renderer:', error);
      throw error;
    }
  }, []);
  
  const updateSessionPosition = useCallback(async (
    session: ARSession,
    position: typeof userPosition
  ): Promise<void> => {
    if (!spatialRef.current) throw new Error('Spatial not connected');
    
    try {
      await spatialRef.current.updatePosition(session.id, position);
      setUserPosition(position);
      
      console.log(`📍 Updated session position:`, position);
    } catch (error) {
      console.error('Failed to update session position:', error);
      throw error;
    }
  }, []);
  
  const updateQuantumEffects = useCallback(async (
    session: ARSession,
    effects: any
  ): Promise<void> => {
    if (!spatialRef.current) throw new Error('Spatial not connected');
    
    try {
      await quantumSpatial.updateEffects(session.id, effects);
      console.log('✨ Updated quantum effects');
    } catch (error) {
      console.error('Failed to update quantum effects:', error);
      throw error;
    }
  }, []);
  
  const cleanup = useCallback(async (): Promise<void> => {
    if (!spatialRef.current) return;
    
    try {
      await spatialRef.current.cleanup();
      await quantumSpatial.cleanup();
      
      // Clear state
      setARSession(null);
      setSpatialObjects([]);
      setQuantumRooms([]);
      objectCache.current.clear();
      roomCache.current.clear();
      
      console.log('🧹 Cleaned up spatial system');
    } catch (error) {
      console.error('Spatial cleanup failed:', error);
    }
  }, []);
  
  const createSpatialMemory = useCallback(async (bookings: any[]): Promise<SpatialMemory[]> => {
    if (!spatialRef.current) throw new Error('Spatial not connected');
    
    try {
      // Create quantum-enhanced spatial memories
      const memories = await quantumSpatial.createMemories(bookings);
      
      // Update state
      setSpatialMemories(prev => [...prev, ...memories].slice(-50));
      
      console.log(`💾 Created ${memories.length} spatial memories`);
      return memories;
    } catch (error) {
      console.error('Failed to create spatial memories:', error);
      throw error;
    }
  }, []);
  
  const simulatePastStays = useCallback(async (memory: SpatialMemory): Promise<void> => {
    if (!spatialRef.current) throw new Error('Spatial not connected');
    
    try {
      // Quantum simulation of past stay
      await quantumSpatial.simulateMemory(memory);
      
      console.log(`🌀 Simulating past stay: ${memory.hotelName}`);
    } catch (error) {
      console.error('Failed to simulate past stay:', error);
      throw error;
    }
  }, []);
  
  const createQuantumPreview = useCallback(async (): Promise<any> => {
    if (!spatialRef.current) throw new Error('Spatial not connected');
    
    try {
      // Generate quantum preview
      const preview = await quantumSpatial.createPreview();
      
      console.log('👁️ Created quantum preview');
      return preview;
    } catch (error) {
      console.error('Failed to create quantum preview:', error);
      throw error;
    }
  }, []);
  
  const connectRoomDevices = useCallback(async (roomId: string): Promise<any[]> => {
    if (!spatialRef.current) throw new Error('Spatial not connected');
    
    try {
      // Connect IoT devices to room
      const devices = await spatialRef.current.connectDevices(roomId);
      
      console.log(`🔌 Connected ${devices.length} devices to room ${roomId}`);
      return devices;
    } catch (error) {
      console.error('Failed to connect room devices:', error);
      throw error;
    }
  }, []);
  
  const optimizeRoomState = useCallback(async (room: QuantumRoom, devices: any[]): Promise<any> => {
    if (!spatialRef.current) throw new Error('Spatial not connected');
    
    try {
      // Quantum optimization of room state
      const optimized = await quantumSpatial.optimizeRoom(room, devices);
      
      console.log(`⚡ Optimized room state for ${room.id}`);
      return optimized;
    } catch (error) {
      console.error('Failed to optimize room state:', error);
      throw error;
    }
  }, []);
  
  // Hook state and methods
  const spatial = useMemo(() => ({
    // State
    state: spatialState,
    session: arSession,
    objects: spatialObjects,
    rooms: quantumRooms,
    memories: spatialMemories,
    error: spatialError,
    isAvailable,
    userPosition,
    userRotation,
    
    // Availability
    isAvailable: isAvailableDevice,
    
    // Device capabilities
    getDeviceCapabilities,
    
    // Session management
    createARSession,
    updateSessionPosition,
    updateQuantumEffects,
    
    // Room management
    createQuantumRoom,
    connectRoomDevices,
    optimizeRoomState,
    
    // Memory management
    createSpatialMemory,
    simulatePastStays,
    
    // Preview
    createQuantumPreview,
    
    // Renderer
    initializeRenderer,
    
    // Cleanup
    cleanup,
    
    // Event management
    on,
    off,
    emit,
    
    // Recovery
    attemptRecovery: attemptSpatialRecovery,
    
    // Quantum spatial methods
    quantumSpatial: {
      getState: () => quantumSpatial.getState(),
      processObject: (obj: SpatialObject) => quantumSpatial.processObject(obj),
      storeMemory: (memory: SpatialMemory) => quantumSpatial.storeMemory(memory)
    }
  }), [
    spatialState,
    arSession,
    spatialObjects,
    quantumRooms,
    spatialMemories,
    spatialError,
    isAvailable,
    userPosition,
    userRotation,
    isAvailableDevice,
    getDeviceCapabilities,
    createARSession,
    updateSessionPosition,
    updateQuantumEffects,
    createQuantumRoom,
    connectRoomDevices,
    optimizeRoomState,
    createSpatialMemory,
    simulatePastStays,
    createQuantumPreview,
    initializeRenderer,
    cleanup,
    on,
    off,
    emit,
    attemptSpatialRecovery
  ]);
  
  return spatial;
};