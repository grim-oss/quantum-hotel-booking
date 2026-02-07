import React, { useState, useEffect, useRef } from 'react';
import { Hotel, RoomType, BookingPreferences } from './booking-client';
import { QuantumVisualizer, QuantumEntanglementGraph } from '../quantum/quantum-client';

interface HotelCardProps {
  hotel: Hotel;
  preferences: BookingPreferences;
  onSelect: (hotel: Hotel) => void;
  onQuickBook: (hotel: Hotel, roomType: RoomType) => void;
  onARView: (hotel: Hotel) => void;
  showQuantumDetails?: boolean;
  compact?: boolean;
}

export const HotelCard: React.FC<HotelCardProps> = ({
  hotel,
  preferences,
  onSelect,
  onQuickBook,
  onARView,
  showQuantumDetails = false,
  compact = false
}) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [selectedRoomType, setSelectedRoomType] = useState<RoomType | null>(null);
  const [quantumState, setQuantumState] = useState<any>(null);
  const [priceAnimation, setPriceAnimation] = useState(false);
  const [arPreview, setArPreview] = useState<string | null>(null);
  
  const cardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (showQuantumDetails) {
      loadQuantumDetails();
    }
  }, [showQuantumDetails]);

  const loadQuantumDetails = async () => {
    // Load quantum state visualization
    // This would connect to quantum client
  };

  const handleRoomSelect = (roomType: RoomType) => {
    setSelectedRoomType(roomType);
    setPriceAnimation(true);
    setTimeout(() => setPriceAnimation(false), 1000);
  };

  const handleQuickBook = () => {
    if (selectedRoomType) {
      onQuickBook(hotel, selectedRoomType);
    }
  };

  const handleARPreview = async () => {
    // Generate AR preview
    const previewUrl = await generateARPreview();
    setArPreview(previewUrl);
    onARView(hotel);
  };

  const generateARPreview = async (): Promise<string> => {
    // This would integrate with spatial thread
    return `ar://preview/${hotel.id}`;
  };

  const calculateMatchScore = (): number => {
    let score = 0;
    
    // Price match
    const budgetMid = (preferences.budget.min + preferences.budget.max) / 2;
    const hotelMid = (hotel.priceRange.min + hotel.priceRange.max) / 2;
    const priceDiff = Math.abs(budgetMid - hotelMid) / budgetMid;
    score += (1 - Math.min(priceDiff, 1)) * 30;
    
    // Location match
    if (preferences.location.city === hotel.location.city) {
      score += 20;
    }
    
    // Amenity match
    const matchedAmenities = preferences.amenities.filter(amenity =>
      hotel.amenities.some(a => a.name === amenity)
    ).length;
    score += (matchedAmenities / preferences.amenities.length) * 30;
    
    // Room type match
    const hasRoomType = preferences.roomType.some(rt =>
      hotel.roomTypes.includes(rt)
    );
    if (hasRoomType) score += 20;
    
    return Math.min(score, 100);
  };

  const getRoomTypeIcon = (roomType: RoomType): string => {
    const icons: Record<RoomType, string> = {
      [RoomType.QUANTUM_SUITE]: '⚛️',
      [RoomType.AI_PENTHOUSE]: '🤖',
      [RoomType.BLOCKCHAIN_VILLA]: '🔗',
      [RoomType.SPATIAL_AR_ROOM]: '👓',
      [RoomType.IOT_SMART_ROOM]: '🏠',
      [RoomType.HOLOGRAPHIC_SUITE]: '🌈',
      [RoomType.NEURO_ADAPTIVE_ROOM]: '🧠',
      [RoomType.ZERO_GRAVITY_CHAMBER]: '🚀',
      [RoomType.QUANTUM_ENTANGLED_SUITE]: '🌀'
    };
    return icons[roomType] || '🏨';
  };

  const getAmenityIcon = (amenityName: string): string => {
    const icons: Record<string, string> = {
      'Quantum Security': '🔒',
      'AI Concierge': '🤖',
      'AR/VR Setup': '👓',
      'IoT Integration': '📱',
      'Teleportation Access': '🌀',
      'Holographic Display': '🌈',
      'Zero Gravity': '🚀',
      'Neuro Adaptation': '🧠',
      'Blockchain Verified': '🔗'
    };
    return icons[amenityName] || '✓';
  };

  const matchScore = calculateMatchScore();
  const matchColor = matchScore >= 80 ? '#00ffaa' : matchScore >= 60 ? '#ffaa00' : '#ff4d4d';

  if (compact) {
    return (
      <div className="hotel-card-compact" ref={cardRef}>
        <div className="compact-header">
          <div className="hotel-name">{hotel.name}</div>
          <div className="match-score" style={{ color: matchColor }}>
            {Math.round(matchScore)}% match
          </div>
        </div>
        <div className="compact-details">
          <div className="location">
            📍 {hotel.location.city}, {hotel.location.country}
          </div>
          <div className="price">
            💰 ${hotel.priceRange.min} - ${hotel.priceRange.max}
          </div>
          <div className="rating">
            ⭐ {hotel.rating.toFixed(1)} {hotel.quantumRating && `⚛️ ${hotel.quantumRating.toFixed(1)}`}
          </div>
        </div>
        <div className="compact-actions">
          <button onClick={() => onSelect(hotel)} className="btn-view">
            View Details
          </button>
          <button onClick={handleARPreview} className="btn-ar">
            👓 AR View
          </button>
        </div>
      </div>
    );
  }

  return (
    <div 
      className={`hotel-card ${isExpanded ? 'expanded' : ''}`}
      ref={cardRef}
      onClick={() => !isExpanded && setIsExpanded(true)}
    >
      {/* Header */}
      <div className="card-header">
        <div className="hotel-info">
          <h3 className="hotel-name">{hotel.name}</h3>
          <div className="location-badge">
            <span className="location-icon">📍</span>
            <span className="location-text">
              {hotel.location.city}, {hotel.location.country}
            </span>
            {hotel.location.quantumPortal && (
              <span className="quantum-portal-badge" title="Quantum Portal Access">
                🌀
              </span>
            )}
            {hotel.location.teleportationHub && (
              <span className="teleportation-badge" title="Teleportation Hub">
                ⚡
              </span>
            )}
          </div>
        </div>
        
        <div className="rating-section">
          <div className="rating-stars">
            {'★'.repeat(Math.floor(hotel.rating))}
            <span className="rating-number">{hotel.rating.toFixed(1)}</span>
          </div>
          {hotel.quantumRating > 0 && (
            <div className="quantum-rating">
              <span className="quantum-icon">⚛️</span>
              <span className="quantum-score">{hotel.quantumRating.toFixed(1)}</span>
            </div>
          )}
        </div>
      </div>

      {/* Match Score */}
      <div className="match-score-bar">
        <div 
          className="match-fill"
          style={{ 
            width: `${matchScore}%`,
            background: `linear-gradient(90deg, ${matchColor}, ${matchColor}cc)`
          }}
        />
        <div className="match-text">
          <span className="match-percentage">{Math.round(matchScore)}% match</span>
          <span className="match-reasons">
            {matchScore >= 80 ? 'Perfect match!' : 
             matchScore >= 60 ? 'Good match' : 
             'Consider other options'}
          </span>
        </div>
      </div>

      {/* Quick Info */}
      <div className="quick-info">
        <div className="price-range">
          <span className="price-label">Price Range:</span>
          <span className={`price-values ${priceAnimation ? 'pulse' : ''}`}>
            ${hotel.priceRange.min} - ${hotel.priceRange.max}
            {hotel.priceRange.quantumDiscount > 0 && (
              <span className="quantum-discount">
                🌀 Save {Math.round(hotel.priceRange.quantumDiscount * 100)}% with Quantum
              </span>
            )}
          </span>
        </div>
        
        <div className="verification-badges">
          {hotel.blockchainVerified && (
            <span className="badge blockchain" title="Blockchain Verified">
              🔗 Verified
            </span>
          )}
          {hotel.quantumSecure && (
            <span className="badge quantum" title="Quantum Secure">
              ⚛️ Quantum Safe
            </span>
          )}
          {hotel.aiOptimized && (
            <span className="badge ai" title="AI Optimized">
              🤖 AI Enhanced
            </span>
          )}
          {hotel.spatialAREnabled && (
            <span className="badge spatial" title="AR/VR Enabled">
              👓 AR Ready
            </span>
          )}
        </div>
      </div>

      {/* Room Types */}
      <div className="room-types">
        <h4>Available Room Types</h4>
        <div className="room-grid">
          {hotel.roomTypes.map((roomType) => (
            <div
              key={roomType}
              className={`room-type-card ${selectedRoomType === roomType ? 'selected' : ''}`}
              onClick={(e) => {
                e.stopPropagation();
                handleRoomSelect(roomType);
              }}
            >
              <div className="room-icon">{getRoomTypeIcon(roomType)}</div>
              <div className="room-name">{roomType.replace(/_/g, ' ')}</div>
              <div className="room-price">
                ${Math.floor(hotel.priceRange.min * (1 - (Math.random() * 0.3)))}/night
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Amenities */}
      {isExpanded && (
        <div className="amenities-section">
          <h4>Quantum Amenities</h4>
          <div className="amenities-grid">
            {hotel.amenities.slice(0, 6).map((amenity) => (
              <div key={amenity.id} className="amenity-item">
                <span className="amenity-icon">
                  {getAmenityIcon(amenity.name)}
                </span>
                <span className="amenity-name">{amenity.name}</span>
                {amenity.quantumEnhanced && (
                  <span className="quantum-badge" title="Quantum Enhanced">
                    ⚛️
                  </span>
                )}
                {amenity.aiPersonalized && (
                  <span className="ai-badge" title="AI Personalized">
                    🤖
                  </span>
                )}
                {amenity.iotConnected && (
                  <span className="iot-badge" title="IoT Connected">
                    📱
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Quantum Visualization */}
      {showQuantumDetails && quantumState && (
        <div className="quantum-visualization">
          <h4>Quantum State</h4>
          <QuantumVisualizer state={quantumState} width={300} height={200} />
          {hotel.quantumState === 'entangled' && (
            <div className="entanglement-info">
              <span className="entanglement-icon">🔗</span>
              This hotel is quantum entangled with similar properties
            </div>
          )}
        </div>
      )}

      {/* Reviews */}
      {isExpanded && hotel.reviews.length > 0 && (
        <div className="reviews-section">
          <h4>Recent Reviews</h4>
          <div className="review-cards">
            {hotel.reviews.slice(0, 2).map((review) => (
              <div key={review.id} className="review-card">
                <div className="review-header">
                  <span className="reviewer">{review.userName}</span>
                  <span className="review-rating">
                    {'★'.repeat(Math.floor(review.rating))}
                    {review.quantumRating > 0 && (
                      <span className="quantum-review"> ⚛️ {review.quantumRating.toFixed(1)}</span>
                    )}
                  </span>
                </div>
                <p className="review-comment">{review.comment}</p>
                <div className="review-meta">
                  <span className="review-sentiment">
                    AI Sentiment: {review.aiSentiment > 0 ? '😊' : review.aiSentiment < 0 ? '😞' : '😐'}
                  </span>
                  <span className="review-time">
                    {new Date(review.timestamp).toLocaleDateString()}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Actions */}
      <div className="card-actions">
        <button
          onClick={() => onSelect(hotel)}
          className="btn-details"
        >
          {isExpanded ? 'Less Details' : 'More Details'}
        </button>
        
        <button
          onClick={handleARPreview}
          className="btn-ar"
          disabled={!hotel.spatialAREnabled}
        >
          <span className="ar-icon">👓</span>
          AR Preview
        </button>
        
        <button
          onClick={handleQuickBook}
          className="btn-book"
          disabled={!selectedRoomType}
        >
          <span className="book-icon">⚡</span>
          Quick Book
          {selectedRoomType && (
            <span className="selected-room">
              {selectedRoomType.replace(/_/g, ' ')}
            </span>
          )}
        </button>
      </div>

      {/* AR Preview Modal */}
      {arPreview && (
        <div className="ar-preview-modal">
          <div className="ar-modal-content">
            <div className="ar-modal-header">
              <h3>AR Preview: {hotel.name}</h3>
              <button onClick={() => setArPreview(null)} className="close-ar">
                ✕
              </button>
            </div>
            <div className="ar-viewer">
              {/* This would be the actual AR viewer component */}
              <div className="ar-placeholder">
                <div className="spinner"></div>
                <p>Loading AR Experience...</p>
              </div>
            </div>
          </div>
        </div>
      )}

      <style jsx>{`
        .hotel-card {
          background: linear-gradient(135deg, #1a1a2a 0%, #2a2a3a 100%);
          border-radius: 16px;
          border: 1px solid rgba(255, 255, 255, 0.1);
          padding: 20px;
          margin-bottom: 20px;
          transition: all 0.3s ease;
          position: relative;
          overflow: hidden;
          cursor: pointer;
        }

        .hotel-card:hover {
          border-color: #00d4ff;
          box-shadow: 0 0 30px rgba(0, 212, 255, 0.2);
          transform: translateY(-2px);
        }

        .hotel-card.expanded {
          max-height: none;
        }

        .hotel-card-compact {
          background: rgba(255, 255, 255, 0.05);
          border-radius: 12px;
          padding: 15px;
          border: 1px solid rgba(255, 255, 255, 0.1);
          transition: all 0.3s ease;
        }

        .hotel-card-compact:hover {
          border-color: #00d4ff;
          background: rgba(0, 212, 255, 0.05);
        }

        .compact-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 10px;
        }

        .hotel-name {
          font-size: 1.3rem;
          font-weight: bold;
          color: white;
          margin: 0;
        }

        .location-badge {
          display: flex;
          align-items: center;
          gap: 8px;
          color: rgba(255, 255, 255, 0.7);
          font-size: 0.9rem;
          margin-top: 5px;
        }

        .quantum-portal-badge,
        .teleportation-badge {
          background: rgba(0, 212, 255, 0.2);
          padding: 2px 6px;
          border-radius: 12px;
          font-size: 0.8rem;
        }

        .rating-section {
          display: flex;
          align-items: center;
          gap: 15px;
        }

        .rating-stars {
          color: #ffaa00;
          font-size: 1.2rem;
        }

        .rating-number {
          margin-left: 5px;
          color: white;
          font-weight: bold;
        }

        .quantum-rating {
          display: flex;
          align-items: center;
          gap: 5px;
          background: rgba(123, 0, 255, 0.2);
          padding: 5px 10px;
          border-radius: 20px;
        }

        .quantum-icon {
          font-size: 1.1rem;
        }

        .quantum-score {
          color: #7b00ff;
          font-weight: bold;
        }

        .match-score-bar {
          height: 6px;
          background: rgba(255, 255, 255, 0.1);
          border-radius: 3px;
          margin: 15px 0;
          overflow: hidden;
          position: relative;
        }

        .match-fill {
          height: 100%;
          border-radius: 3px;
          transition: width 1s ease;
        }

        .match-text {
          position: absolute;
          top: 50%;
          left: 10px;
          transform: translateY(-50%);
          display: flex;
          justify-content: space-between;
          width: calc(100% - 20px);
          color: white;
          font-size: 0.85rem;
        }

        .quick-info {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin: 20px 0;
          padding: 15px;
          background: rgba(255, 255, 255, 0.05);
          border-radius: 10px;
        }

        .price-range {
          display: flex;
          flex-direction: column;
          gap: 5px;
        }

        .price-label {
          color: rgba(255, 255, 255, 0.7);
          font-size: 0.9rem;
        }

        .price-values {
          font-size: 1.3rem;
          font-weight: bold;
          color: #00ffaa;
        }

        .price-values.pulse {
          animation: pulse 1s ease;
        }

        .quantum-discount {
          display: block;
          font-size: 0.8rem;
          color: #00d4ff;
          margin-top: 5px;
        }

        .verification-badges {
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
        }

        .badge {
          padding: 4px 10px;
          border-radius: 12px;
          font-size: 0.75rem;
          font-weight: bold;
        }

        .badge.blockchain {
          background: rgba(0, 255, 170, 0.2);
          color: #00ffaa;
          border: 1px solid #00ffaa;
        }

        .badge.quantum {
          background: rgba(123, 0, 255, 0.2);
          color: #7b00ff;
          border: 1px solid #7b00ff;
        }

        .badge.ai {
          background: rgba(255, 0, 212, 0.2);
          color: #ff00d4;
          border: 1px solid #ff00d4;
        }

        .badge.spatial {
          background: rgba(0, 212, 255, 0.2);
          color: #00d4ff;
          border: 1px solid #00d4ff;
        }

        .room-types {
          margin: 20px 0;
        }

        .room-types h4 {
          color: white;
          margin-bottom: 15px;
        }

        .room-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
          gap: 10px;
        }

        .room-type-card {
          background: rgba(255, 255, 255, 0.05);
          border: 1px solid rgba(255, 255, 255, 0.1);
          border-radius: 10px;
          padding: 15px;
          text-align: center;
          cursor: pointer;
          transition: all 0.3s ease;
        }

        .room-type-card:hover {
          border-color: #00d4ff;
          background: rgba(0, 212, 255, 0.1);
        }

        .room-type-card.selected {
          border-color: #00ffaa;
          background: rgba(0, 255, 170, 0.1);
          box-shadow: 0 0 20px rgba(0, 255, 170, 0.3);
        }

        .room-icon {
          font-size: 2rem;
          margin-bottom: 10px;
        }

        .room-name {
          font-size: 0.9rem;
          color: white;
          margin-bottom: 5px;
        }

        .room-price {
          font-size: 0.8rem;
          color: #00ffaa;
          font-weight: bold;
        }

        .amenities-section {
          margin: 20px 0;
        }

        .amenities-section h4 {
          color: white;
          margin-bottom: 15px;
        }

        .amenities-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
          gap: 10px;
        }

        .amenity-item {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 8px 12px;
          background: rgba(255, 255, 255, 0.05);
          border-radius: 8px;
        }

        .amenity-icon {
          font-size: 1.2rem;
        }

        .amenity-name {
          flex: 1;
          color: white;
          font-size: 0.9rem;
        }

        .quantum-badge,
        .ai-badge,
        .iot-badge {
          font-size: 0.8rem;
          opacity: 0.8;
        }

        .quantum-visualization {
          margin: 20px 0;
          padding: 15px;
          background: rgba(0, 0, 0, 0.3);
          border-radius: 10px;
          border: 1px solid #7b00ff;
        }

        .quantum-visualization h4 {
          color: #7b00ff;
          margin-bottom: 10px;
        }

        .entanglement-info {
          display: flex;
          align-items: center;
          gap: 10px;
          margin-top: 10px;
          padding: 10px;
          background: rgba(123, 0, 255, 0.1);
          border-radius: 8px;
          color: #7b00ff;
        }

        .reviews-section {
          margin: 20px 0;
        }

        .reviews-section h4 {
          color: white;
          margin-bottom: 15px;
        }

        .review-cards {
          display: grid;
          gap: 15px;
        }

        .review-card {
          background: rgba(255, 255, 255, 0.05);
          border-radius: 10px;
          padding: 15px;
        }

        .review-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 10px;
        }

        .reviewer {
          font-weight: bold;
          color: white;
        }

        .review-rating {
          color: #ffaa00;
        }

        .quantum-review {
          color: #7b00ff;
        }

        .review-comment {
          color: rgba(255, 255, 255, 0.8);
          font-size: 0.9rem;
          line-height: 1.5;
          margin-bottom: 10px;
        }

        .review-meta {
          display: flex;
          justify-content: space-between;
          font-size: 0.8rem;
          color: rgba(255, 255, 255, 0.6);
        }

        .card-actions {
          display: flex;
          gap: 10px;
          margin-top: 20px;
          padding-top: 20px;
          border-top: 1px solid rgba(255, 255, 255, 0.1);
        }

        button {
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

        .btn-details {
          background: rgba(255, 255, 255, 0.1);
          color: white;
          flex: 1;
        }

        .btn-details:hover {
          background: rgba(255, 255, 255, 0.2);
        }

        .btn-ar {
          background: rgba(0, 212, 255, 0.2);
          color: #00d4ff;
          border: 1px solid #00d4ff;
        }

        .btn-ar:hover:not(:disabled) {
          background: rgba(0, 212, 255, 0.3);
          box-shadow: 0 0 20px rgba(0, 212, 255, 0.3);
        }

        .btn-ar:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }

        .btn-book {
          background: linear-gradient(135deg, #00ffaa, #00d4ff);
          color: black;
          flex: 2;
          font-weight: bold;
        }

        .btn-book:hover:not(:disabled) {
          transform: translateY(-2px);
          box-shadow: 0 0 30px rgba(0, 255, 170, 0.4);
        }

        .btn-book:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }

        .selected-room {
          margin-left: 5px;
          font-size: 0.8rem;
          background: rgba(0, 0, 0, 0.3);
          padding: 2px 6px;
          border-radius: 10px;
        }

        .ar-preview-modal {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: rgba(0, 0, 0, 0.9);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 1000;
          backdrop-filter: blur(10px);
        }

        .ar-modal-content {
          width: 90%;
          max-width: 800px;
          height: 80vh;
          background: #1a1a2a;
          border-radius: 20px;
          border: 2px solid #00d4ff;
          overflow: hidden;
          box-shadow: 0 0 50px rgba(0, 212, 255, 0.5);
        }

        .ar-modal-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 20px;
          background: rgba(0, 0, 0, 0.5);
          border-bottom: 1px solid #00d4ff;
        }

        .ar-modal-header h3 {
          color: white;
          margin: 0;
        }

        .close-ar {
          background: none;
          border: none;
          color: #00d4ff;
          font-size: 1.5rem;
          cursor: pointer;
          width: 40px;
          height: 40px;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 50%;
        }

        .close-ar:hover {
          background: rgba(0, 212, 255, 0.1);
        }

        .ar-viewer {
          width: 100%;
          height: calc(100% - 80px);
          position: relative;
        }

        .ar-placeholder {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          height: 100%;
          color: white;
        }

        .spinner {
          width: 50px;
          height: 50px;
          border: 3px solid rgba(0, 212, 255, 0.3);
          border-top: 3px solid #00d4ff;
          border-radius: 50%;
          animation: spin 1s linear infinite;
          margin-bottom: 20px;
        }

        .compact-details {
          display: flex;
          justify-content: space-between;
          margin-bottom: 15px;
          font-size: 0.9rem;
          color: rgba(255, 255, 255, 0.7);
        }

        .compact-actions {
          display: flex;
          gap: 10px;
        }

        .compact-actions button {
          flex: 1;
          padding: 8px 15px;
          font-size: 0.9rem;
        }

        @keyframes pulse {
          0% { transform: scale(1); }
          50% { transform: scale(1.05); }
          100% { transform: scale(1); }
        }

        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }

        @media (max-width: 768px) {
          .room-grid {
            grid-template-columns: repeat(2, 1fr);
          }
          
          .amenities-grid {
            grid-template-columns: 1fr;
          }
          
          .card-actions {
            flex-direction: column;
          }
          
          .quick-info {
            flex-direction: column;
            gap: 15px;
            align-items: flex-start;
          }
        }
      `}</style>
    </div>
  );
};