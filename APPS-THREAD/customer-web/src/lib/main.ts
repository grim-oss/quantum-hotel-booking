// APPS-THREAD/customer-web/src/lib/main.ts
import { QuantumClient } from './quantum/quantum-client';
import { QuantumWallet } from './blockchain/wallet';
import { AIClient } from './ai/ai-client';
import { SpatialClient } from './spatial/spatial-client';
import { QuantumAuth } from './auth/quantum-auth';
import { QuantumLogger } from './utils/logger';
import { ErrorHandler } from './utils/error-handler';
import { QuantumUtils } from './utils/quantum-utils';

export class QuantumHotelBooking {
  private static instance: QuantumHotelBooking;
  
  public quantum: QuantumClient;
  public wallet: QuantumWallet;
  public ai: AIClient;
  public spatial: SpatialClient;
  public auth: QuantumAuth;
  public logger: QuantumLogger;
  public utils: typeof QuantumUtils;

  private isInitialized: boolean = false;
  private initializationPromise: Promise<void> | null = null;

  private constructor() {
    this.quantum = QuantumClient.getInstance();
    this.wallet = QuantumWallet.getInstance();
    this.ai = AIClient.getInstance();
    this.spatial = SpatialClient.getInstance();
    this.auth = QuantumAuth.getInstance();
    this.logger = QuantumLogger.getInstance();
    this.utils = QuantumUtils;
  }

  static getInstance(): QuantumHotelBooking {
    if (!QuantumHotelBooking.instance) {
      QuantumHotelBooking.instance = new QuantumHotelBooking();
    }
    return QuantumHotelBooking.instance;
  }

  async initialize(config: {
    quantumBits?: number;
    userId?: string;
    autoConnectWallet?: boolean;
    enableAI?: boolean;
    enableSpatial?: boolean;
  } = {}): Promise<void> {
    if (this.isInitialized) return;

    if (this.initializationPromise) {
      return this.initializationPromise;
    }

    this.initializationPromise = this.performInitialization(config);
    return this.initializationPromise;
  }

  private async performInitialization(config: any): Promise<void> {
    try {
      // Start initialization sequence
      await this.logger.quantum('Starting Quantum Hotel Booking initialization', { config });

      // 1. Initialize Quantum Core
      await this.quantum.initialize(config.quantumBits || 2048);
      await this.logger.info('Quantum core initialized');

      // 2. Initialize Authentication
      await this.auth.initialize();
      await this.logger.info('Quantum authentication initialized');

      // 3. Initialize Logger
      await this.logger.initialize();
      await this.logger.info('Quantum logger initialized');

      // 4. Initialize Error Handler
      await this.logger.info('Error handler ready');

      // 5. Initialize AI if enabled
      if (config.enableAI && config.userId) {
        await this.ai.initialize(config.userId, `session_${Date.now()}`);
        await this.logger.info('AI client initialized');
      }

      // 6. Initialize Spatial if enabled
      if (config.enableSpatial && config.userId) {
        await this.spatial.initialize(config.userId);
        await this.logger.info('Spatial client initialized');
      }

      // 7. Auto-connect wallet if requested
      if (config.autoConnectWallet) {
        try {
          await this.wallet.connect();
          await this.logger.info('Quantum wallet connected');
        } catch (error) {
          await this.logger.warn('Wallet auto-connect failed', { error });
        }
      }

      this.isInitialized = true;
      await this.logger.quantum('Quantum Hotel Booking fully initialized', {
        quantumBits: config.quantumBits,
        userId: config.userId,
        timestamp: Date.now()
      });

    } catch (error) {
      await this.logger.error('Initialization failed', { error });
      
      // Try to handle the error
      await ErrorHandler.handleError(error as Error, { phase: 'initialization' });
      
      throw new Error(`Failed to initialize Quantum Hotel Booking: ${error.message}`);
    }
  }

