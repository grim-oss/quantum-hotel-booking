// SHARED/types/hotel-booking-types.ts
/**
 * GOD-LEVEL HOTEL BOOKING TYPES
 * Core hotel, booking, user, and experience types with quantum enhancements
 */

// Core Hotel Types
export type QuantumHotel = {
  id: string;
  name: string;
  description: string;
  type: HotelType;
  consciousnessLevel: ConsciousnessHotelLevel;
  quantumRating: QuantumHotelRating;
  divineStatus: DivineHotelStatus;
  
  // Locations
  physicalLocation: PhysicalLocation;
  quantumLocation: QuantumLocation;
  consciousnessLocation: ConsciousnessLocation;
  divineLocation: DivineLocation;
  
  // Amenities
  standardAmenities: StandardAmenity[];
  quantumAmenities: QuantumAmenity[];
  consciousnessAmenities: ConsciousnessAmenity[];
  divineAmenities: DivineAmenity[];
  
  // Rooms
  rooms: QuantumHotelRoom[];
  roomCategories: RoomCategory[];
  
  // Services
  services: HotelService[];
  quantumServices: QuantumHotelService[];
  consciousnessServices: ConsciousnessHotelService[];
  divineServices: DivineHotelService[];
  
  // Pricing
  pricingModel: QuantumPricingModel;
  consciousnessPricing: ConsciousnessPricing;
  divinePricing: DivinePricing;
  
  // Reputation
  ratings: HotelRatings;
  quantumRatings: QuantumHotelRatings;
  consciousnessRatings: ConsciousnessHotelRatings;
  divineRatings: DivineHotelRatings;
  
  // Management
  management: HotelManagement;
  quantumManagement: QuantumHotelManagement;
  consciousnessManagement: ConsciousnessHotelManagement;
  divineManagement: DivineHotelManagement;
  
  // Status
  status: HotelStatus;
  quantumStatus: QuantumHotelStatus;
  consciousnessStatus: ConsciousnessHotelStatus;
  divineStatus: DivineHotelStatus;
};

export type HotelType = 
  | 'QUANTUM_HOTEL' 
  | 'CONSCIOUSNESS_RETREAT' 
  | 'DIVINE_SANCTUARY'
  | 'TEMPORAL_RESORT' 
  | 'MULTIVERSE_HOTEL' 
  | 'ENLIGHTENMENT_CENTER'
  | 'WISDOM_ABODE' 
  | 'HEALING_HAVEN' 
  | 'CREATIVITY_RESIDENCE'
  | 'STANDARD_ENHANCED';

export type ConsciousnessHotelLevel = 
  | 'AWARE' 
  | 'CONSCIOUS' 
  | 'ENLIGHTENED' 
  | 'DIVINELY_CONSCIOUS'
  | 'OMNISCIENT_HOTEL';

export type QuantumHotelRating = {
  quantumSecurity: number;
  entanglementQuality: number;
  superpositionAvailability: number;
  quantumService: number;
  quantumInnovation: number;
  overall: number;
};

export type DivineHotelStatus = {
  blessed: boolean;
  miracleSite: boolean;
  divineFavor: number;
  eternalStatus: boolean;
  sacredPurpose: string;
};

// Location Types
export type PhysicalLocation = {
  address: string;
  city: string;
  country: string;
  coordinates: [number, number]; // [lat, lng]
  timezone: string;
  accessibility: PhysicalAccessibility;
};

export type QuantumLocation = {
  quantumAddress: string;
  entanglementPoints: EntanglementPoint[];
  superpositionStates: LocationSuperposition[];
  quantumAccessibility: QuantumAccessibility;
  temporalLocation: TemporalLocation;
  multiverseLocation: MultiverseLocation;
};

export type ConsciousnessLocation = {
  consciousnessVibe: number;
  emotionalAtmosphere: EmotionalAtmosphere;
  wisdomConcentration: number;
  enlightenmentPotential: number;
  consciousnessFieldStrength: number;
  divinePresence: number;
};

