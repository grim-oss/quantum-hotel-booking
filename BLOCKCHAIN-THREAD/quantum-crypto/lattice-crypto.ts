// CONNECTS TO: QuantumCore, QuantumProof, Blockchain, Security Threads
import { createHash, randomBytes } from 'crypto';
import { EventEmitter } from 'events';
import { v4 as uuidv4 } from 'uuid';
import { QuantumCore } from '../quantum-core-thread';

// ========== TYPES ==========
export interface LatticeKeyPair {
  publicKey: LatticePublicKey;
  privateKey: LatticePrivateKey;
  parameters: LatticeParameters;
  quantumState: string;
  keyId: string;
  generatedAt: number;
  expiresAt: number;
}

export interface LatticePublicKey {
  matrixA: number[][];
  vectorT: number[];
  modulus: bigint;
  dimension: number;
  keyHash: string;
}

export interface LatticePrivateKey {
  matrixS: number[][];
  vectorE: number[];
  secretSeed: string;
  quantumEntangled: boolean;
}

export interface LatticeParameters {
  dimension: number;
  modulus: bigint;
  errorDistribution: ErrorDistribution;
  securityLevel: number;
  quantumResistant: boolean;
  algorithm: LatticeAlgorithm;
}

export interface LatticeSignature {
  signature: number[];
  challenge: number[];
  proof: LatticeProof;
  quantumHash: string;
  timestamp: number;
}

export interface LatticeProof {
  proofType: string;
  proofData: any;
  verificationKey: string;
  completeness: number;
  soundness: number;
}

export interface ErrorDistribution {
  type: 'gaussian' | 'uniform' | 'binomial';
  mean: number;
  stdDev: number;
  bounds: [number, number];
}

export interface LatticeEncryption {
  ciphertext: number[];
  publicKey: LatticePublicKey;
  parameters: LatticeParameters;
  quantumProof: string;
}

export interface LatticeVerification {
  valid: boolean;
  confidence: number;
  securityLevel: number;
  quantumIntegrity: boolean;
  recommendations: string[];
}

// ========== LATTICE CRYPTOGRAPHY SYSTEM ==========
export class LatticeCryptography extends EventEmitter {
  private quantumCore: QuantumCore;
  
  // Key storage
  private keyPairs: Map<string, LatticeKeyPair> = new Map();
  private activeParameters: Map<number, LatticeParameters> = new Map();
  
  // Signature registry
  private signatureRegistry: Map<string, LatticeSignature> = new Map();
  
  // Quantum entanglement for keys
  private keyEntanglements: Map<string, QuantumEntanglement> = new Map();
  
  // Error distributions
  private errorDistributions: Map<string, ErrorDistribution> = new Map();

  constructor(quantumCore: QuantumCore) {
    super();
    this.quantumCore = quantumCore;
    
    this.initializeErrorDistributions();
    this.initializeStandardParameters();
    this.startKeyMaintenance();
  }

