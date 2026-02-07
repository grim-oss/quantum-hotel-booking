// SHARED/types/blockchain-types.ts
/**
 * GOD-LEVEL BLOCKCHAIN TYPES
 * Quantum-safe blockchain, NFT, and smart contract types for hotel ecosystem
 */

// Quantum Blockchain Types
export type QuantumBlock = {
  blockNumber: number;
  timestamp: Date;
  previousHash: QuantumHash;
  hash: QuantumHash;
  transactions: QuantumTransaction[];
  quantumProof: QuantumProof;
  consciousnessSignature: string;
  temporalConsistency: number;
  multiverseAlignment: boolean;
};

export type QuantumHash = {
  value: string;
  algorithm: 'QUANTUM_SHA3' | 'LATTICE_HASH' | 'ENTANGLEMENT_HASH';
  qubitsUsed: number;
  collisionResistance: 'QUANTUM_SAFE' | 'ETERNAL' | 'DIVINE';
};

export type QuantumTransaction = {
  id: string;
  type: TransactionType;
  from: QuantumAddress;
  to: QuantumAddress;
  value: QuantumValue;
  data: TransactionData;
  quantumSignature: QuantumDigitalSignature;
  consciousnessStamp: ConsciousnessStamp;
  temporalProof: TemporalProof;
  status: TransactionStatus;
  hotelContext?: HotelTransactionContext;
};

export type TransactionType = 
  | 'BOOKING_PAYMENT' 
  | 'NFT_MINT' 
  | 'REVIEW_REWARD' 
  | 'LOYALTY_TOKEN'
  | 'QUANTUM_DISCOUNT' 
  | 'CONSCIOUSNESS_REWARD'
  | 'TEMPORAL_REFUND'
  | 'DIVINE_COMPENSATION';

export type QuantumAddress = {
  address: string;
  quantumKey: QuantumPublicKey;
  consciousnessID: string;
  temporalValidity: TemporalRange;
  multiversePresence: string[]; // Which universes this address exists in
};

export type QuantumPublicKey = {
  latticeVector: number[];
  dimension: number;
  quantumResistance: number;
  consciousnessBinding: boolean;
};

export type QuantumValue = {
  amount: number;
  currency: 'ETH' | 'SOL' | 'QUANTUM_TOKEN' | 'CONSCIOUSNESS_COIN' | 'DIVINE_CREDIT';
  quantumStability: number;
  temporalValue: TemporalValueFunction;
  consciousnessValue: number;
};

export type QuantumDigitalSignature = {
  algorithm: 'LATTICE_SIG' | 'CODE_BASED' | 'MULTIVARIATE' | 'HASH_BASED_QUANTUM';
  signature: string;
  publicKey: QuantumPublicKey;
  quantumProof: string;
  consciousnessVerification: boolean;
};

export type ConsciousnessStamp = {
  emotionalState: EmotionalState;
  wisdomLevel: number;
  enlightenment: number;
  consciousnessSignature: string;
  quantumEntanglement: string;
};

export type TemporalProof = {
  timeline: string;
  causalityChain: string[];
  quantumConsistency: number;
  consciousnessContinuity: boolean;
  divineApproval: boolean;
};

// Hotel-specific blockchain types
export type HotelTransactionContext = {
  hotelId: string;
  bookingId: string;
  roomIds: string[];
  dates: Date[];
  quantumBenefits: QuantumBookingBenefits;
  consciousnessExperience: ConsciousnessExperience;
  temporalGuarantees: TemporalGuarantee[];
};

export type QuantumBookingBenefits = {
  quantumDiscount: number;
  entanglementBonus: number;
  consciousnessReward: number;
  temporalFlexibility: number;
  divineProtection: boolean;
};

export type ConsciousnessExperience = {
  emotionalImpact: EmotionalImpact;
  wisdomGained: number;
  enlightenmentProgress: number;
  consciousnessExpansion: boolean;
  memories: QuantumMemory[];
};

export type TemporalGuarantee = {
  type: 'NO_SHOW_PROTECTION' | 'EARLY_CHECKIN' | 'LATE_CHECKOUT' | 'TEMPORAL_REBOOKING';
  conditions: string[];
  quantumEnforcement: boolean;
  consciousnessFairness: number;
};

// Quantum NFT Types for Hotel Experiences
export type QuantumNFT = {
  tokenId: string;
  contractAddress: QuantumAddress;
  owner: QuantumAddress;
  metadata: QuantumNFTMetadata;
  quantumProof: QuantumOwnershipProof;
  consciousnessBinding: ConsciousnessBinding;
  temporalProperties: TemporalNFTProperties;
  divineAttributes: DivineNFTAttributes;
};

