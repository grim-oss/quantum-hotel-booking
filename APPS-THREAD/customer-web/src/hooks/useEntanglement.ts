// APPS-THREAD/customer-web/src/hooks/useEntanglement.ts
import { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import { EntanglementLink, QuantumNode, EntanglementGraph } from '../../../SHARED/types';
import { entanglementClient } from '../lib/quantum/entanglement-client';
import { bellState } from '../lib/quantum/entanglement-operations';
import { useWebSocket } from './useWebSocket';
import { useEventEmitter } from './useEventEmitter';
import { useInterval } from './useInterval';

export const useEntanglement = () => {
  const [graph, setGraph] = useState<EntanglementGraph>({
    nodes: [],
    links: [],
    status: 'initializing'
  });
  
  const [activeLinks, setActiveLinks] = useState<EntanglementLink[]>([]);
  const [nodeStates, setNodeStates] = useState<Map<string, QuantumNode>>(new Map());
  const [entanglementError, setEntanglementError] = useState<string | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [totalEntanglements, setTotalEntanglements] = useState(0);
  
  const entanglementRef = useRef<any>(null);
  const linkCache = useRef<Map<string, EntanglementLink>>(new Map());
  const nodeCache = useRef<Map<string, QuantumNode>>(new Map());
  
  // Entanglement WebSocket Connection
  const { connect: connectWS, send: sendWS, status: wsStatus } = useWebSocket({
    url: process.env.REACT_APP_ENTANGLEMENT_WS_URL || 'wss://entanglement.eviabook.com/ws',
    protocols: ['entanglement-protocol-v2']
  });
  
  // Entanglement Event Emitter
  const { emit, on, off } = useEventEmitter();
  
  // Initialize Entanglement System
  useEffect(() => {
    const initializeEntanglement = async () => {
      try {
        console.log('🔗 Initializing Entanglement System...');
        
        // Connect to Entanglement WebSocket
        await connectWS();
        
        // Initialize entanglement client
        entanglementRef.current = await entanglementClient.initialize({
          maxConnections: 100,
          enableAutoRecovery: true,
          monitoringInterval: 5000
        });
        
        // Register event handlers
        on('entanglement:created', handleEntanglementCreated);
        on('entanglement:broken', handleEntanglementBroken);
        on('entanglement:strength', handleStrengthUpdate);
        on('entanglement:node', handleNodeUpdate);
        on('entanglement:error', handleEntanglementError);
        
        // Start entanglement monitoring
        startEntanglementMonitoring();
        
        setIsConnected(true);
        setGraph(prev => ({ ...prev, status: 'ready' }));
        
        console.log('✅ Entanglement System Initialized');
      } catch (error) {
        console.error('❌ Entanglement initialization failed:', error);
        setEntanglementError('Failed to initialize entanglement system');
        setGraph(prev => ({ ...prev, status: 'error' }));
      }
    };
    
    initializeEntanglement();
    
    // Cleanup
    return () => {
      if (entanglementRef.current) {
        entanglementRef.current.disconnect();
      }
      off('entanglement:created', handleEntanglementCreated);
      off('entanglement:broken', handleEntanglementBroken);
      off('entanglement:strength', handleStrengthUpdate);
      off('entanglement:node', handleNodeUpdate);
      off('entanglement:error', handleEntanglementError);
    };
  }, []);
  
  // Entanglement Monitoring
  const startEntanglementMonitoring = useCallback(() => {
    const monitor = setInterval(async () => {
      if (!entanglementRef.current || !isConnected) return;
      
      try {
        // Update graph
        const updatedGraph = await entanglementRef.current.getGraph();
        setGraph(updatedGraph);
        
        // Update active links
        const links = await entanglementRef.current.getActiveLinks();
        setActiveLinks(links);
        setTotalEntanglements(links.length);
        
        // Check link health
        await checkLinkHealth();
        
        // Sync node states
        await syncNodeStates();
        
      } catch (error) {
        console.error('Entanglement monitoring error:', error);
      }
    }, 2000); // Update every 2 seconds
    
    return () => clearInterval(monitor);
  }, [isConnected]);
  
  // Handle Entanglement Created
  const handleEntanglementCreated = useCallback((link: EntanglementLink) => {
    console.log('🔗 Entanglement created:', link.id);
    
    // Update cache
    linkCache.current.set(link.id, link);
    
    // Update state
    setActiveLinks(prev => [...prev, link]);
    setGraph(prev => ({
      ...prev,
      links: [...prev.links, link],
      nodes: updateNodesWithLink(prev.nodes, link)
    }));
    
    emit('link:created', link);
  }, []);
  
  // Handle Entanglement Broken
  const handleEntanglementBroken = useCallback((link: EntanglementLink) => {
    console.warn('⚠️ Entanglement broken:', link.id);
    
    // Remove from cache
    linkCache.current.delete(link.id);
    
    // Update state
    setActiveLinks(prev => prev.filter(l => l.id !== link.id));
    setGraph(prev => ({
      ...prev,
      links: prev.links.filter(l => l.id !== link.id)
    }));
    
    // Attempt recovery
    attemptLinkRecovery(link);
    
    emit('link:broken', link);
  }, []);
  
  // Handle Strength Update
  const handleStrengthUpdate = useCallback((update: { linkId: string; strength: number }) => {
    // Update cache
    const link = linkCache.current.get(update.linkId);
    if (link) {
      const updatedLink = { ...link, strength: update.strength };
      linkCache.current.set(update.linkId, updatedLink);
      
      // Update state
      setActiveLinks(prev => 
        prev.map(l => l.id === update.linkId ? updatedLink : l)
      );
      
      setGraph(prev => ({
        ...prev,
        links: prev.links.map(l => l.id === update.linkId ? updatedLink : l)
      }));
      
      console.log(`📊 Entanglement strength updated: ${update.linkId} = ${update.strength}`);
    }
  }, []);
  
  // Handle Node Update
  const handleNodeUpdate = useCallback((node: QuantumNode) => {
    console.log('⚛️ Node update:', node.id);
    
    // Update cache
    nodeCache.current.set(node.id, node);
    
    // Update state
    setNodeStates(prev => new Map(prev.set(node.id, node)));
    setGraph(prev => ({
      ...prev,
      nodes: prev.nodes.map(n => n.id === node.id ? node : n)
    }));
  }, []);
  
  // Handle Entanglement Error
  const handleEntanglementError = useCallback((error: any) => {
    console.error('💥 Entanglement error:', error);
    setEntanglementError(error.message || 'Entanglement operation failed');
    
    // Attempt recovery
    setTimeout(() => {
      attemptEntanglementRecovery();
    }, 3000);
  }, []);
  
  // Update Nodes with Link
  const updateNodesWithLink = useCallback((nodes: QuantumNode[], link: EntanglementLink): QuantumNode[] => {
    return nodes.map(node => {
      if (node.id === link.source || node.id === link.target) {
        return {
          ...node,
          connections: [...(node.connections || []), link.id],
          entangled: true
        };
      }
      return node;
    });
  }, []);
  
  // Check Link Health
  const checkLinkHealth = useCallback(async () => {
    if (!entanglementRef.current) return;
    
    try {
      const healthReport = await entanglementRef.current.checkHealth();
      
      // Update links based on health
      healthReport.unhealthyLinks.forEach(linkId => {
        const link = linkCache.current.get(linkId);
        if (link) {
          emit('entanglement:healthWarning', {
            linkId,
            strength: link.strength,
            message: 'Entanglement strength below threshold'
          });
        }
      });
      
    } catch (error) {
      console.error('Link health check failed:', error);
    }
  }, []);
  
  // Sync Node States
  const syncNodeStates = useCallback(async () => {
    if (!entanglementRef.current) return;
    
    try {
      const nodes = await entanglementRef.current.getNodes();
      
      // Update cache and state
      nodes.forEach(node => {
        nodeCache.current.set(node.id, node);
        setNodeStates(prev => new Map(prev.set(node.id, node)));
      });
      
    } catch (error) {
      console.error('Failed to sync node states:', error);
    }
  }, []);
  
  // Attempt Link Recovery
  const attemptLinkRecovery = useCallback(async (link: EntanglementLink) => {
    console.log('🔄 Attempting link recovery:', link.id);
    
    try {
      const recovered = await entanglementRef.current?.recoverLink(link);
      
      if (recovered) {
        console.log('✅ Link recovered:', recovered.id);
        
        // Update cache and state
        linkCache.current.set(recovered.id, recovered);
        setActiveLinks(prev => [...prev, recovered]);
        
        emit('link:recovered', recovered);
      }
    } catch (error) {
      console.error('Link recovery failed:', error);
      emit('link:recoveryFailed', { linkId: link.id, error });
    }
  }, []);
  
  // Attempt Entanglement Recovery
  const attemptEntanglementRecovery = useCallback(async () => {
    console.log('🔄 Attempting entanglement system recovery...');
    
    try {
      if (entanglementRef.current) {
        await entanglementRef.current.reconnect();
        setIsConnected(true);
        setEntanglementError(null);
        console.log('✅ Entanglement recovery successful');
      }
    } catch (error) {
      console.error('❌ Entanglement recovery failed:', error);
      setEntanglementError('Entanglement system recovery failed');
    }
  }, []);
  
  // Public API
  const createEntanglementGraph = useCallback(async (nodeIds: string[]): Promise<EntanglementLink[]> => {
    if (!entanglementRef.current) throw new Error('Entanglement not connected');
    
    try {
      // Create Bell pairs between nodes
      const links: EntanglementLink[] = [];
      
      for (let i = 0; i < nodeIds.length; i++) {
        for (let j = i + 1; j < nodeIds.length; j++) {
          const link = await entanglementRef.current.createLink(
            nodeIds[i],
            nodeIds[j]
          );
          
          links.push(link);
          linkCache.current.set(link.id, link);
        }
      }
      
      // Update state
      setActiveLinks(prev => [...prev, ...links]);
      setGraph(prev => ({
        ...prev,
        links: [...prev.links, ...links],
        nodes: prev.nodes.map(node => ({
          ...node,
          connections: links
            .filter(l => l.source === node.id || l.target === node.id)
            .map(l => l.id),
          entangled: true
        }))
      }));
      
      console.log(`🔗 Created entanglement graph with ${links.length} links`);
      return links;
    } catch (error) {
      console.error('Failed to create entanglement graph:', error);
      throw error;
    }
  }, []);
  
  const createBookingEntanglement = useCallback(async (bookingContext: any): Promise<EntanglementLink[]> => {
    if (!entanglementRef.current) throw new Error('Entanglement not connected');
    
    try {
      // Create entanglement for booking process
      const parties = ['user', 'hotel', 'payment', 'confirmation'];
      const links = await entanglementRef.current.createMultiPartyEntanglement(parties);
      
      // Add booking-specific metadata
      const enhancedLinks = links.map(link => ({
        ...link,
        metadata: {
          ...link.metadata,
          bookingId: bookingContext.bookingId,
          timestamp: Date.now(),
          context: 'booking'
        }
      }));
      
      // Update state
      setActiveLinks(prev => [...prev, ...enhancedLinks]);
      
      console.log(`📅 Created booking entanglement with ${enhancedLinks.length} links`);
      return enhancedLinks;
    } catch (error) {
      console.error('Failed to create booking entanglement:', error);
      throw error;
    }
  }, []);
  
  const updateBookingEntanglement = useCallback(async (update: any): Promise<void> => {
    if (!entanglementRef.current) return;
    
    try {
      // Update entanglement based on booking stage
      await entanglementRef.current.updateEntanglement(update);
      
      console.log(`🔄 Updated booking entanglement: ${update.stage}`);
    } catch (error) {
      console.error('Failed to update booking entanglement:', error);
    }
  }, []);
  
  const completeBookingEntanglement = useCallback(async (completion: any): Promise<void> => {
    if (!entanglementRef.current) return;
    
    try {
      // Finalize booking entanglement
      await entanglementRef.current.completeEntanglement(completion);
      
      console.log(`✅ Completed booking entanglement`);
    } catch (error) {
      console.error('Failed to complete booking entanglement:', error);
    }
  }, []);
  
  const createUserEntanglementMap = useCallback(async (userContext: any): Promise<EntanglementLink[]> => {
    if (!entanglementRef.current) throw new Error('Entanglement not connected');
    
    try {
      // Create personalized entanglement map for user
      const map = await entanglementRef.current.createUserMap(userContext);
      
      // Update cache and state
      map.links.forEach(link => {
        linkCache.current.set(link.id, link);
      });
      
      map.nodes.forEach(node => {
        nodeCache.current.set(node.id, node);
      });
      
      setGraph(map);
      setActiveLinks(map.links);
      setNodeStates(new Map(map.nodes.map(node => [node.id, node])));
      
      console.log(`🗺️ Created user entanglement map with ${map.links.length} links`);
      return map.links;
    } catch (error) {
      console.error('Failed to create user entanglement map:', error);
      throw error;
    }
  }, []);
  
  const updateEntanglementMap = useCallback(async (currentLinks: EntanglementLink[]): Promise<EntanglementLink[]> => {
    if (!entanglementRef.current) return currentLinks;
    
    try {
      // Update entanglement strengths and states
      const updated = await entanglementRef.current.updateMap(currentLinks);
      
      // Update cache and state
      updated.forEach(link => {
        linkCache.current.set(link.id, link);
      });
      
      setActiveLinks(updated);
      setGraph(prev => ({
        ...prev,
        links: updated
      }));
      
      return updated;
    } catch (error) {
      console.error('Failed to update entanglement map:', error);
      return currentLinks;
    }
  }, []);
  
  const createSpatialEntanglement = useCallback(async (spatialContext: any): Promise<EntanglementLink[]> => {
    if (!entanglementRef.current) throw new Error('Entanglement not connected');
    
    try {
      // Create entanglement for spatial objects
      const links = await entanglementRef.current.createSpatialEntanglement(spatialContext);
      
      // Update state
      setActiveLinks(prev => [...prev, ...links]);
      
      console.log(`🏙️ Created spatial entanglement with ${links.length} links`);
      return links;
    } catch (error) {
      console.error('Failed to create spatial entanglement:', error);
      throw error;
    }
  }, []);
  
  const updateSpatialEntanglement = useCallback(async (
    currentLinks: EntanglementLink[],
    measurement: any
  ): Promise<EntanglementLink[]> => {
    if (!entanglementRef.current) return currentLinks;
    
    try {
      // Update spatial entanglement based on measurement
      const updated = await entanglementRef.current.updateSpatialLinks(currentLinks, measurement);
      
      // Update cache and state
      updated.forEach(link => {
        linkCache.current.set(link.id, link);
      });
      
      setActiveLinks(updated);
      
      return updated;
    } catch (error) {
      console.error('Failed to update spatial entanglement:', error);
      return currentLinks;
    }
  }, []);
  
  const updateNode = useCallback(async (nodeId: string, updates: any): Promise<void> => {
    if (!entanglementRef.current) return;
    
    try {
      // Update node state
      const updatedNode = await entanglementRef.current.updateNode(nodeId, updates);
      
      // Update cache and state
      nodeCache.current.set(nodeId, updatedNode);
      setNodeStates(prev => new Map(prev.set(nodeId, updatedNode)));
      
      console.log(`⚛️ Updated node: ${nodeId}`);
    } catch (error) {
      console.error('Failed to update node:', error);
    }
  }, []);
  
  const getConnections = useCallback((): string[] => {
    return Array.from(nodeCache.current.values())
      .filter(node => node.connections && node.connections.length > 0)
      .map(node => node.id);
  }, []);
  
  const disconnect = useCallback(async (): Promise<void> => {
    if (!entanglementRef.current) return;
    
    try {
      await entanglementRef.current.disconnect();
      setIsConnected(false);
      
      // Clear state
      setGraph({ nodes: [], links: [], status: 'disconnected' });
      setActiveLinks([]);
      linkCache.current.clear();
      nodeCache.current.clear();
      
      console.log('🔌 Disconnected entanglement system');
    } catch (error) {
      console.error('Failed to disconnect entanglement:', error);
    }
  }, []);
  
  // Hook state and methods
  const entanglement = useMemo(() => ({
    // State
    graph,
    activeLinks,
    nodeStates: Array.from(nodeStates.values()),
    error: entanglementError,
    isConnected,
    totalEntanglements,
    
    // Graph operations
    createEntanglementGraph,
    createBookingEntanglement,
    updateBookingEntanglement,
    completeBookingEntanglement,
    createUserEntanglementMap,
    updateEntanglementMap,
    createSpatialEntanglement,
    updateSpatialEntanglement,
    
    // Node operations
    updateNode,
    getConnections,
    
    // Connection management
    disconnect,
    
    // Event management
    on,
    off,
    emit,
    
    // Statistics
    getStats: () => ({
      totalLinks: activeLinks.length,
      totalNodes: nodeStates.size,
      averageStrength: activeLinks.reduce((sum, link) => sum + link.strength, 0) / activeLinks.length || 0,
      healthyLinks: activeLinks.filter(l => l.strength > 0.7).length
    }),
    
    // Recovery
    attemptRecovery: attemptEntanglementRecovery,
    
    // Utility methods
    findNode: (nodeId: string) => nodeCache.current.get(nodeId),
    findLink: (linkId: string) => linkCache.current.get(linkId),
    getNodeConnections: (nodeId: string) => 
      activeLinks.filter(l => l.source === nodeId || l.target === nodeId)
  }), [
    graph,
    activeLinks,
    nodeStates,
    entanglementError,
    isConnected,
    totalEntanglements,
    createEntanglementGraph,
    createBookingEntanglement,
    updateBookingEntanglement,
    completeBookingEntanglement,
    createUserEntanglementMap,
    updateEntanglementMap,
    createSpatialEntanglement,
    updateSpatialEntanglement,
    updateNode,
    getConnections,
    disconnect,
    on,
    off,
    emit,
    attemptEntanglementRecovery
  ]);
  
  return entanglement;
};