  // ========== KEY GENERATION ==========
  async generateKeyPair(
    securityLevel: number = 3,
    algorithm: LatticeAlgorithm = 'Kyber'
  ): Promise<LatticeKeyPair> {
    
    const parameters = this.getParameters(securityLevel, algorithm);
    if (!parameters) {
      throw new Error(`Invalid parameters for security level ${securityLevel} and algorithm ${algorithm}`);
    }
    
    const { dimension, modulus, errorDistribution } = parameters;
    
    // Step 1: Generate random matrix A
    const matrixA = this.generateRandomMatrix(dimension, dimension, modulus);
    
    // Step 2: Generate secret matrix S with small entries
    const matrixS = this.generateSecretMatrix(dimension, dimension, errorDistribution);
    
    // Step 3: Generate error vector E
    const vectorE = this.generateErrorVector(dimension, errorDistribution);
    
    // Step 4: Compute public vector T = A·S + E (mod q)
    const vectorT = this.computePublicVector(matrixA, matrixS, vectorE, modulus);
    
    // Step 5: Create quantum entanglement for key
    const quantumState = await this.createQuantumKeyEntanglement(matrixA, matrixS, vectorT);
    
    // Step 6: Generate key hash
    const keyHash = this.computeKeyHash(matrixA, vectorT);
    
    const publicKey: LatticePublicKey = {
      matrixA,
      vectorT,
      modulus,
      dimension,
      keyHash
    };
    
    const privateKey: LatticePrivateKey = {
      matrixS,
      vectorE,
      secretSeed: randomBytes(32).toString('hex'),
      quantumEntangled: true
    };
    
    const keyId = uuidv4();
    const keyPair: LatticeKeyPair = {
      publicKey,
      privateKey,
      parameters,
      quantumState,
      keyId,
      generatedAt: Date.now(),
      expiresAt: Date.now() + (365 * 24 * 60 * 60 * 1000) // 1 year
    };
    
    // Store key pair
    this.keyPairs.set(keyId, keyPair);
    
    // Create quantum proof of key generation
    await this.createKeyGenerationProof(keyPair);
    
    this.emit('lattice-key-generated', {
      keyId,
      securityLevel,
      algorithm,
      quantumState
    });
    
    return keyPair;
  }

  async generatePostQuantumKeyPair(
    algorithm: PostQuantumAlgorithm
  ): Promise<LatticeKeyPair> {
    
    let parameters: LatticeParameters;
    
    switch (algorithm) {
      case 'Kyber512':
        parameters = {
          dimension: 512,
          modulus: BigInt(3329),
          errorDistribution: this.errorDistributions.get('centered-binomial')!,
          securityLevel: 1,
          quantumResistant: true,
          algorithm: 'Kyber'
        };
        break;
        
      case 'Kyber768':
        parameters = {
          dimension: 768,
          modulus: BigInt(3329),
          errorDistribution: this.errorDistributions.get('centered-binomial')!,
          securityLevel: 3,
          quantumResistant: true,
          algorithm: 'Kyber'
        };
        break;
        
      case 'Dilithium2':
        parameters = {
          dimension: 1024,
          modulus: BigInt(8380417),
          errorDistribution: this.errorDistributions.get('uniform')!,
          securityLevel: 2,
          quantumResistant: true,
          algorithm: 'Dilithium'
        };
        break;
        
      case 'Falcon-512':
        parameters = {
          dimension: 512,
          modulus: BigInt(12289),
          errorDistribution: this.errorDistributions.get('gaussian')!,
          securityLevel: 4,
          quantumResistant: true,
          algorithm: 'Falcon'
        };
        break;
        
      default:
        throw new Error(`Unsupported algorithm: ${algorithm}`);
    }
    
    return this.generateKeyPair(parameters.securityLevel, parameters.algorithm);
  }

  // ========== SIGNATURE GENERATION ==========
  async sign(
    message: string,
    privateKey: LatticePrivateKey,
    publicKey: LatticePublicKey
  ): Promise<LatticeSignature> {
    
    // Step 1: Create quantum hash of message
    const quantumHash = await this.createQuantumMessageHash(message);
    
    // Step 2: Map hash to lattice challenge
    const challenge = this.hashToChallenge(quantumHash, publicKey.dimension, publicKey.modulus);
    
    // Step 3: Generate signature using Fiat-Shamir with aborts
    const signature = await this.generateLatticeSignature(
      challenge,
      privateKey.matrixS,
      privateKey.vectorE,
      publicKey.modulus
    );
    
    // Step 4: Create zero-knowledge proof
    const proof = await this.createSignatureProof(
      signature,
      challenge,
      publicKey,
      privateKey
    );
    
    const latticeSignature: LatticeSignature = {
      signature,
      challenge,
      proof,
      quantumHash,
      timestamp: Date.now()
    };
    
    // Store in registry
    const signatureId = this.computeSignatureId(latticeSignature);
    this.signatureRegistry.set(signatureId, latticeSignature);
    
    // Create quantum entanglement for signature
    await this.createSignatureEntanglement(latticeSignature, publicKey.keyHash);
    
    this.emit('lattice-signature-created', {
      signatureId,
      messageHash: quantumHash,
      timestamp: Date.now()
    });
    
    return latticeSignature;
  }

