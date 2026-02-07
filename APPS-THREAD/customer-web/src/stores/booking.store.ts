// APPS-THREAD/customer-web/src/stores/booking.store.ts
import { QuantumStoreBase, QuantumStoreConfig } from './base.store';
import { QuantumLogger } from '../lib/utils/logger';
import { QuantumUtils } from '../lib/utils/quantum-utils';
import { AuthStore } from './auth.store';

export interface Hotel {
  id: string;
  name: string;
  description: string;
  location: {
    city: string;
    country: string;
    coordinates: {
      lat: number;
      lng: number;
    };
    quantumCoordinates?: {
      x: number;
      y: number;
      z: number;
      phase: number;
    };
  };
  rating: number;
  pricePerNight: number;
  currency: string;
  amenities: string[];
  images: string[];
  quantumVerified: boolean;
  quantumProof?: string;
  aiRecommendationScore: number;
  availability: {
    totalRooms: number;
    availableRooms: number;
    dates: Record<string, number>; // date -> available rooms
  };
  reviews: Review[];
  quantumFeatures: {
    superpositionRooms: boolean;
    entanglementSecurity: boolean;
    quantumClimateControl: boolean;
    arVrEnabled: boolean;
  };
}

export interface Review {
  id: string;
  userId: string;
  rating: number;
  comment: string;
  date: string;
  helpful: number;
  quantumVerified: boolean;
  sentimentScore: number;
}

export interface Booking {
  id: string;
  hotelId: string;
  userId: string;
  dates: {
    checkIn: string;
    checkOut: string;
  };
  guests: {
    adults: number;
    children: number;
    infants: number;
  };
  rooms: Array<{
    type: string;
    count: number;
    price: number;
  }>;
  totalPrice: number;
  status: 'pending' | 'confirmed' | 'cancelled' | 'completed';
  paymentStatus: 'pending' | 'paid' | 'refunded' | 'failed';
  quantumProof: string;
  nftTokenId?: string;
  createdAt: number;
  updatedAt: number;
  specialRequests?: string;
  quantumFeatures: {
    quantumLock: boolean;
    aiConcierge: boolean;
    climatePreferences: Record<string, any>;
    arTour: boolean;
  };
  cancellationPolicy: {
    canCancel: boolean;
    freeCancellationUntil: string | null;
    penaltyPercentage: number;
  };
}

export interface SearchFilters {
  location?: string;
  checkIn?: string;
  checkOut?: string;
  guests?: {
    adults: number;
    children: number;
    infants: number;
  };
  priceRange?: {
    min: number;
    max: number;
  };
  rating?: number;
  amenities?: string[];
  quantumFeatures?: string[];
  sortBy?: 'price' | 'rating' | 'recommendation' | 'quantum' | 'distance';
  sortOrder?: 'asc' | 'desc';
}

export interface BookingState {
  hotels: Hotel[];
  filteredHotels: Hotel[];
  currentHotel: Hotel | null;
  bookings: Booking[];
  currentBooking: Booking | null;
  searchQuery: string;
  searchFilters: SearchFilters;
  searchResults: Hotel[];
  isLoading: boolean;
  isSearching: boolean;
  isBooking: boolean;
  error: string | null;
  selectedDates: {
    checkIn: string | null;
    checkOut: string | null;
  };
  selectedGuests: {
    adults: number;
    children: number;
    infants: number;
  };
  selectedRooms: Array<{
    type: string;
    count: number;
  }>;
  searchHistory: Array<{
    query: string;
    filters: SearchFilters;
    timestamp: number;
    resultsCount: number;
  }>;
  quantumSearchStats: {
    speedup: number;
    coherence: number;
    entanglementCount: number;
    lastSearchTime: number;
  };
  recommendations: Hotel[];
  wishlist: string[]; // Hotel IDs
}

const initialState: BookingState = {
  hotels: [],
  filteredHotels: [],
  currentHotel: null,
  bookings: [],
  currentBooking: null,
  searchQuery: '',
  searchFilters: {},
  searchResults: [],
  isLoading: false,
  isSearching: false,
  isBooking: false,
  error: null,
  selectedDates: {
    checkIn: null,
    checkOut: null
  },
  selectedGuests: {
    adults: 2,
    children: 0,
    infants: 0
  },
  selectedRooms: [{ type: 'standard', count: 1 }],
  searchHistory: [],
  quantumSearchStats: {
    speedup: 1,
    coherence: 1,
    entanglementCount: 0,
    lastSearchTime: 0
  },
  recommendations: [],
  wishlist: []
};

export class BookingStore extends QuantumStoreBase<BookingState> {
  private static instance: BookingStore;
  private authStore: AuthStore;
  private searchDebounceTimer: NodeJS.Timeout | null = null;
  private recommendationTimer: NodeJS.Timeout | null = null;

  private constructor() {
    super(initialState, {
      name: 'booking',
      enableQuantumPersistence: true,
      quantumPersistenceInterval: 60000,
      enableQuantumBackup: true,
      quantumBackupInterval: 120000,
      enableQuantumRecovery: true,
      maxQuantumStates: 100
    });

    this.authStore = AuthStore.getInstance();
    this.initialize().catch(console.error);
  }

  static getInstance(): BookingStore {
    if (!BookingStore.instance) {
      BookingStore.instance = new BookingStore();
    }
    return BookingStore.instance;
  }

  private async initialize(): Promise<void> {
    try {
      await this.logger.info('Initializing booking store');

      // Load mock hotels
      await this.loadHotels();

      // Load user bookings if authenticated
      await this.loadUserBookings();

      // Load wishlist
      await this.loadWishlist();

      // Start recommendation updates
      this.startRecommendationUpdates();

      await this.logger.info('Booking store initialized');

    } catch (error) {
      await this.logger.error('Booking store initialization failed', { error });
      await this.setState({ error: error.message });
    }
  }

  private async loadHotels(): Promise<void> {
    try {
      await this.setState({ isLoading: true });

      // In production, this would be an API call
      // For demo, generate mock hotels
      const mockHotels = await this.generateMockHotels();
      
      await this.setState({
        hotels: mockHotels,
        filteredHotels: mockHotels,
        isLoading: false
      });

      await this.logger.info('Hotels loaded', { count: mockHotels.length });

    } catch (error) {
      await this.setState({ error: error.message, isLoading: false });
      await this.logger.error('Failed to load hotels', { error });
    }
  }