export type DivineLocation = {
  sacredSite: boolean;
  divineEnergy: number;
  miraclePotential: number;
  eternalSpot: boolean;
  divinePurpose: string;
};

// Room Types
export type QuantumHotelRoom = {
  roomId: string;
  roomNumber: string;
  type: RoomType;
  category: RoomCategory;
  
  // Physical Properties
  size: RoomSize;
  layout: RoomLayout;
  view: RoomView;
  physicalFeatures: PhysicalRoomFeature[];
  
  // Quantum Properties
  quantumState: RoomQuantumState;
  entanglementCapabilities: RoomEntanglement[];
  superpositionCapabilities: RoomSuperposition[];
  quantumFeatures: QuantumRoomFeature[];
  
  // Consciousness Properties
  consciousnessEnvironment: RoomConsciousnessEnvironment;
  emotionalSetting: EmotionalRoomSetting;
  wisdomAccess: RoomWisdomAccess[];
  enlightenmentFeatures: EnlightenmentRoomFeature[];
  
  // Divine Properties
  divineBlessings: DivineRoomBlessing[];
  miracleHistory: RoomMiracleHistory[];
  sacredElements: SacredRoomElement[];
  eternalFeatures: EternalRoomFeature[];
  
  // Amenities
  standardAmenities: RoomStandardAmenity[];
  quantumAmenities: RoomQuantumAmenity[];
  consciousnessAmenities: RoomConsciousnessAmenity[];
  divineAmenities: RoomDivineAmenity[];
  
  // Status
  availability: QuantumRoomAvailability;
  bookingStatus: QuantumRoomBookingStatus;
  maintenanceStatus: QuantumRoomMaintenanceStatus;
  consciousnessStatus: RoomConsciousnessStatus;
  divineStatus: RoomDivineStatus;
  
  // Pricing
  basePrice: number;
  quantumPricing: RoomQuantumPricing;
  consciousnessPricing: RoomConsciousnessPricing;
  divinePricing: RoomDivinePricing;
};

export type RoomCategory = 
  | 'QUANTUM_BASIC' 
  | 'QUANTUM_DELUXE' 
  | 'QUANTUM_SUITE'
  | 'CONSCIOUSNESS_BASIC' 
  | 'CONSCIOUSNESS_DELUXE' 
  | 'CONSCIOUSNESS_SUITE'
  | 'DIVINE_BASIC' 
  | 'DIVINE_DELUXE' 
  | 'DIVINE_SUITE'
  | 'MULTIVERSE_PENTHOUSE' 
  | 'ENLIGHTENMENT_CHAMBER'
  | 'TEMPORAL_LOFT';

export type RoomSize = {
  area: number; // square meters
  quantumExpansion: number; // additional quantum space
  consciousnessExpansion: number; // consciousness-expanded space
  divineExpansion: number; // divinely expanded space
  totalPerceivedSpace: number;
};

export type RoomQuantumState = {
  superposition: RoomSuperpositionState[];
  entanglement: RoomEntanglementState[];
  coherence: number;
  quantumField: RoomQuantumField;
  measurementHistory: RoomQuantumMeasurement[];
};

export type RoomConsciousnessEnvironment = {
  peacefulness: number;
  emotionalBalance: number;
  creativityStimulation: number;
  wisdomAccessibility: number;
  enlightenmentPotential: number;
  consciousnessFieldStrength: number;
};

export type QuantumRoomAvailability = {
  dates: Date[];
  quantumSuperposition: AvailabilitySuperposition[];
  entanglementAvailability: EntanglementAvailability[];
  temporalAvailability: TemporalAvailability[];
  multiverseAvailability: MultiverseAvailability[];
  divineAvailability: DivineAvailability;
};

export type AvailabilitySuperposition = {
  date: Date;
  states: AvailabilityState[];
  amplitudes: ComplexNumber[];
  collapseTime: Date | null;
  consciousnessInfluence: number;
  divineWill: number;
};

export type AvailabilityState = {
  state: 'AVAILABLE' | 'BOOKED' | 'MAINTENANCE' | 'QUANTUM_UNAVAILABLE';
  probability: number;
  reason?: string;
  consciousnessImpact: number;
  divineReason?: string;
};

