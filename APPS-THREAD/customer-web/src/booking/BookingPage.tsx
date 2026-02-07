import React, { useState, useEffect, useRef } from 'react';
import { 
  QuantumBookingClient, 
  Hotel, 
  BookingPreferences, 
  RoomType, 
  BookingStatus,
  QuantumSearchResult,
  AIRecommendation
} from './booking-client';
import { HotelCard } from './HotelCard';
import { BookingForm } from './BookingForm';
import { QuantumSearchComponent, QuantumVisualizer } from '../quantum/quantum-client';
import { EvaAI } from '../ai/ai-client';
import { BlockchainClient } from '../blockchain/wallet-client';

interface BookingPageProps {
  userId: string;
  apiKey: string;
  onBookingCreated?: (booking: any) => void;
  onBookingUpdated?: (booking: any) => void;
}

export const BookingPage: React.FC<BookingPageProps> = ({
  userId,
  apiKey,
  onBookingCreated,
  onBookingUpdated
}) => {
  // State
  const [bookingClient, setBookingClient] = useState<QuantumBookingClient | null>(null);
  const [hotels, setHotels] = useState<Hotel[]>([]);
  const [searchResults, setSearchResults] = useState<QuantumSearchResult[]>([]);
  const [aiRecommendations, setAiRecommendations] = useState<AIRecommendation[]>([]);
  const [selectedHotel, setSelectedHotel] = useState<Hotel | null>(null);
  const [userPreferences, setUserPreferences] = useState<BookingPreferences | null>(null);
  const [isSearching, setIsSearching] = useState(false);
  const [isBooking, setIsBooking] = useState(false);
  const [activeBooking, setActiveBooking] = useState<any>(null);
  const [showBookingForm, setShowBookingForm] = useState(false);
  const [showQuantumDetails, setShowQuantumDetails] = useState(false);
  const [currentStep, setCurrentStep] = useState<'search' | 'select' | 'book' | 'confirm'>('search');
  const [quantumState, setQuantumState] = useState<any>(null);
  
  // Refs
  const aiClient = useRef<EvaAI | null>(null);
  const blockchainClient = useRef<BlockchainClient | null>(null);

  // Initialize clients
  useEffect(() => {
    initializeClients();
    
    // Load user preferences from localStorage
    loadUserPreferences();
    
    // Cleanup
    return () => {
      if (bookingClient) {
        bookingClient.disconnect();
      }
    };
  }, []);

  const initializeClients = async () => {
    try {
      const client = new QuantumBookingClient({
        quantumCoreUrl: process.env.REACT_APP_QUANTUM_CORE_URL || 'wss://quantum-core.evia.ai',
        aiApiUrl: process.env.REACT_APP_AI_API_URL || 'https://ai.evia.ai',
        blockchainRpcUrl: process.env.REACT_APP_BLOCKCHAIN_RPC || 'https://rpc.evia.ai',
        apiKey,
        userId,
        enableQuantumSearch: true,
        enableAIRecommendations: true,
        enableBlockchainVerification: true,
        enableQuantumPricing: true,
        enableSuperpositionDates: true,
        enableTeleportationBooking: true,
        enableNFTCollectibles: true,
        enableARPreviews: true,
        enableIoTIntegration: true
      });
      
      // Setup event listeners
      client.on('quantum-search-completed', handleSearchCompleted);
      client.on('ai-recommendation-received', handleAIRecommendation);
      client.on('booking-created', handleBookingCreated);
      client.on('booking-updated', handleBookingUpdated);
      client.on('booking-cancelled', handleBookingCancelled);
      client.on('quantum-state-updated', handleQuantumStateUpdate);
      
      setBookingClient(client);
      
      // Initialize AI client
      aiClient.current = new EvaAI({
        apiUrl: process.env.REACT_APP_AI_API_URL || 'https://ai.evia.ai',
        apiKey,
        userId,
        quantumEnhanced: true,
        emotionDetection: true
      });
      
      // Initialize blockchain client
      blockchainClient.current = new BlockchainClient({
        rpcUrl: process.env.REACT_APP_BLOCKCHAIN_RPC || 'https://rpc.evia.ai',
        apiKey,
        userId,
        enableNFTs: true,
        quantumSafe: true
      });
      
    } catch (error) {
      console.error('Failed to initialize booking clients:', error);
    }
  };

  const loadUserPreferences = () => {
    const saved = localStorage.getItem('quantum_booking_preferences');
    if (saved) {
      try {
        const preferences = JSON.parse(saved);
        setUserPreferences(preferences);
      } catch (error) {
        console.error('Failed to load preferences:', error);
      }
    }
  };

  const saveUserPreferences = (preferences: BookingPreferences) => {
    localStorage.setItem('quantum_booking_preferences', JSON.stringify(preferences));
    setUserPreferences(preferences);
  };

  const handleSearch = async (query: string, results: any[]) => {
    if (!bookingClient || !userPreferences) return;
    
    setIsSearching(true);
    
    try {
      // Perform quantum search
      const searchResult = await bookingClient.quantumSearch(userPreferences, {
        maxResults: 10,
        quantumDepth: 3,
        enableSuperposition: true,
        enableEntanglement: true
      });
      
      setSearchResults([searchResult]);
      setHotels(searchResult.hotels);
      setCurrentStep('select');
      
      // Get AI recommendations
      const recommendations = await bookingClient.getAIRecommendations(
        searchResult.hotels,
        userPreferences,
        5
      );
      
      setAiRecommendations(recommendations);
      
    } catch (error) {
      console.error('Search failed:', error);
    } finally {
      setIsSearching(false);
    }
  };

  const handleSearchCompleted = (data: any) => {
    console.log('Quantum search completed:', data);
    setQuantumState(data.result.superposition);
  };

  const handleAIRecommendation = (recommendation: any) => {
    console.log('AI recommendation received:', recommendation);
  };

  const handleHotelSelect = (hotel: Hotel) => {
    setSelectedHotel(hotel);
    setShowBookingForm(true);
    setCurrentStep('book');
  };

  const handleQuickBook = async (hotel: Hotel, roomType: RoomType) => {
    if (!bookingClient || !userPreferences) return;
    
    setIsBooking(true);
    
    try {
      const booking = await bookingClient.createBooking(
        hotel.id,
        roomType,
        {
          checkIn: userPreferences.dates.checkIn,
          checkOut: userPreferences.dates.checkOut
        },
        {
          adults: 2,
          children: 0,
          pets: 0
        },
        userPreferences
      );
      
      setActiveBooking(booking);
      setCurrentStep('confirm');
      
      if (onBookingCreated) {
        onBookingCreated(booking);
      }
      
    } catch (error) {
      console.error('Quick booking failed:', error);
    } finally {
      setIsBooking(false);
    }
  };

  const handleARView = (hotel: Hotel) => {
    // This would open AR view
    console.log('Opening AR view for:', hotel.name);
  };

  const handleBookingSubmit = async (preferences: BookingPreferences) => {
    if (!bookingClient || !selectedHotel) return;
    
    setIsBooking(true);
    saveUserPreferences(preferences);
    
    try {
      const booking = await bookingClient.createBooking(
        selectedHotel.id,
        preferences.roomType[0],
        {
          checkIn: preferences.dates.checkIn,
          checkOut: preferences.dates.checkOut
        },
        {
          adults: 2,
          children: 0,
          pets: 0
        },
        preferences
      );
      
      setActiveBooking(booking);
      setShowBookingForm(false);
      setCurrentStep('confirm');
      
      if (onBookingCreated) {
        onBookingCreated(booking);
      }
      
    } catch (error) {
      console.error('Booking failed:', error);
    } finally {
      setIsBooking(false);
    }
  };

  const handleBookingCreated = (data: any) => {
    console.log('Booking created:', data);
    setActiveBooking(data.booking);
  };

  const handleBookingUpdated = (data: any) => {
    console.log('Booking updated:', data);
    setActiveBooking(data.booking);
    
    if (onBookingUpdated) {
      onBookingUpdated(data.booking);
    }
  };

  const handleBookingCancelled = (data: any) => {
    console.log('Booking cancelled:', data);
    setActiveBooking(null);
  };

  const handleQuantumStateUpdate = (data: any) => {
    setQuantumState(data);
  };

  const getStatusIcon = (status: BookingStatus): string => {
    const icons: Record<BookingStatus, string> = {
      [BookingStatus.QUANTUM_SEARCHING]: '⚛️',
      [BookingStatus.AI_RECOMMENDING]: '🤖',
      [BookingStatus.QUANTUM_OPTIMIZING]: '🌀',
      [BookingStatus.BLOCKCHAIN_VERIFYING]: '🔗',
      [BookingStatus.NFT_MINTING]: '🖼️',
      [BookingStatus.ARRANGING_TRANSPORT]: '🚀',
      [BookingStatus.PREPARING_AI_SERVICE]: '🎯',
      [BookingStatus.QUANTUM_SECURING]: '🔒',
      [BookingStatus.READY_FOR_CHECKIN]: '✅',
      [BookingStatus.COMPLETED]: '🏁',
      [BookingStatus.CANCELLED]: '❌',
      [BookingStatus.QUANTUM_ROLLBACK]: '↩️'
    };
    return icons[status] || '📝';
  };

  const getStatusColor = (status: BookingStatus): string => {
    const colors: Record<BookingStatus, string> = {
      [BookingStatus.QUANTUM_SEARCHING]: '#7b00ff',
      [BookingStatus.AI_RECOMMENDING]: '#ff00d4',
      [BookingStatus.QUANTUM_OPTIMIZING]: '#00d4ff',
      [BookingStatus.BLOCKCHAIN_VERIFYING]: '#00ffaa',
      [BookingStatus.NFT_MINTING]: '#ffaa00',
      [BookingStatus.ARRANGING_TRANSPORT]: '#ff4d4d',
      [BookingStatus.PREPARING_AI_SERVICE]: '#aa00ff',
      [BookingStatus.QUANTUM_SECURING]: '#00aaff',
      [BookingStatus.READY_FOR_CHECKIN]: '#00ff00',
      [BookingStatus.COMPLETED]: '#00aa00',
      [BookingStatus.CANCELLED]: '#ff0000',
      [BookingStatus.QUANTUM_ROLLBACK]: '#ff5500'
    };
    return colors[status] || '#ffffff';
  };

  const renderSearchStep = () => (
    <div className="search-step">
      <div className="search-header">
        <h1>Quantum Hotel Search</h1>
        <p className="search-subtitle">
          Find your perfect stay using quantum computing, AI recommendations, and blockchain verification
        </p>
      </div>
      
      <QuantumSearchComponent
        onSearch={handleSearch}
        placeholder="Search for hotels with quantum speed..."
      />
      
      {userPreferences && (
        <div className="preferences-card">
          <div className="preferences-header">
            <h3>Your Preferences</h3>
            <button
              onClick={() => setShowBookingForm(true)}
              className="btn-edit-preferences"
            >
              Edit
            </button>
          </div>
          <div className="preferences-summary">
            <div className="preference-item">
              <span className="preference-label">Location:</span>
              <span className="preference-value">
                {userPreferences.location.city}, {userPreferences.location.country}
              </span>
            </div>
            <div className="preference-item">
              <span className="preference-label">Budget:</span>
              <span className="preference-value">
                {userPreferences.budget.min} - {userPreferences.budget.max} {userPreferences.budget.currency}
              </span>
            </div>
            <div className="preference-item">
              <span className="preference-label">Style:</span>
              <span className="preference-value">
                {userPreferences.aiPreferences.style}, {userPreferences.aiPreferences.mood}
              </span>
            </div>
          </div>
        </div>
      )}
      
      {!userPreferences && (
        <div className="setup-preferences">
          <h3>Setup Your Preferences</h3>
          <p>Tell us what you're looking for to get quantum-optimized results</p>
          <button
            onClick={() => setShowBookingForm(true)}
            className="btn-setup-preferences"
          >
            Setup Preferences
          </button>
        </div>
      )}
      
      {quantumState && showQuantumDetails && (
        <div className="quantum-state-preview">
          <h3>Quantum Search State</h3>
          <QuantumVisualizer state={quantumState} width={600} height={300} />
        </div>
      )}
    </div>
  );

  const renderSelectStep = () => (
    <div className="select-step">
      <div className="results-header">
        <h2>Quantum Search Results</h2>
        <div className="results-stats">
          <span className="stat-item">
            <span className="stat-label">Hotels Found:</span>
            <span className="stat-value">{hotels.length}</span>
          </span>
          <span className="stat-item">
            <span className="stat-label">Quantum Score:</span>
            <span className="stat-value">
              {searchResults[0]?.quantumScore.toFixed(2) || 'N/A'}
            </span>
          </span>
          <span className="stat-item">
            <span className="stat-label">AI Relevance:</span>
            <span className="stat-value">
              {searchResults[0]?.aiRelevance.toFixed(2) || 'N/A'}
            </span>
          </span>
        </div>
        
        <div className="results-controls">
          <button
            onClick={() => setCurrentStep('search')}
            className="btn-back"
          >
            ← Back to Search
          </button>
          <button
            onClick={() => setShowQuantumDetails(!showQuantumDetails)}
            className="btn-quantum-details"
          >
            {showQuantumDetails ? 'Hide' : 'Show'} Quantum Details
          </button>
        </div>
      </div>
      
      {aiRecommendations.length > 0 && (
        <div className="ai-recommendations">
          <h3>🤖 AI Top Picks</h3>
          <div className="recommendations-grid">
            {aiRecommendations.slice(0, 3).map((rec, index) => (
              <div key={rec.hotel.id} className="recommendation-card">
                <div className="recommendation-rank">
                  #{index + 1}
                  <span className="recommendation-score">
                    {Math.round(rec.score)}%
                  </span>
                </div>
                <div className="recommendation-content">
                  <h4>{rec.hotel.name}</h4>
                  <p className="recommendation-reasons">
                    {rec.reasons.slice(0, 2).join(', ')}
                  </p>
                  <div className="recommendation-stats">
                    <span className="stat">
                      ⚛️ {Math.round(rec.quantumCompatibility * 100)}% Quantum
                    </span>
                    <span className="stat">
                      😊 {Math.round(rec.personalityMatch * 100)}% Match
                    </span>
                  </div>
                  <button
                    onClick={() => handleHotelSelect(rec.hotel)}
                    className="btn-select-recommendation"
                  >
                    Select This Hotel
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
      
      <div className="hotels-list">
        <h3>All Available Hotels</h3>
        <div className="hotels-grid">
          {hotels.map((hotel) => (
            <HotelCard
              key={hotel.id}
              hotel={hotel}
              preferences={userPreferences!}
              onSelect={handleHotelSelect}
              onQuickBook={handleQuickBook}
              onARView={handleARView}
              showQuantumDetails={showQuantumDetails}
            />
          ))}
        </div>
      </div>
    </div>
  );

  const renderBookStep = () => (
    <div className="book-step">
      {selectedHotel && (
        <div className="booking-header">
          <button
            onClick={() => {
              setShowBookingForm(false);
              setSelectedHotel(null);
            }}
            className="btn-back"
          >
            ← Back to Results
          </button>
          <h2>Booking: {selectedHotel.name}</h2>
          <div className="hotel-quick-info">
            <span>📍 {selectedHotel.location.city}</span>
            <span>⭐ {selectedHotel.rating.toFixed(1)}</span>
            <span>💰 ${selectedHotel.priceRange.min} - ${selectedHotel.priceRange.max}</span>
          </div>
        </div>
      )}
      
      <div className="booking-container">
        <div className="booking-form-container">
          <BookingForm
            hotel={selectedHotel || undefined}
            initialPreferences={userPreferences || undefined}
            onSubmit={handleBookingSubmit}
            onCancel={() => {
              setShowBookingForm(false);
              setSelectedHotel(null);
            }}
            showQuantumOptions={true}
            showAIRecommendations={true}
          />
        </div>
        
        {selectedHotel && (
          <div className="hotel-details-sidebar">
            <div className="hotel-summary">
              <h3>{selectedHotel.name}</h3>
              <p className="hotel-description">{selectedHotel.description}</p>
              
              <div className="hotel-highlights">
                {selectedHotel.blockchainVerified && (
                  <div className="highlight">
                    <span className="highlight-icon">🔗</span>
                    <span className="highlight-text">Blockchain Verified</span>
                  </div>
                )}
                {selectedHotel.quantumSecure && (
                  <div className="highlight">
                    <span className="highlight-icon">⚛️</span>
                    <span className="highlight-text">Quantum Secure</span>
                  </div>
                )}
                {selectedHotel.spatialAREnabled && (
                  <div className="highlight">
                    <span className="highlight-icon">👓</span>
                    <span className="highlight-text">AR/VR Enabled</span>
                  </div>
                )}
              </div>
              
              <div className="amenities-preview">
                <h4>Top Amenities</h4>
                <div className="amenities-list">
                  {selectedHotel.amenities.slice(0, 5).map((amenity) => (
                    <div key={amenity.id} className="amenity">
                      <span className="amenity-name">{amenity.name}</span>
                      {amenity.quantumEnhanced && (
                        <span className="amenity-badge quantum">⚛️</span>
                      )}
                      {amenity.aiPersonalized && (
                        <span className="amenity-badge ai">🤖</span>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );

  const renderConfirmStep = () => (
    <div className="confirm-step">
      <div className="confirmation-header">
        <h2>🎉 Booking Confirmed!</h2>
        <p className="confirmation-subtitle">
          Your quantum booking has been created with all enhancements
        </p>
      </div>
      
      {activeBooking && (
        <div className="booking-confirmation">
          <div className="confirmation-card">
            <div className="confirmation-header">
              <div className="booking-id">
                Booking ID: <span className="id-value">{activeBooking.id}</span>
              </div>
              <div className="booking-status" style={{ color: getStatusColor(activeBooking.status) }}>
                {getStatusIcon(activeBooking.status)} {activeBooking.status.replace(/_/g, ' ')}
              </div>
            </div>
            
            <div className="confirmation-details">
              <div className="detail-section">
                <h4>Hotel Information</h4>
                <div className="detail-item">
                  <span className="detail-label">Hotel:</span>
                  <span className="detail-value">{activeBooking.hotelId}</span>
                </div>
                <div className="detail-item">
                  <span className="detail-label">Room Type:</span>
                  <span className="detail-value">{activeBooking.roomType.replace(/_/g, ' ')}</span>
                </div>
                <div className="detail-item">
                  <span className="detail-label">Check-in:</span>
                  <span className="detail-value">{activeBooking.dates.checkIn}</span>
                </div>
                <div className="detail-item">
                  <span className="detail-label">Check-out:</span>
                  <span className="detail-value">{activeBooking.dates.checkOut}</span>
                </div>
              </div>
              
              <div className="detail-section">
                <h4>Price Details</h4>
                <div className="detail-item">
                  <span className="detail-label">Base Price:</span>
                  <span className="detail-value">
                    {activeBooking.price.currency} {activeBooking.price.base}
                  </span>
                </div>
                <div className="detail-item">
                  <span className="detail-label">Quantum Discount:</span>
                  <span className="detail-value" style={{ color: '#00ffaa' }}>
                    -{activeBooking.price.currency} {activeBooking.price.quantumDiscount}
                  </span>
                </div>
                <div className="detail-item">
                  <span className="detail-label">AI Optimization:</span>
                  <span className="detail-value" style={{ color: '#00ffaa' }}>
                    -{activeBooking.price.currency} {activeBooking.price.aiOptimization}
                  </span>
                </div>
                <div className="detail-item total">
                  <span className="detail-label">Total:</span>
                  <span className="detail-value" style={{ color: '#00ffaa', fontWeight: 'bold' }}>
                    {activeBooking.price.currency} {activeBooking.price.total}
                  </span>
                </div>
              </div>
              
              <div className="detail-section">
                <h4>Quantum Features</h4>
                <div className="features-grid">
                  {Object.entries(activeBooking.aiEnhancements)
                    .filter(([_, value]) => value)
                    .map(([key]) => (
                      <div key={key} className="feature">
                        <span className="feature-icon">
                          {key === 'quantumMeditation' ? '⚛️' : 
                           key === 'aiConcierge' ? '🤖' : 
                           key === 'personalizedWelcome' ? '🎯' : '✨'}
                        </span>
                        <span className="feature-name">
                          {key.replace(/([A-Z])/g, ' $1').trim()}
                        </span>
                      </div>
                    ))
                  }
                </div>
              </div>
              
              {activeBooking.blockchain.transactionHash && (
                <div className="detail-section">
                  <h4>Blockchain Verification</h4>
                  <div className="blockchain-info">
                    <div className="blockchain-item">
                      <span className="blockchain-label">Transaction:</span>
                      <span className="blockchain-value">
                        {activeBooking.blockchain.transactionHash.slice(0, 20)}...
                      </span>
                    </div>
                    <div className="blockchain-item">
                      <span className="blockchain-label">Status:</span>
                      <span className="blockchain-value" style={{ 
                        color: activeBooking.blockchain.verificationStatus === 'verified' ? '#00ffaa' : '#ffaa00'
                      }}>
                        {activeBooking.blockchain.verificationStatus.toUpperCase()}
                      </span>
                    </div>
                    {activeBooking.blockchain.nftTokenId && (
                      <div className="blockchain-item">
                        <span className="blockchain-label">NFT Token:</span>
                        <span className="blockchain-value">
                          #{activeBooking.blockchain.nftTokenId}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              )}
              
              <div className="detail-section">
                <h4>Timeline</h4>
                <div className="timeline">
                  {activeBooking.timeline.slice(-5).map((event: any) => (
                    <div key={event.id} className="timeline-event">
                      <div className="timeline-dot"></div>
                      <div className="timeline-content">
                        <div className="timeline-title">{event.title}</div>
                        <div className="timeline-desc">{event.description}</div>
                        <div className="timeline-time">
                          {new Date(event.timestamp).toLocaleString()}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
            
            <div className="confirmation-actions">
              <button
                onClick={() => {
                  // Download booking details
                  const data = JSON.stringify(activeBooking, null, 2);
                  const blob = new Blob([data], { type: 'application/json' });
                  const url = URL.createObjectURL(blob);
                  const a = document.createElement('a');
                  a.href = url;
                  a.download = `booking_${activeBooking.id}.json`;
                  a.click();
                }}
                className="btn-download"
              >
                📥 Download Details
              </button>
              <button
                onClick={() => {
                  // Share booking
                  navigator.share?.({
                    title: `My Quantum Booking: ${activeBooking.hotelId}`,
                    text: `Check out my quantum booking at ${activeBooking.hotelId}!`,
                    url: window.location.href
                  });
                }}
                className="btn-share"
              >
                🔗 Share Booking
              </button>
              <button
                onClick={() => setCurrentStep('search')}
                className="btn-new-search"
              >
                🌀 New Search
              </button>
            </div>
          </div>
        </div>
      )}
      
      <div className="next-steps">
        <h3>What's Next?</h3>
        <div className="steps-grid">
          <div className="step-card">
            <div className="step-icon">🤖</div>
            <div className="step-title">AI Concierge</div>
            <div className="step-desc">
              Your AI assistant will contact you 24 hours before check-in
            </div>
          </div>
          <div className="step-card">
            <div className="step-icon">👓</div>
            <div className="step-title">AR Room Preview</div>
            <div className="step-desc">
              Preview your room in augmented reality before arrival
            </div>
          </div>
          <div className="step-card">
            <div className="step-icon">⚛️</div>
            <div className="step-title">Quantum Preparation</div>
            <div className="step-desc">
              Quantum systems are being prepared for your arrival
            </div>
          </div>
          <div className="step-card">
            <div className="step-icon">🔗</div>
            <div className="step-title">NFT Delivery</div>
            <div className="step-desc">
              Your booking NFT will be delivered to your wallet
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  const renderLoading = () => (
    <div className="loading-container">
      <div className="quantum-loader">
        <div className="qubit-spin"></div>
        <div className="qubit-spin delay-1"></div>
        <div className="qubit-spin delay-2"></div>
      </div>
      <h3>Quantum Booking System Initializing...</h3>
      <p>Connecting to quantum core, AI systems, and blockchain</p>
    </div>
  );

  if (!bookingClient) {
    return renderLoading();
  }

  return (
    <div className="booking-page">
      {/* Navigation */}
      <div className="booking-nav">
        <div className="nav-logo">
          <span className="logo-icon">⚛️</span>
          <span className="logo-text">Quantum Booking</span>
        </div>
        <div className="nav-steps">
          <div className={`nav-step ${currentStep === 'search' ? 'active' : ''}`}>
            <div className="step-number">1</div>
            <div className="step-label">Search</div>
          </div>
          <div className={`nav-step ${currentStep === 'select' ? 'active' : ''}`}>
            <div className="step-number">2</div>
            <div className="step-label">Select</div>
          </div>
          <div className={`nav-step ${currentStep === 'book' ? 'active' : ''}`}>
            <div className="step-number">3</div>
            <div className="step-label">Book</div>
          </div>
          <div className={`nav-step ${currentStep === 'confirm' ? 'active' : ''}`}>
            <div className="step-number">4</div>
            <div className="step-label">Confirm</div>
          </div>
        </div>
        <div className="nav-status">
          {bookingClient && (
            <div className="status-indicator">
              <div className={`status-dot ${bookingClient.getStatus().quantumConnected ? 'connected' : 'disconnected'}`}></div>
              <span>Quantum Core</span>
            </div>
          )}
        </div>
      </div>
      
      {/* Main Content */}
      <div className="booking-content">
        {currentStep === 'search' && renderSearchStep()}
        {currentStep === 'select' && renderSelectStep()}
        {currentStep === 'book' && renderBookStep()}
        {currentStep === 'confirm' && renderConfirmStep()}
      </div>
      
      {/* Footer */}
      <div className="booking-footer">
        <div className="footer-info">
          <div className="info-item">
            <span className="info-icon">⚛️</span>
            <span className="info-text">Quantum Enhanced Search</span>
          </div>
          <div className="info-item">
            <span className="info-icon">🤖</span>
            <span className="info-text">AI Personalization</span>
          </div>
          <div className="info-item">
            <span className="info-icon">🔗</span>
            <span className="info-text">Blockchain Verified</span>
          </div>
          <div className="info-item">
            <span className="info-icon">👓</span>
            <span className="info-text">AR/VR Preview</span>
          </div>
        </div>
        <div className="footer-actions">
          <button
            onClick={() => setShowQuantumDetails(!showQuantumDetails)}
            className="btn-quantum-toggle"
          >
            {showQuantumDetails ? 'Hide' : 'Show'} Quantum Details
          </button>
          <button
            onClick={() => bookingClient?.clearCache()}
            className="btn-clear-cache"
          >
            Clear Cache
          </button>
        </div>
      </div>
      
      <style jsx>{`
        .booking-page {
          min-height: 100vh;
          background: linear-gradient(135deg, #0a0a1a 0%, #1a1a2a 100%);
          color: white;
        }
        
        .booking-nav {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 20px 30px;
          background: rgba(255, 255, 255, 0.05);
          border-bottom: 1px solid rgba(255, 255, 255, 0.1);
          position: sticky;
          top: 0;
          z-index: 100;
          backdrop-filter: blur(10px);
        }
        
        .nav-logo {
          display: flex;
          align-items: center;
          gap: 10px;
          font-size: 1.5rem;
          font-weight: bold;
          background: linear-gradient(135deg, #00d4ff, #7b00ff);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
        }
        
        .logo-icon {
          font-size: 2rem;
        }
        
        .nav-steps {
          display: flex;
          gap: 30px;
        }
        
        .nav-step {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 5px;
          opacity: 0.5;
          transition: all 0.3s ease;
        }
        
        .nav-step.active {
          opacity: 1;
        }
        
        .step-number {
          width: 40px;
          height: 40px;
          border-radius: 50%;
          background: rgba(255, 255, 255, 0.1);
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: bold;
          border: 2px solid transparent;
        }
        
        .nav-step.active .step-number {
          background: linear-gradient(135deg, #00d4ff, #7b00ff);
          border-color: #00ffaa;
          box-shadow: 0 0 20px rgba(0, 212, 255, 0.5);
        }
        
        .step-label {
          font-size: 0.9rem;
          font-weight: bold;
        }
        
        .nav-status {
          display: flex;
          gap: 20px;
        }
        
        .status-indicator {
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 0.9rem;
          color: rgba(255, 255, 255, 0.7);
        }
        
        .status-dot {
          width: 10px;
          height: 10px;
          border-radius: 50%;
        }
        
        .status-dot.connected {
          background: #00ffaa;
          box-shadow: 0 0 10px #00ffaa;
        }
        
        .status-dot.disconnected {
          background: #ff4d4d;
        }
        
        .booking-content {
          padding: 30px;
          max-width: 1400px;
          margin: 0 auto;
        }
        
        .search-step {
          max-width: 800px;
          margin: 0 auto;
        }
        
        .search-header {
          text-align: center;
          margin-bottom: 40px;
        }
        
        .search-header h1 {
          font-size: 2.5rem;
          margin-bottom: 10px;
          background: linear-gradient(135deg, #00d4ff, #ff00d4);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
        }
        
        .search-subtitle {
          font-size: 1.1rem;
          color: rgba(255, 255, 255, 0.7);
          max-width: 600px;
          margin: 0 auto;
          line-height: 1.6;
        }
        
        .preferences-card {
          background: rgba(255, 255, 255, 0.05);
          border-radius: 12px;
          padding: 20px;
          margin-top: 30px;
          border: 1px solid rgba(255, 255, 255, 0.1);
        }
        
        .preferences-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 15px;
        }
        
        .preferences-header h3 {
          margin: 0;
          color: white;
        }
        
        .btn-edit-preferences {
          padding: 8px 15px;
          background: rgba(0, 212, 255, 0.2);
          color: #00d4ff;
          border: 1px solid #00d4ff;
          border-radius: 6px;
          cursor: pointer;
          transition: all 0.3s ease;
        }
        
        .btn-edit-preferences:hover {
          background: rgba(0, 212, 255, 0.3);
        }
        
        .preferences-summary {
          display: grid;
          gap: 10px;
        }
        
        .preference-item {
          display: flex;
          justify-content: space-between;
          padding: 8px 0;
          border-bottom: 1px solid rgba(255, 255, 255, 0.1);
        }
        
        .preference-label {
          color: rgba(255, 255, 255, 0.7);
        }
        
        .preference-value {
          color: white;
          font-weight: bold;
        }
        
        .setup-preferences {
          text-align: center;
          padding: 40px;
          background: rgba(255, 255, 255, 0.05);
          border-radius: 12px;
          margin-top: 30px;
          border: 2px dashed rgba(255, 255, 255, 0.2);
        }
        
        .setup-preferences h3 {
          margin-bottom: 10px;
          color: white;
        }
        
        .setup-preferences p {
          color: rgba(255, 255, 255, 0.7);
          margin-bottom: 20px;
        }
        
        .btn-setup-preferences {
          padding: 12px 30px;
          background: linear-gradient(135deg, #00ffaa, #00d4ff);
          color: black;
          border: none;
          border-radius: 8px;
          font-weight: bold;
          cursor: pointer;
          transition: all 0.3s ease;
        }
        
        .btn-setup-preferences:hover {
          transform: translateY(-2px);
          box-shadow: 0 0 20px rgba(0, 255, 170, 0.3);
        }
        
        .quantum-state-preview {
          margin-top: 30px;
          padding: 20px;
          background: rgba(0, 0, 0, 0.3);
          border-radius: 12px;
          border: 1px solid #7b00ff;
        }
        
        .quantum-state-preview h3 {
          color: #7b00ff;
          margin-bottom: 15px;
        }
        
        .select-step {
          animation: fadeIn 0.3s ease;
        }
        
        .results-header {
          margin-bottom: 30px;
        }
        
        .results-header h2 {
          margin-bottom: 15px;
          color: white;
        }
        
        .results-stats {
          display: flex;
          gap: 30px;
          margin-bottom: 20px;
        }
        
        .stat-item {
          display: flex;
          flex-direction: column;
          gap: 5px;
        }
        
        .stat-label {
          color: rgba(255, 255, 255, 0.7);
          font-size: 0.9rem;
        }
        
        .stat-value {
          font-size: 1.3rem;
          font-weight: bold;
          color: #00ffaa;
        }
        
        .results-controls {
          display: flex;
          gap: 15px;
        }
        
        .btn-back {
          padding: 10px 20px;
          background: rgba(255, 255, 255, 0.1);
          color: white;
          border: none;
          border-radius: 8px;
          cursor: pointer;
          transition: all 0.3s ease;
        }
        
        .btn-back:hover {
          background: rgba(255, 255, 255, 0.2);
        }
        
        .btn-quantum-details {
          padding: 10px 20px;
          background: rgba(123, 0, 255, 0.2);
          color: #7b00ff;
          border: 1px solid #7b00ff;
          border-radius: 8px;
          cursor: pointer;
          transition: all 0.3s ease;
        }
        
        .btn-quantum-details:hover {
          background: rgba(123, 0, 255, 0.3);
        }
        
        .ai-recommendations {
          margin-bottom: 40px;
        }
        
        .ai-recommendations h3 {
          display: flex;
          align-items: center;
          gap: 10px;
          margin-bottom: 20px;
          color: white;
        }
        
        .recommendations-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
          gap: 20px;
        }
        
        .recommendation-card {
          background: linear-gradient(135deg, rgba(255, 0, 212, 0.1), rgba(123, 0, 255, 0.1));
          border-radius: 12px;
          padding: 20px;
          border: 1px solid rgba(255, 0, 212, 0.2);
          display: flex;
          gap: 20px;
        }
        
        .recommendation-rank {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          min-width: 60px;
          font-size: 1.5rem;
          font-weight: bold;
          color: white;
        }
        
        .recommendation-score {
          font-size: 0.9rem;
          color: #00ffaa;
          margin-top: 5px;
        }
        
        .recommendation-content {
          flex: 1;
        }
        
        .recommendation-content h4 {
          margin: 0 0 10px 0;
          color: white;
        }
        
        .recommendation-reasons {
          color: rgba(255, 255, 255, 0.7);
          font-size: 0.9rem;
          margin-bottom: 15px;
          line-height: 1.4;
        }
        
        .recommendation-stats {
          display: flex;
          gap: 15px;
          margin-bottom: 15px;
        }
        
        .recommendation-stats .stat {
          font-size: 0.8rem;
          padding: 4px 8px;
          background: rgba(255, 255, 255, 0.1);
          border-radius: 10px;
        }
        
        .btn-select-recommendation {
          width: 100%;
          padding: 10px;
          background: linear-gradient(135deg, #ff00d4, #7b00ff);
          color: white;
          border: none;
          border-radius: 8px;
          cursor: pointer;
          transition: all 0.3s ease;
        }
        
        .btn-select-recommendation:hover {
          transform: translateY(-2px);
          box-shadow: 0 0 15px rgba(255, 0, 212, 0.3);
        }
        
        .hotels-list h3 {
          margin-bottom: 20px;
          color: white;
        }
        
        .hotels-grid {
          display: flex;
          flex-direction: column;
          gap: 20px;
        }
        
        .book-step {
          animation: fadeIn 0.3s ease;
        }
        
        .booking-header {
          margin-bottom: 30px;
        }
        
        .booking-header h2 {
          margin: 20px 0 10px 0;
          color: white;
        }
        
        .hotel-quick-info {
          display: flex;
          gap: 20px;
          color: rgba(255, 255, 255, 0.7);
        }
        
        .booking-container {
          display: grid;
          grid-template-columns: 2fr 1fr;
          gap: 30px;
        }
        
        @media (max-width: 1024px) {
          .booking-container {
            grid-template-columns: 1fr;
          }
        }
        
        .booking-form-container {
          animation: slideIn 0.3s ease;
        }
        
        .hotel-details-sidebar {
          position: sticky;
          top: 100px;
          height: fit-content;
        }
        
        .hotel-summary {
          background: rgba(255, 255, 255, 0.05);
          border-radius: 12px;
          padding: 20px;
          border: 1px solid rgba(255, 255, 255, 0.1);
        }
        
        .hotel-summary h3 {
          margin-top: 0;
          margin-bottom: 10px;
          color: white;
        }
        
        .hotel-description {
          color: rgba(255, 255, 255, 0.7);
          line-height: 1.6;
          margin-bottom: 20px;
        }
        
        .hotel-highlights {
          display: grid;
          gap: 10px;
          margin-bottom: 20px;
        }
        
        .highlight {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 8px 12px;
          background: rgba(255, 255, 255, 0.05);
          border-radius: 8px;
        }
        
        .highlight-icon {
          font-size: 1.2rem;
        }
        
        .highlight-text {
          color: white;
          font-size: 0.9rem;
        }
        
        .amenities-preview h4 {
          color: white;
          margin-bottom: 10px;
        }
        
        .amenities-list {
          display: grid;
          gap: 8px;
        }
        
        .amenity {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 8px 12px;
          background: rgba(255, 255, 255, 0.05);
          border-radius: 6px;
        }
        
        .amenity-name {
          color: rgba(255, 255, 255, 0.9);
          font-size: 0.9rem;
        }
        
        .amenity-badge {
          font-size: 0.8rem;
        }
        
        .confirm-step {
          animation: fadeIn 0.3s ease;
        }
        
        .confirmation-header {
          text-align: center;
          margin-bottom: 40px;
        }
        
        .confirmation-header h2 {
          font-size: 2.5rem;
          margin-bottom: 10px;
          color: white;
        }
        
        .confirmation-subtitle {
          font-size: 1.1rem;
          color: rgba(255, 255, 255, 0.7);
          max-width: 600px;
          margin: 0 auto;
        }
        
        .booking-confirmation {
          max-width: 800px;
          margin: 0 auto;
        }
        
        .confirmation-card {
          background: linear-gradient(135deg, rgba(0, 212, 255, 0.1), rgba(123, 0, 255, 0.1));
          border-radius: 20px;
          padding: 30px;
          border: 1px solid rgba(0, 212, 255, 0.2);
          margin-bottom: 40px;
          box-shadow: 0 0 40px rgba(0, 212, 255, 0.1);
        }
        
        .confirmation-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 30px;
          padding-bottom: 20px;
          border-bottom: 1px solid rgba(255, 255, 255, 0.1);
        }
        
        .booking-id {
          color: rgba(255, 255, 255, 0.7);
        }
        
        .id-value {
          color: white;
          font-weight: bold;
          background: rgba(0, 0, 0, 0.3);
          padding: 4px 8px;
          border-radius: 6px;
          font-family: monospace;
        }
        
        .booking-status {
          font-weight: bold;
          font-size: 1.1rem;
          display: flex;
          align-items: center;
          gap: 8px;
        }
        
        .confirmation-details {
          display: grid;
          gap: 30px;
        }
        
        .detail-section h4 {
          color: white;
          margin-bottom: 15px;
          display: flex;
          align-items: center;
          gap: 10px;
        }
        
        .detail-item {
          display: flex;
          justify-content: space-between;
          padding: 10px 0;
          border-bottom: 1px solid rgba(255, 255, 255, 0.1);
        }
        
        .detail-item.total {
          border-top: 2px solid rgba(0, 255, 170, 0.3);
          border-bottom: none;
          padding-top: 15px;
          margin-top: 5px;
        }
        
        .detail-label {
          color: rgba(255, 255, 255, 0.7);
        }
        
        .detail-value {
          color: white;
          font-weight: bold;
        }
        
        .features-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
          gap: 10px;
        }
        
        .feature {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 10px;
          background: rgba(255, 255, 255, 0.05);
          border-radius: 8px;
        }
        
        .feature-icon {
          font-size: 1.2rem;
        }
        
        .feature-name {
          color: white;
          font-size: 0.9rem;
        }
        
        .blockchain-info {
          display: grid;
          gap: 10px;
        }
        
        .blockchain-item {
          display: flex;
          justify-content: space-between;
          padding: 8px 12px;
          background: rgba(0, 0, 0, 0.3);
          border-radius: 8px;
        }
        
        .blockchain-label {
          color: rgba(255, 255, 255, 0.7);
          font-size: 0.9rem;
        }
        
        .blockchain-value {
          color: white;
          font-family: monospace;
          font-size: 0.9rem;
        }
        
        .timeline {
          position: relative;
          padding-left: 20px;
        }
        
        .timeline::before {
          content: '';
          position: absolute;
          left: 0;
          top: 0;
          bottom: 0;
          width: 2px;
          background: rgba(0, 212, 255, 0.3);
        }
        
        .timeline-event {
          position: relative;
          margin-bottom: 20px;
        }
        
        .timeline-dot {
          position: absolute;
          left: -25px;
          top: 0;
          width: 12px;
          height: 12px;
          background: #00d4ff;
          border-radius: 50%;
          box-shadow: 0 0 10px #00d4ff;
        }
        
        .timeline-content {
          background: rgba(255, 255, 255, 0.05);
          border-radius: 8px;
          padding: 15px;
        }
        
        .timeline-title {
          color: white;
          font-weight: bold;
          margin-bottom: 5px;
        }
        
        .timeline-desc {
          color: rgba(255, 255, 255, 0.7);
          font-size: 0.9rem;
          margin-bottom: 5px;
        }
        
        .timeline-time {
          color: rgba(255, 255, 255, 0.5);
          font-size: 0.8rem;
        }
        
        .confirmation-actions {
          display: flex;
          gap: 15px;
          margin-top: 30px;
          padding-top: 20px;
          border-top: 1px solid rgba(255, 255, 255, 0.1);
        }
        
        .confirmation-actions button {
          flex: 1;
          padding: 12px 20px;
          border: none;
          border-radius: 8px;
          font-weight: bold;
          cursor: pointer;
          transition: all 0.3s ease;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
        }
        
        .btn-download {
          background: rgba(0, 212, 255, 0.2);
          color: #00d4ff;
          border: 1px solid #00d4ff;
        }
        
        .btn-download:hover {
          background: rgba(0, 212, 255, 0.3);
        }
        
        .btn-share {
          background: rgba(0, 255, 170, 0.2);
          color: #00ffaa;
          border: 1px solid #00ffaa;
        }
        
        .btn-share:hover {
          background: rgba(0, 255, 170, 0.3);
        }
        
        .btn-new-search {
          background: linear-gradient(135deg, #7b00ff, #ff00d4);
          color: white;
        }
        
        .btn-new-search:hover {
          transform: translateY(-2px);
          box-shadow: 0 0 20px rgba(123, 0, 255, 0.3);
        }
        
        .next-steps {
          margin-top: 40px;
        }
        
        .next-steps h3 {
          text-align: center;
          margin-bottom: 30px;
          color: white;
        }
        
        .steps-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
          gap: 20px;
        }
        
        .step-card {
          background: rgba(255, 255, 255, 0.05);
          border-radius: 12px;
          padding: 20px;
          text-align: center;
          border: 1px solid rgba(255, 255, 255, 0.1);
          transition: all 0.3s ease;
        }
        
        .step-card:hover {
          border-color: #00d4ff;
          transform: translateY(-5px);
          box-shadow: 0 10px 30px rgba(0, 212, 255, 0.2);
        }
        
        .step-icon {
          font-size: 2.5rem;
          margin-bottom: 15px;
        }
        
        .step-title {
          color: white;
          font-weight: bold;
          margin-bottom: 10px;
        }
        
        .step-desc {
          color: rgba(255, 255, 255, 0.7);
          font-size: 0.9rem;
          line-height: 1.5;
        }
        
        .loading-container {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          min-height: 60vh;
          text-align: center;
        }
        
        .quantum-loader {
          position: relative;
          width: 100px;
          height: 100px;
          margin-bottom: 30px;
        }
        
        .qubit-spin {
          position: absolute;
          width: 100%;
          height: 100%;
          border: 4px solid transparent;
          border-top-color: #00d4ff;
          border-radius: 50%;
          animation: spin 1s linear infinite;
        }
        
        .qubit-spin.delay-1 {
          border-top-color: #7b00ff;
          animation-delay: 0.2s;
        }
        
        .qubit-spin.delay-2 {
          border-top-color: #ff00d4;
          animation-delay: 0.4s;
        }
        
        .booking-footer {
          padding: 20px 30px;
          background: rgba(255, 255, 255, 0.05);
          border-top: 1px solid rgba(255, 255, 255, 0.1);
          margin-top: 40px;
        }
        
        .footer-info {
          display: flex;
          justify-content: center;
          flex-wrap: wrap;
          gap: 30px;
          margin-bottom: 20px;
        }
        
        .info-item {
          display: flex;
          align-items: center;
          gap: 10px;
          color: rgba(255, 255, 255, 0.7);
        }
        
        .info-icon {
          font-size: 1.2rem;
        }
        
        .footer-actions {
          display: flex;
          justify-content: center;
          gap: 15px;
        }
        
        .btn-quantum-toggle,
        .btn-clear-cache {
          padding: 8px 15px;
          background: rgba(255, 255, 255, 0.1);
          color: white;
          border: 1px solid rgba(255, 255, 255, 0.2);
          border-radius: 6px;
          cursor: pointer;
          transition: all 0.3s ease;
        }
        
        .btn-quantum-toggle:hover,
        .btn-clear-cache:hover {
          background: rgba(255, 255, 255, 0.2);
        }
        
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        
        @keyframes slideIn {
          from { opacity: 0; transform: translateX(-20px); }
          to { opacity: 1; transform: translateX(0); }
        }
        
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
        
        @media (max-width: 768px) {
          .booking-nav {
            flex-direction: column;
            gap: 20px;
            padding: 15px;
          }
          
          .nav-steps {
            width: 100%;
            justify-content: space-between;
          }
          
          .nav-step {
            flex: 1;
          }
          
          .booking-content {
            padding: 15px;
          }
          
          .recommendations-grid {
            grid-template-columns: 1fr;
          }
          
          .confirmation-actions {
            flex-direction: column;
          }
          
          .steps-grid {
            grid-template-columns: 1fr;
          }
          
          .footer-info {
            flex-direction: column;
            align-items: center;
            gap: 15px;
          }
        }
      `}</style>
    </div>
  );
};