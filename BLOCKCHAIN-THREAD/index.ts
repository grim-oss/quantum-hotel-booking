// Quantum Cryptography Module Exports
export * from './lattice-crypto';
export * from './quantum-proof';

// Main Quantum Cryptography Class
import { EvaAI } from '../ai-thread';
import { LatticeCryptography } from './lattice-crypto';
import { QuantumProofSystem } from './quantum-proof';

export class QuantumCryptography {
  private proofSystem: QuantumProofSystem;
  private latticeCrypto: LatticeCryptography;
  
  constructor(
    quantumCore: QuantumCore,
    aiAssistant?: EvaAI
  ) {
    this.latticeCrypto = new LatticeCryptography(quantumCore);
    this.proofSystem = new QuantumProofSystem({
      quantumCore,
      aiAssistant: aiAssistant || this.createDefaultAI()
    });
  }
  
  // Proof System Methods
  async createProof(data: any, options?: any) {
    return this.proofSystem.createQuantumProof(data, options);
  }
  
  async verifyProof(proof: any, originalData: any) {
    return this.proofSystem.verifyQuantumProof(proof, originalData);
  }
  
  async signWithQuantum(message: string, options?: any) {
    return this.proofSystem.signWithQuantumProof(message, options);
  }
  
  // Lattice Cryptography Methods
  async generateKeyPair(securityLevel?: number, algorithm?: string) {
    return this.latticeCrypto.generateKeyPair(securityLevel, algorithm);
  }
  
  async sign(message: string, keyId: string) {
    const keyPair = await this.latticeCrypto.getKeyPair(keyId);
    if (!keyPair) {
      throw new Error('Key pair not found');
    }
    return this.latticeCrypto.sign(message, keyPair.privateKey, keyPair.publicKey);
  }
  
  async verify(message: string, signature: any, publicKey: any) {
    return this.latticeCrypto.verify(message, signature, publicKey);
  }
  
  // Combined Operations
  async createQuantumSecureSignature(message: string, keyId: string) {
    // Generate lattice signature
    const latticeSignature = await this.sign(message, keyId);
    
    // Create quantum proof
    const quantumProof = await this.createProof({
      message,
      signature: latticeSignature.signature,
      timestamp: Date.now()
    });
    
    return {
      latticeSignature,
      quantumProof,
      combined: this.combineSignatures(latticeSignature, quantumProof)
    };
  }
  
  // Utility Methods
  async getStatistics() {
    const proofStats = await this.proofSystem.getProofStatistics();
    const latticeStats = await this.latticeCrypto.getStatistics();
    
    return {
      proofSystem: proofStats,
      latticeCrypto: latticeStats,
      overall: {
        totalOperations: proofStats.totalProofs + latticeStats.totalSignatures,
        averageSecurityLevel: this.calculateAverageSecurityLevel(proofStats, latticeStats),
        quantumMemoryUsage: proofStats.quantumMemoryUsage
      }
    };
  }
  
  private createDefaultAI(): any {
    // Create minimal AI interface for quantum proofs
    return {
      getCurrentEmotion: () => Promise.resolve('neutral'),
      getWisdomScore: () => Promise.resolve(0.5),
      analyzeDataForSecurity: () => Promise.resolve({ trustworthy: true }),
      getAIConfidence: () => Promise.resolve(0.8)
    };
  }
  
  private combineSignatures(latticeSignature: any, quantumProof: any): string {
    // Combine both signatures into a single quantum-secure signature
    const combined = JSON.stringify({
      lattice: latticeSignature.signature,
      quantum: quantumProof.latticeSignature,
      timestamp: Date.now()
    });
    
    return Buffer.from(combined).toString('base64');
  }
  
  private calculateAverageSecurityLevel(
    proofStats: any,
    latticeStats: any
  ): number {
    
    const proofLevels = Object.entries(proofStats.securityLevelDistribution || {})
      .reduce((sum, [level, count]) => sum + (Number(level) * Number(count)), 0);
    
    const latticeLevels = Object.entries(latticeStats.securityLevels || {})
      .reduce((sum, [level, count]) => sum + (Number(level) * Number(count)), 0);
    
    const totalProofs = proofStats.totalProofs || 0;
    const totalKeys = latticeStats.totalKeyPairs || 0;
    
    if (totalProofs + totalKeys === 0) return 0;
    
    return (proofLevels + latticeLevels) / (totalProofs + totalKeys);
  }
}

// Default exports
export default QuantumCryptography;