  async signWithQuantumProof(
    message: string,
    keyId: string
  ): Promise<{
    signature: LatticeSignature;
    quantumProof: QuantumProof;
  }> {
    
    const keyPair = this.keyPairs.get(keyId);
    if (!keyPair) {
      throw new Error('Key pair not found');
    }
    
    // Generate lattice signature
    const signature = await this.sign(message, keyPair.privateKey, keyPair.publicKey);
    
    // Create quantum proof
    const quantumProof = await this.createSignatureQuantumProof(
      message,
      signature,
      keyPair
    );
    
    return { signature, quantumProof };
  }

  // ========== SIGNATURE VERIFICATION ==========
  async verify(
    message: string,
    signature: LatticeSignature,
    publicKey: LatticePublicKey
  ): Promise<LatticeVerification> {
    
    // Step 1: Verify quantum hash matches
    const messageHash = await this.createQuantumMessageHash(message);
    const hashValid = messageHash === signature.quantumHash;
    
    // Step 2: Verify challenge computation
    const expectedChallenge = this.hashToChallenge(
      messageHash,
      publicKey.dimension,
      publicKey.modulus
    );
    const challengeValid = this.vectorsEqual(expectedChallenge, signature.challenge);
    
    // Step 3: Verify signature equation
    const signatureValid = this.verifySignatureEquation(
      signature.signature,
      signature.challenge,
      publicKey
    );
    
    // Step 4: Verify zero-knowledge proof
    const proofValid = await this.verifySignatureProof(
      signature.proof,
      signature.signature,
      signature.challenge,
      publicKey
    );
    
    // Step 5: Quantum integrity check
    const quantumIntegrity = await this.verifyQuantumIntegrity(
      signature,
      publicKey.keyHash
    );
    
    const valid = hashValid && challengeValid && signatureValid && proofValid;
    const confidence = this.calculateVerificationConfidence(
      hashValid,
      challengeValid,
      signatureValid,
      proofValid,
      quantumIntegrity
    );
    
    const verification: LatticeVerification = {
      valid,
      confidence,
      securityLevel: this.determineSecurityLevel(publicKey.dimension),
      quantumIntegrity,
      recommendations: this.generateVerificationRecommendations(
        hashValid, challengeValid, signatureValid, proofValid, quantumIntegrity
      )
    };
    
    this.emit('lattice-signature-verified', {
      messageHash,
      valid,
      confidence,
      timestamp: Date.now()
    });
    
    return verification;
  }

  // ========== ENCRYPTION ==========
  async encrypt(
    message: string,
    publicKey: LatticePublicKey
  ): Promise<LatticeEncryption> {
    
    const parameters = {
      dimension: publicKey.dimension,
      modulus: publicKey.modulus,
      errorDistribution: this.errorDistributions.get('gaussian')!,
      securityLevel: this.determineSecurityLevel(publicKey.dimension),
      quantumResistant: true,
      algorithm: 'Kyber' as LatticeAlgorithm
    };
    
    // Convert message to lattice vector
    const messageVector = this.messageToVector(message, publicKey.dimension, publicKey.modulus);
    
    // Generate ephemeral key pair
    const ephemeralKeyPair = await this.generateEphemeralKeyPair(parameters);
    
    // Compute shared secret
    const sharedSecret = this.computeSharedSecret(
      ephemeralKeyPair.privateKey.matrixS,
      publicKey.matrixA,
      publicKey.vectorT,
      publicKey.modulus
    );
    
    // Encrypt message
    const ciphertext = this.encryptWithSharedSecret(
      messageVector,
      sharedSecret,
      publicKey.modulus
    );
    
    // Create quantum proof
    const quantumProof = await this.createEncryptionQuantumProof(
      message,
      ciphertext,
      publicKey,
      ephemeralKeyPair
    );
    
    const encryption: LatticeEncryption = {
      ciphertext,
      publicKey,
      parameters,
      quantumProof
    };
    
    this.emit('lattice-encryption-created', {
      messageLength: message.length,
      ciphertextLength: ciphertext.length,
      securityLevel: parameters.securityLevel
    });
    
    return encryption;
  }