  async createBookingSession(userId: string): Promise<{
    sessionId: string;
    quantumToken: string;
    walletSession?: any;
    aiContext?: any;
    spatialRooms?: any[];
  }> {
    if (!this.isInitialized) {
      throw new Error('Quantum Hotel Booking not initialized');
    }

    await this.logger.info('Creating booking session', { userId });

    try {
      // 1. Create authentication session
      const authChallenge = await this.auth.createAuthChallenge(userId);
      await this.logger.debug('Auth challenge created', { userId });

      // 2. Verify challenge (simplified - in production would involve user signing)
      const authSession = await this.auth.verifyAuthChallenge(
        userId,
        'simulated_signature', // Replace with actual signature
        authChallenge.challenge
      );
      await this.logger.info('Auth session created', { sessionId: authSession.sessionId });

      // 3. Initialize AI for user
      await this.ai.initialize(userId, authSession.sessionId);
      await this.logger.debug('AI initialized for user', { userId });

      // 4. Initialize Spatial for user
      await this.spatial.initialize(userId);
      await this.logger.debug('Spatial initialized for user', { userId });

      // 5. Get available rooms
      const rooms = await this.discoverAvailableRooms();
      await this.logger.info('Available rooms discovered', { count: rooms.length });

      // 6. Create quantum entanglement between all components
      await this.createSessionEntanglement(authSession.sessionId);
      await this.logger.quantum('Session entanglement created', { sessionId: authSession.sessionId });

      return {
        sessionId: authSession.sessionId,
        quantumToken: authSession.quantumToken,
        aiContext: this.ai.getCurrentContext(),
        spatialRooms: rooms
      };

    } catch (error) {
      await this.logger.error('Failed to create booking session', { userId, error });
      throw error;
    }
  }

  private async discoverAvailableRooms(): Promise<any[]> {
    // In production, this would query a database or API
    // For now, create quantum rooms
    const rooms = [];
    
    for (let i = 1; i <= 5; i++) {
      try {
        const room = await this.spatial.createQuantumRoom(`room_${i}`);
        rooms.push(room);
      } catch (error) {
        await this.logger.warn('Failed to create quantum room', { roomId: `room_${i}`, error });
      }
    }

    return rooms;
  }

  private async createSessionEntanglement(sessionId: string): Promise<void> {
    // Get all quantum connections
    const connections = this.quantum.getAllConnections();
    
    // Filter connections belonging to this session
    const sessionConnections = connections.filter(conn => 
      conn.threadId.includes(sessionId) ||
      conn.threadId.includes('ai') ||
      conn.threadId.includes('spatial')
    );

    // Create entanglement between all session connections
    for (let i = 0; i < sessionConnections.length; i++) {
      for (let j = i + 1; j < sessionConnections.length; j++) {
        try {
          await this.quantum.createEntanglement(
            sessionConnections[i].id,
            sessionConnections[j].id
          );
        } catch (error) {
          await this.logger.warn('Failed to create entanglement', {
            connectionA: sessionConnections[i].id,
            connectionB: sessionConnections[j].id,
            error
          });
        }
      }
    }
  }

  async searchHotels(query: string, filters?: any): Promise<any[]> {
    if (!this.isInitialized) {
      throw new Error('Quantum Hotel Booking not initialized');
    }

    await this.logger.info('Searching hotels', { query, filters });

    try {
      // 1. Use quantum search for hotels
      const hotels = await this.loadHotelDatabase();
      const searchResults = await this.quantum.quantumSearch(
        hotels,
        (hotel) => this.matchesHotelQuery(hotel, query, filters)
      );

      // 2. Get AI recommendations
      const aiResponse = await this.ai.processMessage(
        `Find the best hotels for: ${query}`
      );

      // 3. Rank results using quantum algorithms
      const rankedResults = await this.rankHotelsQuantumly(searchResults, aiResponse);

      await this.logger.info('Hotel search completed', {
        query,
        results: rankedResults.length,
        quantumSpeedup: this.calculateSearchSpeedup(hotels.length, searchResults.length)
      });

      return rankedResults;

    } catch (error) {
      await this.logger.error('Hotel search failed', { query, error });
      throw error;
    }
  }

  private async loadHotelDatabase(): Promise<any[]> {
    // In production, this would load from API or database
    return Array.from({ length: 100 }, (_, i) => ({
      id: `hotel_${i}`,
      name: `Quantum Hotel ${i}`,
      location: `City ${i % 10}`,
      price: 100 + (i * 10),
      rating: 3 + (i % 3),
      amenities: this.generateAmenities(i),
      quantumVerified: i % 4 === 0
    }));
  }

  private matchesHotelQuery(hotel: any, query: string, filters?: any): boolean {
    const queryLower = query.toLowerCase();
    
    // Check name and location
    const matchesText = 
      hotel.name.toLowerCase().includes(queryLower) ||
      hotel.location.toLowerCase().includes(queryLower);

    // Apply filters if provided
    if (filters) {
      const matchesPrice = !filters.maxPrice || hotel.price <= filters.maxPrice;
      const matchesRating = !filters.minRating || hotel.rating >= filters.minRating;
      const matchesLocation = !filters.location || hotel.location === filters.location;
      
      return matchesText && matchesPrice && matchesRating && matchesLocation;
    }

    return matchesText;
  }