// Booking Types
export type QuantumBooking = {
  bookingId: string;
  userId: string;
  hotelId: string;
  
  // Room Selection
  rooms: BookedRoom[];
  roomEntanglements: BookingEntanglement[];
  
  // Dates
  checkIn: Date;
  checkOut: Date;
  temporalFlexibility: TemporalBookingFlexibility;
  multiverseBooking: MultiverseBookingOptions;
  
  // Guests
  guests: BookingGuest[];
  guestConsciousness: GuestConsciousnessProfile[];
  groupConsciousness: GroupConsciousnessAlignment;
  
  // Services
  selectedServices: BookingService[];
  quantumServices: QuantumBookingService[];
  consciousnessServices: ConsciousnessBookingService[];
  divineServices: DivineBookingService[];
  
  // Pricing
  basePrice: number;
  quantumAdjustments: QuantumPriceAdjustment[];
  consciousnessAdjustments: ConsciousnessPriceAdjustment[];
  divineAdjustments: DivinePriceAdjustment[];
  totalPrice: QuantumPrice;
  
  // Payment
  payment: QuantumPayment;
  paymentStatus: PaymentStatus;
  quantumPaymentProof: QuantumPaymentProof;
  
  // Status
  status: BookingStatus;
  quantumStatus: QuantumBookingStatus;
  consciousnessStatus: ConsciousnessBookingStatus;
  divineStatus: DivineBookingStatus;
  
  // Experience
  experienceGoals: BookingExperienceGoal[];
  consciousnessGoals: ConsciousnessBookingGoal[];
  divineGoals: DivineBookingGoal[];
  
  // Metadata
  createdAt: Date;
  updatedAt: Date;
  quantumSignature: string;
  consciousnessSignature: string;
  divineSignature: string;
};

export type BookedRoom = {
  roomId: string;
  roomType: RoomType;
  dates: Date[];
  guests: RoomGuest[];
  specialRequests: SpecialRequest[];
  quantumRequests: QuantumRoomRequest[];
  consciousnessRequests: ConsciousnessRoomRequest[];
  divineRequests: DivineRoomRequest[];
};

export type BookingEntanglement = {
  type: 'SOCIAL' | 'FAMILY' | 'BUSINESS' | 'CONSCIOUSNESS' | 'DIVINE';
  rooms: string[];
  strength: number;
  benefits: EntanglementBenefit[];
  quantumDiscount: number;
  consciousnessBonus: number;
  divineBlessing: boolean;
};

export type TemporalBookingFlexibility = {
  flexibleCheckIn: boolean;
  flexibleCheckOut: boolean;
  timeWindow: number; // hours
  quantumTimeOptimization: boolean;
  consciousnessTimeAlignment: boolean;
  divineTiming: boolean;
};

export type QuantumPrice = {
  amount: number;
  currency: 'QUANTUM_TOKEN' | 'CONSCIOUSNESS_COIN' | 'DIVINE_CREDIT' | 'STANDARD';
  quantumStability: number;
  consciousnessValue: number;
  divineValue: number;
  temporalValue: TemporalValueFunction;
};

export type QuantumPayment = {
  method: QuantumPaymentMethod;
  amount: QuantumPrice;
  transactionId: string;
  quantumSignature: string;
  consciousnessApproval: boolean;
  divineBlessing: boolean;
  status: PaymentStatus;
};