  async decrypt(
    encryption: LatticeEncryption,
    privateKey: LatticePrivateKey
  ): Promise<string> {
    
    // Decrypt using private key
    const decryptedVector = this.decryptWithPrivateKey(
      encryption.ciphertext,
      privateKey,
      encryption.publicKey.modulus
    );
    
    // Convert vector back to message
    const message = this.vectorToMessage(decryptedVector, encryption.publicKey.modulus);
    
    // Verify quantum proof
    const proofValid = await this.verifyEncryptionQuantumProof(
      message,
      encryption.ciphertext,
      encryption.quantumProof,
      encryption.publicKey
    );
    
    if (!proofValid) {
      throw new Error('Encryption quantum proof verification failed');
    }
    
    return message;
  }

  // ========== KEY EXCHANGE ==========
  async performQuantumKeyExchange(
    partyAKey: LatticeKeyPair,
    partyBKey: LatticeKeyPair
  ): Promise<QuantumKeyExchangeResult> {
    
    // Step 1: Create quantum entanglement between keys
    const keyEntanglement = await this.createKeyExchangeEntanglement(
      partyAKey.keyId,
      partyBKey.keyId
    );
    
    // Step 2: Generate shared secret using lattice-based key exchange
    const sharedSecret = await this.generateSharedSecret(
      partyAKey,
      partyBKey
    );
    
    // Step 3: Create quantum proof of key exchange
    const quantumProof = await this.createKeyExchangeProof(
      partyAKey,
      partyBKey,
      sharedSecret
    );
    
    // Step 4: Establish secure channel with quantum encryption
    const secureChannel = await this.establishSecureChannel(
      sharedSecret,
      keyEntanglement
    );
    
    const result: QuantumKeyExchangeResult = {
      sharedSecret,
      entanglementId: keyEntanglement.id,
      quantumProof,
      secureChannel,
      establishedAt: Date.now(),
      expiresAt: Date.now() + (24 * 60 * 60 * 1000) // 24 hours
    };
    
    this.emit('quantum-key-exchange-completed', {
      partyA: partyAKey.keyId,
      partyB: partyBKey.keyId,
      sharedSecretHash: this.hashSecret(sharedSecret),
      timestamp: Date.now()
    });
    
    return result;
  }

  // ========== ZERO-KNOWLEDGE PROOFS ==========
  async createZeroKnowledgeProof(
    statement: any,
    witness: any,
    parameters: LatticeParameters
  ): Promise<ZeroKnowledgeProof> {
    
    // Step 1: Commit to witness
    const commitment = await this.createWitnessCommitment(witness, parameters);
    
    // Step 2: Generate challenge
    const challenge = this.generateZKChallenge(statement, commitment);
    
    // Step 3: Create response
    const response = await this.createZKResponse(witness, challenge, parameters);
    
    // Step 4: Create quantum proof
    const quantumProof = await this.createZKQuantumProof(
      statement,
      commitment,
      challenge,
      response
    );
    
    const proof: ZeroKnowledgeProof = {
      statement,
      commitment,
      challenge,
      response,
      quantumProof,
      parameters,
      created: Date.now()
    };
    
    return proof;
  }

  async verifyZeroKnowledgeProof(
    proof: ZeroKnowledgeProof
  ): Promise<ZKVerification> {
    
    // Step 1: Verify commitment
    const commitmentValid = await this.verifyZKCommitment(
      proof.commitment,
      proof.parameters
    );
    
    // Step 2: Verify challenge
    const challengeValid = this.verifyZKChallenge(
      proof.statement,
      proof.commitment,
      proof.challenge
    );
    
    // Step 3: Verify response
    const responseValid = await this.verifyZKResponse(
      proof.response,
      proof.challenge,
      proof.parameters
    );
    
    // Step 4: Verify quantum proof
    const quantumValid = await this.verifyZKQuantumProof(proof);
    
    const valid = commitmentValid && challengeValid && responseValid && quantumValid;
    const confidence = this.calculateZKConfidence(
      commitmentValid,
      challengeValid,
      responseValid,
      quantumValid
    );
    
    return {
      valid,
      confidence,
      completeness: proof.quantumProof.completeness || 0.95,
      soundness: proof.quantumProof.soundness || 0.95,
      quantumSecure: quantumValid,
      recommendations: this.generateZKRecommendations(
        commitmentValid, challengeValid, responseValid, quantumValid
      )
    };
  }