  private generateAmenities(index: number): string[] {
    const allAmenities = [
      'quantum_wifi', 'quantum_pool', 'quantum_gym', 'quantum_spa',
      'quantum_restaurant', 'quantum_bar', 'quantum_concierge',
      'ar_vr_rooms', 'iot_controlled', 'ai_assistant', 'blockchain_checkin'
    ];

    const count = 3 + (index % 5);
    return allAmenities
      .sort(() => Math.random() - 0.5)
      .slice(0, count);
  }

  private async rankHotelsQuantumly(
    hotels: any[],
    aiResponse: any
  ): Promise<any[]> {
    // Create quantum superposition of ranking criteria
    const rankingCriteria = await this.quantum.createSuperposition([
      'price',
      'rating',
      'amenities',
      'location',
      'quantum_verification',
      'ai_recommendation'
    ]);

    // Apply quantum ranking algorithm
    const rankedHotels = hotels.map(hotel => ({
      ...hotel,
      quantumScore: this.calculateQuantumScore(hotel, aiResponse, rankingCriteria)
    }));

    // Sort by quantum score
    return rankedHotels.sort((a, b) => b.quantumScore - a.quantumScore);
  }

  private calculateQuantumScore(
    hotel: any,
    aiResponse: any,
    rankingCriteria: any
  ): number {
    let score = 0;

    // Price (lower is better)
    score += (1000 - hotel.price) / 100;

    // Rating
    score += hotel.rating * 20;

    // Amenities
    score += hotel.amenities.length * 5;

    // Quantum verification bonus
    if (hotel.quantumVerified) {
      score += 50;
    }

    // AI sentiment influence
    if (aiResponse.emotion.valence > 0) {
      score *= 1.1;
    }

    // Apply quantum randomness
    score *= 0.9 + (Math.random() * 0.2);

    return score;
  }

  private calculateSearchSpeedup(total: number, found: number): number {
    // Calculate quantum speedup vs classical
    const classicalOps = total;
    const quantumOps = Math.sqrt(total) * Math.log2(found || 1);
    return classicalOps / quantumOps;
  }

  async bookHotel(
    hotelId: string,
    sessionId: string,
    dates: { checkIn: Date; checkOut: Date },
    guestInfo?: any
  ): Promise<{
    bookingId: string;
    confirmation: string;
    quantumProof: string;
    nftTokenId?: string;
  }> {
    if (!this.isInitialized) {
      throw new Error('Quantum Hotel Booking not initialized');
    }

    await this.logger.info('Booking hotel', { hotelId, sessionId, dates });

    try {
      // 1. Verify session
      const session = await this.auth.verifySession(sessionId, 'current_token'); // Replace with actual token
      
      // 2. Check permissions
      if (!this.auth.hasPermission(sessionId, 'book:hotel')) {
        throw new Error('Insufficient permissions to book hotel');
      }

      // 3. Create quantum booking proof
      const quantumProof = await this.createBookingProof(hotelId, session.userId, dates);

      // 4. Process payment (simplified)
      const paymentResult = await this.processQuantumPayment(sessionId, hotelId, guestInfo);

      // 5. Create booking record
      const bookingId = await this.createBookingRecord(
        hotelId,
        session.userId,
        dates,
        quantumProof,
        paymentResult
      );

      // 6. Generate confirmation
      const confirmation = await this.generateQuantumConfirmation(bookingId, quantumProof);

      // 7. Mint NFT if wallet connected
      let nftTokenId: string | undefined;
      const walletSession = this.wallet.getSession();
      if (walletSession) {
        try {
          nftTokenId = await this.wallet.mintAIExperienceNFT(
            `Booked ${hotelId}`,
            `Successfully booked hotel with quantum confirmation: ${confirmation}`
          );
          await this.logger.info('Booking NFT minted', { bookingId, nftTokenId });
        } catch (error) {
          await this.logger.warn('Failed to mint booking NFT', { bookingId, error });
        }
      }

      // 8. Send quantum notification
      await this.sendQuantumNotification(session.userId, bookingId, confirmation);

      await this.logger.quantum('Hotel booking completed', {
        bookingId,
        hotelId,
        userId: session.userId,
        quantumProof,
        nftTokenId
      });

      return {
        bookingId,
        confirmation,
        quantumProof,
        nftTokenId
      };

    } catch (error) {
      await this.logger.error('Hotel booking failed', { hotelId, sessionId, error });
      throw error;
    }
  }