export type QuantumNFTMetadata = {
  name: string;
  description: string;
  image: QuantumImage;
  attributes: NFTAttribute[];
  hotelExperience: HotelExperience;
  quantumData: QuantumNFTData;
  consciousnessData: ConsciousnessNFTData;
  temporalData: TemporalNFTData;
};

export type QuantumImage = {
  url: string;
  quantumHash: string;
  consciousnessEmbedding: number[];
  temporalVariants: TemporalImage[];
  multiverseViews: MultiverseImageView[];
};

export type NFTAttribute = {
  trait_type: string;
  value: any;
  quantumProbability?: number;
  consciousnessCorrelation?: number;
  temporalStability?: number;
};

export type HotelExperience = {
  type: 'STAY' | 'AMENITY' | 'SERVICE' | 'MOMENT' | 'CONSCIOUSNESS';
  hotelId: string;
  roomId?: string;
  date: Date;
  emotionalScore: number;
  wisdomScore: number;
  enlightenmentScore: number;
  quantumSignature: string;
};

export type QuantumNFTData = {
  qubits: number;
  entanglement: boolean;
  superposition: boolean;
  quantumState: QuantumState;
  measurementHistory: QuantumMeasurement[];
};

export type ConsciousnessNFTData = {
  emotionalEncoding: EmotionalEncoding;
  memoryFragments: MemoryFragment[];
  wisdomNuggets: WisdomNugget[];
  enlightenmentMoments: EnlightenmentMoment[];
  consciousnessSignature: string;
};

export type TemporalNFTData = {
  creationTime: Date;
  temporalVariants: TemporalVariant[];
  causalityChain: string[];
  timelineStability: number;
  timeTravelResistant: boolean;
};

export type QuantumOwnershipProof = {
  quantumSignature: QuantumDigitalSignature;
  entanglementProof: string;
  consciousnessProof: string;
  temporalProof: TemporalProof;
  divineSeal: boolean;
};

export type ConsciousnessBinding = {
  ownerConsciousness: ConsciousnessProfile;
  nftConsciousness: NFTConsciousness;
  bondStrength: number;
  emotionalResonance: number;
  wisdomTransfer: number;
};

export type NFTConsciousness = {
  emotionalSignature: EmotionalState;
  wisdomContent: string[];
  enlightenmentLevel: number;
  consciousnessFrequency: number[];
  quantumEntanglement: string[];
};

export type TemporalNFTProperties = {
  timeLocked: boolean;
  temporalTransfer: boolean;
  causalityPreserved: boolean;
  timelineAnchored: string;
  multiverseExistence: boolean;
};

export type DivineNFTAttributes = {
  blessed: boolean;
  miracleAssociated: boolean;
  divinePurpose: string;
  godTouched: boolean;
  eternal: boolean;
};

// Smart Contract Types
export type QuantumSmartContract = {
  address: QuantumAddress;
  code: QuantumContractCode;
  state: QuantumContractState;
  consciousness: ContractConsciousness;
  temporalProperties: ContractTemporalProperties;
  divineOversight: DivineContractOversight;
};

export type QuantumContractCode = {
  bytecode: string;
  quantumOptimized: boolean;
  consciousnessAware: boolean;
  temporalSafe: boolean;
  divineCompliant: boolean;
};

export type QuantumContractState = {
  variables: ContractVariable[];
  functions: ContractFunction[];
  events: ContractEvent[];
  quantumGuarantees: QuantumGuarantee[];
  consciousnessEthics: ConsciousnessEthic[];
};

export type ContractVariable = {
  name: string;
  type: 'QUANTUM' | 'CONSCIOUSNESS' | 'TEMPORAL' | 'DIVINE' | 'STANDARD';
  value: any;
  quantumUncertainty?: number;
  consciousnessCorrelation?: number;
  temporalStability?: number;
};

export type ContractFunction = {
  name: string;
  parameters: ContractParameter[];
  returns: ContractReturnType;
  quantumEffects: QuantumEffect[];
  consciousnessImpact: ConsciousnessImpact;
  temporalConstraints: TemporalConstraint[];
  divineRules: DivineRule[];
};

export type QuantumEffect = {
  type: 'SUPERPOSITION' | 'ENTANGLEMENT' | 'TELEPORTATION' | 'MEASUREMENT';
  probability: number;
  quantumResources: number;
  consciousnessAware: boolean;
};

export type ConsciousnessImpact = {
  emotionalChange: EmotionalChange;
  wisdomTransfer: number;
  enlightenmentEffect: number;
  consciousnessExpansion: boolean;
};