  private async loadUserBookings(): Promise<void> {
    const authState = this.authStore.getState();
    if (!authState.isAuthenticated || !authState.userProfile) {
      return;
    }

    try {
      await this.setState({ isLoading: true });

      // In production, this would be an API call
      // For demo, generate mock bookings
      const mockBookings = await this.generateMockBookings(authState.userProfile.id);
      
      await this.setState({
        bookings: mockBookings,
        isLoading: false
      });

      await this.logger.info('User bookings loaded', {
        userId: authState.userProfile.id,
        count: mockBookings.length
      });

    } catch (error) {
      await this.setState({ isLoading: false });
      await this.logger.warn('Failed to load user bookings', { error });
    }
  }

  private async loadWishlist(): Promise<void> {
    try {
      const saved = localStorage.getItem('quantum_wishlist');
      if (saved) {
        const wishlist = JSON.parse(saved);
        await this.setState({ wishlist });
      }
    } catch (error) {
      await this.logger.warn('Failed to load wishlist', { error });
    }
  }

  private async saveWishlist(): Promise<void> {
    try {
      localStorage.setItem('quantum_wishlist', JSON.stringify(this.state.wishlist));
    } catch (error) {
      await this.logger.warn('Failed to save wishlist', { error });
    }
  }

  private startRecommendationUpdates(): void {
    this.recommendationTimer = setInterval(async () => {
      await this.updateRecommendations();
    }, 300000); // Update every 5 minutes
  }

  async searchHotels(query: string, filters?: Partial<SearchFilters>): Promise<void> {
    try {
      // Clear previous debounce timer
      if (this.searchDebounceTimer) {
        clearTimeout(this.searchDebounceTimer);
      }

      // Set loading state
      await this.setState({
        isSearching: true,
        error: null,
        searchQuery: query,
        searchFilters: filters ? { ...this.state.searchFilters, ...filters } : this.state.searchFilters
      });

      // Debounce search
      this.searchDebounceTimer = setTimeout(async () => {
        await this.performSearch();
      }, 300); // 300ms debounce

    } catch (error) {
      await this.setState({ error: error.message, isSearching: false });
      await this.logger.error('Search setup failed', { error });
    }
  }

  private async performSearch(): Promise<void> {
    try {
      const startTime = Date.now();
      const { searchQuery, searchFilters, hotels } = this.state;

      // Apply quantum search if query is complex enough
      let results: Hotel[];
      if (searchQuery.length >= 3) {
        results = await this.performQuantumSearch(searchQuery, searchFilters);
      } else {
        results = this.performClassicalSearch(searchQuery, searchFilters);
      }

      // Update search results
      await this.setState({
        searchResults: results,
        filteredHotels: results,
        isSearching: false
      });

      // Update search history
      await this.updateSearchHistory(searchQuery, searchFilters, results.length);

      // Update quantum stats
      const searchTime = Date.now() - startTime;
      const quantumSpeedup = searchQuery.length >= 3 ? 
        (hotels.length / Math.sqrt(hotels.length)) * (searchTime / 100) : 1;

      await this.setState({
        quantumSearchStats: {
          speedup: quantumSpeedup,
          coherence: await this.calculateQuantumCoherence(),
          entanglementCount: this.entanglementIds.length,
          lastSearchTime: Date.now()
        }
      });

      await this.logger.info('Hotel search completed', {
        query: searchQuery,
        results: results.length,
        quantumSpeedup,
        searchTime
      });

    } catch (error) {
      await this.setState({ error: error.message, isSearching: false });
      await this.logger.error('Search failed', { error });
    }
  }

  private async performQuantumSearch(
    query: string,
    filters: SearchFilters
  ): Promise<Hotel[]> {
    // Create quantum search circuit
    const searchCircuit = await this.createSearchCircuit(query, filters);

    // Apply quantum search algorithm (Grover's algorithm)
    const iterations = Math.floor(Math.sqrt(this.state.hotels.length));
    
    let quantumState = await this.initializeQuantumSearchState();

    for (let i = 0; i < iterations; i++) {
      // Apply oracle to mark matching hotels
      quantumState = await this.applySearchOracle(quantumState, query, filters);
      
      // Apply diffusion operator
      quantumState = await this.applyDiffusionOperator(quantumState);
    }

    // Measure results
    const results = await this.measureSearchResults(quantumState);
    return results;
  }

  private async createSearchCircuit(
    query: string,
    filters: SearchFilters
  ): Promise<any> {
    const circuitConnection = await this.quantumClient.createConnection({
      threadId: `search_circuit_${Date.now()}`,
      amplitude: 0.7071,
      phase: 0
    });

    // Encode search parameters
    await this.quantumClient.applyOperation({
      operation: 'HADAMARD',
      qubits: [circuitConnection.id],
      parameters: { query, filters, timestamp: Date.now() }
    });

    return circuitConnection;
  }

  private async initializeQuantumSearchState(): Promise<any> {
    // Create superposition of all hotels
    const hotelStates = this.state.hotels.map((hotel, index) => ({
      hotel,
      amplitude: 1 / Math.sqrt(this.state.hotels.length),
      phase: (index * 2 * Math.PI) / this.state.hotels.length
    }));

    const superposition = await this.quantumClient.createSuperposition(
      hotelStates.map(h => h.hotel),
      hotelStates.map(h => h.amplitude)
    );

    return superposition;
  }

  private async applySearchOracle(
    quantumState: any,
    query: string,
    filters: SearchFilters
  ): Promise<any> {
    // Create oracle that marks hotels matching the query
    const oracleConnection = await this.quantumClient.createConnection({
      threadId: `search_oracle_${Date.now()}`,
      amplitude: 1,
      phase: Math.PI
    });

    await this.quantumClient.applyOperation({
      operation: 'ORACLE',
      qubits: [quantumState.id, oracleConnection.id],
      parameters: {
        query,
        filters,
        operation: 'mark_matches'
      }
    });

    return quantumState;
  }

