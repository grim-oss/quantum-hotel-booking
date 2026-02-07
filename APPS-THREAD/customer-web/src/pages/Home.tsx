// APPS-THREAD/customer-web/src/pages/Home.tsx
import React, { useState, useEffect, useRef, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  useQuantum, 
  useAI, 
  useBlockchain, 
  useSpatial,
  useQuantumSearch,
  useEntanglement,
  useQuantumState
} from '../../hooks';
import { 
  QuantumLoader, 
  QuantumViz, 
  QuantumAssetLoader,
  HotelCard,
  QuantumSearchBar,
  EmotionDetector,
  ARPreview,
  EntanglementFlow
} from '../../components';
import { 
  QuantumHotel, 
  QuantumState as QState, 
  EntanglementLink,
  AISentiment,
  BookingIntent
} from '../../../SHARED/types';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  QuantumParticleEffect,
  EntanglementConnection,
  SuperpositionGrid
} from '../../components/quantum';
import { useInView } from 'react-intersection-observer';
import { 
  startQuantumThread,
  measureQuantumState,
  collapseSuperposition
} from '../../lib/quantum/quantum-operations';
import { 
  mintExperienceNFT,
  verifyQuantumProof 
} from '../../lib/blockchain/wallet';
import { 
  analyzeUserIntent,
  predictUserPreferences,
  generateQuantumRecommendations
} from '../../lib/ai/ai-client';

