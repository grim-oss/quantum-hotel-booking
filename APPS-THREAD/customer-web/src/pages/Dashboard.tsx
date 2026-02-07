// APPS-THREAD/customer-web/src/pages/Dashboard.tsx
import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  useQuantum,
  useAI,
  useBlockchain,
  useSpatial,
  useQuantumDashboard,
  useEntanglement
} from '../../hooks';
import {
  QuantumLoader,
  QuantumViz,
  NFTGallery,
  EmotionTimeline,
  QuantumStats,
  EntanglementMap,
  AIChat,
  BookingCalendar
} from '../../components';
import {
  QuantumBooking,
  NFTMetadata,
  AISentiment,
  QuantumProfile,
  EntanglementLink
} from '../../../SHARED/types';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  syncQuantumState,
  measureUserEntanglement,
  collapseUserSuperposition
} from '../../lib/quantum/quantum-dashboard';
import {
  getUserNFTs,
  getQuantumProofs,
  getSmartContracts
} from '../../lib/blockchain/wallet';
import {
  generateUserInsights,
  predictFutureBookings,
  createPersonalizedAI
} from '../../lib/ai/ai-client';
import {
  createSpatialMemory,
  simulatePastStays
} from '../../lib/spatial/spatial-client';

export const Dashboard: React.FC = () => {
  const navigate = useNavigate();
  
  // Quantum State Management
  const quantum = useQuantum();
  const ai = useAI();
  const blockchain = useBlockchain();
  const spatial = useSpatial();
  const quantumDashboard = useQuantumDashboard();
  const entanglement = useEntanglement();
  
  // State
  const [activeTab, setActiveTab] = useState<'bookings' | 'nfts' | 'ai' | 'quantum' | 'spatial'>('bookings');
  const [userProfile, setUserProfile] = useState<QuantumProfile | null>(null);
  const [bookings, setBookings] = useState<QuantumBooking[]>([]);
  const [nfts, setNfts] = useState<NFTMetadata[]>([]);
  const [aiInsights, setAiInsights] = useState<any>(null);
  const [entanglementMap, setEntanglementMap] = useState<EntanglementLink[]>([]);
  const [quantumStats, setQuantumStats] = useState<any>(null);
  const [spatialMemories, setSpatialMemories] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [aiChatOpen, setAiChatOpen] = useState(false);
  
  // Initialize Quantum Dashboard
  useEffect(() => {
    const initDashboard = async () => {
      setLoading(true);
      
      try {
        // Sync quantum state
        const quantumSync = await syncQuantumState();
        
        // Load user profile with quantum verification
        const profile = await quantumDashboard.getUserProfile();
        setUserProfile(profile);
        
        // Get quantum bookings
        const userBookings = await quantumDashboard.getUserBookings();
        setBookings(userBookings);
        
        // Load NFTs from blockchain
        const userNFTs = await getUserNFTs();
        setNfts(userNFTs);
        
        // Generate AI insights
        const insights = await generateUserInsights({
          bookings: userBookings,
          nfts: userNFTs,
          quantumState: quantumSync
        });
        setAiInsights(insights);
        
        // Create entanglement map
        const map = await entanglement.createUserEntanglementMap({
          bookings: userBookings.map(b => b.id),
          nfts: userNFTs.map(n => n.id),
          aiAgents: insights.aiAgents
        });
        setEntanglementMap(map);
        
        // Calculate quantum stats
        const stats = await quantumDashboard.calculateQuantumStats({
          bookings: userBookings,
          nfts: userNFTs,
          entanglement: map
        });
        setQuantumStats(stats);
        
        // Load spatial memories
        if (spatial.isAvailable()) {
          const memories = await createSpatialMemory(userBookings);
          setSpatialMemories(memories);
        }
        
        // Create personalized AI
        await createPersonalizedAI({
          userProfile: profile,
          historicalData: {
            bookings: userBookings,
            nfts: userNFTs,
            interactions: insights.interactions
          }
        });
        
      } catch (error) {
        console.error('Dashboard initialization failed:', error);
      } finally {
        setLoading(false);
      }
    };
    
    initDashboard();
    
    // Update entanglement periodically
    const interval = setInterval(async () => {
      if (entanglementMap.length > 0) {
        const updatedMap = await entanglement.updateEntanglementMap(entanglementMap);
        setEntanglementMap(updatedMap);
      }
    }, 30000); // Update every 30 seconds
    
    return () => clearInterval(interval);
  }, []);
  
  // Handle booking selection
  const handleBookingSelect = async (booking: QuantumBooking) => {
    // Collapse quantum superposition for this booking
    const collapsedBooking = await collapseUserSuperposition(booking);
    
    // Navigate to booking details with quantum state
    navigate(`/booking/${booking.hotelId}`, {
      state: {
        booking: collapsedBooking,
        quantumState: await quantum.getBookingState(booking.id)
      }
    });
  };
  
  // Handle NFT interaction
  const handleNFTInteraction = async (nft: NFTMetadata) => {
    // Measure entanglement with NFT
    const entanglement = await measureUserEntanglement(nft);
    
    // Show NFT details with quantum proof
    quantumDashboard.viewNFTDetails(nft, entanglement);
  };
  
  // Render dashboard content based on active tab
  const renderTabContent = () => {
    if (loading) {
      return (
        <div className="flex items-center justify-center h-96">
          <QuantumLoader
            size="large"
            message="Loading quantum dashboard..."
            showQuantumEffects={true}
          />
        </div>
      );
    }
    
    switch (activeTab) {
      case 'bookings':
        return (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="space-y-6"
          >
            {/* Booking Calendar */}
            <div className="bg-quantum-surface rounded-xl p-6">
              <BookingCalendar
                bookings={bookings}
                onBookingSelect={handleBookingSelect}
                quantumEnhanced={true}
              />
            </div>
            
            {/* Upcoming Bookings */}
            <div className="grid md:grid-cols-2 gap-6">
              {bookings
                .filter(b => new Date(b.checkIn) > new Date())
                .slice(0, 4)
                .map((booking, index) => (
                  <motion.div
                    key={booking.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                    whileHover={{ y: -5 }}
                    onClick={() => handleBookingSelect(booking)}
                    className="bg-quantum-surface/50 rounded-xl p-6 border border-quantum-wireframe/30 cursor-pointer hover:border-quantum-primary transition-all"
                  >
                    <div className="flex justify-between items-start mb-4">
                      <div>
                        <h3 className="font-bold text-lg mb-1">{booking.hotelName}</h3>
                        <p className="text-quantum-gray text-sm">{booking.location}</p>
                      </div>
                      <div className="text-right">
                        <div className="text-quantum-primary font-bold">
                          {booking.quantumVerified && '✓ Quantum'}
                        </div>
                        <div className="text-xs text-quantum-gray">
                          {new Date(booking.checkIn).toLocaleDateString()}
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-4">
                        <div className="flex items-center space-x-1">
                          <div className="w-2 h-2 bg-quantum-success rounded-full animate-pulse" />
                          <span className="text-xs">Verified</span>
                        </div>
                        
                        {booking.nftId && (
                          <div className="flex items-center space-x-1">
                            <div className="w-2 h-2 bg-quantum-primary rounded-full" />
                            <span className="text-xs">NFT Minted</span>
                          </div>
                        )}
                      </div>
                      
                      <div className="text-lg font-bold">${booking.totalPrice}</div>
                    </div>
                  </motion.div>
                ))}
            </div>
          </motion.div>
        );
        
      case 'nfts':
        return (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            <NFTGallery
              nfts={nfts}
              onNFTSelect={handleNFTInteraction}
              quantumEnhanced={true}
              showEntanglement={true}
            />
            
            {/* NFT Stats */}
            <div className="grid grid-cols-4 gap-4 mt-6">
              <div className="bg-quantum-surface/50 rounded-lg p-4 text-center">
                <div className="text-2xl font-bold text-quantum-primary">
                  {nfts.length}
                </div>
                <div className="text-sm text-quantum-gray">Total NFTs</div>
              </div>
              
              <div className="bg-quantum-surface/50 rounded-lg p-4 text-center">
                <div className="text-2xl font-bold text-quantum-secondary">
                  {nfts.filter(n => n.type === 'BOOKING').length}
                </div>
                <div className="text-sm text-quantum-gray">Booking NFTs</div>
              </div>
              
              <div className="bg-quantum-surface/50 rounded-lg p-4 text-center">
                <div className="text-2xl font-bold text-quantum-tertiary">
                  {nfts.filter(n => n.type === 'EXPERIENCE').length}
                </div>
                <div className="text-sm text-quantum-gray">Experience NFTs</div>
              </div>
              
              <div className="bg-quantum-surface/50 rounded-lg p-4 text-center">
                <div className="text-2xl font-bold text-quantum-success">
                  {quantumStats?.nftEntanglement || 0}
                </div>
                <div className="text-sm text-quantum-gray">Entangled</div>
              </div>
            </div>
          </motion.div>
        );
        
      case 'ai':
        return (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="space-y-6"
          >
            {/* AI Insights */}
            {aiInsights && (
              <div className="bg-quantum-surface rounded-xl p-6">
                <h3 className="text-xl font-bold mb-4">AI Travel Insights</h3>
                
                <div className="grid md:grid-cols-3 gap-6 mb-6">
                  <div className="text-center p-6 bg-quantum-surface/50 rounded-lg">
                    <div className="text-3xl font-bold text-quantum-primary mb-2">
                      {aiInsights.travelStyle.matchScore}%
                    </div>
                    <div className="text-sm text-quantum-gray">Style Match</div>
                  </div>
                  
                  <div className="text-center p-6 bg-quantum-surface/50 rounded-lg">
                    <div className="text-3xl font-bold text-quantum-secondary mb-2">
                      {aiInsights.sustainabilityScore}
                    </div>
                    <div className="text-sm text-quantum-gray">Sustainability</div>
                  </div>
                  
                  <div className="text-center p-6 bg-quantum-surface/50 rounded-lg">
                    <div className="text-3xl font-bold text-quantum-tertiary mb-2">
                      {aiInsights.adventureLevel}
                    </div>
                    <div className="text-sm text-quantum-gray">Adventure Level</div>
                  </div>
                </div>
                
                {/* Emotion Timeline */}
                <div className="mb-6">
                  <h4 className="font-bold mb-3">Emotion Journey</h4>
                  <EmotionTimeline
                    sentiment={aiInsights.emotionTimeline}
                    interactive={true}
                  />
                </div>
                
                {/* AI Recommendations */}
                <div>
                  <h4 className="font-bold mb-3">Quantum AI Recommendations</h4>
                  <div className="space-y-3">
                    {aiInsights.recommendations?.map((rec: any, index: number) => (
                      <div
                        key={index}
                        className="p-4 rounded-lg border border-quantum-wireframe/30 hover:border-quantum-primary transition-colors cursor-pointer"
                        onClick={() => navigate('/')}
                      >
                        <div className="flex justify-between items-center">
                          <div>
                            <div className="font-medium">{rec.type}</div>
                            <div className="text-sm text-quantum-gray">{rec.description}</div>
                          </div>
                          <div className="text-quantum-primary">→</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
            
            {/* AI Assistant Chat */}
            <div className="bg-quantum-surface rounded-xl p-6">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-xl font-bold">Quantum AI Assistant</h3>
                <button
                  onClick={() => setAiChatOpen(true)}
                  className="px-4 py-2 rounded-lg bg-quantum-primary hover:bg-quantum-primary/80 transition-colors"
                >
                  Chat Now
                </button>
              </div>
              
              <div className="text-quantum-gray">
                Your personalized AI assistant, enhanced with quantum computing
              </div>
            </div>
          </motion.div>
        );
        
      case 'quantum':
        return (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="space-y-6"
          >
            {/* Quantum Stats */}
            {quantumStats && (
              <div className="bg-quantum-surface rounded-xl p-6">
                <QuantumStats stats={quantumStats} />
              </div>
            )}
            
            {/* Entanglement Map */}
            <div className="bg-quantum-surface/50 rounded-xl p-6">
              <h3 className="text-xl font-bold mb-4">Quantum Entanglement Network</h3>
              <div className="h-96">
                <EntanglementMap
                  links={entanglementMap}
                  interactive={true}
                  onNodeClick={(node) => {
                    console.log('Quantum node clicked:', node);
                  }}
                />
              </div>
            </div>
            
            {/* Quantum State Visualization */}
            <div className="bg-quantum-surface rounded-xl p-6">
              <h3 className="text-xl font-bold mb-4">Your Quantum State</h3>
              <div className="h-64">
                <QuantumViz
                  quantumState={quantumDashboard.getUserQuantumState()}
                  interactive={true}
                  showMeasurements={true}
                />
              </div>
            </div>
          </motion.div>
        );
        
      case 'spatial':
        return (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="space-y-6"
          >
            {/* Spatial Memories */}
            <div className="bg-quantum-surface rounded-xl p-6">
              <h3 className="text-xl font-bold mb-4">Quantum Spatial Memories</h3>
              
              <div className="grid md:grid-cols-2 gap-6">
                {spatialMemories.slice(0, 4).map((memory, index) => (
                  <div
                    key={index}
                    className="bg-quantum-surface/50 rounded-lg overflow-hidden"
                  >
                    <div className="h-48 bg-gradient-to-r from-quantum-primary/20 to-quantum-secondary/20 relative">
                      <div className="absolute inset-0 flex items-center justify-center">
                        <div className="text-4xl">🏨</div>
                      </div>
                    </div>
                    
                    <div className="p-4">
                      <h4 className="font-bold mb-2">{memory.hotelName}</h4>
                      <p className="text-sm text-quantum-gray mb-3">
                        {memory.date} • {memory.duration} nights
                      </p>
                      
                      <div className="flex items-center justify-between">
                        <button
                          onClick={() => simulatePastStays(memory)}
                          className="text-sm text-quantum-primary hover:underline"
                        >
                          Relive in AR
                        </button>
                        
                        <div className="flex items-center space-x-1">
                          <div className="w-2 h-2 bg-quantum-success rounded-full animate-pulse" />
                          <span className="text-xs">Memory Stored</span>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            
            {/* Spatial Stats */}
            <div className="grid grid-cols-3 gap-4">
              <div className="bg-quantum-surface/50 rounded-lg p-4 text-center">
                <div className="text-2xl font-bold text-quantum-primary">
                  {spatialMemories.length}
                </div>
                <div className="text-sm text-quantum-gray">Spatial Memories</div>
              </div>
              
              <div className="bg-quantum-surface/50 rounded-lg p-4 text-center">
                <div className="text-2xl font-bold text-quantum-secondary">
                  {spatialMemories.reduce((acc, m) => acc + m.arInteractions, 0)}
                </div>
                <div className="text-sm text-quantum-gray">AR Interactions</div>
              </div>
              
              <div className="bg-quantum-surface/50 rounded-lg p-4 text-center">
                <div className="text-2xl font-bold text-quantum-tertiary">
                  {spatialMemories.filter(m => m.quantumEnhanced).length}
                </div>
                <div className="text-sm text-quantum-gray">Quantum Enhanced</div>
              </div>
            </div>
          </motion.div>
        );
    }
  };
  
  // Calculate dashboard stats
  const dashboardStats = useMemo(() => {
    if (!userProfile || !bookings.length) return null;
    
    return {
      totalBookings: bookings.length,
      totalSpent: bookings.reduce((sum, b) => sum + b.totalPrice, 0),
      averageRating: bookings.reduce((sum, b) => sum + b.rating, 0) / bookings.length,
      quantumVerified: bookings.filter(b => b.quantumVerified).length
    };
  }, [userProfile, bookings]);
  
  return (
    <div className="min-h-screen bg-quantum-black text-quantum-white">
      {/* Quantum Background */}
      <div className="fixed inset-0 bg-gradient-to-br from-quantum-black via-quantum-surface/10 to-quantum-black pointer-events-none" />
      
      {/* Navigation */}
      <nav className="sticky top-0 z-50 bg-quantum-surface/80 backdrop-blur-xl border-b border-quantum-wireframe/20">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-8">
              <button
                onClick={() => navigate('/')}
                className="flex items-center space-x-2 hover:opacity-80 transition-opacity"
              >
                <div className="w-6 h-6 bg-quantum-primary rounded-full" />
                <span className="font-bold">QuantumBook</span>
              </button>
              
              <div className="hidden md:flex space-x-6">
                {['Home', 'Explore', 'Bookings', 'Community'].map((item) => (
                  <button
                    key={item}
                    onClick={() => navigate(item === 'Home' ? '/' : `/${item.toLowerCase()}`)}
                    className="px-3 py-2 rounded-lg hover:bg-quantum-surface/50 transition-colors"
                  >
                    {item}
                  </button>
                ))}
              </div>
            </div>
            
            <div className="flex items-center space-x-4">
              {userProfile && (
                <div className="flex items-center space-x-3">
                  <div className="w-8 h-8 rounded-full bg-gradient-to-r from-quantum-primary to-quantum-secondary flex items-center justify-center">
                    {userProfile.initials}
                  </div>
                  <div>
                    <div className="text-sm font-medium">{userProfile.name}</div>
                    <div className="text-xs text-quantum-gray">
                      Quantum Level {userProfile.quantumLevel}
                    </div>
                  </div>
                </div>
              )}
              
              {blockchain.isConnected() && (
                <div className="flex items-center space-x-2 px-3 py-1 rounded-full bg-quantum-success/20">
                  <div className="w-2 h-2 bg-quantum-success rounded-full animate-pulse" />
                  <span className="text-xs">Wallet Connected</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </nav>
      
      <main className="container mx-auto px-4 py-8">
        {/* Dashboard Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h1 className="text-4xl font-bold mb-2">Quantum Dashboard</h1>
          <p className="text-quantum-gray">
            Your personalized travel hub, powered by quantum entanglement and AI
          </p>
        </motion.div>
        
        {/* Stats Overview */}
        {dashboardStats && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8"
          >
            <div className="bg-quantum-surface rounded-xl p-6">
              <div className="text-3xl font-bold text-quantum-primary mb-2">
                {dashboardStats.totalBookings}
              </div>
              <div className="text-quantum-gray">Total Bookings</div>
            </div>
            
            <div className="bg-quantum-surface rounded-xl p-6">
              <div className="text-3xl font-bold text-quantum-secondary mb-2">
                ${dashboardStats.totalSpent.toLocaleString()}
              </div>
              <div className="text-quantum-gray">Total Spent</div>
            </div>
            
            <div className="bg-quantum-surface rounded-xl p-6">
              <div className="text-3xl font-bold text-quantum-tertiary mb-2">
                {dashboardStats.averageRating.toFixed(1)} ⭐
              </div>
              <div className="text-quantum-gray">Average Rating</div>
            </div>
            
            <div className="bg-quantum-surface rounded-xl p-6">
              <div className="text-3xl font-bold text-quantum-success mb-2">
                {dashboardStats.quantumVerified}
              </div>
              <div className="text-quantum-gray">Quantum Verified</div>
            </div>
          </motion.div>
        )}
        
        {/* Tab Navigation */}
        <div className="mb-8">
          <div className="flex space-x-2 overflow-x-auto pb-2">
            {[
              { id: 'bookings', label: 'Bookings', icon: '📅' },
              { id: 'nfts', label: 'NFT Collection', icon: '🖼️' },
              { id: 'ai', label: 'AI Insights', icon: '🧠' },
              { id: 'quantum', label: 'Quantum State', icon: '⚛️' },
              { id: 'spatial', label: 'Spatial Memories', icon: '👓' }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex items-center space-x-2 px-6 py-3 rounded-lg whitespace-nowrap transition-all ${
                  activeTab === tab.id
                    ? 'bg-quantum-primary text-white'
                    : 'bg-quantum-surface hover:bg-quantum-surface/80'
                }`}
              >
                <span>{tab.icon}</span>
                <span>{tab.label}</span>
                
                {/* Notification Badges */}
                {tab.id === 'nfts' && nfts.length > 0 && (
                  <span className="bg-quantum-secondary text-white text-xs px-2 py-1 rounded-full">
                    {nfts.length}
                  </span>
                )}
                
                {tab.id === 'bookings' && bookings.filter(b => new Date(b.checkIn) > new Date()).length > 0 && (
                  <span className="bg-quantum-success text-white text-xs px-2 py-1 rounded-full">
                    {bookings.filter(b => new Date(b.checkIn) > new Date()).length}
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>
        
        {/* Tab Content */}
        <div className="mb-12">
          {renderTabContent()}
        </div>
        
        {/* Quantum Entanglement Status */}
        <div className="bg-quantum-surface/50 rounded-xl p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-xl font-bold">Quantum Thread Status</h3>
            <div className="flex items-center space-x-2">
              <div className="w-2 h-2 bg-quantum-success rounded-full animate-pulse" />
              <span className="text-sm">All Threads Active</span>
            </div>
          </div>
          
          <div className="grid md:grid-cols-5 gap-4">
            {[
              { name: 'Quantum Core', status: 'entangled', color: 'quaternary' },
              { name: 'AI Thread', status: 'learning', color: 'primary' },
              { name: 'Blockchain', status: 'verified', color: 'success' },
              { name: 'Spatial IoT', status: 'connected', color: 'secondary' },
              { name: 'Apps Thread', status: 'synchronized', color: 'tertiary' }
            ].map((thread) => (
              <div key={thread.name} className="text-center p-4 bg-quantum-surface rounded-lg">
                <div className={`w-3 h-3 bg-quantum-${thread.color} rounded-full mx-auto mb-2`} />
                <div className="font-medium mb-1">{thread.name}</div>
                <div className="text-sm text-quantum-gray">{thread.status}</div>
              </div>
            ))}
          </div>
        </div>
      </main>
      
      {/* AI Chat Modal */}
      <AnimatePresence>
        {aiChatOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-quantum-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={() => setAiChatOpen(false)}
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className="bg-quantum-surface rounded-2xl w-full max-w-2xl max-h-[80vh] overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              <AIChat
                onClose={() => setAiChatOpen(false)}
                quantumEnhanced={true}
                userContext={{
                  profile: userProfile,
                  bookings,
                  nfts,
                  quantumState: quantumDashboard.getUserQuantumState()
                }}
              />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
      
      {/* Footer */}
      <footer className="border-t border-quantum-wireframe/20 py-8">
        <div className="container mx-auto px-4">
          <div className="text-center text-quantum-gray text-sm">
            Quantum Dashboard • Entangled with {entanglementMap.length} quantum connections
            <br />
            Last quantum sync: {new Date().toLocaleTimeString()}
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Dashboard;