// APPS-THREAD/customer-web/src/hooks/useQuantumSearch.ts
import { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import { QuantumHotel, SearchQuery, SearchResult, SuperpositionState } from '../../../SHARED/types';
import { quantumSearchClient } from '../lib/quantum/quantum-search';
import { groversAlgorithm } from '../lib/quantum/algorithms/grover';
import { useDebounce } from './useDebounce';
import { useEventEmitter } from './useEventEmitter';

export const useQuantumSearch = () => {
  const [searchState, setSearchState] = useState<{
    status: 'idle' | 'searching' | 'superposition' | 'collapsed' | 'error';
    query: string;
    results: QuantumHotel[];
    superposition: SuperpositionState | null;
    searchTime: number;
    quantumBoost: number;
  }>({
    status: 'idle',
    query: '',
    results: [],
    superposition: null,
    searchTime: 0,
    quantumBoost: 1
  });
  
  const [searchHistory, setSearchHistory] = useState<SearchQuery[]>([]);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [isInitialized, setIsInitialized] = useState(false);
  
  const searchRef = useRef<any>(null);
  const searchCache = useRef<Map<string, SearchResult>>(new Map());
  
  // Event Emitter for search events
  const { emit, on, off } = useEventEmitter();
  
  // Debounced search
  const debouncedSearch = useDebounce((query: string) => {
    if (query.trim().length >= 2) {
      executeQuantumSearch(query);
    }
  }, 300);
  
  // Initialize Quantum Search
  useEffect(() => {
    const initializeSearch = async () => {
      try {
        console.log('🔍 Initializing Quantum Search...');
        
        // Initialize quantum search client
        searchRef.current = await quantumSearchClient.initialize({
          quantumEnhanced: true,
          enableSuperposition: true,
          maxResults: 100,
          cacheSize: 50
        });
        
        // Register event handlers
        on('search:start', handleSearchStart);
        on('search:complete', handleSearchComplete);
        on('search:error', handleSearchError);
        on('search:superposition', handleSuperpositionUpdate);
        
        setIsInitialized(true);
        console.log('✅ Quantum Search Initialized');
      } catch (error) {
        console.error('❌ Quantum search initialization failed:', error);
        setSearchError('Failed to initialize quantum search');
      }
    };
    
    initializeSearch();
    
    // Cleanup
    return () => {
      if (searchRef.current) {
        searchRef.current.disconnect();
      }
      off('search:start', handleSearchStart);
      off('search:complete', handleSearchComplete);
      off('search:error', handleSearchError);
      off('search:superposition', handleSuperpositionUpdate);
    };
  }, []);
  
  // Handle Search Start
  const handleSearchStart = useCallback((query: string) => {
    console.log('🚀 Search started:', query);
    
    setSearchState(prev => ({
      ...prev,
      status: 'searching',
      query,
      searchTime: Date.now()
    }));
    
    // Add to history
    setSearchHistory(prev => [
      { query, timestamp: Date.now() },
      ...prev.slice(0, 49) // Keep last 50
    ]);
  }, []);
  
  // Handle Search Complete
  const handleSearchComplete = useCallback((result: SearchResult) => {
    console.log('✅ Search complete:', result.hotels.length, 'results');
    
    const searchTime = Date.now() - searchState.searchTime;
    
    setSearchState(prev => ({
      ...prev,
      status: 'collapsed',
      results: result.hotels,
      superposition: null,
      searchTime,
      quantumBoost: result.quantumBoost || 1
    }));
    
    // Cache result
    searchCache.current.set(searchState.query, result);
    
    emit('search:results', result);
  }, [searchState.searchTime, searchState.query]);
  
  // Handle Search Error
  const handleSearchError = useCallback((error: any) => {
    console.error('💥 Search error:', error);
    
    setSearchError(error.message || 'Search failed');
    setSearchState(prev => ({ ...prev, status: 'error' }));
    
    // Attempt classical fallback
    setTimeout(() => {
      attemptClassicalSearch(searchState.query);
    }, 1000);
  }, [searchState.query]);
  
  // Handle Superposition Update
  const handleSuperpositionUpdate = useCallback((superposition: SuperpositionState) => {
    console.log('⚡ Superposition update:', superposition.stateCount);
    
    setSearchState(prev => ({
      ...prev,
      status: 'superposition',
      superposition
    }));
    
    emit('superposition:update', superposition);
  }, []);
  
  // Execute Quantum Search
  const executeQuantumSearch = useCallback(async (query: string) => {
    if (!searchRef.current || !isInitialized) return;
    
    try {
      // Check cache first
      const cached = searchCache.current.get(query);
      if (cached) {
        console.log('📚 Using cached search results');
        setSearchState(prev => ({
          ...prev,
          status: 'collapsed',
          results: cached.hotels,
          query
        }));
        return;
      }
      
      // Emit search start
      emit('search:start', query);
      
      // Create superposition of search queries
      const superposition = await searchRef.current.createSuperposition(query);
      
      // Apply Grover's algorithm for quantum search
      const groverResult = await groversAlgorithm.search(
        superposition,
        (item: any) => item.relevance > 0.7 // Oracle function
      );
      
      // Collapse superposition to classical results
      const results = await searchRef.current.collapse(groverResult);
      
      // Process results
      const searchResult: SearchResult = {
        query,
        hotels: results,
        totalCount: results.length,
        quantumBoost: groverResult.amplification,
        superposition: superposition.stateCount,
        timestamp: Date.now()
      };
      
      // Emit search complete
      emit('search:complete', searchResult);
      
    } catch (error) {
      console.error('Quantum search execution failed:', error);
      emit('search:error', error);
    }
  }, [isInitialized]);
  
  // Attempt Classical Search (Fallback)
  const attemptClassicalSearch = useCallback(async (query: string) => {
    console.log('🔄 Attempting classical search fallback...');
    
    try {
      const classicalResults = await searchRef.current?.classicalSearch(query);
      
      if (classicalResults) {
        setSearchState(prev => ({
          ...prev,
          status: 'collapsed',
          results: classicalResults.hotels,
          quantumBoost: 1 // No quantum boost
        }));
        
        console.log('✅ Classical search successful');
      }
    } catch (error) {
      console.error('Classical search also failed:', error);
      setSearchError('Both quantum and classical search failed');
    }
  }, []);
  
  // Create Superposition Search
  const superpositionSearch = useCallback(async (searchParams: any): Promise<SearchResult> => {
    if (!searchRef.current) throw new Error('Quantum search not initialized');
    
    try {
      // Create quantum superposition of multiple search parameters
      const superposition = await searchRef.current.createAdvancedSuperposition(searchParams);
      
      // Quantum parallel processing of all possibilities
      const parallelResults = await searchRef.current.processInParallel(superposition);
      
      // Quantum interference to combine results
      const interfered = await searchRef.current.applyInterference(parallelResults);
      
      // Final collapse to classical results
      const collapsed = await searchRef.current.collapse(interfered);
      
      const result: SearchResult = {
        query: searchParams.query || '',
        hotels: collapsed,
        totalCount: collapsed.length,
        quantumBoost: interfered.amplification,
        superposition: superposition.stateCount,
        timestamp: Date.now()
      };
      
      // Cache result
      searchCache.current.set(JSON.stringify(searchParams), result);
      
      return result;
    } catch (error) {
      console.error('Superposition search failed:', error);
      throw error;
    }
  }, []);
  
  // Create Query Superposition
  const createQuerySuperposition = useCallback(async (query: string): Promise<SuperpositionState> => {
    if (!searchRef.current) throw new Error('Quantum search not initialized');
    
    try {
      // Create superposition of query variations
      const variations = generateQueryVariations(query);
      const superposition = await searchRef.current.createSuperposition(variations);
      
      return superposition;
    } catch (error) {
      console.error('Failed to create query superposition:', error);
      throw error;
    }
  }, []);
  
  // Execute Grover Search
  const executeGroverSearch = useCallback(async (
    superposition: SuperpositionState,
    items: any[]
  ): Promise<any> => {
    if (!searchRef.current) throw new Error('Quantum search not initialized');
    
    try {
      // Apply Grover's algorithm for O(√N) search
      const result = await groversAlgorithm.search(
        superposition,
        (item: any) => {
          // Quantum oracle function
          return calculateRelevance(item, superposition) > 0.8;
        }
      );
      
      return result;
    } catch (error) {
      console.error('Grover search failed:', error);
      throw error;
    }
  }, []);
  
  // Classical Search (Non-Quantum)
  const classicalSearch = useCallback(async (searchParams: any): Promise<SearchResult> => {
    if (!searchRef.current) throw new Error('Search not initialized');
    
    try {
      const startTime = Date.now();
      const results = await searchRef.current.classicalSearch(searchParams);
      const searchTime = Date.now() - startTime;
      
      return {
        ...results,
        quantumBoost: 1,
        searchTime,
        timestamp: Date.now()
      };
    } catch (error) {
      console.error('Classical search failed:', error);
      throw error;
    }
  }, []);
  
  // Generate Query Variations
  const generateQueryVariations = useCallback((query: string): string[] => {
    const variations: string[] = [query];
    
    // Add common variations
    if (query.includes('hotel')) {
      variations.push(query.replace('hotel', 'resort'));
      variations.push(query.replace('hotel', 'inn'));
      variations.push(query.replace('hotel', 'lodging'));
    }
    
    // Add location variations
    if (query.includes('near')) {
      const parts = query.split('near');
      if (parts.length > 1) {
        variations.push(`${parts[0]}close to${parts[1]}`);
        variations.push(`${parts[0]}around${parts[1]}`);
      }
    }
    
    // Add luxury variations
    const luxuryKeywords = ['luxury', 'premium', 'deluxe', 'exclusive'];
    luxuryKeywords.forEach(keyword => {
      variations.push(`${keyword} ${query}`);
    });
    
    // Quantum-generated variations (simulated)
    const quantumVariations = generateQuantumVariations(query);
    variations.push(...quantumVariations);
    
    return [...new Set(variations)]; // Remove duplicates
  }, []);
  
  // Generate Quantum Variations (Simulated)
  const generateQuantumVariations = useCallback((query: string): string[] => {
    // Simulate quantum superposition of query meanings
    const words = query.toLowerCase().split(' ');
    const variations: string[] = [];
    
    // Synonym expansion using quantum word embeddings
    const synonymMap: Record<string, string[]> = {
      'cheap': ['affordable', 'budget', 'economical', 'inexpensive'],
      'luxury': ['premium', 'exclusive', 'high-end', 'deluxe'],
      'beach': ['seaside', 'coastal', 'shore', 'oceanfront'],
      'mountain': ['alpine', 'highland', 'peak', 'summit'],
      'downtown': ['city center', 'central', 'urban', 'metropolitan']
    };
    
    words.forEach(word => {
      if (synonymMap[word]) {
        synonymMap[word].forEach(synonym => {
          const variation = query.replace(word, synonym);
          variations.push(variation);
        });
      }
    });
    
    // Add negated variations (quantum superposition of opposites)
    const oppositeMap: Record<string, string> = {
      'cheap': 'expensive',
      'small': 'large',
      'quiet': 'lively',
      'modern': 'traditional',
      'urban': 'rural'
    };
    
    words.forEach(word => {
      if (oppositeMap[word]) {
        const oppositeVariation = query.replace(word, oppositeMap[word]);
        variations.push(oppositeVariation);
      }
    });
    
    return variations.slice(0, 10); // Limit to 10 quantum variations
  }, []);
  
  // Calculate Relevance (Quantum Oracle)
  const calculateRelevance = useCallback((item: any, superposition: SuperpositionState): number => {
    // Quantum relevance calculation
    let relevance = 0;
    
    // Base relevance from classical features
    if (item.matchesQuery) relevance += 0.3;
    if (item.matchesPreferences) relevance += 0.3;
    if (item.hasAvailability) relevance += 0.2;
    
    // Quantum enhancement based on superposition
    const quantumEnhancement = superposition.amplitude * 0.2;
    relevance += quantumEnhancement;
    
    // Entanglement bonus (if item is entangled with user preferences)
    if (item.entangled) relevance += 0.1;
    
    return Math.min(1, relevance); // Cap at 1
  }, []);
  
  // Create Search Qubit
  const createSearchQubit = useCallback(async (): Promise<string> => {
    if (!searchRef.current) throw new Error('Quantum search not initialized');
    
    try {
      const qubitId = await searchRef.current.createSearchQubit();
      console.log(`🟣 Created search qubit: ${qubitId}`);
      return qubitId;
    } catch (error) {
      console.error('Failed to create search qubit:', error);
      throw error;
    }
  }, []);
  
  // Clear Search
  const clearSearch = useCallback(() => {
    setSearchState({
      status: 'idle',
      query: '',
      results: [],
      superposition: null,
      searchTime: 0,
      quantumBoost: 1
    });
    
    setSearchError(null);
    
    console.log('🧹 Cleared search');
  }, []);
  
  // Get Search Suggestions
  const getSuggestions = useCallback(async (partialQuery: string): Promise<string[]> => {
    if (!searchRef.current) return [];
    
    try {
      // Quantum-enhanced suggestions
      const suggestions = await searchRef.current.getSuggestions(partialQuery);
      return suggestions.slice(0, 5); // Top 5 suggestions
    } catch (error) {
      console.error('Failed to get suggestions:', error);
      return [];
    }
  }, []);
  
  // Hook state and methods
  const quantumSearch = useMemo(() => ({
    // State
    state: searchState,
    history: searchHistory,
    error: searchError,
    isInitialized,
    
    // Search operations
    search: debouncedSearch,
    superpositionSearch,
    createQuerySuperposition,
    executeGroverSearch,
    classicalSearch,
    clearSearch,
    
    // Qubit operations
    createSearchQubit,
    
    // Suggestions
    getSuggestions,
    
    // Event management
    on,
    off,
    emit,
    
    // Cache management
    clearCache: () => {
      searchCache.current.clear();
      console.log('🧹 Cleared search cache');
    },
    
    // Statistics
    getStats: () => ({
      cacheSize: searchCache.current.size,
      totalSearches: searchHistory.length,
      avgQuantumBoost: searchHistory.reduce((acc, _, i) => {
        const boost = searchState.quantumBoost;
        return i === 0 ? boost : (acc + boost) / 2;
      }, searchState.quantumBoost),
      lastSearchTime: searchState.searchTime
    })
  }), [
    searchState,
    searchHistory,
    searchError,
    isInitialized,
    debouncedSearch,
    superpositionSearch,
    createQuerySuperposition,
    executeGroverSearch,
    classicalSearch,
    clearSearch,
    createSearchQubit,
    getSuggestions,
    on,
    off,
    emit
  ]);
  
  return quantumSearch;
};