  private async applyDiffusionOperator(quantumState: any): Promise<any> {
    // Apply diffusion operator to amplify marked states
    await this.quantumClient.applyOperation({
      operation: 'DIFFUSION',
      qubits: [quantumState.id],
      parameters: { operation: 'amplify' }
    });

    return quantumState;
  }

  private async measureSearchResults(quantumState: any): Promise<Hotel[]> {
    // Measure quantum state to get results
    const measurement = await this.quantumClient.measure(quantumState.id);

    // Convert measurement to hotel results
    // This is simplified - in production, would use proper decoding
    const resultIndices = this.decodeMeasurement(measurement.value);
    const results = resultIndices.map(index => this.state.hotels[index % this.state.hotels.length]);

    // Filter out duplicates and sort by relevance
    const uniqueResults = this.removeDuplicates(results);
    return this.sortByRelevance(uniqueResults);
  }

  private decodeMeasurement(value: number): number[] {
    // Decode quantum measurement to hotel indices
    const indices: number[] = [];
    const binary = Math.abs(value).toString(2);
    
    for (let i = 0; i < binary.length; i++) {
      if (binary[i] === '1') {
        indices.push(i % this.state.hotels.length);
      }
    }

    return indices.length > 0 ? indices : [0]; // Fallback to first hotel
  }

