// APPS-THREAD/customer-web/src/pages/ARView.tsx
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import {
  useSpatial,
  useQuantum,
  useAI,
  useBlockchain,
  useQuantumAR,
  useEntanglement
} from '../../hooks';
import {
  QuantumLoader,
  ARRenderer,
  QuantumControls,
  SpatialMap,
  EmotionAR,
  NFTARDisplay
} from '../../components';
import {
  QuantumHotel,
  ARSession,
  QuantumRoom,
  SpatialObject,
  EntanglementLink
} from '../../../SHARED/types';
import { motion, AnimatePresence } from 'framer-motion';
import {
  createQuantumARSession,
  simulateQuantumPhysics,
  measureSpatialEntanglement
} from '../../lib/spatial/spatial-ar';
import {
  generateQuantumEnvironment,
  collapseSpatialSuperposition
} from '../../lib/quantum/quantum-ar';
import {
  analyzeSpatialEmotion,
  optimizeARSettings
} from '../../lib/ai/ai-ar';
import {
  mintARSessionNFT,
  verifySpatialProof
} from '../../lib/blockchain/wallet';

export const ARView: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { hotelId } = useParams();
  
  // Refs
  const arContainerRef = useRef<HTMLDivElement>(null);
  const arCanvasRef = useRef<HTMLCanvasElement>(null);
  
  // Quantum State Management
  const spatial = useSpatial();
  const quantum = useQuantum();
  const ai = useAI();
  const blockchain = useBlockchain();
  const quantumAR = useQuantumAR();
  const entanglement = useEntanglement();
  
  // State
  const [hotel, setHotel] = useState<QuantumHotel | null>(null);
  const [arSession, setArSession] = useState<ARSession | null>(null);
  const [quantumRooms, setQuantumRooms] = useState<QuantumRoom[]>([]);
  const [spatialObjects, setSpatialObjects] = useState<SpatialObject[]>([]);
  const [entanglementLinks, setEntanglementLinks] = useState<EntanglementLink[]>([]);
  const [activeRoom, setActiveRoom] = useState<string | null>(null);
  const [arMode, setArMode] = useState<'explore' | 'measure' | 'entangle' | 'simulate'>('explore');
  const [quantumEffects, setQuantumEffects] = useState({
    superposition: true,
    entanglement: true,
    interference: false,
    tunneling: true
  });
  const [userPosition, setUserPosition] = useState({ x: 0, y: 0, z: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  // Initialize Quantum AR Session
  useEffect(() => {
    const initQuantumAR = async () => {
      if (!spatial.isAvailable()) {
        setError('Spatial computing not available on this device');
        setLoading(false);
        return;
      }
      
      setLoading(true);
      
      try {
        // Load hotel data
        const hotelData = location.state?.hotel || await quantumAR.getHotel(hotelId!);
        setHotel(hotelData);
        
        // Create quantum AR session
        const session = await createQuantumARSession({
          hotelId: hotelData.id,
          mode: 'quantum_enhanced',
          device: await spatial.getDeviceCapabilities()
        });
        
        setArSession(session);
        
        // Generate quantum environment
        const environment = await generateQuantumEnvironment({
          hotel: hotelData,
          quantumEffects: quantumEffects
        });
        
        setQuantumRooms(environment.rooms);
        setSpatialObjects(environment.objects);
        
        // Create spatial entanglement
        const links = await entanglement.createSpatialEntanglement({
          rooms: environment.rooms.map(r => r.id),
          objects: environment.objects.map(o => o.id),
          userPosition: userPosition
        });
        
        setEntanglementLinks(links);
        
        // Initialize AR renderer
        if (arCanvasRef.current) {
          await spatial.initializeRenderer(
            arCanvasRef.current,
            session,
            environment
          );
        }
        
        // Start quantum physics simulation
        simulateQuantumPhysics(environment, quantumEffects);
        
        // Analyze user emotion for AR optimization
        const emotionData = await analyzeSpatialEmotion(userPosition);
        await optimizeARSettings(session, emotionData);
        
      } catch (err) {
        console.error('Quantum AR initialization failed:', err);
        setError('Failed to initialize quantum AR session');
      } finally {
        setLoading(false);
      }
    };
    
    if (hotelId || location.state?.hotel) {
      initQuantumAR();
    }
    
    // Cleanup
    return () => {
      spatial.cleanup();
      quantumAR.cleanupSession();
    };
  }, [hotelId]);
  
  // Handle AR interaction
  const handleARInteraction = useCallback(async (objectId: string, interactionType: string) => {
    if (!arSession || !quantumRooms.length) return;
    
    try {
      // Measure quantum state of interaction
      const measurement = await quantum.measureSpatialInteraction({
        objectId,
        interactionType,
        userPosition,
        session: arSession
      });
      
      // Update entanglement based on interaction
      const updatedLinks = await entanglement.updateSpatialEntanglement(
        entanglementLinks,
        measurement
      );
      
      setEntanglementLinks(updatedLinks);
      
      // Collapse superposition if needed
      if (measurement.collapsesSuperposition) {
        const collapsed = await collapseSpatialSuperposition(
          quantumRooms,
          measurement
        );
        
        setQuantumRooms(collapsed);
      }
      
      // Mint interaction as NFT if significant
      if (measurement.significance > 0.7) {
        const nft = await mintARSessionNFT({
          hotelId: hotel?.id,
          interaction: measurement,
          quantumState: await quantum.getSpatialState(),
          timestamp: Date.now()
        });
        
        // Add NFT to spatial objects
        const nftObject: SpatialObject = {
          id: `nft_${nft.id}`,
          type: 'nft',
          position: userPosition,
          quantumState: 'entangled',
          metadata: nft
        };
        
        setSpatialObjects(prev => [...prev, nftObject]);
      }
      
    } catch (err) {
      console.error('AR interaction failed:', err);
    }
  }, [arSession, quantumRooms, entanglementLinks, userPosition, hotel]);
  
  // Handle room navigation
  const handleRoomNavigation = async (roomId: string) => {
    setActiveRoom(roomId);
    
    // Update user position
    const room = quantumRooms.find(r => r.id === roomId);
    if (room) {
      const newPosition = {
        x: room.position.x,
        y: room.position.y,
        z: room.position.z
      };
      
      setUserPosition(newPosition);
      
      // Update AR session
      if (arSession) {
        await spatial.updateSessionPosition(arSession, newPosition);
      }
      
      // Measure entanglement with new room
      const entanglement = await measureSpatialEntanglement(
        room,
        userPosition,
        arSession!
      );
      
      console.log('Room entanglement:', entanglement);
    }
  };
  
  // Toggle quantum effects
  const toggleQuantumEffect = (effect: keyof typeof quantumEffects) => {
    setQuantumEffects(prev => ({
      ...prev,
      [effect]: !prev[effect]
    }));
    
    // Update AR session with new effects
    if (arSession) {
      spatial.updateQuantumEffects(arSession, {
        ...quantumEffects,
        [effect]: !quantumEffects[effect]
      });
    }
  };
  
  // Render AR controls
  const renderARControls = () => (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="absolute bottom-4 left-4 right-4 z-40"
    >
      <div className="bg-quantum-surface/90 backdrop-blur-xl rounded-2xl p-6 border border-quantum-wireframe/30">
        <QuantumControls
          mode={arMode}
          onModeChange={setArMode}
          quantumEffects={quantumEffects}
          onEffectToggle={toggleQuantumEffect}
          onMeasurement={() => {
            // Trigger quantum measurement
            quantum.triggerMeasurement();
          }}
        />
      </div>
    </motion.div>
  );
  
  // Render room navigation
  const renderRoomNavigation = () => (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      className="absolute top-4 left-4 z-40"
    >
      <div className="bg-quantum-surface/90 backdrop-blur-xl rounded-2xl p-4 border border-quantum-wireframe/30">
        <h3 className="font-bold mb-3">Quantum Rooms</h3>
        
        <div className="space-y-2 max-h-64 overflow-y-auto">
          {quantumRooms.map((room) => (
            <button
              key={room.id}
              onClick={() => handleRoomNavigation(room.id)}
              className={`w-full text-left px-3 py-2 rounded-lg transition-all ${
                activeRoom === room.id
                  ? 'bg-quantum-primary text-white'
                  : 'hover:bg-quantum-surface/50'
              }`}
            >
              <div className="flex items-center justify-between">
                <span>{room.name}</span>
                <div className="flex items-center space-x-1">
                  <div className={`w-2 h-2 rounded-full ${
                    room.quantumState === 'superposition' ? 'bg-quantum-secondary animate-pulse' :
                    room.quantumState === 'entangled' ? 'bg-quantum-primary' :
                    'bg-quantum-success'
                  }`} />
                  <span className="text-xs">
                    {room.quantumState === 'superposition' ? '⚡' :
                     room.quantumState === 'entangled' ? '🔗' : '✓'}
                  </span>
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>
    </motion.div>
  );
  
  // Render entanglement visualization
  const renderEntanglementViz = () => (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      className="absolute top-4 right-4 z-40"
    >
      <div className="bg-quantum-surface/90 backdrop-blur-xl rounded-2xl p-4 border border-quantum-wireframe/30">
        <h3 className="font-bold mb-3">Quantum Entanglement</h3>
        
        <div className="space-y-3">
          {entanglementLinks.slice(0, 5).map((link) => (
            <div key={link.id} className="text-sm">
              <div className="flex items-center justify-between mb-1">
                <span className="font-medium">{link.source}</span>
                <div className="w-2 h-2 bg-quantum-primary rounded-full animate-pulse" />
                <span className="font-medium">{link.target}</span>
              </div>
              
              <div className="h-1 bg-quantum-wireframe/30 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-quantum-primary to-quantum-secondary"
                  style={{ width: `${link.strength * 100}%` }}
                />
              </div>
              
              <div className="text-xs text-quantum-gray mt-1">
                Strength: {(link.strength * 100).toFixed(1)}%
              </div>
            </div>
          ))}
        </div>
      </div>
    </motion.div>
  );
  
  // Render emotion AR overlay
  const renderEmotionAR = () => (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 0.3 }}
      className="absolute inset-0 z-30 pointer-events-none"
    >
      <EmotionAR
        intensity={0.7}
        responsive={true}
        quantumEnhanced={true}
      />
    </motion.div>
  );
  
  // Render NFT display
  const renderNFTDisplay = () => {
    const nftObjects = spatialObjects.filter(o => o.type === 'nft');
    if (nftObjects.length === 0) return null;
    
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="absolute bottom-20 right-4 z-40"
      >
        <div className="bg-quantum-surface/90 backdrop-blur-xl rounded-2xl p-4 border border-quantum-wireframe/30">
          <h3 className="font-bold mb-3">Collected NFTs</h3>
          
          <div className="flex space-x-2 overflow-x-auto pb-2">
            {nftObjects.map((nftObject) => (
              <div
                key={nftObject.id}
                className="flex-shrink-0 w-16 h-16 rounded-lg overflow-hidden cursor-pointer hover:scale-110 transition-transform"
                onClick={() => {
                  // View NFT details
                  blockchain.viewNFT(nftObject.metadata.id);
                }}
              >
                <div className="w-full h-full bg-gradient-to-br from-quantum-primary to-quantum-secondary flex items-center justify-center">
                  <span className="text-xs">NFT</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </motion.div>
    );
  };
  
  if (loading) {
    return (
      <div className="min-h-screen bg-quantum-black flex items-center justify-center">
        <QuantumLoader
          size="large"
          message="Initializing Quantum AR Universe..."
          showQuantumEffects={true}
        />
      </div>
    );
  }
  
  if (error) {
    return (
      <div className="min-h-screen bg-quantum-black flex items-center justify-center">
        <div className="text-center">
          <div className="text-2xl mb-4">{error}</div>
          <button
            onClick={() => navigate('/')}
            className="px-6 py-3 rounded-lg bg-quantum-primary hover:bg-quantum-primary/80 transition-colors"
          >
            Back to Home
          </button>
        </div>
      </div>
    );
  }
  
  return (
    <div className="min-h-screen bg-quantum-black text-quantum-white">
      {/* AR Canvas Container */}
      <div
        ref={arContainerRef}
        className="fixed inset-0 overflow-hidden"
      >
        <canvas
          ref={arCanvasRef}
          className="w-full h-full"
        />
        
        {/* Overlay Elements */}
        {renderEmotionAR()}
        {renderRoomNavigation()}
        {renderEntanglementViz()}
        {renderARControls()}
        {renderNFTDisplay()}
        
        {/* User Position Indicator */}
        <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 z-40">
          <div className="bg-quantum-surface/90 backdrop-blur-xl rounded-full px-4 py-2 border border-quantum-wireframe/30">
            <div className="text-sm">
              Position: {userPosition.x.toFixed(1)}, {userPosition.y.toFixed(1)}, {userPosition.z.toFixed(1)}
            </div>
          </div>
        </div>
        
        {/* Mode Indicator */}
        <div className="absolute top-4 left-1/2 transform -translate-x-1/2 z-40">
          <div className="bg-quantum-surface/90 backdrop-blur-xl rounded-full px-4 py-2 border border-quantum-wireframe/30">
            <div className="flex items-center space-x-2">
              <div className={`w-2 h-2 rounded-full ${
                arMode === 'explore' ? 'bg-quantum-success' :
                arMode === 'measure' ? 'bg-quantum-primary' :
                arMode === 'entangle' ? 'bg-quantum-secondary' :
                'bg-quantum-tertiary'
              }`} />
              <span className="text-sm font-medium capitalize">{arMode} Mode</span>
            </div>
          </div>
        </div>
      </div>
      
      {/* Navigation Overlay */}
      <motion.nav
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="fixed top-0 left-0 right-0 z-50"
      >
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <button
              onClick={() => navigate(-1)}
              className="bg-quantum-surface/90 backdrop-blur-xl rounded-full w-10 h-10 flex items-center justify-center hover:bg-quantum-surface transition-colors"
            >
              ←
            </button>
            
            <div className="text-center">
              <div className="font-bold">{hotel?.name}</div>
              <div className="text-sm text-quantum-gray">Quantum AR Experience</div>
            </div>
            
            <button
              onClick={() => navigate('/dashboard')}
              className="bg-quantum-surface/90 backdrop-blur-xl rounded-full w-10 h-10 flex items-center justify-center hover:bg-quantum-surface transition-colors"
            >
              ⚡
            </button>
          </div>
        </div>
      </motion.nav>
      
      {/* Spatial Map Overlay */}
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="fixed bottom-20 left-4 z-40"
      >
        <div className="bg-quantum-surface/90 backdrop-blur-xl rounded-2xl p-4 border border-quantum-wireframe/30">
          <SpatialMap
            rooms={quantumRooms}
            objects={spatialObjects}
            userPosition={userPosition}
            onObjectClick={(objectId) => {
              handleARInteraction(objectId, 'select');
            }}
          />
        </div>
      </motion.div>
      
      {/* Quantum Effects Overlay */}
      <div className="fixed top-20 right-4 z-40">
        <div className="space-y-2">
          {Object.entries(quantumEffects).map(([effect, enabled]) => (
            <div
              key={effect}
              className={`px-3 py-2 rounded-lg backdrop-blur-xl border ${
                enabled
                  ? 'bg-quantum-primary/20 border-quantum-primary'
                  : 'bg-quantum-surface/20 border-quantum-wireframe/30'
              }`}
            >
              <div className="flex items-center space-x-2">
                <div className={`w-3 h-3 rounded-full ${
                  enabled ? 'bg-quantum-primary animate-pulse' : 'bg-quantum-gray'
                }`} />
                <span className="text-sm capitalize">{effect}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
      
      {/* Instructions */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1 }}
        className="fixed bottom-32 right-4 z-40 max-w-xs"
      >
        <div className="bg-quantum-surface/90 backdrop-blur-xl rounded-2xl p-4 border border-quantum-wireframe/30">
          <h4 className="font-bold mb-2">Quantum AR Instructions</h4>
          <ul className="text-sm space-y-1 text-quantum-gray">
            <li>• Move device to explore quantum rooms</li>
            <li>• Tap objects to measure quantum state</li>
            <li>• Walk through quantum tunnels (entanglement)</li>
            <li>• Collect NFTs from quantum interactions</li>
          </ul>
        </div>
      </motion.div>
      
      {/* Loading Overlay */}
      <AnimatePresence>
        {loading && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-quantum-black/80 backdrop-blur-sm z-50 flex items-center justify-center"
          >
            <QuantumLoader
              size="large"
              message="Rendering Quantum Reality..."
              showQuantumEffects={true}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default ARView;