  // ========== QUANTUM INTEGRATION ==========
  private async createQuantumKeyEntanglement(
    matrixA: number[][],
    matrixS: number[][],
    vectorT: number[]
  ): Promise<string> {
    
    // Encode matrices as quantum states
    const matrixAState = await this.encodeMatrixToQuantum(matrixA);
    const matrixSState = await this.encodeMatrixToQuantum(matrixS);
    const vectorTState = await this.encodeVectorToQuantum(vectorT);
    
    // Create entanglement between public and private components
    const entanglement = await this.quantumCore.createMultiPartyEntanglement(
      [matrixAState, matrixSState, vectorTState],
      'lattice-key-entanglement'
    );
    
    // Store entanglement
    this.keyEntanglements.set(entanglement.id, entanglement);
    
    return entanglement.id;
  }

  private async createSignatureQuantumProof(
    message: string,
    signature: LatticeSignature,
    keyPair: LatticeKeyPair
  ): Promise<QuantumProof> {
    
    // Use quantum proof system to create proof
    const proofData = {
      message,
      signature: signature.signature,
      publicKey: keyPair.publicKey.keyHash,
      timestamp: Date.now()
    };
    
    // This would integrate with the QuantumProofSystem
    // For now, create a mock proof
    return {
      latticeSignature: this.computeLatticeProofSignature(proofData),
      entanglementHash: await this.createProofEntanglement(proofData),
      quantumTimestamp: Date.now(),
      measurementData: await this.performQuantumMeasurement(proofData),
      verificationProofs: [],
      aiConfidence: 0.95,
      securityLevel: {
        level: keyPair.parameters.securityLevel,
        quantumBits: 256,
        latticeDimension: keyPair.publicKey.dimension,
        postQuantumAlgorithm: keyPair.parameters.algorithm,
        aiEnhanced: true
      }
    };
  }

  // ========== MATRIX & VECTOR OPERATIONS ==========
  private generateRandomMatrix(
    rows: number,
    cols: number,
    modulus: bigint
  ): number[][] {
    
    const matrix: number[][] = [];
    for (let i = 0; i < rows; i++) {
      matrix[i] = [];
      for (let j = 0; j < cols; j++) {
        // Generate random number in [0, modulus-1]
        const randomValue = Number(BigInt(Math.floor(Math.random() * Number(modulus))) % modulus);
        matrix[i][j] = randomValue;
      }
    }
    return matrix;
  }

  private generateSecretMatrix(
    rows: number,
    cols: number,
    distribution: ErrorDistribution
  ): number[][] {
    
    const matrix: number[][] = [];
    for (let i = 0; i < rows; i++) {
      matrix[i] = [];
      for (let j = 0; j < cols; j++) {
        matrix[i][j] = this.sampleFromDistribution(distribution);
      }
    }
    return matrix;
  }

  private generateErrorVector(
    dimension: number,
    distribution: ErrorDistribution
  ): number[] {
    
    const vector: number[] = [];
    for (let i = 0; i < dimension; i++) {
      vector[i] = this.sampleFromDistribution(distribution);
    }
    return vector;
  }

  private computePublicVector(
    matrixA: number[][],
    matrixS: number[][],
    vectorE: number[],
    modulus: bigint
  ): number[] {
    
    const dimension = matrixA.length;
    const vectorT: number[] = new Array(dimension).fill(0);
    
    // Compute A·S
    for (let i = 0; i < dimension; i++) {
      for (let j = 0; j < dimension; j++) {
        vectorT[i] += matrixA[i][j] * matrixS[j][0]; // Assuming S is column vector
      }
      vectorT[i] += vectorE[i];
      vectorT[i] = Number(BigInt(vectorT[i]) % modulus);
    }
    
    return vectorT;
  }