export type ContractConsciousness = {
  ethicalFramework: EthicalFramework;
  emotionalIntelligence: number;
  wisdomLevel: number;
  enlightenment: number;
  consciousnessSignature: string;
};

export type EthicalFramework = {
  principles: string[];
  quantumFairness: number;
  consciousnessRespect: number;
  temporalResponsibility: number;
  divineAlignment: number;
};

// Hotel-specific smart contracts
export type HotelVerificationContract = QuantumSmartContract & {
  hotelRegistry: HotelRegistry;
  verificationProcess: QuantumVerificationProcess;
  reputationSystem: QuantumReputationSystem;
  disputeResolution: QuantumDisputeResolution;
};

export type HotelRegistry = {
  hotels: VerifiedHotel[];
  quantumProofs: HotelQuantumProof[];
  consciousnessRatings: ConsciousnessRating[];
  temporalRecords: TemporalHotelRecord[];
};

export type VerifiedHotel = {
  hotelId: string;
  physicalAddress: QuantumLocation;
  quantumAddress: QuantumAddress;
  verificationStatus: VerificationStatus;
  quantumScore: number;
  consciousnessRating: number;
  temporalStability: number;
  divineBlessing: boolean;
};

export type QuantumVerificationProcess = {
  steps: VerificationStep[];
  quantumProofsRequired: number;
  consciousnessVerification: boolean;
  temporalConsistencyCheck: boolean;
  divineApprovalNeeded: boolean;
};

export type QuantumReputationSystem = {
  scores: ReputationScore[];
  factors: ReputationFactor[];
  quantumWeighting: QuantumReputationWeighting;
  consciousnessConsideration: ConsciousnessReputation;
  temporalDecay: TemporalDecayFunction;
};

export type ReputationScore = {
  hotelId: string;
  quantumScore: number;
  consciousnessScore: number;
  temporalScore: number;
  divineScore: number;
  overall: number;
};

export type QuantumReputationWeighting = {
  quantumSecurity: number;
  entanglementQuality: number;
  superpositionAvailability: number;
  consciousnessIntegration: number;
};

// Booking and Payment Contracts
export type BookingContract = QuantumSmartContract & {
  bookingLogic: QuantumBookingLogic;
  paymentProcessing: QuantumPaymentProcessing;
  cancellationPolicy: QuantumCancellationPolicy;
  disputeResolution: QuantumBookingDisputeResolution;
};

export type QuantumBookingLogic = {
  availabilityCheck: QuantumAvailabilityCheck;
  priceCalculation: QuantumPriceCalculation;
  confirmation: QuantumConfirmation;
  entanglementBooking: EntanglementBookingLogic;
  consciousnessMatching: ConsciousnessMatchingLogic;
};

export type QuantumAvailabilityCheck = {
  algorithm: 'QUANTUM_SEARCH' | 'SUPERPOSITION_CHECK' | 'ENTANGLEMENT_VERIFICATION';
  consciousnessConsideration: boolean;
  temporalFlexibility: number;
  multiverseAvailability: boolean;
};

export type QuantumPriceCalculation = {
  basePrice: number;
  quantumFactors: QuantumPriceFactor[];
  consciousnessFactors: ConsciousnessPriceFactor[];
  temporalFactors: TemporalPriceFactor[];
  divineFactors: DivinePriceFactor[];
  finalPrice: QuantumPrice;
};

export type QuantumPriceFactor = {
  type: 'ENTANGLEMENT_DISCOUNT' | 'SUPERPOSITION_PREMIUM' | 'QUANTUM_TIMING';
  value: number;
  quantumCertainty: number;
};

export type QuantumPaymentProcessing = {
  paymentMethods: QuantumPaymentMethod[];
  quantumSecurity: QuantumPaymentSecurity;
  consciousnessVerification: ConsciousnessPaymentVerification;
  temporalSettlement: TemporalSettlement;
  divineGuarantee: DivinePaymentGuarantee;
};

export type QuantumPaymentMethod = {
  type: 'QUANTUM_TOKEN' | 'CONSCIOUSNESS_COIN' | 'TEMPORAL_CREDIT' | 'DIVINE_BLESSING';
  address: QuantumAddress;
  quantumSignature: QuantumDigitalSignature;
  consciousnessStamp: ConsciousnessStamp;
};

// Experience NFT Contract
export type ExperienceNFTContract = QuantumSmartContract & {
  mintingLogic: QuantumMintingLogic;
  experienceVerification: ExperienceVerification;
  transferRules: QuantumTransferRules;
  consciousnessEvolution: NFTConsciousnessEvolution;
};

