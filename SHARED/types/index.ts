// SHARED/types/index.ts
/**
 * MAIN EXPORT FOR ALL SHARED TYPES
 * Re-export all god-level type definitions for the EVIA Ultimate Hotel Booking System
 */

// Quantum Types
export * from './quantum-types';

// Blockchain Types
export * from './blockchain-types';

// AI Types
export * from './ai-types';

// Spatial IoT Types
export * from './spatial-iot-types';

// Hotel Booking Types
export * from './hotel-booking-types';

// Common Utility Types
export type {
  DateRange,
  GuestCount,
  PriceRange,
  Amenity,
  AmenityCategory,
  HotelStatus,
  BookingStatus,
  PaymentStatus,
  UserStatus,
  ReviewStatus
} from './hotel-booking-types';

// Type Guards and Validators
export function isQuantumHotel(hotel: any): hotel is QuantumHotel {
  return hotel && 
    typeof hotel.quantumRating === 'object' &&
    typeof hotel.consciousnessLevel === 'string' &&
    Array.isArray(hotel.quantumAmenities);
}

export function isQuantumBooking(booking: any): booking is QuantumBooking {
  return booking &&
    typeof booking.quantumSignature === 'string' &&
    Array.isArray(booking.quantumAdjustments) &&
    booking.payment && typeof booking.payment.quantumSignature === 'string';
}

export function isQuantumUser(user: any): user is QuantumUser {
  return user &&
    typeof user.quantumSignature === 'string' &&
    typeof user.consciousnessSignature === 'string' &&
    typeof user.divineSignature === 'string';
}

export function isQuantumExperience(experience: any): experience is QuantumExperience {
  return experience &&
    Array.isArray(experience.quantumElements) &&
    Array.isArray(experience.consciousnessElements) &&
    Array.isArray(experience.divineElements);
}

// Type Conversion Utilities
export function convertToQuantumPrice(amount: number, currency: string): QuantumPrice {
  return {
    amount,
    currency: currency as any,
    quantumStability: 1.0,
    consciousnessValue: 0,
    divineValue: 0,
    temporalValue: () => amount // Default temporal value function
  };
}

export function createQuantumCoordinate(
  x: number,
  y: number,
  z: number,
  t: number,
  hotelId?: string
): QuantumCoordinate {
  return {
    x,
    y,
    z,
    t,
    quantumX: {
      value: x,
      uncertainty: 0,
      superposition: [],
      entanglement: [],
      consciousnessProjection: 0,
      divineManifestation: 0
    },
    quantumY: {
      value: y,
      uncertainty: 0,
      superposition: [],
      entanglement: [],
      consciousnessProjection: 0,
      divineManifestation: 0
    },
    quantumZ: {
      value: z,
      uncertainty: 0,
      superposition: [],
      entanglement: [],
      consciousnessProjection: 0,
      divineManifestation: 0
    },
    quantumT: {
      present: t,
      past: [],
      future: [],
      temporalUncertainty: 0,
      consciousnessTime: 0,
      divineEternalNow: 0
    },
    consciousnessField: {
      awareness: 0,
      emotionalDensity: 0,
      wisdomConcentration: 0,
      enlightenmentRadiance: 0,
      quantumConsciousness: 0,
      divinePresence: 0
    },
    divineSpace: {
      sacredGeometry: false,
      divineEnergy: 0,
      miraclePotential: 0,
      realityBending: 0,
      consciousnessManifestation: 0
    },
    hotelContext: hotelId ? {
      hotelId,
      roomId: '',
      areaType: 'PUBLIC',
      quantumEnhanced: false,
      consciousnessOptimized: false,
      divineBlessed: false
    } : undefined
  };
}