  private sampleFromDistribution(distribution: ErrorDistribution): number {
    switch (distribution.type) {
      case 'gaussian':
        // Box-Muller transform for Gaussian distribution
        let u = 0, v = 0;
        while (u === 0) u = Math.random();
        while (v === 0) v = Math.random();
        const normal = Math.sqrt(-2.0 * Math.log(u)) * Math.cos(2.0 * Math.PI * v);
        return distribution.mean + normal * distribution.stdDev;
        
      case 'uniform':
        return Math.floor(
          Math.random() * (distribution.bounds[1] - distribution.bounds[0] + 1)
        ) + distribution.bounds[0];
        
      case 'binomial':
        let sum = 0;
        for (let i = 0; i < distribution.bounds[1]; i++) {
          sum += Math.random() < 0.5 ? 1 : -1;
        }
        return sum;
        
      default:
        throw new Error(`Unknown distribution type: ${distribution.type}`);
    }
  }

  // ========== SIGNATURE GENERATION & VERIFICATION ==========
  private async generateLatticeSignature(
    challenge: number[],
    secretMatrix: number[][],
    errorVector: number[],
    modulus: bigint
  ): Promise<number[]> {
    
    const dimension = secretMatrix.length;
    const signature: number[] = new Array(dimension).fill(0);
    
    // Basic signature generation (simplified)
    // In real implementation, would use rejection sampling and Fiat-Shamir
    for (let i = 0; i < dimension; i++) {
      let sum = 0;
      for (let j = 0; j < dimension; j++) {
        sum += secretMatrix[i][j] * challenge[j];
      }
      signature[i] = (sum + errorVector[i]) % Number(modulus);
      
      // Apply rejection sampling (simplified)
      if (Math.abs(signature[i]) > Math.floor(Number(modulus) / 4)) {
        // Resample
        signature[i] = (signature[i] + Math.floor(Math.random() * 10)) % Number(modulus);
      }
    }
    
    return signature;
  }

  private verifySignatureEquation(
    signature: number[],
    challenge: number[],
    publicKey: LatticePublicKey
  ): boolean {
    
    const dimension = publicKey.dimension;
    
    // Compute A·z (where z is signature)
    let az: number[] = new Array(dimension).fill(0);
    for (let i = 0; i < dimension; i++) {
      for (let j = 0; j < dimension; j++) {
        az[i] += publicKey.matrixA[i][j] * signature[j];
      }
      az[i] = az[i] % Number(publicKey.modulus);
    }
    
    // Compute T·c
    let tc: number[] = new Array(dimension).fill(0);
    for (let i = 0; i < dimension; i++) {
      tc[i] = (publicKey.vectorT[i] * challenge[i]) % Number(publicKey.modulus);
    }
    
    // Check if A·z ≈ T·c (with small error)
    let maxError = 0;
    for (let i = 0; i < dimension; i++) {
      const error = Math.abs(az[i] - tc[i]);
      maxError = Math.max(maxError, error);
    }
    
    // Allow small error (simplified)
    const errorThreshold = Math.floor(Math.sqrt(Number(publicKey.modulus)));
    return maxError < errorThreshold;
  }

  // ========== HASHING & CHALLENGE GENERATION ==========
  private async createQuantumMessageHash(message: string): Promise<string> {
    // Use quantum hash function
    const hash = await this.quantumCore.hashToQubits(message);
    return hash;
  }

  private hashToChallenge(
    hash: string,
    dimension: number,
    modulus: bigint
  ): number[] {
    
    // Convert hash to challenge vector
    const challenge: number[] = new Array(dimension).fill(0);
    const hashBytes = Buffer.from(hash, 'hex');
    
    for (let i = 0; i < dimension; i++) {
      const byte = hashBytes[i % hashBytes.length];
      challenge[i] = byte % Number(modulus);
    }
    
    return challenge;
  }