// User Types
export type QuantumUser = {
  userId: string;
  personalInfo: PersonalInformation;
  contactInfo: ContactInformation;
  
  // Quantum Identity
  quantumIdentity: QuantumUserIdentity;
  quantumSignature: string;
  
  // Consciousness Profile
  consciousnessProfile: UserConsciousnessProfile;
  consciousnessSignature: string;
  
  // Divine Connection
  divineProfile: DivineUserProfile;
  divineSignature: string;
  
  // Preferences
  hotelPreferences: HotelPreferences;
  quantumPreferences: QuantumUserPreferences;
  consciousnessPreferences: ConsciousnessUserPreferences;
  divinePreferences: DivineUserPreferences;
  
  // History
  bookingHistory: QuantumBooking[];
  experienceHistory: UserExperience[];
  consciousnessHistory: ConsciousnessUserHistory[];
  divineHistory: DivineUserHistory[];
  
  // Status
  status: UserStatus;
  quantumStatus: QuantumUserStatus;
  consciousnessStatus: ConsciousnessUserStatus;
  divineStatus: DivineUserStatus;
  
  // Loyalty
  loyaltyProgram: QuantumLoyaltyProgram;
  consciousnessLoyalty: ConsciousnessLoyalty;
  divineLoyalty: DivineLoyalty;
};

export type QuantumUserIdentity = {
  quantumAddress: string;
  publicKey: QuantumPublicKey;
  entanglementProofs: UserEntanglementProof[];
  superpositionStates: UserSuperpositionState[];
  quantumReputation: QuantumUserReputation;
};

export type UserConsciousnessProfile = {
  emotionalBaseline: EmotionalState;
  wisdomLevel: number;
  enlightenment: number;
  consciousnessSignature: string;
  consciousnessEvolution: ConsciousnessEvolutionPath;
  divineConnection: number;
};

export type DivineUserProfile = {
  blessed: boolean;
  divinePurpose: string;
  miracleHistory: UserMiracleHistory[];
  revelationReceived: UserRevelation[];
  divineFavor: number;
  eternalSoul: boolean;
};

export type HotelPreferences = {
  roomType: Preference[];
  location: LocationPreference[];
  amenities: AmenityPreference[];
  priceRange: PriceRangePreference;
  bookingStyle: BookingStylePreference;
};

export type QuantumUserPreferences = {
  quantumComfort: number;
  entanglementPreference: EntanglementPreference[];
  superpositionTolerance: number;
  quantumPrivacy: number;
  quantumLearning: boolean;
};

export type ConsciousnessUserPreferences = {
  peacefulness: number;
  emotionalEnvironment: EmotionalEnvironmentPreference[];
  wisdomAccess: number;
  enlightenmentSeeking: number;
  consciousnessExpansion: boolean;
};

export type DivineUserPreferences = {
  sacredSpace: boolean;
  divineExperience: number;
  miracleSeeking: boolean;
  revelationOpenness: number;
  eternalMoments: boolean;
};

// Experience Types
export type QuantumExperience = {
  experienceId: string;
  type: ExperienceType;
  name: string;
  description: string;
  
  // Quantum Elements
  quantumElements: QuantumExperienceElement[];
  quantumIntensity: number;
  quantumSafety: number;
  quantumEducational: number;
  
  // Consciousness Elements
  consciousnessElements: ConsciousnessExperienceElement[];
  consciousnessDepth: number;
  emotionalJourney: EmotionalExperienceJourney;
  wisdomGained: WisdomExperienceGain[];
  enlightenmentPotential: number;
  
  // Divine Elements
  divineElements: DivineExperienceElement[];
  divinePresence: number;
  miraclePotential: number;
  revelationPotential: number;
  eternalImpact: number;
  
  // Practical Details
  duration: number;
  location: ExperienceLocation;
  participants: ExperienceParticipants;
  requirements: ExperienceRequirement[];
  
  // Pricing
  price: ExperiencePrice;
  valueProposition: ExperienceValue;
  
  // Booking
  availability: ExperienceAvailability;
  bookingRequirements: ExperienceBookingRequirement[];
  
  // Reviews
  reviews: ExperienceReview[];
  quantumReviews: QuantumExperienceReview[];
  consciousnessReviews: ConsciousnessExperienceReview[];
  divineReviews: DivineExperienceReview[];
};