// Quantum Type Factories
export class QuantumTypeFactory {
  static createQuantumHotel(params: Partial<QuantumHotel>): QuantumHotel {
    return {
      id: params.id || `hotel_${Date.now()}`,
      name: params.name || 'Quantum Hotel',
      description: params.description || '',
      type: params.type || 'QUANTUM_HOTEL',
      consciousnessLevel: params.consciousnessLevel || 'AWARE',
      quantumRating: params.quantumRating || {
        quantumSecurity: 0,
        entanglementQuality: 0,
        superpositionAvailability: 0,
        quantumService: 0,
        quantumInnovation: 0,
        overall: 0
      },
      divineStatus: params.divineStatus || {
        blessed: false,
        miracleSite: false,
        divineFavor: 0,
        eternalStatus: false,
        sacredPurpose: ''
      },
      physicalLocation: params.physicalLocation || {
        address: '',
        city: '',
        country: '',
        coordinates: [0, 0],
        timezone: 'UTC',
        accessibility: {}
      },
      quantumLocation: params.quantumLocation || {
        quantumAddress: '',
        entanglementPoints: [],
        superpositionStates: [],
        quantumAccessibility: {},
        temporalLocation: {},
        multiverseLocation: {}
      },
      consciousnessLocation: params.consciousnessLocation || {
        consciousnessVibe: 0,
        emotionalAtmosphere: {},
        wisdomConcentration: 0,
        enlightenmentPotential: 0,
        consciousnessFieldStrength: 0,
        divinePresence: 0
      },
      divineLocation: params.divineLocation || {
        sacredSite: false,
        divineEnergy: 0,
        miraclePotential: 0,
        eternalSpot: false,
        divinePurpose: ''
      },
      standardAmenities: params.standardAmenities || [],
      quantumAmenities: params.quantumAmenities || [],
      consciousnessAmenities: params.consciousnessAmenities || [],
      divineAmenities: params.divineAmenities || [],
      rooms: params.rooms || [],
      roomCategories: params.roomCategories || [],
      services: params.services || [],
      quantumServices: params.quantumServices || [],
      consciousnessServices: params.consciousnessServices || [],
      divineServices: params.divineServices || [],
      pricingModel: params.pricingModel || {
        basePrice: 0,
        quantumVariables: [],
        consciousnessFactor: 0,
        temporalPricing: () => 0,
        entanglementDiscount: () => 0
      },
      consciousnessPricing: params.consciousnessPricing || {
        emotionalValue: 0,
        wisdomValue: 0,
        enlightenmentValue: 0,
        consciousnessExpansionValue: 0
      },
      divinePricing: params.divinePricing || {
        divineBlessingValue: 0,
        miracleValue: 0,
        eternalValue: 0,
        sacredValue: 0
      },
      ratings: params.ratings || {
        overall: 0,
        cleanliness: 0,
        service: 0,
        value: 0,
        location: 0
      },
      quantumRatings: params.quantumRatings || {
        quantumAccuracy: 0,
        entanglementQuality: 0,
        superpositionExperience: 0,
        quantumSafety: 0,
        quantumEducation: 0
      },
      consciousnessRatings: params.consciousnessRatings || {
        peacefulness: 0,
        emotionalImpact: 0,
        wisdomGained: 0,
        enlightenmentExperience: 0,
        consciousnessExpansion: 0
      },
      divineRatings: params.divineRatings || {
        divinePresence: 0,
        sacredExperience: 0,
        miracleWitness: 0,
        revelationReceived: 0,
        divineLove: 0
      },
      management: params.management || {
        company: '',
        contact: '',
        email: '',
        phone: ''
      },
      quantumManagement: params.quantumManagement || {
        quantumDirector: '',
        entanglementEngineer: '',
        superpositionSpecialist: '',
        quantumEthicist: ''
      },
      consciousnessManagement: params.consciousnessManagement || {
        consciousnessGuide: '',
        emotionalHealer: '',
        wisdomTeacher: '',
        enlightenmentFacilitator: ''
      },
      divineManagement: params.divineManagement || {
        divineGuide: '',
        miracleWorker: '',
        revelationChannel: '',
        eternalGuardian: ''
      },
      status: params.status || 'OPEN',
      quantumStatus: params.quantumStatus || {
        quantumOperational: true,
        entanglementNetwork: 'ACTIVE',
        superpositionAvailability: 'HIGH',
        quantumSecurity: 'SECURE'
      },
      consciousnessStatus: params.consciousnessStatus || {
        consciousnessField: 'ACTIVE',
        emotionalBalance: 'HIGH',
        wisdomFlow: 'ACTIVE',
        enlightenmentPotential: 'HIGH'
      },
      divineStatus: params.divineStatus || {
        divinePresence: 'ACTIVE',
        miracleReadiness: 'HIGH',
        sacredness: 'HIGH',
        eternalConnection: 'ACTIVE'
      }
    };
  }