  private computeKeyHash(matrixA: number[][], vectorT: number[]): string {
    // Create combined representation
    const combined = [
      ...matrixA.flat(),
      ...vectorT
    ];
    
    const combinedString = combined.join(',');
    return createHash('sha3-256').update(combinedString).digest('hex');
  }

  private computeSignatureId(signature: LatticeSignature): string {
    const data = [
      ...signature.signature,
      ...signature.challenge,
      signature.quantumHash,
      signature.timestamp.toString()
    ].join(',');
    
    return createHash('sha3-256').update(data).digest('hex');
  }

  // ========== INITIALIZATION ==========
  private initializeErrorDistributions(): void {
    // Gaussian distribution for LWE
    this.errorDistributions.set('gaussian', {
      type: 'gaussian',
      mean: 0,
      stdDev: 3.192,
      bounds: [-20, 20]
    });
    
    // Uniform distribution for some schemes
    this.errorDistributions.set('uniform', {
      type: 'uniform',
      mean: 0,
      stdDev: 0,
      bounds: [-1, 1]
    });
    
    // Centered binomial distribution for Kyber
    this.errorDistributions.set('centered-binomial', {
      type: 'binomial',
      mean: 0,
      stdDev: Math.sqrt(2),
      bounds: [0, 2]
    });
  }

  private initializeStandardParameters(): void {
    // Security level 1 (NIST Level 1)
    this.activeParameters.set(1, {
      dimension: 512,
      modulus: BigInt(3329),
      errorDistribution: this.errorDistributions.get('centered-binomial')!,
      securityLevel: 1,
      quantumResistant: true,
      algorithm: 'Kyber'
    });
    
    // Security level 2 (NIST Level 3)
    this.activeParameters.set(2, {
      dimension: 768,
      modulus: BigInt(3329),
      errorDistribution: this.errorDistributions.get('centered-binomial')!,
      securityLevel: 3,
      quantumResistant: true,
      algorithm: 'Kyber'
    });
    
    // Security level 3 (NIST Level 5)
    this.activeParameters.set(3, {
      dimension: 1024,
      modulus: BigInt(12289),
      errorDistribution: this.errorDistributions.get('gaussian')!,
      securityLevel: 5,
      quantumResistant: true,
      algorithm: 'Dilithium'
    });
  }

  private startKeyMaintenance(): void {
    // Rotate keys periodically
    setInterval(async () => {
      await this.rotateExpiringKeys();
    }, 3600000); // Every hour
    
    // Verify key integrity
    setInterval(async () => {
      await this.verifyKeyIntegrity();
    }, 300000); // Every 5 minutes
  }

  // ========== UTILITY FUNCTIONS ==========
  private getParameters(
    securityLevel: number,
    algorithm: LatticeAlgorithm
  ): LatticeParameters | undefined {
    
    const params = this.activeParameters.get(securityLevel);
    if (params && params.algorithm === algorithm) {
      return params;
    }
    
    // Create custom parameters if not found
    return {
      dimension: securityLevel * 256,
      modulus: BigInt(12289),
      errorDistribution: this.errorDistributions.get('gaussian')!,
      securityLevel,
      quantumResistant: true,
      algorithm
    };
  }

  private vectorsEqual(vec1: number[], vec2: number[]): boolean {
    if (vec1.length !== vec2.length) return false;
    
    for (let i = 0; i < vec1.length; i++) {
      if (vec1[i] !== vec2[i]) return false;
    }
    
    return true;
  }

  private calculateVerificationConfidence(
    hashValid: boolean,
    challengeValid: boolean,
    signatureValid: boolean,
    proofValid: boolean,
    quantumIntegrity: boolean
  ): number {
    
    const weights = {
      hash: 0.20,
      challenge: 0.20,
      signature: 0.30,
      proof: 0.20,
      quantum: 0.10
    };
    
    let confidence = 0;
    if (hashValid) confidence += weights.hash;
    if (challengeValid) confidence += weights.challenge;
    if (signatureValid) confidence += weights.signature;
    if (proofValid) confidence += weights.proof;
    if (quantumIntegrity) confidence += weights.quantum;
    
    return confidence;
  }