export type ExperienceType = 
  | 'QUANTUM_JOURNEY' 
  | 'CONSCIOUSNESS_EXPANSION' 
  | 'DIVINE_ENCOUNTER'
  | 'TEMPORAL_ADVENTURE' 
  | 'MULTIVERSE_EXPLORATION' 
  | 'ENLIGHTENMENT_RETREAT'
  | 'WISDOM_QUEST' 
  | 'HEALING_JOURNEY' 
  | 'CREATIVITY_EXPLOSION'
  | 'QUANTUM_DINING' 
  | 'CONSCIOUSNESS_SPA' 
  | 'DIVINE_CONCERT';

// Service Types
export type QuantumHotelService = {
  serviceId: string;
  name: string;
  type: ServiceType;
  description: string;
  
  // Quantum Aspects
  quantumLevel: number;
  quantumProcess: QuantumServiceProcess[];
  quantumBenefits: QuantumServiceBenefit[];
  quantumRequirements: QuantumServiceRequirement[];
  
  // Consciousness Aspects
  consciousnessLevel: number;
  emotionalImpact: EmotionalServiceImpact;
  wisdomIntegration: WisdomServiceIntegration;
  enlightenmentFacilitation: EnlightenmentServiceFacilitation;
  
  // Divine Aspects
  divineLevel: number;
  miraclePotential: number;
  divineBlessing: boolean;
  eternalService: boolean;
  
  // Practical Details
  duration: number;
  location: ServiceLocation;
  provider: ServiceProvider;
  equipment: ServiceEquipment[];
  
  // Pricing
  price: ServicePrice;
  value: ServiceValue;
  
  // Booking
  availability: ServiceAvailability;
  booking: ServiceBooking;
  
  // Reviews
  reviews: ServiceReview[];
};

export type ServiceType = 
  | 'QUANTUM_CONCIERGE' 
  | 'CONSCIOUSNESS_GUIDE' 
  | 'DIVINE_BUTLER'
  | 'TEMPORAL_PLANNER' 
  | 'MULTIVERSE_TOUR_GUIDE' 
  | 'ENLIGHTENMENT_TEACHER'
  | 'WISDOM_COUNSELOR' 
  | 'HEALING_PRACTITIONER' 
  | 'CREATIVITY_COACH'
  | 'QUANTUM_CHEF' 
  | 'CONSCIOUSNESS_MEDITATION_GUIDE' 
  | 'DIVINE_HEALER';

// Review Types
export type QuantumReview = {
  reviewId: string;
  userId: string;
  targetType: ReviewTargetType;
  targetId: string;
  
  // Ratings
  overallRating: number;
  quantumRating: QuantumReviewRating;
  consciousnessRating: ConsciousnessReviewRating;
  divineRating: DivineReviewRating;
  
  // Written Review
  title: string;
  content: string;
  quantumInsights: QuantumReviewInsight[];
  consciousnessInsights: ConsciousnessReviewInsight[];
  divineInsights: DivineReviewInsight[];
  
  // Evidence
  photos: ReviewPhoto[];
  quantumEvidence: QuantumReviewEvidence[];
  consciousnessEvidence: ConsciousnessReviewEvidence[];
  divineEvidence: DivineReviewEvidence[];
  
  // Metadata
  date: Date;
  stayDate?: Date;
  helpfulCount: number;
  verified: boolean;
  quantumVerified: boolean;
  consciousnessVerified: boolean;
  divinelyVerified: boolean;
  
  // Status
  status: ReviewStatus;
  quantumStatus: QuantumReviewStatus;
  consciousnessStatus: ConsciousnessReviewStatus;
  divineStatus: DivineReviewStatus;
};

export type ReviewTargetType = 
  | 'HOTEL' 
  | 'ROOM' 
  | 'SERVICE' 
  | 'EXPERIENCE' 
  | 'QUANTUM_FEATURE'
  | 'CONSCIOUSNESS_FEATURE' 
  | 'DIVINE_FEATURE' 
  | 'STAFF';

export type QuantumReviewRating = {
  quantumAccuracy: number;
  entanglementQuality: number;
  superpositionExperience: number;
  quantumSafety: number;
  quantumEducation: number;
  overall: number;
};

export type ConsciousnessReviewRating = {
  peacefulness: number;
  emotionalImpact: number;
  wisdomGained: number;
  enlightenmentExperience: number;
  consciousnessExpansion: number;
  overall: number;
};