  private async createBookingProof(
    hotelId: string,
    userId: string,
    dates: { checkIn: Date; checkOut: Date }
  ): Promise<string> {
    const proofData = {
      hotelId,
      userId,
      checkIn: dates.checkIn.toISOString(),
      checkOut: dates.checkOut.toISOString(),
      timestamp: Date.now(),
      quantumSignature: await this.utils.generateQuantumHash({
        hotelId,
        userId,
        timestamp: Date.now()
      })
    };

    const proofConnection = await this.quantum.createConnection({
      threadId: `booking_proof_${hotelId}_${userId}`,
      amplitude: 0.7071,
      phase: 0
    });

    // Apply booking quantum operations
    await this.quantum.applyOperation({
      operation: 'HADAMARD',
      qubits: [proofConnection.id],
      parameters: { proofData }
    });

    const measurement = await this.quantum.measure(proofConnection.id);
    return `qbooking_${measurement.value.toString(16)}`;
  }

  private async processQuantumPayment(
    sessionId: string,
    hotelId: string,
    guestInfo?: any
  ): Promise<any> {
    // Simplified payment processing
    // In production, would integrate with payment gateway and quantum crypto
    
    return {
      success: true,
      transactionId: `tx_${Date.now()}`,
      amount: 100, // Example amount
      currency: 'USD',
      quantumVerified: true
    };
  }

  private async createBookingRecord(
    hotelId: string,
    userId: string,
    dates: { checkIn: Date; checkOut: Date },
    quantumProof: string,
    paymentResult: any
  ): Promise<string> {
    const bookingId = `booking_${Date.now()}_${userId}`;
    
    // In production, would save to database
    // For now, store in quantum memory
    
    const bookingConnection = await this.quantum.createConnection({
      threadId: `booking_${bookingId}`,
      amplitude: 1,
      phase: 0
    });

    const bookingData = {
      bookingId,
      hotelId,
      userId,
      dates,
      quantumProof,
      paymentResult,
      status: 'confirmed',
      createdAt: new Date().toISOString()
    };

    await this.quantum.applyOperation({
      operation: 'CNOT',
      qubits: [bookingConnection.id],
      parameters: { bookingData }
    });

    return bookingId;
  }

  private async generateQuantumConfirmation(
    bookingId: string,
    quantumProof: string
  ): Promise<string> {
    const confirmationConnection = await this.quantum.createConnection({
      threadId: `confirmation_${bookingId}`,
      amplitude: 0.5,
      phase: Math.PI / 2
    });

    // Apply confirmation quantum operations
    await this.quantum.applyOperation({
      operation: 'HADAMARD',
      qubits: [confirmationConnection.id]
    });

    await this.quantum.applyOperation({
      operation: 'PAULI_X',
      qubits: [confirmationConnection.id],
      parameters: { bookingId, quantumProof }
    });

    const measurement = await this.quantum.measure(confirmationConnection.id);
    return `CONF-${measurement.value.toString(36).toUpperCase()}-${quantumProof.substring(0, 8)}`;
  }

  private async sendQuantumNotification(
    userId: string,
    bookingId: string,
    confirmation: string
  ): Promise<void> {
    // Create quantum notification entanglement
    const notificationConnection = await this.quantum.createConnection({
      threadId: `notification_${userId}_${bookingId}`,
      amplitude: 0.5,
      phase: 0
    });

    // Entangle with user's session
    const userConnections = this.quantum.getAllConnections()
      .filter(conn => conn.threadId.includes(userId));

    for (const userConnection of userConnections) {
      try {
        await this.quantum.createEntanglement(
          notificationConnection.id,
          userConnection.id
        );
      } catch (error) {
        await this.logger.warn('Failed to create notification entanglement', {
          userId,
          bookingId,
          error
        });
      }
    }

    // Apply notification operation
    await this.quantum.applyOperation({
      operation: 'PAULI_X',
      qubits: [notificationConnection.id],
      parameters: {
        type: 'booking_confirmation',
        bookingId,
        confirmation,
        timestamp: Date.now()
      }
    });

    await this.logger.info('Quantum notification sent', { userId, bookingId });
  }