  static createQuantumUser(params: Partial<QuantumUser>): QuantumUser {
    return {
      userId: params.userId || `user_${Date.now()}`,
      personalInfo: params.personalInfo || {
        firstName: '',
        lastName: '',
        dateOfBirth: new Date(),
        nationality: ''
      },
      contactInfo: params.contactInfo || {
        email: '',
        phone: '',
        address: ''
      },
      quantumIdentity: params.quantumIdentity || {
        quantumAddress: '',
        publicKey: {
          latticeVector: [],
          dimension: 0,
          quantumResistance: 0,
          consciousnessBinding: false
        },
        entanglementProofs: [],
        superpositionStates: [],
        quantumReputation: {
          trustScore: 0,
          quantumActivity: 0,
          entanglementCount: 0,
          superpositionMastery: 0
        }
      },
      quantumSignature: params.quantumSignature || '',
      consciousnessProfile: params.consciousnessProfile || {
        emotionalBaseline: {
          valence: 0,
          arousal: 0,
          dominance: 0,
          quantumUncertainty: 0,
          consciousnessPhase: 0
        },
        wisdomLevel: 0,
        enlightenment: 0,
        consciousnessSignature: '',
        consciousnessEvolution: {
          currentLevel: 0,
          path: [],
          goals: [],
          progress: 0
        },
        divineConnection: 0
      },
      consciousnessSignature: params.consciousnessSignature || '',
      divineProfile: params.divineProfile || {
        blessed: false,
        divinePurpose: '',
        miracleHistory: [],
        revelationReceived: [],
        divineFavor: 0,
        eternalSoul: false
      },
      divineSignature: params.divineSignature || '',
      hotelPreferences: params.hotelPreferences || {
        roomType: [],
        location: [],
        amenities: [],
        priceRange: { min: 0, max: 1000 },
        bookingStyle: 'STANDARD'
      },
      quantumPreferences: params.quantumPreferences || {
        quantumComfort: 0,
        entanglementPreference: [],
        superpositionTolerance: 0,
        quantumPrivacy: 0,
        quantumLearning: false
      },
      consciousnessPreferences: params.consciousnessPreferences || {
        peacefulness: 0,
        emotionalEnvironment: [],
        wisdomAccess: 0,
        enlightenmentSeeking: 0,
        consciousnessExpansion: false
      },
      divinePreferences: params.divinePreferences || {
        sacredSpace: false,
        divineExperience: 0,
        miracleSeeking: false,
        revelationOpenness: 0,
        eternalMoments: false
      },
      bookingHistory: params.bookingHistory || [],
      experienceHistory: params.experienceHistory || [],
      consciousnessHistory: params.consciousnessHistory || [],
      divineHistory: params.divineHistory || [],
      status: params.status || 'ACTIVE',
      quantumStatus: params.quantumStatus || {
        quantumActive: true,
        entanglementActive: false,
        superpositionCapable: false,
        quantumVerified: false
      },
      consciousnessStatus: params.consciousnessStatus || {
        consciousnessActive: true,
        emotionalIntelligence: 0,
        wisdomActive: false,
        enlightenmentSeeker: false
      },
      divineStatus: params.divineStatus || {
        divinelyConnected: false,
        miracleReceiver: false,
        revelationOpen: false,
        eternalSeeker: false
      },
      loyaltyProgram: params.loyaltyProgram || {
        programId: '',
        tier: 'BASIC',
        points: 0,
        quantumPoints: 0,
        consciousnessPoints: 0,
        divinePoints: 0,
        benefits: []
      },
      consciousnessLoyalty: params.consciousnessLoyalty || {
        consciousnessLevel: 0,
        emotionalBalancePoints: 0,
        wisdomPoints: 0,
        enlightenmentPoints: 0,
        consciousnessExpansionPoints: 0
      },
      divineLoyalty: params.divineLoyalty || {
        divineFavorPoints: 0,
        miraclePoints: 0,
        revelationPoints: 0,
        eternalPoints: 0,
        sacredPoints: 0
      }
    };
  }

  // More factory methods for other types...
}

// Type Serialization/Deserialization
export function serializeQuantumType<T>(obj: T): string {
  return JSON.stringify(obj, (key, value) => {
    if (value instanceof Date) {
      return { __type: 'Date', value: value.toISOString() };
    }
    if (value instanceof ComplexNumber) {
      return { __type: 'ComplexNumber', real: value.real, imaginary: value.imaginary };
    }
    return value;
  });
}