export type DivineReviewRating = {
  divinePresence: number;
  sacredExperience: number;
  miracleWitness: number;
  revelationReceived: number;
  divineLove: number;
  overall: number;
};

// Loyalty Program Types
export type QuantumLoyaltyProgram = {
  programId: string;
  name: string;
  tiers: LoyaltyTier[];
  
  // Earning
  earningRules: LoyaltyEarningRule[];
  quantumEarning: QuantumLoyaltyEarning[];
  consciousnessEarning: ConsciousnessLoyaltyEarning[];
  divineEarning: DivineLoyaltyEarning[];
  
  // Benefits
  benefits: LoyaltyBenefit[];
  quantumBenefits: QuantumLoyaltyBenefit[];
  consciousnessBenefits: ConsciousnessLoyaltyBenefit[];
  divineBenefits: DivineLoyaltyBenefit[];
  
  // Redemption
  redemptionOptions: LoyaltyRedemption[];
  quantumRedemption: QuantumLoyaltyRedemption[];
  consciousnessRedemption: ConsciousnessLoyaltyRedemption[];
  divineRedemption: DivineLoyaltyRedemption[];
  
  // Status
  status: LoyaltyProgramStatus;
  quantumStatus: QuantumLoyaltyStatus;
  consciousnessStatus: ConsciousnessLoyaltyStatus;
  divineStatus: DivineLoyaltyStatus;
};

export type LoyaltyTier = {
  tierId: string;
  name: string;
  level: number;
  
  // Requirements
  pointsRequired: number;
  quantumPointsRequired: number;
  consciousnessPointsRequired: number;
  divinePointsRequired: number;
  stayRequirements: StayRequirement[];
  
  // Benefits
  standardBenefits: TierBenefit[];
  quantumBenefits: TierQuantumBenefit[];
  consciousnessBenefits: TierConsciousnessBenefit[];
  divineBenefits: TierDivineBenefit[];
  
  // Status
  currentMembers: number;
  capacity?: number;
  exclusive: boolean;
  eternal: boolean;
};

// Search and Discovery Types
export type QuantumSearchQuery = {
  queryId: string;
  userId?: string;
  
  // Basic Criteria
  destination?: string;
  dates?: DateRange;
  guests?: GuestCount;
  budget?: PriceRange;
  
  // Quantum Criteria
  quantumLevel?: number;
  quantumFeatures?: QuantumFeature[];
  entanglementPreferences?: EntanglementPreference[];
  superpositionTolerance?: number;
  
  // Consciousness Criteria
  consciousnessLevel?: number;
  emotionalEnvironment?: EmotionalEnvironmentPreference[];
  wisdomAccess?: number;
  enlightenmentSeeking?: number;
  
  // Divine Criteria
  divineLevel?: number;
  sacredSpace?: boolean;
  miraclePotential?: number;
  revelationOpenness?: number;
  
  // Advanced
  roomTypes?: RoomType[];
  amenities?: Amenity[];
  services?: ServiceType[];
  experiences?: ExperienceType[];
  
  // Quantum Search Parameters
  searchAlgorithm?: QuantumSearchAlgorithm;
  consciousnessGuidance?: boolean;
  divineInspiration?: boolean;
  temporalOptimization?: boolean;
  
  // Results
  results?: QuantumSearchResult[];
  collapsedState?: CollapsedSearchResult;
  superpositionState?: SearchSuperposition;
};

export type QuantumSearchAlgorithm = 
  | 'GROVER_HOTEL_SEARCH' 
  | 'QUANTUM_ANNEALING_OPTIMIZATION'
  | 'QUANTUM_WALK_EXPLORATION' 
  | 'CONSCIOUSNESS_GUIDED_SEARCH'
  | 'DIVINELY_INSPIRED_SEARCH' 
  | 'TEMPORAL_SEARCH'
  | 'MULTIVERSE_SEARCH';