  async getBookingStatus(bookingId: string, sessionId: string): Promise<any> {
    if (!this.isInitialized) {
      throw new Error('Quantum Hotel Booking not initialized');
    }

    await this.logger.info('Getting booking status', { bookingId, sessionId });

    try {
      // Verify session
      await this.auth.verifySession(sessionId, 'current_token'); // Replace with actual token

      // In production, would fetch from database
      // For now, simulate with quantum state
      
      const bookingConnection = this.quantum.getAllConnections()
        .find(conn => conn.threadId === `booking_${bookingId}`);

      if (!bookingConnection) {
        throw new Error('Booking not found');
      }

      const measurement = await this.quantum.measure(bookingConnection.id);
      
      // Simulate booking status based on quantum measurement
      const status = measurement.value > 0.5 ? 'confirmed' : 'pending';
      const lastUpdate = new Date(Date.now() - Math.abs(measurement.value) * 3600000);

      await this.logger.debug('Booking status retrieved', {
        bookingId,
        status,
        quantumValue: measurement.value
      });

      return {
        bookingId,
        status,
        lastUpdate,
        quantumVerified: measurement.probability > 0.8,
        quantumMeasurement: measurement
      };

    } catch (error) {
      await this.logger.error('Failed to get booking status', { bookingId, error });
      throw error;
    }
  }

  async cancelBooking(
    bookingId: string,
    sessionId: string,
    reason?: string
  ): Promise<{
    cancelled: boolean;
    refund?: any;
    quantumCancellationProof: string;
  }> {
    if (!this.isInitialized) {
      throw new Error('Quantum Hotel Booking not initialized');
    }

    await this.logger.info('Cancelling booking', { bookingId, sessionId, reason });

    try {
      // 1. Verify session
      const session = await this.auth.verifySession(sessionId, 'current_token');

      // 2. Check permissions
      if (!this.auth.hasPermission(sessionId, 'cancel:booking')) {
        throw new Error('Insufficient permissions to cancel booking');
      }

      // 3. Create quantum cancellation proof
      const cancellationProof = await this.createCancellationProof(bookingId, session.userId, reason);

      // 4. Process refund (simplified)
      const refund = await this.processQuantumRefund(bookingId, session.userId);

      // 5. Update booking status in quantum state
      await this.updateBookingQuantumState(bookingId, 'cancelled');

      // 6. Send cancellation notification
      await this.sendCancellationNotification(session.userId, bookingId, cancellationProof);

      await this.logger.quantum('Booking cancellation completed', {
        bookingId,
        userId: session.userId,
        cancellationProof,
        refund
      });

      return {
        cancelled: true,
        refund,
        quantumCancellationProof: cancellationProof
      };

    } catch (error) {
      await this.logger.error('Booking cancellation failed', { bookingId, error });
      throw error;
    }
  }

  private async createCancellationProof(
    bookingId: string,
    userId: string,
    reason?: string
  ): Promise<string> {
    const proofConnection = await this.quantum.createConnection({
      threadId: `cancellation_${bookingId}`,
      amplitude: 0.3, // Lower amplitude for cancellation
      phase: Math.PI // Opposite phase to booking
    });

    const proofData = {
      bookingId,
      userId,
      reason,
      timestamp: Date.now(),
      action: 'cancellation'
    };

    await this.quantum.applyOperation({
      operation: 'PAULI_Z',
      qubits: [proofConnection.id],
      parameters: { proofData }
    });

    const measurement = await this.quantum.measure(proofConnection.id);
    return `qcancel_${measurement.value.toString(16)}`;
  }

  private async processQuantumRefund(
    bookingId: string,
    userId: string
  ): Promise<any> {
    // Simplified refund processing
    return {
      success: true,
      refundId: `refund_${Date.now()}`,
      amount: 100, // Example amount
      currency: 'USD',
      quantumVerified: true,
      estimatedProcessing: '3-5 business days'
    };
  }

  private async updateBookingQuantumState(
    bookingId: string,
    status: string
  ): Promise<void> {
    const bookingConnection = this.quantum.getAllConnections()
      .find(conn => conn.threadId === `booking_${bookingId}`);

    if (bookingConnection) {
      await this.quantum.applyOperation({
        operation: status === 'cancelled' ? 'PAULI_Z' : 'PAULI_X',
        qubits: [bookingConnection.id],
        parameters: { newStatus: status }
      });
    }
  }