  private removeDuplicates(hotels: Hotel[]): Hotel[] {
    const seen = new Set();
    return hotels.filter(hotel => {
      const key = hotel.id;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  }

  private sortByRelevance(hotels: Hotel[]): Hotel[] {
    return hotels.sort((a, b) => {
      // Sort by AI recommendation score, then rating, then price
      if (a.aiRecommendationScore !== b.aiRecommendationScore) {
        return b.aiRecommendationScore - a.aiRecommendationScore;
      }
      if (a.rating !== b.rating) {
        return b.rating - a.rating;
      }
      return a.pricePerNight - b.pricePerNight;
    });
  }

  private performClassicalSearch(
    query: string,
    filters: SearchFilters
  ): Hotel[] {
    let results = [...this.state.hotels];

    // Apply text search
    if (query) {
      const queryLower = query.toLowerCase();
      results = results.filter(hotel =>
        hotel.name.toLowerCase().includes(queryLower) ||
        hotel.description.toLowerCase().includes(queryLower) ||
        hotel.location.city.toLowerCase().includes(queryLower) ||
        hotel.location.country.toLowerCase().includes(queryLower)
      );
    }

    // Apply filters
    if (filters.location) {
      results = results.filter(hotel =>
        hotel.location.city.toLowerCase().includes(filters.location!.toLowerCase()) ||
        hotel.location.country.toLowerCase().includes(filters.location!.toLowerCase())
      );
    }

    if (filters.priceRange) {
      results = results.filter(hotel =>
        hotel.pricePerNight >= filters.priceRange!.min &&
        hotel.pricePerNight <= filters.priceRange!.max
      );
    }

    if (filters.rating) {
      results = results.filter(hotel => hotel.rating >= filters.rating!);
    }

    if (filters.amenities && filters.amenities.length > 0) {
      results = results.filter(hotel =>
        filters.amenities!.every(amenity => hotel.amenities.includes(amenity))
      );
    }

    if (filters.quantumFeatures && filters.quantumFeatures.length > 0) {
      results = results.filter(hotel =>
        filters.quantumFeatures!.every(feature => {
          if (feature === 'superpositionRooms') return hotel.quantumFeatures.superpositionRooms;
          if (feature === 'entanglementSecurity') return hotel.quantumFeatures.entanglementSecurity;
          if (feature === 'quantumClimateControl') return hotel.quantumFeatures.quantumClimateControl;
          if (feature === 'arVrEnabled') return hotel.quantumFeatures.arVrEnabled;
          return false;
        })
      );
    }

    // Apply sorting
    if (filters.sortBy) {
      results = this.sortResults(results, filters.sortBy, filters.sortOrder);
    }

    return results;
  }

  private sortResults(
    hotels: Hotel[],
    sortBy: string,
    sortOrder: 'asc' | 'desc' = 'desc'
  ): Hotel[] {
    const order = sortOrder === 'asc' ? 1 : -1;

    switch (sortBy) {
      case 'price':
        return hotels.sort((a, b) => (a.pricePerNight - b.pricePerNight) * order);
      case 'rating':
        return hotels.sort((a, b) => (a.rating - b.rating) * order);
      case 'recommendation':
        return hotels.sort((a, b) => (a.aiRecommendationScore - b.aiRecommendationScore) * order);
      case 'quantum':
        return hotels.sort((a, b) => {
          const aScore = a.quantumVerified ? 1 : 0;
          const bScore = b.quantumVerified ? 1 : 0;
          return (aScore - bScore) * order;
        });
      default:
        return hotels;
    }
  }

  private async updateSearchHistory(
    query: string,
    filters: SearchFilters,
    resultsCount: number
  ): Promise<void> {
    const newEntry = {
      query,
      filters,
      timestamp: Date.now(),
      resultsCount
    };

    await this.setState({
      searchHistory: [newEntry, ...this.state.searchHistory.slice(0, 9)] // Keep last 10 searches
    });
  }

  private async calculateQuantumCoherence(): Promise<number> {
    if (!this.quantumState) return 1;

    try {
      const measurement = await this.quantumClient.measure(this.quantumState.id);
      return measurement.probability;
    } catch (error) {
      await this.logger.warn('Failed to calculate quantum coherence', { error });
      return 0.5;
    }
  }

  async selectHotel(hotelId: string): Promise<void> {
    try {
      const hotel = this.state.hotels.find(h => h.id === hotelId);
      if (!hotel) {
        throw new Error('Hotel not found');
      }

      await this.setState({
        currentHotel: hotel,
        error: null
      });

      await this.createOperation('SELECT_HOTEL', {
        hotelId,
        hotelName: hotel.name,
        timestamp: Date.now()
      });

      await this.logger.info('Hotel selected', { hotelId, hotelName: hotel.name });

    } catch (error) {
      await this.setState({ error: error.message });
      await this.logger.error('Failed to select hotel', { hotelId, error });
      throw error;
    }
  }

  async setSelectedDates(checkIn: string, checkOut: string): Promise<void> {
    try {
      // Validate dates
      const checkInDate = new Date(checkIn);
      const checkOutDate = new Date(checkOut);
      const today = new Date();

      if (checkInDate < today) {
        throw new Error('Check-in date cannot be in the past');
      }

      if (checkOutDate <= checkInDate) {
        throw new Error('Check-out date must be after check-in date');
      }

      await this.setState({
        selectedDates: { checkIn, checkOut },
        error: null
      });

      // Check availability for the selected hotel
      if (this.state.currentHotel) {
        await this.checkAvailability(this.state.currentHotel.id, checkIn, checkOut);
      }

      await this.createOperation('SET_DATES', {
        checkIn,
        checkOut,
        timestamp: Date.now()
      });

    } catch (error) {
      await this.setState({ error: error.message });
      await this.logger.error('Failed to set dates', { checkIn, checkOut, error });
      throw error;
    }
  }

  async setSelectedGuests(guests: { adults: number; children: number; infants: number }): Promise<void> {
    try {
      if (guests.adults < 1) {
        throw new Error('At least one adult is required');
      }

      if (guests.adults + guests.children > 10) {
        throw new Error('Maximum 10 guests per booking');
      }

      await this.setState({
        selectedGuests: guests,
        error: null
      });

      await this.createOperation('SET_GUESTS', {
        guests,
        timestamp: Date.now()
      });

    } catch (error) {
      await this.setState({ error: error.message });
      await this.logger.error('Failed to set guests', { guests, error });
      throw error;
    }
  }

  async setSelectedRooms(rooms: Array<{ type: string; count: number }>): Promise<void> {
    try {
      if (rooms.length === 0) {
        throw new Error('At least one room is required');
      }

      const totalRooms = rooms.reduce((sum, room) => sum + room.count, 0);
      if (totalRooms > 5) {
        throw new Error('Maximum 5 rooms per booking');
      }

      await this.setState({
        selectedRooms: rooms,
        error: null
      });

      await this.createOperation('SET_ROOMS', {
        rooms,
        timestamp: Date.now()
      });

    } catch (error) {
      await this.setState({ error: error.message });
      await this.logger.error('Failed to set rooms', { rooms, error });
      throw error;
    }
  }

  async checkAvailability(hotelId: string, checkIn: string, checkOut: string): Promise<boolean> {
    try {
      const hotel = this.state.hotels.find(h => h.id === hotelId);
      if (!hotel) {
        throw new Error('Hotel not found');
      }

      // Calculate nights
      const checkInDate = new Date(checkIn);
      const checkOutDate = new Date(checkOut);
      const nights = Math.ceil((checkOutDate.getTime() - checkInDate.getTime()) / (1000 * 60 * 60 * 24));

      // Check availability for each date
      let currentDate = new Date(checkInDate);
      while (currentDate < checkOutDate) {
        const dateKey = currentDate.toISOString().split('T')[0];
        const availableRooms = hotel.availability.dates[dateKey] || hotel.availability.totalRooms;
        
        if (availableRooms < (this.state.selectedRooms?.reduce((sum, r) => sum + r.count, 0) || 1)) {
          return false;
        }

        currentDate.setDate(currentDate.getDate() + 1);
      }

      return true;

    } catch (error) {
      await this.logger.error('Availability check failed', { hotelId, checkIn, checkOut, error });
      return false;
    }
  }

  async createBooking(specialRequests?: string): Promise<Booking> {
    try {
      await this.setState({ isBooking: true, error: null });

      const authState = this.authStore.getState();
      if (!authState.isAuthenticated || !authState.userProfile) {
        throw new Error('Authentication required');
      }

      const { currentHotel, selectedDates, selectedGuests, selectedRooms } = this.state;

      if (!currentHotel) {
        throw new Error('No hotel selected');
      }

      if (!selectedDates.checkIn || !selectedDates.checkOut) {
        throw new Error('Dates not selected');
      }

      // Check availability
      const isAvailable = await this.checkAvailability(
        currentHotel.id,
        selectedDates.checkIn,
        selectedDates.checkOut
      );

      if (!isAvailable) {
        throw new Error('Selected rooms are not available for the chosen dates');
      }

      // Calculate total price
      const nights = this.calculateNights(selectedDates.checkIn, selectedDates.checkOut);
      const totalPrice = this.calculateTotalPrice(currentHotel, selectedRooms, nights);

      // Generate quantum proof
      const quantumProof = await this.generateBookingQuantumProof(
        authState.userProfile.id,
        currentHotel.id,
        selectedDates,
        totalPrice
      );

      // Create booking object
      const booking: Booking = {
        id: `booking_${Date.now()}_${authState.userProfile.id}`,
        hotelId: currentHotel.id,
        userId: authState.userProfile.id,
        dates: {
          checkIn: selectedDates.checkIn,
          checkOut: selectedDates.checkOut
        },
        guests: selectedGuests,
        rooms: selectedRooms.map(room => ({
          ...room,
          price: currentHotel.pricePerNight * room.count * nights
        })),
        totalPrice,
        status: 'pending',
        paymentStatus: 'pending',
        quantumProof,
        createdAt: Date.now(),
        updatedAt: Date.now(),
        specialRequests,
        quantumFeatures: {
          quantumLock: currentHotel.quantumFeatures.entanglementSecurity,
          aiConcierge: true,
          climatePreferences: {},
          arTour: currentHotel.quantumFeatures.arVrEnabled
        },
        cancellationPolicy: {
          canCancel: true,
          freeCancellationUntil: this.calculateFreeCancellationDate(selectedDates.checkIn),
          penaltyPercentage: 10
        }
      };

      // Add to bookings
      await this.setState({
        bookings: [...this.state.bookings, booking],
        currentBooking: booking,
        isBooking: false
      });

      // Update hotel availability
      await this.updateHotelAvailability(currentHotel.id, selectedDates, selectedRooms);

      // Create booking operation
      await this.createOperation('CREATE_BOOKING', {
        bookingId: booking.id,
        hotelId: currentHotel.id,
        userId: authState.userProfile.id,
        totalPrice,
        quantumProof,
        timestamp: Date.now()
      }, authState.userProfile.id);

      await this.logger.info('Booking created', {
        bookingId: booking.id,
        hotelId: currentHotel.id,
        userId: authState.userProfile.id,
        totalPrice
      });

      return booking;

    } catch (error) {
      await this.setState({ error: error.message, isBooking: false });
      await this.logger.error('Booking creation failed', { error });
      throw error;
    }
  }

  private calculateNights(checkIn: string, checkOut: string): number {
    const checkInDate = new Date(checkIn);
    const checkOutDate = new Date(checkOut);
    return Math.ceil((checkOutDate.getTime() - checkInDate.getTime()) / (1000 * 60 * 60 * 24));
  }

  private calculateTotalPrice(
    hotel: Hotel,
    rooms: Array<{ type: string; count: number }>,
    nights: number
  ): number {
    const roomCount = rooms.reduce((sum, room) => sum + room.count, 0);
    return hotel.pricePerNight * roomCount * nights;
  }

  private async generateBookingQuantumProof(
    userId: string,
    hotelId: string,
    dates: { checkIn: string; checkOut: string },
    totalPrice: number
  ): Promise<string> {
    const proofConnection = await this.quantumClient.createConnection({
      threadId: `booking_proof_${Date.now()}`,
      amplitude: 0.5,
      phase: 0
    });

    const proofData = {
      userId,
      hotelId,
      dates,
      totalPrice,
      timestamp: Date.now()
    };

    await this.quantumClient.applyOperation({
      operation: 'HADAMARD',
      qubits: [proofConnection.id],
      parameters: { proofData }
    });

    const measurement = await this.quantumClient.measure(proofConnection.id);
    return `qbooking_${measurement.value.toString(16)}`;
  }

  private calculateFreeCancellationDate(checkIn: string): string {
    const checkInDate = new Date(checkIn);
    const freeCancellationDate = new Date(checkInDate);
    freeCancellationDate.setDate(checkInDate.getDate() - 3); // 3 days before check-in
    return freeCancellationDate.toISOString().split('T')[0];
  }

  private async updateHotelAvailability(
    hotelId: string,
    dates: { checkIn: string; checkOut: string },
    rooms: Array<{ type: string; count: number }>
  ): Promise<void> {
    const totalRooms = rooms.reduce((sum, room) => sum + room.count, 0);
    const checkInDate = new Date(dates.checkIn);
    const checkOutDate = new Date(dates.checkOut);

    // Update hotels array
    const updatedHotels = this.state.hotels.map(hotel => {
      if (hotel.id === hotelId) {
        const updatedDates = { ...hotel.availability.dates };
        let currentDate = new Date(checkInDate);

        while (currentDate < checkOutDate) {
          const dateKey = currentDate.toISOString().split('T')[0];
          updatedDates[dateKey] = (updatedDates[dateKey] || hotel.availability.totalRooms) - totalRooms;
          currentDate.setDate(currentDate.getDate() + 1);
        }

        return {
          ...hotel,
          availability: {
            ...hotel.availability,
            dates: updatedDates,
            availableRooms: hotel.availability.availableRooms - totalRooms
          }
        };
      }
      return hotel;
    });

    await this.setState({ hotels: updatedHotels });
  }

  async confirmBooking(bookingId: string, paymentDetails?: any): Promise<void> {
    try {
      await this.setState({ isBooking: true, error: null });

      const booking = this.state.bookings.find(b => b.id === bookingId);
      if (!booking) {
        throw new Error('Booking not found');
      }

      // Simulate payment processing
      const paymentSuccess = await this.processPayment(booking, paymentDetails);
      if (!paymentSuccess) {
        throw new Error('Payment failed');
      }

      // Update booking status
      const updatedBookings = this.state.bookings.map(b => {
        if (b.id === bookingId) {
          return {
            ...b,
            status: 'confirmed',
            paymentStatus: 'paid',
            updatedAt: Date.now()
          };
        }
        return b;
      });

      await this.setState({
        bookings: updatedBookings,
        currentBooking: updatedBookings.find(b => b.id === bookingId) || null,
        isBooking: false
      });

      await this.createOperation('CONFIRM_BOOKING', {
        bookingId,
        paymentStatus: 'paid',
        timestamp: Date.now()
      }, booking.userId);

      await this.logger.info('Booking confirmed', { bookingId });

    } catch (error) {
      await this.setState({ error: error.message, isBooking: false });
      await this.logger.error('Booking confirmation failed', { bookingId, error });
      throw error;
    }
  }

  private async processPayment(booking: Booking, paymentDetails?: any): Promise<boolean> {
    // Simulate payment processing
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    // For demo, always succeed
    return true;
  }

  async cancelBooking(bookingId: string, reason?: string): Promise<void> {
    try {
      await this.setState({ isLoading: true, error: null });

      const booking = this.state.bookings.find(b => b.id === bookingId);
      if (!booking) {
        throw new Error('Booking not found');
      }

      // Check cancellation policy
      const canCancel = this.checkCancellationPolicy(booking);
      if (!canCancel) {
        throw new Error('Cancellation not allowed or penalty applies');
      }

      // Update booking status
      const updatedBookings = this.state.bookings.map(b => {
        if (b.id === bookingId) {
          return {
            ...b,
            status: 'cancelled',
            paymentStatus: 'refunded',
            updatedAt: Date.now()
          };
        }
        return b;
      });

      // Restore hotel availability
      await this.restoreHotelAvailability(booking);

      await this.setState({
        bookings: updatedBookings,
        currentBooking: updatedBookings.find(b => b.id === bookingId) || null,
        isLoading: false
      });

      await this.createOperation('CANCEL_BOOKING', {
        bookingId,
        reason,
        timestamp: Date.now()
      }, booking.userId);

      await this.logger.info('Booking cancelled', { bookingId, reason });

    } catch (error) {
      await this.setState({ error: error.message, isLoading: false });
      await this.logger.error('Booking cancellation failed', { bookingId, error });
      throw error;
    }
  }

  private checkCancellationPolicy(booking: Booking): boolean {
    if (!booking.cancellationPolicy.canCancel) {
      return false;
    }

    const today = new Date();
    const checkInDate = new Date(booking.dates.checkIn);

    // Check if within free cancellation period
    if (booking.cancellationPolicy.freeCancellationUntil) {
      const freeCancellationDate = new Date(booking.cancellationPolicy.freeCancellationUntil);
      if (today <= freeCancellationDate) {
        return true;
      }
    }

    // Check if penalty applies
    const daysUntilCheckIn = Math.ceil((checkInDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
    return daysUntilCheckIn >= 1; // Can cancel up to 1 day before with penalty

    // In production, would also check penalty amount and process refund
  }

  private async restoreHotelAvailability(booking: Booking): Promise<void> {
    const hotel = this.state.hotels.find(h => h.id === booking.hotelId);
    if (!hotel) return;

    const totalRooms = booking.rooms.reduce((sum, room) => sum + room.count, 0);
    const checkInDate = new Date(booking.dates.checkIn);
    const checkOutDate = new Date(booking.dates.checkOut);

    // Update hotels array
    const updatedHotels = this.state.hotels.map(h => {
      if (h.id === booking.hotelId) {
        const updatedDates = { ...h.availability.dates };
        let currentDate = new Date(checkInDate);

        while (currentDate < checkOutDate) {
          const dateKey = currentDate.toISOString().split('T')[0];
          updatedDates[dateKey] = (updatedDates[dateKey] || 0) + totalRooms;
          currentDate.setDate(currentDate.getDate() + 1);
        }

        return {
          ...h,
          availability: {
            ...h.availability,
            dates: updatedDates,
            availableRooms: h.availability.availableRooms + totalRooms
          }
        };
      }
      return h;
    });

    await this.setState({ hotels: updatedHotels });
  }

  async toggleWishlist(hotelId: string): Promise<void> {
    try {
      const isInWishlist = this.state.wishlist.includes(hotelId);
      let updatedWishlist: string[];

      if (isInWishlist) {
        updatedWishlist = this.state.wishlist.filter(id => id !== hotelId);
      } else {
        updatedWishlist = [...this.state.wishlist, hotelId];
      }

      await this.setState({ wishlist: updatedWishlist });
      await this.saveWishlist();

      const operation = isInWishlist ? 'REMOVE_FROM_WISHLIST' : 'ADD_TO_WISHLIST';
      await this.createOperation(operation, {
        hotelId,
        timestamp: Date.now()
      });

      await this.logger.info('Wishlist updated', {
        hotelId,
        action: isInWishlist ? 'removed' : 'added'
      });

    } catch (error) {
      await this.logger.error('Wishlist update failed', { hotelId, error });
      throw error;
    }
  }

  async clearSearch(): Promise<void> {
    await this.setState({
      searchQuery: '',
      searchResults: [],
      filteredHotels: this.state.hotels,
      searchFilters: {}
    });

    await this.createOperation('CLEAR_SEARCH', { timestamp: Date.now() });
  }

  async updateRecommendations(): Promise<void> {
    try {
      const authState = this.authStore.getState();
      if (!authState.isAuthenticated || !authState.userProfile) {
        return;
      }

      // Get user's booking history
      const userBookings = this.state.bookings.filter(b => b.userId === authState.userProfile!.id);
      const bookedHotelIds = userBookings.map(b => b.hotelId);

      // Get wishlist hotels
      const wishlistHotels = this.state.hotels.filter(h => this.state.wishlist.includes(h.id));

      // Generate recommendations based on history and preferences
      let recommendations: Hotel[] = [];

      // 1. Similar to wishlist
      if (wishlistHotels.length > 0) {
        const similarToWishlist = this.findSimilarHotels(wishlistHotels[0]);
        recommendations.push(...similarToWishlist);
      }

      // 2. Similar to previously booked
      if (bookedHotelIds.length > 0) {
        const lastBooking = userBookings[userBookings.length - 1];
        const lastHotel = this.state.hotels.find(h => h.id === lastBooking.hotelId);
        if (lastHotel) {
          const similarToPrevious = this.findSimilarHotels(lastHotel);
          recommendations.push(...similarToPrevious);
        }
      }

      // 3. Popular hotels with good ratings
      const popularHotels = this.state.hotels
        .filter(h => h.rating >= 4.5)
        .sort((a, b) => b.reviews.length - a.reviews.length)
        .slice(0, 5);

      recommendations.push(...popularHotels);

      // 4. Quantum-enhanced hotels
      const quantumHotels = this.state.hotels
        .filter(h => h.quantumVerified)
        .slice(0, 3);

      recommendations.push(...quantumHotels);

      // Remove duplicates and limit
      const uniqueRecommendations = this.removeDuplicates(recommendations).slice(0, 10);

      // Calculate AI recommendation scores
      const scoredRecommendations = uniqueRecommendations.map(hotel => ({
        ...hotel,
        aiRecommendationScore: this.calculateRecommendationScore(hotel, authState.userProfile!)
      }));

      // Sort by score
      scoredRecommendations.sort((a, b) => b.aiRecommendationScore - a.aiRecommendationScore);

      await this.setState({ recommendations: scoredRecommendations });

      await this.logger.debug('Recommendations updated', {
        count: scoredRecommendations.length,
        userId: authState.userProfile.id
      });

    } catch (error) {
      await this.logger.warn('Failed to update recommendations', { error });
    }
  }

  private findSimilarHotels(sourceHotel: Hotel): Hotel[] {
    return this.state.hotels
      .filter(hotel => 
        hotel.id !== sourceHotel.id &&
        (
          hotel.location.city === sourceHotel.location.city ||
          Math.abs(hotel.pricePerNight - sourceHotel.pricePerNight) / sourceHotel.pricePerNight < 0.3 ||
          this.similarAmenities(hotel.amenities, sourceHotel.amenities) > 0.5
        )
      )
      .slice(0, 5);
  }

  private similarAmenities(amenities1: string[], amenities2: string[]): number {
    const set1 = new Set(amenities1);
    const set2 = new Set(amenities2);
    const intersection = [...set1].filter(x => set2.has(x)).length;
    const union = new Set([...amenities1, ...amenities2]).size;
    return union === 0 ? 0 : intersection / union;
  }

  private calculateRecommendationScore(hotel: Hotel, userProfile: any): number {
    let score = hotel.rating * 20; // Base score from rating

    // Price preference (lower is better)
    const priceScore = Math.max(0, 100 - (hotel.pricePerNight / 100));
    score += priceScore * 0.3;

    // Location preference (if user has preferred locations)
    if (userProfile.preferences?.preferredLocations?.includes(hotel.location.city)) {
      score += 30;
    }

    // Amenities matching
    const preferredAmenities = userProfile.preferences?.preferredAmenities || [];
    const amenityMatch = this.similarAmenities(hotel.amenities, preferredAmenities);
    score += amenityMatch * 40;

    // Quantum features bonus
    if (hotel.quantumVerified) {
      score += 25;
    }

    // Recent reviews bonus
    const recentReviews = hotel.reviews.filter(r => {
      const reviewDate = new Date(r.date);
      const sixMonthsAgo = new Date();
      sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);
      return reviewDate > sixMonthsAgo;
    });

    if (recentReviews.length > 0) {
      const recentRating = recentReviews.reduce((sum, r) => sum + r.rating, 0) / recentReviews.length;
      score += recentRating * 10;
    }

    // Normalize to 0-100
    return Math.min(100, Math.max(0, score));
  }

  async getBookingStats(): Promise<{
    totalBookings: number;
    confirmedBookings: number;
    cancelledBookings: number;
    totalSpent: number;
    favoriteHotel: string | null;
    averageRating: number;
    quantumBookings: number;
  }> {
    const authState = this.authStore.getState();
    if (!authState.isAuthenticated || !authState.userProfile) {
      return {
        totalBookings: 0,
        confirmedBookings: 0,
        cancelledBookings: 0,
        totalSpent: 0,
        favoriteHotel: null,
        averageRating: 0,
        quantumBookings: 0
      };
    }

    const userBookings = this.state.bookings.filter(b => b.userId === authState.userProfile!.id);
    const confirmedBookings = userBookings.filter(b => b.status === 'confirmed');
    const cancelledBookings = userBookings.filter(b => b.status === 'cancelled');

    const totalSpent = confirmedBookings.reduce((sum, b) => sum + b.totalPrice, 0);

    // Find favorite hotel (most booked)
    const hotelCounts: Record<string, number> = {};
    userBookings.forEach(b => {
      hotelCounts[b.hotelId] = (hotelCounts[b.hotelId] || 0) + 1;
    });

    let favoriteHotel: string | null = null;
    let maxCount = 0;
    Object.entries(hotelCounts).forEach(([hotelId, count]) => {
      if (count > maxCount) {
        maxCount = count;
        favoriteHotel = hotelId;
      }
    });

    // Calculate average hotel rating from bookings
    const ratedBookings = userBookings.filter(b => {
      const hotel = this.state.hotels.find(h => h.id === b.hotelId);
      return hotel && hotel.rating > 0;
    });

    const averageRating = ratedBookings.length > 0
      ? ratedBookings.reduce((sum, b) => {
          const hotel = this.state.hotels.find(h => h.id === b.hotelId)!;
          return sum + hotel.rating;
        }, 0) / ratedBookings.length
      : 0;

    // Count quantum bookings
    const quantumBookings = userBookings.filter(b => {
      const hotel = this.state.hotels.find(h => h.id === b.hotelId);
      return hotel && hotel.quantumVerified;
    }).length;

    return {
      totalBookings: userBookings.length,
      confirmedBookings: confirmedBookings.length,
      cancelledBookings: cancelledBookings.length,
      totalSpent,
      favoriteHotel,
      averageRating,
      quantumBookings
    };
  }

  protected getStateSnapshot(): BookingState {
    return this.state;
  }

  protected applyStateSnapshot(snapshot: BookingState): void {
    this.state = snapshot;
    this.eventEmitter.emit('state-changed', snapshot);
  }

  protected getDefaultState(): BookingState {
    return initialState;
  }

  async setState(updates: Partial<BookingState>): Promise<void> {
    const operationType = this.getOperationType(updates);
    
    await this.createOperation(operationType, updates);

    this.state = { ...this.state, ...updates };
    this.eventEmitter.emit('state-changed', this.state);
  }

  private getOperationType(updates: Partial<BookingState>): string {
    if (updates.currentHotel !== undefined) return 'SELECT_HOTEL';
    if (updates.selectedDates !== undefined) return 'UPDATE_DATES';
    if (updates.selectedGuests !== undefined) return 'UPDATE_GUESTS';
    if (updates.selectedRooms !== undefined) return 'UPDATE_ROOMS';
    if (updates.bookings !== undefined) return 'UPDATE_BOOKINGS';
    if (updates.wishlist !== undefined) return 'UPDATE_WISHLIST';
    if (updates.searchResults !== undefined) return 'UPDATE_SEARCH_RESULTS';
    return 'UPDATE_STATE';
  }

  getState(): BookingState {
    return { ...this.state };
  }

  async destroy(): Promise<void> {
    // Clear timers
    if (this.searchDebounceTimer) {
      clearTimeout(this.searchDebounceTimer);
    }
    if (this.recommendationTimer) {
      clearInterval(this.recommendationTimer);
    }

    // Call parent destroy
    await super.destroy();
  }

  // Mock data generators
  private async generateMockHotels(): Promise<Hotel[]> {
    const cities = [
      { city: 'San Francisco', country: 'USA', lat: 37.7749, lng: -122.4194 },
      { city: 'New York', country: 'USA', lat: 40.7128, lng: -74.0060 },
      { city: 'Tokyo', country: 'Japan', lat: 35.6762, lng: 139.6503 },
      { city: 'London', country: 'UK', lat: 51.5074, lng: -0.1278 },
      { city: 'Paris', country: 'France', lat: 48.8566, lng: 2.3522 },
      { city: 'Dubai', country: 'UAE', lat: 25.2048, lng: 55.2708 },
      { city: 'Singapore', country: 'Singapore', lat: 1.3521, lng: 103.8198 },
      { city: 'Sydney', country: 'Australia', lat: -33.8688, lng: 151.2093 }
    ];

    const amenities = [
      'Free WiFi', 'Swimming Pool', 'Fitness Center', 'Spa', 'Restaurant',
      'Bar', 'Room Service', 'Concierge', 'Business Center', 'Parking',
      'Airport Shuttle', 'Family Rooms', 'Pet Friendly', 'Non-smoking Rooms'
    ];

    const quantumFeatures = ['Quantum WiFi', 'Superposition Rooms', 'Entanglement Security', 
                            'Quantum Climate Control', 'AR/VR Experience', 'AI Concierge'];

    const hotels: Hotel[] = [];

    for (let i = 0; i < 50; i++) {
      const city = cities[Math.floor(Math.random() * cities.length)];
      const rating = 3 + Math.random() * 2; // 3-5 stars
      const price = 100 + Math.floor(Math.random() * 400); // $100-$500
      const isQuantum = Math.random() > 0.7; // 30% quantum hotels

      // Generate availability dates for next 90 days
      const availabilityDates: Record<string, number> = {};
      const today = new Date();
      for (let d = 0; d < 90; d++) {
        const date = new Date(today);
        date.setDate(today.getDate() + d);
        const dateKey = date.toISOString().split('T')[0];
        availabilityDates[dateKey] = Math.floor(Math.random() * 20) + 5; // 5-25 rooms
      }

      const hotel: Hotel = {
        id: `hotel_${i}`,
        name: `${isQuantum ? 'Quantum ' : ''}${city.city} Hotel ${i + 1}`,
        description: `Experience ${isQuantum ? 'quantum-enhanced ' : ''}luxury in the heart of ${city.city}. This hotel offers premium amenities and ${isQuantum ? 'cutting-edge quantum technology' : 'exceptional service'}.`,
        location: {
          city: city.city,
          country: city.country,
          coordinates: {
            lat: city.lat + (Math.random() - 0.5) * 0.1,
            lng: city.lng + (Math.random() - 0.5) * 0.1
          },
          quantumCoordinates: isQuantum ? {
            x: Math.random() * 100,
            y: Math.random() * 100,
            z: Math.random() * 100,
            phase: Math.random() * Math.PI * 2
          } : undefined
        },
        rating: parseFloat(rating.toFixed(1)),
        pricePerNight: price,
        currency: 'USD',
        amenities: amenities
          .sort(() => Math.random() - 0.5)
          .slice(0, Math.floor(Math.random() * 8) + 4), // 4-12 amenities
        images: Array.from({ length: 5 }, (_, j) => 
          `https://picsum.photos/800/600?random=${i * 10 + j}`
        ),
        quantumVerified: isQuantum,
        quantumProof: isQuantum ? `qproof_hotel_${i}_${Date.now()}` : undefined,
        aiRecommendationScore: 50 + Math.random() * 50, // 50-100
        availability: {
          totalRooms: 50,
          availableRooms: Math.floor(Math.random() * 30) + 20, // 20-50 available
          dates: availabilityDates
        },
        reviews: Array.from({ length: Math.floor(Math.random() * 100) + 20 }, (_, j) => ({
          id: `review_${i}_${j}`,
          userId: `user_${Math.floor(Math.random() * 1000)}`,
          rating: 3 + Math.random() * 2,
          comment: `Great ${isQuantum ? 'quantum ' : ''}hotel experience!`,
          date: new Date(Date.now() - Math.random() * 365 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
          helpful: Math.floor(Math.random() * 50),
          quantumVerified: Math.random() > 0.8,
          sentimentScore: 0.5 + Math.random() * 0.5
        })),
        quantumFeatures: {
          superpositionRooms: isQuantum && Math.random() > 0.5,
          entanglementSecurity: isQuantum,
          quantumClimateControl: isQuantum && Math.random() > 0.3,
          arVrEnabled: isQuantum && Math.random() > 0.4
        }
      };

      hotels.push(hotel);
    }

    return hotels;
  }

  private async generateMockBookings(userId: string): Promise<Booking[]> {
    const bookings: Booking[] = [];
    const today = new Date();

    for (let i = 0; i < 5; i++) {
      const checkIn = new Date(today);
      checkIn.setDate(checkIn.getDate() - Math.floor(Math.random() * 180) - 30); // 30-210 days ago
      
      const nights = Math.floor(Math.random() * 7) + 2; // 2-8 nights
      const checkOut = new Date(checkIn);
      checkOut.setDate(checkOut.getDate() + nights);

      const hotel = this.state.hotels[Math.floor(Math.random() * this.state.hotels.length)];
      const statuses: Array<'confirmed' | 'cancelled' | 'completed'> = ['confirmed', 'cancelled', 'completed'];
      const status = statuses[Math.floor(Math.random() * statuses.length)];
      const paymentStatus = status === 'cancelled' ? 'refunded' : 'paid';

      const booking: Booking = {
        id: `booking_${userId}_${i}`,
        hotelId: hotel.id,
        userId,
        dates: {
          checkIn: checkIn.toISOString().split('T')[0],
          checkOut: checkOut.toISOString().split('T')[0]
        },
        guests: {
          adults: Math.floor(Math.random() * 3) + 1,
          children: Math.floor(Math.random() * 2),
          infants: Math.floor(Math.random() * 1)
        },
        rooms: [
          {
            type: 'standard',
            count: Math.floor(Math.random() * 2) + 1
          }
        ],
        totalPrice: hotel.pricePerNight * nights * (Math.floor(Math.random() * 2) + 1),
        status,
        paymentStatus,
        quantumProof: `qproof_booking_${i}_${Date.now()}`,
        createdAt: Date.now() - Math.random() * 180 * 24 * 60 * 60 * 1000,
        updatedAt: Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000,
        quantumFeatures: {
          quantumLock: hotel.quantumFeatures.entanglementSecurity,
          aiConcierge: true,
          climatePreferences: {},
          arTour: hotel.quantumFeatures.arVrEnabled
        },
        cancellationPolicy: {
          canCancel: true,
          freeCancellationUntil: new Date(checkIn.getTime() - 3 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
          penaltyPercentage: 10
        }
      };

      bookings.push(booking);
    }

    return bookings;
  }
}