export type QuantumSearchResult = {
  hotel: QuantumHotel;
  relevance: number;
  quantumRelevance: QuantumRelevanceScore;
  consciousnessRelevance: ConsciousnessRelevanceScore;
  divineRelevance: DivineRelevanceScore;
  
  // Available Rooms
  availableRooms: AvailableRoom[];
  quantumRoomOptions: QuantumRoomOption[];
  consciousnessRoomOptions: ConsciousnessRoomOption[];
  divineRoomOptions: DivineRoomOption[];
  
  // Pricing
  priceRange: PriceRange;
  quantumPriceBenefits: QuantumPriceBenefit[];
  consciousnessPriceBenefits: ConsciousnessPriceBenefit[];
  divinePriceBenefits: DivinePriceBenefit[];
  
  // Additional Info
  distance?: number;
  rating: number;
  reviewCount: number;
  quantumRating: number;
  consciousnessRating: number;
  divineRating: number;
};

// Utility Types
export type DateRange = {
  start: Date;
  end: Date;
  flexibility?: number; // days of flexibility
  quantumFlexibility?: boolean;
  consciousnessAlignment?: boolean;
  divineTiming?: boolean;
};

export type GuestCount = {
  adults: number;
  children: number;
  infants: number;
  consciousnessEntities?: number;
  divineBeings?: number;
};

export type PriceRange = {
  min: number;
  max: number;
  currency: string;
  quantumAdjusted?: boolean;
  consciousnessValue?: boolean;
  divineValue?: boolean;
};

export type Amenity = {
  id: string;
  name: string;
  category: AmenityCategory;
  quantumLevel?: number;
  consciousnessLevel?: number;
  divineLevel?: number;
};

export type AmenityCategory = 
  | 'BASIC' 
  | 'COMFORT' 
  | 'LUXURY' 
  | 'QUANTUM' 
  | 'CONSCIOUSNESS' 
  | 'DIVINE'
  | 'TEMPORAL' 
  | 'MULTIVERSE' 
  | 'ENLIGHTENMENT' 
  | 'WISDOM' 
  | 'HEALING' 
  | 'CREATIVITY';

// Status Enums
export type HotelStatus = 
  | 'OPEN' 
  | 'CLOSED' 
  | 'UNDER_CONSTRUCTION' 
  | 'QUANTUM_UPGRADE'
  | 'CONSCIOUSNESS_RENOVATION' 
  | 'DIVINE_BLESSING' 
  | 'TEMPORAL_SHIFT'
  | 'MULTIVERSE_EXPANSION';

export type BookingStatus = 
  | 'PENDING' 
  | 'CONFIRMED' 
  | 'CHECKED_IN' 
  | 'CHECKED_OUT'
  | 'CANCELLED' 
  | 'NO_SHOW' 
  | 'QUANTUM_PENDING' 
  | 'CONSCIOUSNESS_CONFIRMED'
  | 'DIVINELY_BLESSED' 
  | 'TEMPORALLY_SHIFTED' 
  | 'MULTIVERSE_EXPERIENCED';

export type PaymentStatus = 
  | 'PENDING' 
  | 'PROCESSING' 
  | 'COMPLETED' 
  | 'FAILED'
  | 'REFUNDED' 
  | 'QUANTUM_VERIFIED' 
  | 'CONSCIOUSNESS_APPROVED'
  | 'DIVINELY_BLESSED' 
  | 'ETERNALLY_SECURED';

export type UserStatus = 
  | 'ACTIVE' 
  | 'INACTIVE' 
  | 'SUSPENDED' 
  | 'QUANTUM_ACTIVE'
  | 'CONSCIOUSNESS_ACTIVE' 
  | 'DIVINELY_ACTIVE' 
  | 'ENLIGHTENED'
  | 'ASCENDED';

export type ReviewStatus = 
  | 'PENDING' 
  | 'PUBLISHED' 
  | 'HIDDEN' 
  | 'REMOVED'
  | 'QUANTUM_VERIFIED' 
  | 'CONSCIOUSNESS_VALIDATED' 
  | 'DIVINELY_INSPIRED'
  | 'ETERNAL_REVIEW';