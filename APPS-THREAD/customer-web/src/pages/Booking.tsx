// APPS-THREAD/customer-web/src/pages/Booking.tsx
import React, { useState, useEffect, useCallback } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import {
  useQuantum,
  useAI,
  useBlockchain,
  useSpatial,
  useQuantumBooking,
  useEntanglement
} from '../../hooks';
import {
  QuantumLoader,
  QuantumVerification,
  ARPreview,
  NFTMinter,
  EmotionTimeline,
  QuantumContractViewer
} from '../../components';
import {
  QuantumHotel,
  BookingDetails,
  QuantumProof,
  NFTMetadata,
  AISentiment
} from '../../../SHARED/types';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  createQuantumBooking,
  verifyQuantumAvailability,
  generateZeroKnowledgeProof
} from '../../lib/quantum/quantum-booking';
import {
  mintBookingNFT,
  createSmartContract,
  executeQuantumTransaction
} from '../../lib/blockchain/wallet';
import {
  analyzeBookingSentiment,
  optimizeBookingDetails,
  generatePersonalizedExperience
} from '../../lib/ai/ai-client';
import { 
  createARSession,
  simulateQuantumRoom
} from '../../lib/spatial/spatial-client';

export const Booking: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { hotelId } = useParams();
  
  // Quantum State Management
  const quantum = useQuantum();
  const ai = useAI();
  const blockchain = useBlockchain();
  const spatial = useSpatial();
  const quantumBooking = useQuantumBooking();
  const entanglement = useEntanglement();
  
  // State
  const [hotel, setHotel] = useState<QuantumHotel | null>(null);
  const [bookingDetails, setBookingDetails] = useState<BookingDetails>({
    checkIn: new Date(),
    checkOut: new Date(Date.now() + 86400000 * 3),
    guests: 2,
    roomType: 'quantum_suite',
    specialRequests: '',
    quantumOptions: {
      superpositionBooking: false,
      entanglementPrivacy: true,
      zeroKnowledgeProof: true
    }
  });
  const [quantumProof, setQuantumProof] = useState<QuantumProof | null>(null);
  const [bookingNFT, setBookingNFT] = useState<NFTMetadata | null>(null);
  const [aiSentiment, setAiSentiment] = useState<AISentiment | null>(null);
  const [arSession, setArSession] = useState<any>(null);
  const [quantumAvailability, setQuantumAvailability] = useState<any>(null);
  const [step, setStep] = useState<'details' | 'verify' | 'confirm' | 'complete'>('details');
  const [loading, setLoading] = useState(false);
  const [quantumError, setQuantumError] = useState<string | null>(null);
  
  // Initialize Quantum Booking Session
  useEffect(() => {
    const initQuantumBooking = async () => {
      setLoading(true);
      
      try {
        // Load hotel data with quantum verification
        const hotelData = location.state?.hotel || await quantumBooking.getHotel(hotelId!);
        setHotel(hotelData);
        
        // Check quantum availability
        const availability = await verifyQuantumAvailability(
          hotelData.id,
          bookingDetails.checkIn,
          bookingDetails.checkOut
        );
        setQuantumAvailability(availability);
        
        // Analyze user sentiment for booking
        const sentiment = await analyzeBookingSentiment({
          hotel: hotelData,
          bookingDetails,
          userHistory: await ai.getUserHistory()
        });
        setAiSentiment(sentiment);
        
        // Create AR preview session
        if (spatial.isAvailable()) {
          const session = await createARSession({
            hotelId: hotelData.id,
            roomType: bookingDetails.roomType,
            quantumEnhanced: true
          });
          setArSession(session);
        }
        
        // Create entanglement for booking process
        await entanglement.createBookingEntanglement({
          hotel: hotelData.id,
          user: 'current',
          bookingStep: 'init'
        });
        
      } catch (error) {
        console.error('Quantum booking init failed:', error);
        setQuantumError('Quantum verification failed. Using classical booking.');
      } finally {
        setLoading(false);
      }
    };
    
    if (hotelId) {
      initQuantumBooking();
    }
  }, [hotelId]);
  
  // Handle booking details change
  const handleDetailsChange = useCallback(async (updates: Partial<BookingDetails>) => {
    const newDetails = { ...bookingDetails, ...updates };
    setBookingDetails(newDetails);
    
    // Quantum re-verification on change
    if (hotel && updates.checkIn || updates.checkOut) {
      const availability = await verifyQuantumAvailability(
        hotel.id,
        newDetails.checkIn,
        newDetails.checkOut
      );
      setQuantumAvailability(availability);
    }
  }, [bookingDetails, hotel]);
  
  // Generate quantum proof for booking
  const generateQuantumProof = async () => {
    if (!hotel) return;
    
    setLoading(true);
    setQuantumError(null);
    
    try {
      // Create quantum proof of booking validity
      const proof = await quantum.createBookingProof({
        hotel,
        bookingDetails,
        userIntent: location.state?.userIntent
      });
      
      setQuantumProof(proof);
      setStep('verify');
      
      // Update entanglement
      await entanglement.updateBookingEntanglement({
        stage: 'proof_generated',
        proofId: proof.id
      });
      
    } catch (error) {
      setQuantumError('Failed to generate quantum proof');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };
  
  // Confirm booking with quantum verification
  const confirmBooking = async () => {
    if (!hotel || !quantumProof) return;
    
    setLoading(true);
    
    try {
      // Execute quantum booking transaction
      const bookingResult = await createQuantumBooking({
        hotel,
        bookingDetails,
        quantumProof,
        userPreferences: aiSentiment?.preferences || []
      });
      
      // Generate zero-knowledge proof for privacy
      const zkProof = await generateZeroKnowledgeProof(bookingResult);
      
      // Create smart contract for booking
      const contract = await createSmartContract({
        type: 'QUANTUM_BOOKING',
        parties: ['user', hotel.id, 'quantum_oracle'],
        terms: bookingDetails,
        quantumProof: zkProof
      });
      
      // Mint booking as NFT
      const nft = await mintBookingNFT({
        hotel,
        bookingDetails,
        quantumProof: zkProof,
        contractAddress: contract.address,
        personalizedExperience: await generatePersonalizedExperience({
          booking: bookingResult,
          userSentiment: aiSentiment
        })
      });
      
      setBookingNFT(nft);
      setStep('complete');
      
      // Finalize entanglement
      await entanglement.completeBookingEntanglement({
        bookingId: bookingResult.id,
        nftId: nft.id,
        contractAddress: contract.address
      });
      
      // Optimize booking with AI
      await optimizeBookingDetails(bookingResult);
      
      // Simulate quantum room state
      if (spatial.isAvailable()) {
        await simulateQuantumRoom({
          hotelId: hotel.id,
          roomType: bookingDetails.roomType,
          bookingPeriod: {
            start: bookingDetails.checkIn,
            end: bookingDetails.checkOut
          }
        });
      }
      
    } catch (error) {
      setQuantumError('Quantum booking confirmation failed');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };
  
  // Render quantum availability indicator
  const renderAvailabilityIndicator = () => {
    if (!quantumAvailability) return null;
    
    const availabilityScore = quantumAvailability.probability;
    
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="mb-6"
      >
        <div className="flex items-center justify-between mb-2">
          <span className="text-quantum-gray">Quantum Availability</span>
          <span className={`font-bold ${
            availabilityScore > 0.8 ? 'text-quantum-success' :
            availabilityScore > 0.5 ? 'text-quantum-warning' :
            'text-quantum-error'
          }`}>
            {(availabilityScore * 100).toFixed(1)}%
          </span>
        </div>
        
        <div className="h-2 bg-quantum-wireframe/30 rounded-full overflow-hidden">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${availabilityScore * 100}%` }}
            transition={{ duration: 1 }}
            className={`h-full ${
              availabilityScore > 0.8 ? 'bg-quantum-success' :
              availabilityScore > 0.5 ? 'bg-quantum-warning' :
              'bg-quantum-error'
            }`}
          />
        </div>
        
        {quantumAvailability.superposition && (
          <div className="mt-2 text-sm text-quantum-gray">
            Room exists in {quantumAvailability.superposition.length} possible states
          </div>
        )}
      </motion.div>
    );
  };
  
  // Render booking steps
  const renderStepContent = () => {
    switch (step) {
      case 'details':
        return (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-8"
          >
            {/* AR Preview */}
            {arSession && (
              <div className="bg-quantum-surface rounded-xl p-6 mb-6">
                <h3 className="text-xl font-bold mb-4">Quantum AR Preview</h3>
                <div className="h-64 rounded-lg overflow-hidden">
                  <ARPreview
                    session={arSession}
                    interactive={true}
                    quantumEffects={true}
                  />
                </div>
              </div>
            )}
            
            {/* Booking Form */}
            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <label className="block text-quantum-gray mb-2">Check In</label>
                <input
                  type="date"
                  value={bookingDetails.checkIn.toISOString().split('T')[0]}
                  onChange={(e) => handleDetailsChange({
                    checkIn: new Date(e.target.value)
                  })}
                  className="w-full bg-quantum-surface border border-quantum-wireframe rounded-lg px-4 py-3"
                />
              </div>
              
              <div>
                <label className="block text-quantum-gray mb-2">Check Out</label>
                <input
                  type="date"
                  value={bookingDetails.checkOut.toISOString().split('T')[0]}
                  onChange={(e) => handleDetailsChange({
                    checkOut: new Date(e.target.value)
                  })}
                  className="w-full bg-quantum-surface border border-quantum-wireframe rounded-lg px-4 py-3"
                />
              </div>
              
              <div>
                <label className="block text-quantum-gray mb-2">Guests</label>
                <select
                  value={bookingDetails.guests}
                  onChange={(e) => handleDetailsChange({
                    guests: parseInt(e.target.value)
                  })}
                  className="w-full bg-quantum-surface border border-quantum-wireframe rounded-lg px-4 py-3"
                >
                  {[1, 2, 3, 4, 5].map(num => (
                    <option key={num} value={num}>{num} guest{num > 1 ? 's' : ''}</option>
                  ))}
                </select>
              </div>
              
              <div>
                <label className="block text-quantum-gray mb-2">Room Type</label>
                <select
                  value={bookingDetails.roomType}
                  onChange={(e) => handleDetailsChange({
                    roomType: e.target.value
                  })}
                  className="w-full bg-quantum-surface border border-quantum-wireframe rounded-lg px-4 py-3"
                >
                  <option value="quantum_suite">Quantum Suite</option>
                  <option value="ai_smart_room">AI Smart Room</option>
                  <option value="blockchain_vault">Blockchain Vault Suite</option>
                  <option value="ar_immersive">AR Immersive Room</option>
                </select>
              </div>
            </div>
            
            {/* Quantum Options */}
            <div className="bg-quantum-surface/50 rounded-xl p-6">
              <h3 className="text-xl font-bold mb-4">Quantum Booking Options</h3>
              
              <div className="space-y-4">
                {[
                  {
                    id: 'superpositionBooking',
                    label: 'Superposition Booking',
                    description: 'Book multiple possible dates in quantum superposition'
                  },
                  {
                    id: 'entanglementPrivacy',
                    label: 'Quantum Entanglement Privacy',
                    description: 'Your booking data is entangled for maximum privacy'
                  },
                  {
                    id: 'zeroKnowledgeProof',
                    label: 'Zero-Knowledge Proof',
                    description: 'Prove booking validity without revealing details'
                  }
                ].map((option) => (
                  <label key={option.id} className="flex items-start space-x-3 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={bookingDetails.quantumOptions[option.id as keyof typeof bookingDetails.quantumOptions]}
                      onChange={(e) => handleDetailsChange({
                        quantumOptions: {
                          ...bookingDetails.quantumOptions,
                          [option.id]: e.target.checked
                        }
                      })}
                      className="mt-1"
                    />
                    <div>
                      <div className="font-medium">{option.label}</div>
                      <div className="text-sm text-quantum-gray">{option.description}</div>
                    </div>
                  </label>
                ))}
              </div>
            </div>
            
            {/* Availability Indicator */}
            {renderAvailabilityIndicator()}
            
            {/* Next Step Button */}
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={generateQuantumProof}
              disabled={loading || !quantumAvailability?.available}
              className={`w-full py-4 rounded-xl font-bold text-lg ${
                loading || !quantumAvailability?.available
                  ? 'bg-quantum-wireframe/50 cursor-not-allowed'
                  : 'bg-gradient-to-r from-quantum-primary to-quantum-secondary hover:opacity-90'
              }`}
            >
              {loading ? (
                <div className="flex items-center justify-center">
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                  Generating Quantum Proof...
                </div>
              ) : (
                'Generate Quantum Proof'
              )}
            </motion.button>
          </motion.div>
        );
        
      case 'verify':
        return (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="space-y-8"
          >
            <div className="text-center mb-8">
              <div className="w-16 h-16 bg-quantum-success/20 rounded-full flex items-center justify-center mx-auto mb-4">
                <div className="w-8 h-8 bg-quantum-success rounded-full" />
              </div>
              <h2 className="text-2xl font-bold mb-2">Quantum Proof Generated</h2>
              <p className="text-quantum-gray">
                Your booking has been verified with quantum cryptography
              </p>
            </div>
            
            {/* Quantum Verification Display */}
            {quantumProof && (
              <div className="bg-quantum-surface rounded-xl p-6">
                <QuantumVerification
                  proof={quantumProof}
                  onVerify={async (verified) => {
                    if (verified) {
                      setStep('confirm');
                    }
                  }}
                />
              </div>
            )}
            
            {/* AI Sentiment Analysis */}
            {aiSentiment && (
              <div className="bg-quantum-surface/50 rounded-xl p-6">
                <h3 className="text-xl font-bold mb-4">AI Emotion Analysis</h3>
                <EmotionTimeline sentiment={aiSentiment} />
              </div>
            )}
            
            {/* Action Buttons */}
            <div className="grid grid-cols-2 gap-4">
              <button
                onClick={() => setStep('details')}
                className="py-3 rounded-lg border border-quantum-wireframe hover:bg-quantum-surface transition-colors"
              >
                Back
              </button>
              <button
                onClick={confirmBooking}
                disabled={loading}
                className="py-3 rounded-lg bg-quantum-primary hover:bg-quantum-primary/80 transition-colors font-bold"
              >
                {loading ? 'Confirming...' : 'Confirm Booking'}
              </button>
            </div>
          </motion.div>
        );
        
      case 'confirm':
        return (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="space-y-8"
          >
            <QuantumLoader
              size="large"
              message="Executing quantum booking transaction..."
              showQuantumEffects={true}
            />
          </motion.div>
        );
        
      case 'complete':
        return (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-8 text-center"
          >
            {/* Success Animation */}
            <div className="relative">
              <div className="w-32 h-32 mx-auto">
                <motion.div
                  animate={{ 
                    rotate: 360,
                    scale: [1, 1.2, 1]
                  }}
                  transition={{ 
                    rotate: { duration: 20, repeat: Infinity, ease: "linear" },
                    scale: { duration: 2, repeat: Infinity }
                  }}
                  className="absolute inset-0 border-4 border-quantum-primary/30 rounded-full"
                />
                <motion.div
                  animate={{ 
                    rotate: -360,
                    scale: [1.2, 1, 1.2]
                  }}
                  transition={{ 
                    rotate: { duration: 15, repeat: Infinity, ease: "linear" },
                    scale: { duration: 3, repeat: Infinity }
                  }}
                  className="absolute inset-4 border-4 border-quantum-secondary/30 rounded-full"
                />
                <div className="absolute inset-8 bg-gradient-to-r from-quantum-primary to-quantum-secondary rounded-full flex items-center justify-center">
                  <div className="text-3xl">✓</div>
                </div>
              </div>
            </div>
            
            <div>
              <h2 className="text-3xl font-bold mb-4">Booking Complete!</h2>
              <p className="text-quantum-gray text-lg mb-6">
                Your quantum-secured booking has been confirmed and minted as an NFT
              </p>
            </div>
            
            {/* NFT Display */}
            {bookingNFT && (
              <div className="bg-quantum-surface rounded-xl p-8">
                <NFTMinter
                  nft={bookingNFT}
                  onView={() => {
                    // View NFT on blockchain explorer
                    blockchain.viewNFT(bookingNFT.id);
                  }}
                />
                
                <div className="mt-6 grid grid-cols-2 gap-4">
                  <div className="text-center p-4 bg-quantum-surface/50 rounded-lg">
                    <div className="text-sm text-quantum-gray mb-1">Quantum Proof</div>
                    <div className="font-mono text-xs truncate">
                      {bookingNFT.quantumProof.slice(0, 16)}...
                    </div>
                  </div>
                  
                  <div className="text-center p-4 bg-quantum-surface/50 rounded-lg">
                    <div className="text-sm text-quantum-gray mb-1">Contract</div>
                    <div className="font-mono text-xs truncate">
                      {bookingNFT.contractAddress?.slice(0, 16)}...
                    </div>
                  </div>
                </div>
              </div>
            )}
            
            {/* Next Steps */}
            <div className="grid md:grid-cols-3 gap-4">
              <button
                onClick={() => navigate('/dashboard')}
                className="p-4 rounded-lg border border-quantum-wireframe hover:bg-quantum-surface transition-colors"
              >
                View in Dashboard
              </button>
              
              <button
                onClick={() => navigate('/arview', { state: { hotel, bookingDetails } })}
                className="p-4 rounded-lg bg-gradient-to-r from-quantum-primary to-quantum-secondary hover:opacity-90 transition-opacity"
              >
                Explore in AR
              </button>
              
              <button
                onClick={() => {
                  // Share quantum booking
                  quantum.shareBooking(bookingNFT!);
                }}
                className="p-4 rounded-lg border border-quantum-primary text-quantum-primary hover:bg-quantum-primary/10 transition-colors"
              >
                Share Quantum Proof
              </button>
            </div>
          </motion.div>
        );
    }
  };
  
  if (!hotel && !loading) {
    return (
      <div className="min-h-screen bg-quantum-black flex items-center justify-center">
        <div className="text-center">
          <div className="text-2xl mb-4">Hotel not found</div>
          <button
            onClick={() => navigate('/')}
            className="px-6 py-3 rounded-lg bg-quantum-primary hover:bg-quantum-primary/80 transition-colors"
          >
            Back to Search
          </button>
        </div>
      </div>
    );
  }
  
  return (
    <div className="min-h-screen bg-quantum-black text-quantum-white">
      {/* Quantum Background */}
      <div className="fixed inset-0 bg-gradient-to-br from-quantum-black via-quantum-surface/20 to-quantum-black pointer-events-none" />
      
      {/* Navigation */}
      <nav className="sticky top-0 z-50 bg-quantum-surface/80 backdrop-blur-xl border-b border-quantum-wireframe/20">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <button
              onClick={() => navigate('/')}
              className="flex items-center space-x-2 hover:opacity-80 transition-opacity"
            >
              <div className="w-6 h-6 bg-quantum-primary rounded-full" />
              <span>QuantumBook</span>
            </button>
            
            <div className="flex items-center space-x-4">
              <div className="text-sm text-quantum-gray">
                Step {['details', 'verify', 'confirm', 'complete'].indexOf(step) + 1} of 4
              </div>
              
              {blockchain.isConnected() && (
                <div className="flex items-center space-x-2 px-3 py-1 rounded-full bg-quantum-success/20">
                  <div className="w-2 h-2 bg-quantum-success rounded-full animate-pulse" />
                  <span className="text-xs">Wallet Connected</span>
                </div>
              )}
            </div>
          </div>
          
          {/* Progress Bar */}
          <div className="mt-4">
            <div className="h-1 bg-quantum-wireframe/30 rounded-full overflow-hidden">
              <motion.div
                initial={{ width: '0%' }}
                animate={{ width: `${(['details', 'verify', 'confirm', 'complete'].indexOf(step) + 1) * 25}%` }}
                className="h-full bg-gradient-to-r from-quantum-primary to-quantum-secondary"
              />
            </div>
          </div>
        </div>
      </nav>
      
      <main className="container mx-auto px-4 py-8 relative z-10">
        {/* Hotel Header */}
        {hotel && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-12"
          >
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div>
                <h1 className="text-4xl font-bold mb-2">{hotel.name}</h1>
                <p className="text-quantum-gray">{hotel.location}</p>
                
                <div className="flex items-center space-x-4 mt-4">
                  <div className="flex items-center space-x-2">
                    <div className="w-3 h-3 bg-quantum-success rounded-full animate-pulse" />
                    <span className="text-sm">Quantum Verified</span>
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    <div className="w-3 h-3 bg-quantum-primary rounded-full" />
                    <span className="text-sm">{hotel.quantumScore} Quantum Score</span>
                  </div>
                </div>
              </div>
              
              <div className="text-right">
                <div className="text-3xl font-bold mb-1">
                  ${hotel.pricePerNight}
                  <span className="text-lg text-quantum-gray"> / night</span>
                </div>
                <div className="text-sm text-quantum-gray">Includes quantum security fee</div>
              </div>
            </div>
          </motion.div>
        )}
        
        {/* Main Content */}
        <div className="max-w-4xl mx-auto">
          <AnimatePresence mode="wait">
            {renderStepContent()}
          </AnimatePresence>
          
          {/* Error Display */}
          {quantumError && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-6 p-4 bg-quantum-error/20 border border-quantum-error/30 rounded-lg"
            >
              <div className="flex items-center space-x-3">
                <div className="w-6 h-6 rounded-full bg-quantum-error flex items-center justify-center">
                  ⚠
                </div>
                <div>
                  <div className="font-bold">Quantum Error</div>
                  <div className="text-sm">{quantumError}</div>
                </div>
              </div>
            </motion.div>
          )}
        </div>
        
        {/* Quantum Entanglement Status */}
        <div className="mt-12 max-w-4xl mx-auto">
          <div className="bg-quantum-surface/50 rounded-xl p-6">
            <h3 className="text-xl font-bold mb-4">Quantum Entanglement Status</h3>
            <QuantumContractViewer
              contractType="BOOKING"
              status={step}
              onInteraction={(interaction) => {
                console.log('Quantum interaction:', interaction);
              }}
            />
          </div>
        </div>
      </main>
      
      {/* Loading Overlay */}
      {loading && (
        <div className="fixed inset-0 bg-quantum-black/80 backdrop-blur-sm z-50 flex items-center justify-center">
          <QuantumLoader
            size="large"
            message="Processing quantum operations..."
            showQuantumEffects={true}
          />
        </div>
      )}
    </div>
  );
};

export default Booking;