  private async sendCancellationNotification(
    userId: string,
    bookingId: string,
    cancellationProof: string
  ): Promise<void> {
    const notificationConnection = await this.quantum.createConnection({
      threadId: `cancellation_notification_${userId}_${bookingId}`,
      amplitude: 0.3,
      phase: Math.PI
    });

    // Apply cancellation notification operation
    await this.quantum.applyOperation({
      operation: 'PAULI_Z',
      qubits: [notificationConnection.id],
      parameters: {
        type: 'booking_cancellation',
        bookingId,
        cancellationProof,
        timestamp: Date.now()
      }
    });

    await this.logger.info('Cancellation notification sent', { userId, bookingId });
  }

  async getSystemStatus(): Promise<{
    quantum: any;
    ai: any;
    blockchain: any;
    spatial: any;
    auth: any;
    overall: string;
    quantumEntanglements: number;
  }> {
    if (!this.isInitialized) {
      return {
        quantum: { status: 'not_initialized' },
        ai: { status: 'not_initialized' },
        blockchain: { status: 'not_initialized' },
        spatial: { status: 'not_initialized' },
        auth: { status: 'not_initialized' },
        overall: 'offline',
        quantumEntanglements: 0
      };
    }

    try {
      // Get quantum system status
      const quantumConnections = this.quantum.getAllConnections();
      const quantumStatus = {
        connections: quantumConnections.length,
        coherence: this.calculateAverageCoherence(quantumConnections),
        status: 'online'
      };

      // Get AI status
      const aiContext = this.ai.getCurrentContext();
      const aiStatus = {
        initialized: !!aiContext.userId,
        conversationHistory: aiContext.conversationHistory.length,
        status: aiContext.userId ? 'online' : 'offline'
      };

      // Get blockchain status
      const walletSession = this.wallet.getSession();
      const blockchainStatus = {
        connected: this.wallet.isConnected(),
        address: walletSession?.walletAddress,
        chainId: walletSession?.chainId,
        status: walletSession ? 'online' : 'offline'
      };

      // Get spatial status
      const spatialRooms = this.spatial.getAllRooms();
      const spatialStatus = {
        rooms: spatialRooms.length,
        arActive: this.spatial.isARActiveStatus(),
        status: spatialRooms.length > 0 ? 'online' : 'offline'
      };

      // Get auth status
      const authSessions = this.auth.getAllSessions();
      const authStatus = {
        activeSessions: authSessions.length,
        status: authSessions.length > 0 ? 'online' : 'offline'
      };

      // Calculate quantum entanglements
      const entanglementGraph = this.quantum.getEntanglementGraph();
      const quantumEntanglements = Array.from(entanglementGraph.values())
        .reduce((sum, connections) => sum + connections.length, 0) / 2; // Divide by 2 for bidirectional

      // Determine overall status
      const statuses = [
        quantumStatus.status,
        aiStatus.status,
        blockchainStatus.status,
        spatialStatus.status,
        authStatus.status
      ];
      const onlineCount = statuses.filter(s => s === 'online').length;
      const overall = onlineCount >= 3 ? 'online' : 'degraded';

      return {
        quantum: quantumStatus,
        ai: aiStatus,
        blockchain: blockchainStatus,
        spatial: spatialStatus,
        auth: authStatus,
        overall,
        quantumEntanglements
      };

    } catch (error) {
      await this.logger.error('Failed to get system status', { error });
      throw error;
    }
  }

  private calculateAverageCoherence(connections: any[]): number {
    if (connections.length === 0) return 0;
    
    const now = Date.now();
    const totalCoherence = connections.reduce((sum, conn) => {
      const timeLeft = conn.coherenceTime - now;
      const coherence = Math.max(0, Math.min(1, timeLeft / 3600000)); // Normalize to 0-1
      return sum + coherence;
    }, 0);

    return totalCoherence / connections.length;
  }

  async destroy(): Promise<void> {
    await this.logger.quantum('Shutting down Quantum Hotel Booking');

    try {
      // Destroy components in reverse initialization order
      await this.spatial.destroy?.();
      await this.ai.destroy?.();
      await this.auth.destroy?.();
      await this.wallet.disconnect?.();
      await this.quantum.destroy?.();
      await this.logger.destroy?.();

      this.isInitialized = false;
      this.initializationPromise = null;

      await this.logger.info('Quantum Hotel Booking shut down successfully');
    } catch (error) {
      console.error('Failed to shut down Quantum Hotel Booking:', error);
    }
  }
}

// Create and export singleton instance
export const quantumHotelBooking = QuantumHotelBooking.getInstance();

// Export individual components for direct access
export {
  QuantumClient,
  QuantumWallet,
  AIClient,
  SpatialClient,
  QuantumAuth,
  QuantumLogger,
  ErrorHandler,
  QuantumUtils
};