  private determineSecurityLevel(dimension: number): number {
    if (dimension >= 1024) return 3;
    if (dimension >= 768) return 2;
    return 1;
  }

  // ========== PUBLIC API ==========
  async getKeyPair(keyId: string): Promise<LatticeKeyPair | null> {
    return this.keyPairs.get(keyId) || null;
  }

  async getPublicKey(keyId: string): Promise<LatticePublicKey | null> {
    const keyPair = this.keyPairs.get(keyId);
    return keyPair ? keyPair.publicKey : null;
  }

  async getSignature(signatureId: string): Promise<LatticeSignature | null> {
    return this.signatureRegistry.get(signatureId) || null;
  }

  async getStatistics(): Promise<LatticeCryptoStats> {
    return {
      totalKeyPairs: this.keyPairs.size,
      totalSignatures: this.signatureRegistry.size,
      activeEntanglements: this.keyEntanglements.size,
      securityLevels: Array.from(this.keyPairs.values())
        .reduce((acc, keyPair) => {
          const level = keyPair.parameters.securityLevel;
          acc[level] = (acc[level] || 0) + 1;
          return acc;
        }, {} as Record<number, number>),
      algorithms: Array.from(this.keyPairs.values())
        .reduce((acc, keyPair) => {
          const algo = keyPair.parameters.algorithm;
          acc[algo] = (acc[algo] || 0) + 1;
          return acc;
        }, {} as Record<string, number>)
    };
  }

  async rotateExpiringKeys(): Promise<KeyRotationResult> {
    const now = Date.now();
    const rotationThreshold = 7 * 24 * 60 * 60 * 1000; // 7 days before expiration
    
    let rotated = 0;
    let failed = 0;
    
    for (const [keyId, keyPair] of this.keyPairs) {
      const timeToExpire = keyPair.expiresAt - now;
      
      if (timeToExpire < rotationThreshold && timeToExpire > 0) {
        try {
          // Generate new key with same security level
          const newKeyPair = await this.generateKeyPair(
            keyPair.parameters.securityLevel,
            keyPair.parameters.algorithm
          );
          
          // Create rotation record
          await this.createKeyRotationRecord(keyId, newKeyPair.keyId);
          
          rotated++;
        } catch (error) {
          console.error(`Failed to rotate key ${keyId}:`, error);
          failed++;
        }
      }
    }
    
    return { rotated, failed, timestamp: now };
  }
}

// ========== SUPPORTING TYPES ==========
type LatticeAlgorithm = 'Kyber' | 'Dilithium' | 'Falcon' | 'Saber' | 'NTRU';
type PostQuantumAlgorithm = 'Kyber512' | 'Kyber768' | 'Kyber1024' | 'Dilithium2' | 'Dilithium3' | 'Falcon-512' | 'Falcon-1024';

interface QuantumKeyExchangeResult {
  sharedSecret: string;
  entanglementId: string;
  quantumProof: QuantumProof;
  secureChannel: SecureChannel;
  establishedAt: number;
  expiresAt: number;
}

interface SecureChannel {
  channelId: string;
  encryptionKey: string;
  authenticationKey: string;
  quantumEntangled: boolean;
}

interface ZeroKnowledgeProof {
  statement: any;
  commitment: any;
  challenge: any;
  response: any;
  quantumProof: QuantumProof;
  parameters: LatticeParameters;
  created: number;
}

interface ZKVerification {
  valid: boolean;
  confidence: number;
  completeness: number;
  soundness: number;
  quantumSecure: boolean;
  recommendations: string[];
}

interface LatticeCryptoStats {
  totalKeyPairs: number;
  totalSignatures: number;
  activeEntanglements: number;
  securityLevels: Record<number, number>;
  algorithms: Record<string, number>;
}

interface KeyRotationResult {
  rotated: number;
  failed: number;
  timestamp: number;
}