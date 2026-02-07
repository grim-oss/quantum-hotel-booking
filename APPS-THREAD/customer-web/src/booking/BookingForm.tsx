import React, { useState, useEffect, useRef } from 'react';
import { BookingPreferences, RoomType, Hotel } from './booking-client';
import { QuantumVisualizer, QuantumTeleportationVisualizer } from '../quantum/quantum-client';
import { EvaAI } from '../ai/ai-client';

interface BookingFormProps {
  hotel?: Hotel;
  initialPreferences?: Partial<BookingPreferences>;
  onSubmit: (preferences: BookingPreferences) => Promise<void>;
  onCancel: () => void;
  showQuantumOptions?: boolean;
  showAIRecommendations?: boolean;
  compact?: boolean;
}

export const BookingForm: React.FC<BookingFormProps> = ({
  hotel,
  initialPreferences,
  onSubmit,
  onCancel,
  showQuantumOptions = true,
  showAIRecommendations = true,
  compact = false
}) => {
  const [preferences, setPreferences] = useState<BookingPreferences>({
    budget: {
      min: 100,
      max: 1000,
      currency: 'USD',
      flexible: true
    },
    dates: {
      checkIn: new Date().toISOString().split('T')[0],
      checkOut: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      flexible: true
    },
    roomType: [RoomType.QUANTUM_SUITE],
    amenities: ['Quantum Security', 'AI Concierge'],
    location: {
      city: 'San Francisco',
      country: 'USA',
      quantumPortalRequired: false,
      teleportationAccess: false
    },
    specialRequirements: {
      quantumSecurity: true,
      aiConcierge: true,
      arVrSetup: true,
      iotIntegration: true,
      blockchainVerification: true,
      nftCollectible: true,
      transportArrangement: false
    },
    aiPreferences: {
      style: 'modern',
      mood: 'relaxing',
      colorScheme: ['#00d4ff', '#7b00ff', '#00ffaa'],
      temperature: 22,
      lighting: 'dynamic'
    }
  });

  const [step, setStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [aiSuggestions, setAiSuggestions] = useState<any[]>([]);
  const [quantumState, setQuantumState] = useState<any>(null);
  const [showQuantumViz, setShowQuantumViz] = useState(false);
  
  const aiClient = useRef<EvaAI | null>(null);

  useEffect(() => {
    if (initialPreferences) {
      setPreferences(prev => ({ ...prev, ...initialPreferences }));
    }
    
    if (showAIRecommendations) {
      initAIClient();
    }
  }, []);

  const initAIClient = () => {
    aiClient.current = new EvaAI({
      apiUrl: process.env.REACT_APP_AI_API_URL || 'https://ai.evia.ai',
      apiKey: 'demo_key',
      userId: 'booking_form_user',
      quantumEnhanced: true
    });
  };

  const handleInputChange = (
    category: keyof BookingPreferences,
    field: string,
    value: any
  ) => {
    setPreferences(prev => ({
      ...prev,
      [category]: {
        ...prev[category],
        [field]: value
      }
    }));
  };

  const handleNestedChange = (
    category: keyof BookingPreferences,
    subcategory: string,
    field: string,
    value: any
  ) => {
    setPreferences(prev => ({
      ...prev,
      [category]: {
        ...prev[category],
        [subcategory]: {
          ...(prev[category] as any)[subcategory],
          [field]: value
        }
      }
    }));
  };

  const handleArrayToggle = (
    category: keyof BookingPreferences,
    field: string,
    value: string
  ) => {
    setPreferences(prev => {
      const currentArray = (prev[category] as any)[field] || [];
      const newArray = currentArray.includes(value)
        ? currentArray.filter((item: string) => item !== value)
        : [...currentArray, value];
      
      return {
        ...prev,
        [category]: {
          ...prev[category],
          [field]: newArray
        }
      };
    });
  };

  const handleBooleanToggle = (
    category: keyof BookingPreferences,
    subcategory: string,
    field: string
  ) => {
    setPreferences(prev => ({
      ...prev,
      [category]: {
        ...prev[category],
        [subcategory]: {
          ...(prev[category] as any)[subcategory],
          [field]: !(prev[category] as any)[subcategory][field]
        }
      }
    }));
  };

  const getAISuggestions = async () => {
    if (!aiClient.current) return;
    
    try {
      const suggestions = await aiClient.current.getBookingSuggestions(preferences);
      setAiSuggestions(suggestions);
    } catch (error) {
      console.error('Failed to get AI suggestions:', error);
    }
  };

  const applyAISuggestion = (suggestion: any) => {
    setPreferences(prev => ({
      ...prev,
      ...suggestion.changes
    }));
  };

  const generateQuantumState = async () => {
    // This would generate quantum state visualization
    // For now, create mock state
    setQuantumState({
      qubits: 4,
      entanglement: true,
      superposition: true
    });
    setShowQuantumViz(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    try {
      await onSubmit(preferences);
    } catch (error) {
      console.error('Booking submission failed:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const renderStep = () => {
    switch (step) {
      case 1:
        return renderBasicInfo();
      case 2:
        return renderRoomPreferences();
      case 3:
        return renderAIOptions();
      case 4:
        return renderQuantumOptions();
      case 5:
        return renderReview();
      default:
        return renderBasicInfo();
    }
  };

  const renderBasicInfo = () => (
    <div className="form-step">
      <h3>Basic Information</h3>
      
      <div className="form-group">
        <label>Check-in Date</label>
        <input
          type="date"
          value={preferences.dates.checkIn}
          onChange={(e) => handleNestedChange('dates', 'dates', 'checkIn', e.target.value)}
          min={new Date().toISOString().split('T')[0]}
        />
      </div>
      
      <div className="form-group">
        <label>Check-out Date</label>
        <input
          type="date"
          value={preferences.dates.checkOut}
          onChange={(e) => handleNestedChange('dates', 'dates', 'checkOut', e.target.value)}
          min={preferences.dates.checkIn}
        />
      </div>
      
      <div className="toggle-group">
        <label className="toggle-label">
          <input
            type="checkbox"
            checked={preferences.dates.flexible}
            onChange={(e) => handleNestedChange('dates', 'dates', 'flexible', e.target.checked)}
          />
          <span className="toggle-slider"></span>
          <span className="toggle-text">Flexible Dates (Quantum Superposition)</span>
        </label>
        <div className="toggle-description">
          Allow AI to find optimal dates using quantum date superposition
        </div>
      </div>
      
      <div className="form-group">
        <label>Location</label>
        <input
          type="text"
          value={preferences.location.city}
          onChange={(e) => handleNestedChange('location', 'location', 'city', e.target.value)}
          placeholder="City"
        />
        <input
          type="text"
          value={preferences.location.country}
          onChange={(e) => handleNestedChange('location', 'location', 'country', e.target.value)}
          placeholder="Country"
          style={{ marginTop: '10px' }}
        />
      </div>
      
      <div className="toggle-group">
        <label className="toggle-label">
          <input
            type="checkbox"
            checked={preferences.location.quantumPortalRequired}
            onChange={(e) => handleNestedChange('location', 'location', 'quantumPortalRequired', e.target.checked)}
          />
          <span className="toggle-slider"></span>
          <span className="toggle-text">Require Quantum Portal Access</span>
        </label>
      </div>
      
      <div className="toggle-group">
        <label className="toggle-label">
          <input
            type="checkbox"
            checked={preferences.location.teleportationAccess}
            onChange={(e) => handleNestedChange('location', 'location', 'teleportationAccess', e.target.checked)}
          />
          <span className="toggle-slider"></span>
          <span className="toggle-text">Enable Teleportation Transport</span>
        </label>
      </div>
    </div>
  );

  const renderRoomPreferences = () => (
    <div className="form-step">
      <h3>Room & Budget</h3>
      
      <div className="form-group">
        <label>Budget Range</label>
        <div className="range-inputs">
          <input
            type="number"
            value={preferences.budget.min}
            onChange={(e) => handleNestedChange('budget', 'budget', 'min', parseInt(e.target.value) || 0)}
            placeholder="Min"
            min="0"
          />
          <span className="range-separator">to</span>
          <input
            type="number"
            value={preferences.budget.max}
            onChange={(e) => handleNestedChange('budget', 'budget', 'max', parseInt(e.target.value) || 0)}
            placeholder="Max"
            min={preferences.budget.min}
          />
          <select
            value={preferences.budget.currency}
            onChange={(e) => handleNestedChange('budget', 'budget', 'currency', e.target.value)}
          >
            <option value="USD">USD</option>
            <option value="EUR">EUR</option>
            <option value="GBP">GBP</option>
            <option value="JPY">JPY</option>
            <option value="ETH">ETH (Ethereum)</option>
            <option value="QTN">QTN (Quantum Token)</option>
          </select>
        </div>
      </div>
      
      <div className="toggle-group">
        <label className="toggle-label">
          <input
            type="checkbox"
            checked={preferences.budget.flexible}
            onChange={(e) => handleNestedChange('budget', 'budget', 'flexible', e.target.checked)}
          />
          <span className="toggle-slider"></span>
          <span className="toggle-text">Flexible Budget (Quantum Pricing)</span>
        </label>
        <div className="toggle-description">
          Allow quantum optimization for best price using superposition
        </div>
      </div>
      
      <div className="form-group">
        <label>Room Types</label>
        <div className="checkbox-grid">
          {Object.values(RoomType).map((roomType) => (
            <label key={roomType} className="checkbox-label">
              <input
                type="checkbox"
                checked={preferences.roomType.includes(roomType)}
                onChange={() => handleArrayToggle('roomType', 'roomType', roomType)}
              />
              <span className="checkbox-custom"></span>
              <span className="checkbox-text">{roomType.replace(/_/g, ' ')}</span>
            </label>
          ))}
        </div>
      </div>
      
      <div className="form-group">
        <label>Amenities</label>
        <div className="checkbox-grid">
          {[
            'Quantum Security',
            'AI Concierge',
            'AR/VR Setup',
            'IoT Integration',
            'Holographic Display',
            'Zero Gravity',
            'Neuro Adaptation',
            'Blockchain Verified'
          ].map((amenity) => (
            <label key={amenity} className="checkbox-label">
              <input
                type="checkbox"
                checked={preferences.amenities.includes(amenity)}
                onChange={() => handleArrayToggle('amenities', 'amenities', amenity)}
              />
              <span className="checkbox-custom"></span>
              <span className="checkbox-text">{amenity}</span>
            </label>
          ))}
        </div>
      </div>
    </div>
  );

  const renderAIOptions = () => (
    <div className="form-step">
      <h3>AI Personalization</h3>
      
      <div className="form-group">
        <label>Style Preference</label>
        <div className="style-buttons">
          {['modern', 'classic', 'futuristic', 'minimalist', 'luxury'].map((style) => (
            <button
              key={style}
              type="button"
              className={`style-button ${preferences.aiPreferences.style === style ? 'active' : ''}`}
              onClick={() => handleNestedChange('aiPreferences', 'aiPreferences', 'style', style)}
            >
              {style.charAt(0).toUpperCase() + style.slice(1)}
            </button>
          ))}
        </div>
      </div>
      
      <div className="form-group">
        <label>Mood/Vibe</label>
        <div className="mood-buttons">
          {['relaxing', 'energetic', 'romantic', 'business', 'adventure'].map((mood) => (
            <button
              key={mood}
              type="button"
              className={`mood-button ${preferences.aiPreferences.mood === mood ? 'active' : ''}`}
              onClick={() => handleNestedChange('aiPreferences', 'aiPreferences', 'mood', mood)}
            >
              {mood === 'relaxing' && '😌'}
              {mood === 'energetic' && '⚡'}
              {mood === 'romantic' && '❤️'}
              {mood === 'business' && '💼'}
              {mood === 'adventure' && '🧗'}
              <span>{mood.charAt(0).toUpperCase() + mood.slice(1)}</span>
            </button>
          ))}
        </div>
      </div>
      
      <div className="form-group">
        <label>Preferred Temperature</label>
        <div className="temperature-control">
          <input
            type="range"
            min="16"
            max="28"
            value={preferences.aiPreferences.temperature}
            onChange={(e) => handleNestedChange('aiPreferences', 'aiPreferences', 'temperature', parseInt(e.target.value))}
          />
          <div className="temperature-value">
            {preferences.aiPreferences.temperature}°C
            <span className="temperature-feel">
              {preferences.aiPreferences.temperature < 20 ? ' Cool' : 
               preferences.aiPreferences.temperature < 24 ? ' Comfortable' : ' Warm'}
            </span>
          </div>
        </div>
      </div>
      
      <div className="form-group">
        <label>Lighting Preference</label>
        <div className="lighting-buttons">
          {['bright', 'dim', 'dynamic', 'natural'].map((lighting) => (
            <button
              key={lighting}
              type="button"
              className={`lighting-button ${preferences.aiPreferences.lighting === lighting ? 'active' : ''}`}
              onClick={() => handleNestedChange('aiPreferences', 'aiPreferences', 'lighting', lighting)}
            >
              {lighting === 'bright' && '💡'}
              {lighting === 'dim' && '🌙'}
              {lighting === 'dynamic' && '🌈'}
              {lighting === 'natural' && '☀️'}
              <span>{lighting.charAt(0).toUpperCase() + lighting.slice(1)}</span>
            </button>
          ))}
        </div>
      </div>
      
      {showAIRecommendations && (
        <div className="ai-suggestions">
          <button
            type="button"
            className="btn-ai-suggest"
            onClick={getAISuggestions}
          >
            🤖 Get AI Suggestions
          </button>
          
          {aiSuggestions.length > 0 && (
            <div className="suggestions-list">
              <h4>AI Suggestions</h4>
              {aiSuggestions.map((suggestion, index) => (
                <div key={index} className="suggestion-item">
                  <div className="suggestion-content">
                    <div className="suggestion-title">{suggestion.title}</div>
                    <div className="suggestion-desc">{suggestion.description}</div>
                    <div className="suggestion-confidence">
                      Confidence: {Math.round(suggestion.confidence * 100)}%
                    </div>
                  </div>
                  <button
                    type="button"
                    className="btn-apply-suggestion"
                    onClick={() => applyAISuggestion(suggestion)}
                  >
                    Apply
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );

  const renderQuantumOptions = () => (
    <div className="form-step">
      <h3>Quantum Enhancements</h3>
      
      <div className="quantum-features">
        <div className="quantum-feature">
          <div className="feature-header">
            <span className="feature-icon">⚛️</span>
            <span className="feature-title">Quantum Security</span>
            <label className="feature-toggle">
              <input
                type="checkbox"
                checked={preferences.specialRequirements.quantumSecurity}
                onChange={() => handleBooleanToggle('specialRequirements', 'specialRequirements', 'quantumSecurity')}
              />
              <span className="toggle-slider"></span>
            </label>
          </div>
          <div className="feature-description">
            Quantum encryption for your booking and personal data
          </div>
        </div>
        
        <div className="quantum-feature">
          <div className="feature-header">
            <span className="feature-icon">🤖</span>
            <span className="feature-title">AI Concierge</span>
            <label className="feature-toggle">
              <input
                type="checkbox"
                checked={preferences.specialRequirements.aiConcierge}
                onChange={() => handleBooleanToggle('specialRequirements', 'specialRequirements', 'aiConcierge')}
              />
              <span className="toggle-slider"></span>
            </label>
          </div>
          <div className="feature-description">
            24/7 AI assistant for your entire stay
          </div>
        </div>
        
        <div className="quantum-feature">
          <div className="feature-header">
            <span className="feature-icon">👓</span>
            <span className="feature-title">AR/VR Setup</span>
            <label className="feature-toggle">
              <input
                type="checkbox"
                checked={preferences.specialRequirements.arVrSetup}
                onChange={() => handleBooleanToggle('specialRequirements', 'specialRequirements', 'arVrSetup')}
              />
              <span className="toggle-slider"></span>
            </label>
          </div>
          <div className="feature-description">
            Advanced augmented and virtual reality experiences
          </div>
        </div>
        
        <div className="quantum-feature">
          <div className="feature-header">
            <span className="feature-icon">📱</span>
            <span className="feature-title">IoT Integration</span>
            <label className="feature-toggle">
              <input
                type="checkbox"
                checked={preferences.specialRequirements.iotIntegration}
                onChange={() => handleBooleanToggle('specialRequirements', 'specialRequirements', 'iotIntegration')}
              />
              <span className="toggle-slider"></span>
            </label>
          </div>
          <div className="feature-description">
            Connect all your devices to the room's IoT network
          </div>
        </div>
        
        <div className="quantum-feature">
          <div className="feature-header">
            <span className="feature-icon">🔗</span>
            <span className="feature-title">Blockchain Verification</span>
            <label className="feature-toggle">
              <input
                type="checkbox"
                checked={preferences.specialRequirements.blockchainVerification}
                onChange={() => handleBooleanToggle('specialRequirements', 'specialRequirements', 'blockchainVerification')}
              />
              <span className="toggle-slider"></span>
            </label>
          </div>
          <div className="feature-description">
            Immutable verification of your booking on blockchain
          </div>
        </div>
        
        <div className="quantum-feature">
          <div className="feature-header">
            <span className="feature-icon">🖼️</span>
            <span className="feature-title">NFT Collectible</span>
            <label className="feature-toggle">
              <input
                type="checkbox"
                checked={preferences.specialRequirements.nftCollectible}
                onChange={() => handleBooleanToggle('specialRequirements', 'specialRequirements', 'nftCollectible')}
              />
              <span className="toggle-slider"></span>
            </label>
          </div>
          <div className="feature-description">
            Receive unique NFT as proof of your quantum booking
          </div>
        </div>
        
        <div className="quantum-feature">
          <div className="feature-header">
            <span className="feature-icon">🚀</span>
            <span className="feature-title">Transport Arrangement</span>
            <label className="feature-toggle">
              <input
                type="checkbox"
                checked={preferences.specialRequirements.transportArrangement}
                onChange={() => handleBooleanToggle('specialRequirements', 'specialRequirements', 'transportArrangement')}
              />
              <span className="toggle-slider"></span>
            </label>
          </div>
          <div className="feature-description">
            AI-arranged transport, including quantum teleportation
          </div>
        </div>
      </div>
      
      {showQuantumOptions && (
        <div className="quantum-visualization-section">
          <button
            type="button"
            className="btn-quantum-viz"
            onClick={generateQuantumState}
          >
            ⚛️ Generate Quantum State
          </button>
          
          {showQuantumViz && quantumState && (
            <div className="quantum-viz-container">
              <QuantumVisualizer state={quantumState} width={400} height={200} />
              
              {preferences.specialRequirements.transportArrangement && (
                <div className="teleportation-section">
                  <QuantumTeleportationVisualizer
                    source="Your Location"
                    destination="Hotel"
                    onComplete={() => console.log('Teleportation ready')}
                  />
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );

  const renderReview = () => (
    <div className="form-step">
      <h3>Review Your Quantum Booking</h3>
      
      <div className="review-summary">
        <div className="summary-section">
          <h4>📅 Dates</h4>
          <div className="summary-content">
            <div>Check-in: {preferences.dates.checkIn}</div>
            <div>Check-out: {preferences.dates.checkOut}</div>
            <div>Flexible: {preferences.dates.flexible ? 'Yes (Quantum)' : 'No'}</div>
          </div>
        </div>
        
        <div className="summary-section">
          <h4>💰 Budget</h4>
          <div className="summary-content">
            <div>Range: {preferences.budget.min} - {preferences.budget.max} {preferences.budget.currency}</div>
            <div>Flexible Pricing: {preferences.budget.flexible ? 'Yes (Quantum)' : 'No'}</div>
          </div>
        </div>
        
        <div className="summary-section">
          <h4>🏨 Room Preferences</h4>
          <div className="summary-content">
            <div>Room Types: {preferences.roomType.join(', ')}</div>
            <div>Amenities: {preferences.amenities.slice(0, 3).join(', ')}...</div>
          </div>
        </div>
        
        <div className="summary-section">
          <h4>🤖 AI Personalization</h4>
          <div className="summary-content">
            <div>Style: {preferences.aiPreferences.style}</div>
            <div>Mood: {preferences.aiPreferences.mood}</div>
            <div>Temperature: {preferences.aiPreferences.temperature}°C</div>
            <div>Lighting: {preferences.aiPreferences.lighting}</div>
          </div>
        </div>
        
        <div className="summary-section">
          <h4>⚛️ Quantum Features</h4>
          <div className="summary-content">
            {Object.entries(preferences.specialRequirements)
              .filter(([_, value]) => value)
              .map(([key]) => (
                <div key={key}>{key.replace(/([A-Z])/g, ' $1').trim()}</div>
              ))
            }
            {Object.values(preferences.specialRequirements).filter(v => v).length === 0 && (
              <div>No quantum features selected</div>
            )}
          </div>
        </div>
        
        <div className="quantum-preview">
          <h4>Quantum State Preview</h4>
          <div className="quantum-state-summary">
            <div className="quantum-state-item">
              <span className="state-label">Superposition:</span>
              <span className="state-value">
                {preferences.dates.flexible || preferences.budget.flexible ? 'Active' : 'Inactive'}
              </span>
            </div>
            <div className="quantum-state-item">
              <span className="state-label">Entanglement:</span>
              <span className="state-value">
                {preferences.specialRequirements.quantumSecurity ? 'Secure' : 'Standard'}
              </span>
            </div>
            <div className="quantum-state-item">
              <span className="state-label">Teleportation:</span>
              <span className="state-value">
                {preferences.specialRequirements.transportArrangement ? 'Enabled' : 'Disabled'}
              </span>
            </div>
          </div>
        </div>
      </div>
      
      <div className="final-warning">
        <div className="warning-icon">⚠️</div>
        <div className="warning-text">
          Your booking will use quantum computation, AI optimization, and blockchain verification.
          This creates an immutable, personalized quantum experience.
        </div>
      </div>
    </div>
  );

  const totalSteps = 5;

  return (
    <div className={`booking-form ${compact ? 'compact' : ''}`}>
      <form onSubmit={handleSubmit}>
        {/* Step Indicator */}
        <div className="step-indicator">
          {Array.from({ length: totalSteps }, (_, i) => i + 1).map((stepNum) => (
            <div
              key={stepNum}
              className={`step-dot ${step === stepNum ? 'active' : ''} ${step > stepNum ? 'completed' : ''}`}
              onClick={() => setStep(stepNum)}
            >
              {step > stepNum ? '✓' : stepNum}
            </div>
          ))}
          <div className="step-line"></div>
        </div>
        
        {/* Form Steps */}
        <div className="form-steps-container">
          {renderStep()}
        </div>
        
        {/* Navigation Buttons */}
        <div className="form-navigation">
          {step > 1 && (
            <button
              type="button"
              className="btn-prev"
              onClick={() => setStep(step - 1)}
              disabled={isSubmitting}
            >
              ← Previous
            </button>
          )}
          
          {step < totalSteps ? (
            <button
              type="button"
              className="btn-next"
              onClick={() => setStep(step + 1)}
            >
              Next →
            </button>
          ) : (
            <button
              type="submit"
              className="btn-submit"
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <>
                  <div className="submit-spinner"></div>
                  Creating Quantum Booking...
                </>
              ) : (
                '⚡ Create Quantum Booking'
              )}
            </button>
          )}
          
          <button
            type="button"
            className="btn-cancel"
            onClick={onCancel}
            disabled={isSubmitting}
          >
            Cancel
          </button>
        </div>
      </form>

      <style jsx>{`
        .booking-form {
          background: linear-gradient(135deg, #1a1a2a 0%, #2a2a3a 100%);
          border-radius: 20px;
          padding: 30px;
          border: 1px solid rgba(255, 255, 255, 0.1);
          box-shadow: 0 0 40px rgba(0, 212, 255, 0.1);
        }

        .booking-form.compact {
          padding: 20px;
        }

        .step-indicator {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 30px;
          position: relative;
        }

        .step-indicator::before {
          content: '';
          position: absolute;
          top: 50%;
          left: 0;
          right: 0;
          height: 2px;
          background: rgba(255, 255, 255, 0.1);
          z-index: 1;
        }

        .step-dot {
          width: 40px;
          height: 40px;
          border-radius: 50%;
          background: rgba(255, 255, 255, 0.1);
          display: flex;
          align-items: center;
          justify-content: center;
          color: rgba(255, 255, 255, 0.5);
          font-weight: bold;
          cursor: pointer;
          transition: all 0.3s ease;
          position: relative;
          z-index: 2;
          border: 2px solid transparent;
        }

        .step-dot.active {
          background: linear-gradient(135deg, #00d4ff, #7b00ff);
          color: white;
          border-color: #00ffaa;
          box-shadow: 0 0 20px rgba(0, 212, 255, 0.5);
        }

        .step-dot.completed {
          background: #00ffaa;
          color: black;
        }

        .form-steps-container {
          min-height: 400px;
        }

        .form-step {
          animation: fadeIn 0.3s ease;
        }

        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }

        .form-step h3 {
          color: white;
          margin-bottom: 25px;
          font-size: 1.4rem;
          border-bottom: 2px solid #00d4ff;
          padding-bottom: 10px;
        }

        .form-group {
          margin-bottom: 25px;
        }

        .form-group label {
          display: block;
          color: white;
          margin-bottom: 8px;
          font-weight: bold;
        }

        .form-group input,
        .form-group select {
          width: 100%;
          padding: 12px 15px;
          background: rgba(255, 255, 255, 0.05);
          border: 1px solid rgba(255, 255, 255, 0.2);
          border-radius: 8px;
          color: white;
          font-size: 1rem;
          transition: all 0.3s ease;
        }

        .form-group input:focus,
        .form-group select:focus {
          outline: none;
          border-color: #00d4ff;
          box-shadow: 0 0 10px rgba(0, 212, 255, 0.3);
        }

        .range-inputs {
          display: flex;
          gap: 10px;
          align-items: center;
        }

        .range-inputs input {
          flex: 1;
        }

        .range-inputs select {
          width: 100px;
        }

        .range-separator {
          color: rgba(255, 255, 255, 0.5);
        }

        .toggle-group {
          margin-bottom: 20px;
        }

        .toggle-label {
          display: flex;
          align-items: center;
          gap: 15px;
          cursor: pointer;
          color: white;
        }

        .toggle-label input {
          display: none;
        }

        .toggle-slider {
          width: 50px;
          height: 26px;
          background: rgba(255, 255, 255, 0.1);
          border-radius: 13px;
          position: relative;
          transition: all 0.3s ease;
        }

        .toggle-slider::before {
          content: '';
          position: absolute;
          width: 20px;
          height: 20px;
          background: rgba(255, 255, 255, 0.3);
          border-radius: 50%;
          top: 3px;
          left: 3px;
          transition: all 0.3s ease;
        }

        .toggle-label input:checked + .toggle-slider {
          background: linear-gradient(135deg, #00ffaa, #00d4ff);
        }

        .toggle-label input:checked + .toggle-slider::before {
          transform: translateX(24px);
          background: white;
        }

        .toggle-text {
          flex: 1;
          font-weight: bold;
        }

        .toggle-description {
          color: rgba(255, 255, 255, 0.7);
          font-size: 0.9rem;
          margin-top: 5px;
          margin-left: 65px;
        }

        .checkbox-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
          gap: 10px;
          margin-top: 10px;
        }

        .checkbox-label {
          display: flex;
          align-items: center;
          gap: 10px;
          cursor: pointer;
          padding: 8px 12px;
          background: rgba(255, 255, 255, 0.05);
          border-radius: 8px;
          transition: all 0.3s ease;
        }

        .checkbox-label:hover {
          background: rgba(0, 212, 255, 0.1);
        }

        .checkbox-label input {
          display: none;
        }

        .checkbox-custom {
          width: 20px;
          height: 20px;
          border: 2px solid rgba(255, 255, 255, 0.3);
          border-radius: 4px;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: all 0.3s ease;
        }

        .checkbox-label input:checked + .checkbox-custom {
          background: #00ffaa;
          border-color: #00ffaa;
        }

        .checkbox-label input:checked + .checkbox-custom::after {
          content: '✓';
          color: black;
          font-weight: bold;
        }

        .checkbox-text {
          color: white;
          flex: 1;
        }

        .style-buttons,
        .mood-buttons,
        .lighting-buttons {
          display: flex;
          flex-wrap: wrap;
          gap: 10px;
          margin-top: 10px;
        }

        .style-button,
        .mood-button,
        .lighting-button {
          flex: 1;
          min-width: 120px;
          padding: 12px 15px;
          background: rgba(255, 255, 255, 0.05);
          border: 1px solid rgba(255, 255, 255, 0.2);
          border-radius: 8px;
          color: white;
          cursor: pointer;
          transition: all 0.3s ease;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
        }

        .style-button:hover,
        .mood-button:hover,
        .lighting-button:hover {
          border-color: #00d4ff;
          background: rgba(0, 212, 255, 0.1);
        }

        .style-button.active,
        .mood-button.active,
        .lighting-button.active {
          background: linear-gradient(135deg, #00d4ff, #7b00ff);
          border-color: #00ffaa;
          box-shadow: 0 0 15px rgba(0, 212, 255, 0.3);
        }

        .temperature-control {
          margin-top: 15px;
        }

        .temperature-control input[type="range"] {
          width: 100%;
          height: 8px;
          background: linear-gradient(90deg, #00d4ff, #ff00d4);
          border-radius: 4px;
          outline: none;
          -webkit-appearance: none;
        }

        .temperature-control input[type="range"]::-webkit-slider-thumb {
          width: 24px;
          height: 24px;
          background: white;
          border-radius: 50%;
          cursor: pointer;
          box-shadow: 0 0 10px rgba(0, 212, 255, 0.8);
          -webkit-appearance: none;
        }

        .temperature-value {
          text-align: center;
          color: white;
          font-size: 1.2rem;
          font-weight: bold;
          margin-top: 10px;
        }

        .temperature-feel {
          display: block;
          font-size: 0.9rem;
          color: rgba(255, 255, 255, 0.7);
          font-weight: normal;
        }

        .ai-suggestions {
          margin-top: 30px;
          padding: 20px;
          background: rgba(255, 0, 212, 0.05);
          border-radius: 12px;
          border: 1px solid rgba(255, 0, 212, 0.2);
        }

        .btn-ai-suggest {
          width: 100%;
          padding: 15px;
          background: linear-gradient(135deg, #ff00d4, #7b00ff);
          color: white;
          border: none;
          border-radius: 8px;
          font-weight: bold;
          cursor: pointer;
          transition: all 0.3s ease;
        }

        .btn-ai-suggest:hover {
          transform: translateY(-2px);
          box-shadow: 0 0 20px rgba(255, 0, 212, 0.4);
        }

        .suggestions-list {
          margin-top: 20px;
          animation: fadeIn 0.3s ease;
        }

        .suggestions-list h4 {
          color: #ff00d4;
          margin-bottom: 15px;
        }

        .suggestion-item {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 15px;
          background: rgba(255, 255, 255, 0.05);
          border-radius: 8px;
          margin-bottom: 10px;
        }

        .suggestion-content {
          flex: 1;
        }

        .suggestion-title {
          color: white;
          font-weight: bold;
          margin-bottom: 5px;
        }

        .suggestion-desc {
          color: rgba(255, 255, 255, 0.7);
          font-size: 0.9rem;
          margin-bottom: 5px;
        }

        .suggestion-confidence {
          color: #00ffaa;
          font-size: 0.8rem;
        }

        .btn-apply-suggestion {
          padding: 8px 15px;
          background: rgba(0, 255, 170, 0.2);
          color: #00ffaa;
          border: 1px solid #00ffaa;
          border-radius: 6px;
          cursor: pointer;
          transition: all 0.3s ease;
        }

        .btn-apply-suggestion:hover {
          background: rgba(0, 255, 170, 0.3);
        }

        .quantum-features {
          display: grid;
          gap: 15px;
          margin-top: 20px;
        }

        .quantum-feature {
          padding: 15px;
          background: rgba(255, 255, 255, 0.05);
          border-radius: 10px;
          border: 1px solid rgba(255, 255, 255, 0.1);
          transition: all 0.3s ease;
        }

        .quantum-feature:hover {
          border-color: #00d4ff;
          background: rgba(0, 212, 255, 0.05);
        }

        .feature-header {
          display: flex;
          align-items: center;
          gap: 15px;
          margin-bottom: 10px;
        }

        .feature-icon {
          font-size: 1.5rem;
        }

        .feature-title {
          flex: 1;
          color: white;
          font-weight: bold;
          font-size: 1.1rem;
        }

        .feature-toggle {
          position: relative;
          width: 50px;
          height: 26px;
        }

        .feature-toggle input {
          display: none;
        }

        .feature-toggle .toggle-slider {
          width: 100%;
          height: 100%;
        }

        .feature-description {
          color: rgba(255, 255, 255, 0.7);
          font-size: 0.9rem;
          margin-left: 45px;
        }

        .quantum-visualization-section {
          margin-top: 30px;
          padding: 20px;
          background: rgba(123, 0, 255, 0.05);
          border-radius: 12px;
          border: 1px solid rgba(123, 0, 255, 0.2);
        }

        .btn-quantum-viz {
          width: 100%;
          padding: 15px;
          background: linear-gradient(135deg, #7b00ff, #00d4ff);
          color: white;
          border: none;
          border-radius: 8px;
          font-weight: bold;
          cursor: pointer;
          transition: all 0.3s ease;
        }

        .btn-quantum-viz:hover {
          transform: translateY(-2px);
          box-shadow: 0 0 20px rgba(123, 0, 255, 0.4);
        }

        .quantum-viz-container {
          margin-top: 20px;
          animation: fadeIn 0.3s ease;
        }

        .teleportation-section {
          margin-top: 20px;
        }

        .review-summary {
          display: grid;
          gap: 20px;
          margin-top: 20px;
        }

        .summary-section {
          padding: 20px;
          background: rgba(255, 255, 255, 0.05);
          border-radius: 12px;
          border: 1px solid rgba(255, 255, 255, 0.1);
        }

        .summary-section h4 {
          color: white;
          margin-bottom: 15px;
          display: flex;
          align-items: center;
          gap: 10px;
        }

        .summary-content {
          color: rgba(255, 255, 255, 0.8);
          line-height: 1.8;
        }

        .quantum-preview {
          padding: 20px;
          background: linear-gradient(135deg, rgba(123, 0, 255, 0.1), rgba(0, 212, 255, 0.1));
          border-radius: 12px;
          border: 1px solid #7b00ff;
        }

        .quantum-preview h4 {
          color: #7b00ff;
          margin-bottom: 15px;
        }

        .quantum-state-summary {
          display: grid;
          gap: 10px;
        }

        .quantum-state-item {
          display: flex;
          justify-content: space-between;
          padding: 10px 15px;
          background: rgba(0, 0, 0, 0.3);
          border-radius: 8px;
        }

        .state-label {
          color: rgba(255, 255, 255, 0.7);
        }

        .state-value {
          color: #00ffaa;
          font-weight: bold;
        }

        .final-warning {
          display: flex;
          gap: 15px;
          padding: 20px;
          background: rgba(255, 170, 0, 0.1);
          border-radius: 12px;
          border: 1px solid rgba(255, 170, 0, 0.3);
          margin-top: 30px;
        }

        .warning-icon {
          font-size: 2rem;
          color: #ffaa00;
        }

        .warning-text {
          flex: 1;
          color: rgba(255, 255, 255, 0.9);
          line-height: 1.6;
        }

        .form-navigation {
          display: flex;
          gap: 15px;
          margin-top: 30px;
          padding-top: 20px;
          border-top: 1px solid rgba(255, 255, 255, 0.1);
        }

        .form-navigation button {
          padding: 12px 25px;
          border: none;
          border-radius: 8px;
          font-weight: bold;
          cursor: pointer;
          transition: all 0.3s ease;
        }

        .btn-prev {
          background: rgba(255, 255, 255, 0.1);
          color: white;
        }

        .btn-prev:hover:not(:disabled) {
          background: rgba(255, 255, 255, 0.2);
        }

        .btn-next {
          flex: 1;
          background: linear-gradient(135deg, #00d4ff, #7b00ff);
          color: white;
        }

        .btn-next:hover {
          transform: translateY(-2px);
          box-shadow: 0 0 20px rgba(0, 212, 255, 0.3);
        }

        .btn-submit {
          flex: 2;
          background: linear-gradient(135deg, #00ffaa, #00d4ff);
          color: black;
          font-weight: bold;
          font-size: 1.1rem;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 10px;
        }

        .btn-submit:hover:not(:disabled) {
          transform: translateY(-2px);
          box-shadow: 0 0 30px rgba(0, 255, 170, 0.4);
        }

        .submit-spinner {
          width: 20px;
          height: 20px;
          border: 3px solid rgba(255, 255, 255, 0.3);
          border-top: 3px solid black;
          border-radius: 50%;
          animation: spin 1s linear infinite;
        }

        .btn-cancel {
          background: rgba(255, 77, 77, 0.2);
          color: #ff4d4d;
          border: 1px solid #ff4d4d;
        }

        .btn-cancel:hover:not(:disabled) {
          background: rgba(255, 77, 77, 0.3);
        }

        button:disabled {
          opacity: 0.5;
          cursor: not-allowed;
          transform: none !important;
          box-shadow: none !important;
        }

        @media (max-width: 768px) {
          .booking-form {
            padding: 20px;
          }

          .checkbox-grid {
            grid-template-columns: 1fr;
          }

          .style-buttons,
          .mood-buttons,
          .lighting-buttons {
            flex-direction: column;
          }

          .form-navigation {
            flex-direction: column;
          }

          .quantum-features {
            grid-template-columns: 1fr;
          }
        }

        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
};