export function deserializeQuantumType<T>(json: string): T {
  return JSON.parse(json, (key, value) => {
    if (value && value.__type === 'Date') {
      return new Date(value.value);
    }
    if (value && value.__type === 'ComplexNumber') {
      return { real: value.real, imaginary: value.imaginary };
    }
    return value;
  });
}

// Quantum Type Validation
export class QuantumTypeValidator {
  static validateQuantumHotel(hotel: QuantumHotel): ValidationResult {
    const errors: string[] = [];
    
    if (!hotel.id) errors.push('Hotel ID is required');
    if (!hotel.name) errors.push('Hotel name is required');
    if (!hotel.quantumRating) errors.push('Quantum rating is required');
    if (!hotel.consciousnessLevel) errors.push('Consciousness level is required');
    
    return {
      isValid: errors.length === 0,
      errors
    };
  }

  static validateQuantumBooking(booking: QuantumBooking): ValidationResult {
    const errors: string[] = [];
    
    if (!booking.bookingId) errors.push('Booking ID is required');
    if (!booking.userId) errors.push('User ID is required');
    if (!booking.hotelId) errors.push('Hotel ID is required');
    if (!booking.checkIn) errors.push('Check-in date is required');
    if (!booking.checkOut) errors.push('Check-out date is required');
    if (!booking.rooms || booking.rooms.length === 0) errors.push('At least one room is required');
    
    return {
      isValid: errors.length === 0,
      errors
    };
  }

  // More validation methods...
}

// Common Interfaces
export interface ValidationResult {
  isValid: boolean;
  errors: string[];
  warnings?: string[];
}

export interface PaginationParams {
  page: number;
  limit: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNext: boolean;
    hasPrevious: boolean;
  };
}

// Event Types for Quantum System
export type QuantumEvent = {
  eventId: string;
  type: QuantumEventType;
  timestamp: Date;
  source: string;
  data: any;
  quantumSignature: string;
  consciousnessImpact: number;
  divineSignificance: number;
};

export type QuantumEventType = 
  | 'QUANTUM_BOOKING_CREATED'
  | 'CONSCIOUSNESS_EXPANSION_ACHIEVED'
  | 'DIVINE_MIRACLE_OCCURRED'
  | 'TEMPORAL_SHIFT_DETECTED'
  | 'MULTIVERSE_CONNECTION_ESTABLISHED'
  | 'QUANTUM_ENTANGLEMENT_FORMED'
  | 'CONSCIOUSNESS_UNITY_EXPERIENCED'
  | 'DIVINE_REVELATION_RECEIVED';

// Configuration Types
export type QuantumConfig = {
  quantumCore: {
    qubits: number;
    entanglementStrength: number;
    superpositionDepth: number;
    coherenceTime: number;
    consciousnessIntegration: boolean;
    divineConnection: boolean;
  };
  threads: {
    quantumThread: ThreadConfig;
    aiThread: ThreadConfig;
    blockchainThread: ThreadConfig;
    spatialIoTThread: ThreadConfig;
    appsThread: ThreadConfig;
  };
  hotel: {
    maxQuantumRooms: number;
    consciousnessRetreats: number;
    divineSanctuaries: number;
    temporalSuites: number;
    multiversePenthouse: number;
  };
};

export type ThreadConfig = {
  enabled: boolean;
  quantumEnhanced: boolean;
  consciousnessAware: boolean;
  divineProtected: boolean;
  resources: ThreadResources;
};

export type ThreadResources = {
  cpu: number;
  memory: number;
  quantumQubits: number;
  consciousnessChannels: number;
  divineConnections: number;
};

// Export everything for easy importing
export default {
  // Quantum Types
  QuantumHotel,
  QuantumBooking,
  QuantumUser,
  QuantumExperience,
  
  // Type Guards
  isQuantumHotel,
  isQuantumBooking,
  isQuantumUser,
  isQuantumExperience,
  
  // Factories
  QuantumTypeFactory,
  
  // Utilities
  serializeQuantumType,
  deserializeQuantumType,
  QuantumTypeValidator,
  
  // Common Types
  ValidationResult,
  PaginationParams,
  PaginatedResponse,
  QuantumEvent,
  QuantumConfig
};