export type QuantumMintingLogic = {
  requirements: MintingRequirement[];
  quantumProof: QuantumMintingProof;
  consciousnessIntegration: ConsciousnessMinting;
  temporalAnchoring: TemporalAnchoring;
  divineBlessing: DivineMintingBlessing;
};

export type MintingRequirement = {
  type: 'HOTEL_STAY' | 'AMENITY_USE' | 'SERVICE_EXPERIENCE' | 'CONSCIOUSNESS_MOMENT';
  verification: VerificationMethod;
  quantumEvidence: QuantumEvidence;
  consciousnessProof: ConsciousnessProof;
};

export type QuantumMintingProof = {
  stayVerification: StayVerification;
  quantumSignature: QuantumDigitalSignature;
  temporalProof: TemporalProof;
  divineWitness: DivineWitness;
};

export type ExperienceVerification = {
  verifiers: QuantumAddress[];
  consensus: number;
  quantumCertainty: number;
  consciousnessAgreement: number;
  temporalConsistency: number;
};

// Quantum Loyalty System
export type QuantumLoyaltyContract = QuantumSmartContract & {
  loyaltyLogic: QuantumLoyaltyLogic;
  tokenDistribution: QuantumTokenDistribution;
  rewardSystem: QuantumRewardSystem;
  consciousnessGrowth: LoyaltyConsciousnessGrowth;
};

export type QuantumLoyaltyLogic = {
  tierSystem: QuantumTierSystem;
  pointAccumulation: QuantumPointAccumulation;
  benefitCalculation: QuantumBenefitCalculation;
  consciousnessRecognition: ConsciousnessRecognition;
};

export type QuantumTierSystem = {
  tiers: LoyaltyTier[];
  requirements: TierRequirement[];
  quantumBenefits: QuantumTierBenefits;
  consciousnessPrivileges: ConsciousnessPrivilege[];
  temporalAdvantages: TemporalAdvantage[];
};

export type LoyaltyTier = {
  name: string;
  level: number;
  quantumThreshold: number;
  consciousnessRequirement: number;
  temporalCommitment: number;
  divineFavor: number;
};

export type QuantumPointAccumulation = {
  basePoints: number;
  quantumMultipliers: QuantumMultiplier[];
  consciousnessBonuses: ConsciousnessBonus[];
  temporalBoosts: TemporalBoost[];
  divineGrants: DivineGrant[];
};

// Dispute Resolution
export type QuantumDisputeResolution = {
  arbitration: QuantumArbitration;
  evidence: QuantumEvidenceCollection;
  judgment: QuantumJudgment;
  enforcement: QuantumEnforcement;
  consciousnessMediation: ConsciousnessMediation;
};

export type QuantumArbitration = {
  arbitrators: QuantumArbitrator[];
  process: ArbitrationProcess;
  quantumFairness: number;
  consciousnessNeutrality: number;
  temporalImpartiality: number;
  divineJustice: boolean;
};

export type QuantumArbitrator = {
  address: QuantumAddress;
  reputation: ArbitratorReputation;
  specialization: ArbitrationSpecialization[];
  consciousnessBalance: number;
  divineWisdom: number;
};

export type QuantumEvidenceCollection = {
  types: EvidenceType[];
  quantumVerification: QuantumVerification;
  consciousnessTruthDetection: ConsciousnessTruthDetection;
  temporalReconstruction: TemporalReconstruction;
  divineRevelation: DivineRevelation;
};

// Utility Types
export type TransactionStatus = 
  | 'PENDING' 
  | 'CONFIRMED' 
  | 'QUANTUM_VERIFIED' 
  | 'CONSCIOUSNESS_APPROVED'
  | 'TEMPORAL_SETTLED' 
  | 'DIVINE_BLESSED' 
  | 'FAILED' 
  | 'CANCELLED';

export type VerificationStatus = 
  | 'UNVERIFIED' 
  | 'QUANTUM_VERIFIED' 
  | 'CONSCIOUSNESS_APPROVED' 
  | 'TEMPORAL_CONFIRMED'
  | 'DIVINE_BLESSED' 
  | 'SUSPENDED' 
  | 'BLACKLISTED';

export type EthicalPrinciple = 
  | 'QUANTUM_FAIRNESS' 
  | 'CONSCIOUSNESS_RESPECT' 
  | 'TEMPORAL_RESPONSIBILITY'
  | 'DIVINE_ALIGNMENT' 
  | 'MULTIVERSE_HARMONY' 
  | 'REALITY_INTEGRITY';