export const Home: React.FC = () => {
  const navigate = useNavigate();
  const { ref: quantumRef, inView: quantumInView } = useInView({ threshold: 0.3 });
  const { ref: aiRef, inView: aiInView } = useInView({ threshold: 0.3 });
  const { ref: spatialRef, inView: spatialInView } = useInView({ threshold: 0.3 });
  
  // Quantum Core Integration
  const quantum = useQuantum();
  const ai = useAI();
  const blockchain = useBlockchain();
  const spatial = useSpatial();
  const quantumSearch = useQuantumSearch();
  const entanglement = useEntanglement();
  const quantumState = useQuantumState();
  
  // Quantum State Management
  const [hotelSuperposition, setHotelSuperposition] = useState<QuantumHotel[]>([]);
  const [entanglementGraph, setEntanglementGraph] = useState<EntanglementLink[]>([]);
  const [userIntent, setUserIntent] = useState<BookingIntent>({
    emotionalState: 'neutral',
    budgetRange: [100, 500],
    travelStyle: 'balanced',
    preferences: [],
    quantumEntangled: false
  });
  const [quantumResults, setQuantumResults] = useState<any>(null);
  const [aiRecommendations, setAiRecommendations] = useState<any[]>([]);
  const [spatialPreview, setSpatialPreview] = useState<any>(null);
  const [quantumLoading, setQuantumLoading] = useState(false);
  
  // Quantum Effects
  useEffect(() => {
    const initializeQuantumSession = async () => {
      try {
        setQuantumLoading(true);
        
        // Start Quantum Thread for Home Page
        const quantumThread = await startQuantumThread('home-page');
        
        // Create entanglement between user and search results
        const userQubit = await quantum.createUserQubit();
        const searchQubit = await quantumSearch.createSearchQubit();
        const entanglement = await quantum.entangleQubits(userQubit, searchQubit);
        
        // Measure initial quantum state
        const measurement = await measureQuantumState(entanglement);
        setQuantumResults(measurement);
        
        // Analyze user intent with quantum-enhanced AI
        const intentAnalysis = await analyzeUserIntent(measurement);
        setUserIntent(prev => ({ ...prev, ...intentAnalysis }));
        
        // Generate quantum superposition of hotels
        const superposition = await quantumSearch.superpositionSearch({
          query: '',
          filters: intentAnalysis.preferences,
          quantumBoost: true
        });
        
        setHotelSuperposition(superposition.hotels);
        
        // Get AI recommendations based on quantum state
        const recommendations = await generateQuantumRecommendations({
          quantumState: measurement,
          userIntent: intentAnalysis,
          historicalData: await ai.getUserHistory()
        });
        
        setAiRecommendations(recommendations);
        
        // Create entanglement graph visualization
        const graph = await entanglement.createEntanglementGraph([
          'user',
          'search',
          'ai',
          'hotels',
          'blockchain'
        ]);
        
        setEntanglementGraph(graph);
        
        // Initialize spatial preview
        if (spatialInView) {
          const preview = await spatial.createQuantumPreview();
          setSpatialPreview(preview);
        }
        
      } catch (error) {
        console.error('Quantum initialization failed:', error);
        // Fallback to classical search
        const classicalResults = await quantumSearch.classicalSearch({
          query: '',
          filters: userIntent.preferences
        });
        setHotelSuperposition(classicalResults.hotels);
      } finally {
        setQuantumLoading(false);
      }
    };
    
    initializeQuantumSession();
    
    // Cleanup quantum resources
    return () => {
      quantum.cleanupSession();
      entanglement.disconnect();
    };
  }, []);
  
  // Handle quantum search
  const handleQuantumSearch = async (query: string) => {
    if (!query.trim()) return;
    
    setQuantumLoading(true);
    
    try {
      // Create superposition of search queries
      const querySuperposition = await quantumSearch.createQuerySuperposition(query);
      
      // Execute quantum search algorithm (Grover's)
      const results = await quantumSearch.executeGroverSearch(
        querySuperposition,
        hotelSuperposition
      );
      
      // Collapse superposition to classical results
      const collapsedResults = await collapseSuperposition(results);
      
      // Update hotel superposition
      setHotelSuperposition(collapsedResults);
      
      // Mint search experience as NFT
      if (blockchain.isConnected()) {
        const nftMetadata = {
          query,
          timestamp: Date.now(),
          quantumProof: await quantum.generateQuantumProof(results),
          emotionScore: userIntent.emotionalState
        };
        
        const nftId = await mintExperienceNFT(
          'SEARCH_EXPERIENCE',
          nftMetadata
        );
        
        // Update entanglement with NFT
        await entanglement.updateNode('blockchain', {
          nftId,
          type: 'search_experience'
        });
      }
      
    } catch (error) {
      console.error('Quantum search failed:', error);
    } finally {
      setQuantumLoading(false);
    }
  };
  
  // Handle hotel selection with quantum measurement
  const handleHotelSelect = async (hotel: QuantumHotel) => {
    // Create quantum measurement of selection
    const selectionMeasurement = await quantum.measureSelection(hotel);
    
    // Update user intent based on selection
    const updatedIntent = await ai.updateIntentFromSelection(
      userIntent,
      selectionMeasurement
    );
    
    setUserIntent(updatedIntent);
    
    // Navigate to booking with quantum state
    navigate('/booking', {
      state: {
        hotel,
        quantumState: selectionMeasurement,
        userIntent: updatedIntent
      }
    });
  };
  
  // Render quantum entanglement visualization
  const renderEntanglementViz = () => (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: quantumInView ? 1 : 0.3 }}
      transition={{ duration: 0.5 }}
      className="fixed top-20 right-4 z-30"
    >
      <EntanglementFlow
        nodes={entanglementGraph}
        connections={entanglement.getConnections()}
        onNodeClick={(node) => {
          console.log('Quantum node clicked:', node);
        }}
      />
    </motion.div>
  );
  
  // Render AI emotion detection
  const renderEmotionDetection = () => (
    <motion.div
      initial={{ scale: 0.8 }}
      animate={{ scale: aiInView ? 1 : 0.9 }}
      className="fixed bottom-4 left-4 z-30"
    >
      <EmotionDetector
        onEmotionChange={(emotion) => {
          setUserIntent(prev => ({
            ...prev,
            emotionalState: emotion,
            quantumEntangled: true
          }));
        }}
        quantumEnhanced={true}
      />
    </motion.div>
  );
  
  // Render hotel cards in quantum superposition
  const renderHotelCards = () => {
    if (quantumLoading) {
      return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="bg-quantum-surface rounded-xl p-4 animate-pulse"
            >
              <div className="h-48 bg-quantum-wireframe rounded-lg mb-4" />
              <div className="h-4 bg-quantum-wireframe rounded w-3/4 mb-2" />
              <div className="h-3 bg-quantum-wireframe rounded w-1/2" />
            </div>
          ))}
        </div>
      );
    }
    
    return (
      <AnimatePresence>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {hotelSuperposition.map((hotel, index) => (
            <motion.div
              key={hotel.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={{ duration: 0.3, delay: index * 0.1 }}
              whileHover={{ 
                scale: 1.05,
                boxShadow: "0px 10px 30px rgba(0, 255, 255, 0.3)"
              }}
            >
              <HotelCard
                hotel={hotel}
                onSelect={handleHotelSelect}
                quantumState={quantumResults?.hotelStates?.[hotel.id]}
                aiRecommendation={aiRecommendations.find(r => r.hotelId === hotel.id)}
                showARPreview={spatialPreview?.available}
              />
            </motion.div>
          ))}
        </div>
      </AnimatePresence>
    );
  };
  
  return (
    <div className="min-h-screen bg-quantum-black text-quantum-white overflow-hidden">
      {/* Quantum Background Effects */}
      <QuantumParticleEffect
        intensity={quantumInView ? 0.8 : 0.3}
        entanglementStrength={entanglementGraph.length / 10}
      />
      
      {/* Quantum Navigation */}
      <nav className="sticky top-0 z-50 bg-quantum-surface/80 backdrop-blur-xl border-b border-quantum-wireframe/20">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-8">
              <motion.div
                whileHover={{ scale: 1.1 }}
                className="flex items-center space-x-2 cursor-pointer"
                onClick={() => navigate('/')}
              >
                <div className="w-8 h-8 bg-quantum-primary rounded-full flex items-center justify-center">
                  <div className="w-4 h-4 bg-white rounded-full" />
                </div>
                <span className="text-xl font-bold bg-gradient-to-r from-quantum-primary to-quantum-secondary bg-clip-text text-transparent">
                  QuantumBook
                </span>
              </motion.div>
              
              <div className="hidden md:flex space-x-6">
                {['Hotels', 'Experiences', 'Destinations', 'Quantum Tours'].map((item) => (
                  <motion.button
                    key={item}
                    whileHover={{ y: -2 }}
                    className="px-3 py-2 rounded-lg hover:bg-quantum-surface/50 transition-colors"
                  >
                    {item}
                  </motion.button>
                ))}
              </div>
            </div>
            
            <div className="flex items-center space-x-4">
              <button
                onClick={() => navigate('/dashboard')}
                className="px-4 py-2 rounded-lg bg-quantum-surface hover:bg-quantum-surface/80 transition-colors"
              >
                Dashboard
              </button>
              
              {blockchain.isConnected() && (
                <div className="flex items-center space-x-2 px-3 py-2 rounded-lg bg-quantum-success/20">
                  <div className="w-2 h-2 bg-quantum-success rounded-full animate-pulse" />
                  <span className="text-sm">Wallet Connected</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </nav>
      
      <main className="container mx-auto px-4 py-8">
        {/* Hero Section with Quantum Search */}
        <section ref={quantumRef} className="mb-16">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="text-center mb-12"
          >
            <h1 className="text-5xl md:text-7xl font-bold mb-6">
              <span className="bg-gradient-to-r from-quantum-primary via-quantum-secondary to-quantum-tertiary bg-clip-text text-transparent">
                Quantum-Powered
              </span>
              <br />
              <span className="text-quantum-white">Hotel Discovery</span>
            </h1>
            <p className="text-quantum-gray text-xl max-w-3xl mx-auto">
              Experience the future of travel with quantum-entangled search, 
              AI-personalized recommendations, and blockchain-secured bookings
            </p>
          </motion.div>
          
          {/* Quantum Search Bar */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="max-w-4xl mx-auto mb-12"
          >
            <QuantumSearchBar
              onSearch={handleQuantumSearch}
              quantumEnhanced={true}
              showEntanglement={true}
              placeholder="Where do you want to go? (Try quantum superposition search...)"
            />
            
            {/* Quantum Search Filters */}
            <div className="mt-6 flex flex-wrap gap-3 justify-center">
              {[
                'Quantum Secure',
                'AI Recommended',
                'AR Preview',
                'NFT Booking',
                'Zero-Knowledge Proof'
              ].map((filter) => (
                <motion.button
                  key={filter}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="px-4 py-2 rounded-full border border-quantum-wireframe hover:border-quantum-primary transition-all"
                >
                  {filter}
                </motion.button>
              ))}
            </div>
          </motion.div>
          
          {/* Quantum Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-12">
            {[
              { label: 'Quantum Entanglements', value: entanglementGraph.length },
              { label: 'AI Recommendations', value: aiRecommendations.length },
              { label: 'Blockchain Verified', value: 42 },
              { label: 'AR Ready Hotels', value: spatialPreview?.available || 0 }
            ].map((stat, index) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                className="bg-quantum-surface rounded-xl p-6 text-center"
              >
                <div className="text-3xl font-bold text-quantum-primary mb-2">
                  {stat.value}
                </div>
                <div className="text-quantum-gray text-sm">
                  {stat.label}
                </div>
              </motion.div>
            ))}
          </div>
        </section>
        
        {/* Hotels Section */}
        <section ref={aiRef} className="mb-16">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-3xl font-bold">
              Quantum Superposition of Hotels
            </h2>
            
            <div className="flex items-center space-x-4">
              <select className="bg-quantum-surface border border-quantum-wireframe rounded-lg px-4 py-2">
                <option>Sort by Quantum Score</option>
                <option>Sort by AI Match</option>
                <option>Sort by Entanglement</option>
              </select>
              
              <button 
                onClick={() => navigate('/arview')}
                className="px-4 py-2 rounded-lg bg-quantum-primary hover:bg-quantum-primary/80 transition-colors flex items-center space-x-2"
              >
                <span>AR View</span>
                <div className="w-4 h-4 border-2 border-white rounded" />
              </button>
            </div>
          </div>
          
          {renderHotelCards()}
        </section>
        
        {/* Quantum Features Section */}
        <section ref={spatialRef} className="mb-16">
          <h2 className="text-3xl font-bold mb-8 text-center">
            Quantum Travel Features
          </h2>
          
          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                title: 'Quantum Security',
                description: 'Post-quantum cryptography protects your bookings from future quantum attacks',
                icon: '🔐',
                color: 'from-purple-500 to-pink-500'
              },
              {
                title: 'AI Emotion Mapping',
                description: 'Real-time emotion detection personalizes your travel experience',
                icon: '🧠',
                color: 'from-blue-500 to-cyan-500'
              },
              {
                title: 'Spatial Computing',
                description: 'Walk through hotels in AR/VR before booking with quantum physics simulation',
                icon: '👓',
                color: 'from-green-500 to-emerald-500'
              }
            ].map((feature, index) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, x: index % 2 ? 20 : -20 }}
                animate={{ 
                  opacity: spatialInView ? 1 : 0.5,
                  x: 0 
                }}
                transition={{ duration: 0.6, delay: index * 0.2 }}
                whileHover={{ y: -10 }}
                className="bg-quantum-surface rounded-xl p-8 border border-quantum-wireframe/30"
              >
                <div className={`w-16 h-16 rounded-full bg-gradient-to-r ${feature.color} flex items-center justify-center text-2xl mb-6`}>
                  {feature.icon}
                </div>
                <h3 className="text-xl font-bold mb-4">{feature.title}</h3>
                <p className="text-quantum-gray">{feature.description}</p>
                
                {/* Quantum progress indicator */}
                <div className="mt-6">
                  <div className="h-1 bg-quantum-wireframe/30 rounded-full overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: spatialInView ? `${70 + index * 10}%` : '0%' }}
                      transition={{ duration: 1, delay: index * 0.3 }}
                      className={`h-full bg-gradient-to-r ${feature.color}`}
                    />
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </section>
        
        {/* Live Quantum Entanglement Visualization */}
        <section className="mb-16">
          <div className="bg-quantum-surface/50 rounded-2xl p-8 border border-quantum-wireframe/20">
            <h3 className="text-2xl font-bold mb-6 flex items-center">
              <div className="w-3 h-3 bg-quantum-primary rounded-full mr-3 animate-pulse" />
              Live Quantum Entanglement Network
            </h3>
            
            <div className="h-64 rounded-lg overflow-hidden">
              <QuantumViz
                quantumState={quantumState}
                onStateChange={(state) => {
                  console.log('Quantum state changed:', state);
                }}
                interactive={true}
              />
            </div>
            
            <div className="mt-6 grid grid-cols-2 md:grid-cols-5 gap-4">
              {['User', 'AI Agent', 'Hotels', 'Blockchain', 'IoT'].map((node) => (
                <div key={node} className="flex items-center space-x-2">
                  <div className={`w-3 h-3 rounded-full ${
                    entanglementGraph.some(g => g.nodes.includes(node.toLowerCase()))
                      ? 'bg-quantum-success animate-pulse'
                      : 'bg-quantum-wireframe'
                  }`} />
                  <span className="text-sm">{node}</span>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>
      
      {/* Floating Quantum Elements */}
      {renderEntanglementViz()}
      {renderEmotionDetection()}
      
      {/* Quantum Loader */}
      {quantumLoading && (
        <div className="fixed inset-0 bg-quantum-black/80 backdrop-blur-sm z-50 flex items-center justify-center">
          <QuantumLoader
            size="large"
            message="Collapsing quantum superposition..."
            showQuantumEffects={true}
          />
        </div>
      )}
      
      {/* Footer */}
      <footer className="border-t border-quantum-wireframe/20 py-8">
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <div className="mb-6 md:mb-0">
              <div className="text-xl font-bold mb-2">QuantumBook</div>
              <div className="text-quantum-gray text-sm">
                The future of travel, entangled with quantum reality
              </div>
            </div>
            
            <div className="flex space-x-6">
              {['Quantum Core', 'AI Thread', 'Blockchain', 'Spatial IoT'].map((thread) => (
                <div key={thread} className="text-center">
                  <div className="text-sm text-quantum-gray mb-1">{thread}</div>
                  <div className="text-quantum-primary font-bold">
                    {thread === 'Quantum Core' && '✓ Active'}
                    {thread === 'AI Thread' && '✓ Learning'}
                    {thread === 'Blockchain' && '✓ Secured'}
                    {thread === 'Spatial IoT' && '✓ Connected'}
                  </div>
                </div>
              ))}
            </div>
          </div>
          
          <div className="mt-8 pt-8 border-t border-quantum-wireframe/10 text-center text-quantum-gray text-sm">
            © {new Date().getFullYear()} QuantumBook. All bookings secured with quantum cryptography.
            <br />
            Built with entanglement, superposition, and blockchain verification.
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Home;