// APPS-THREAD/customer-web/src/hooks/useAI.ts
import { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import { EvaAI, AISentiment, UserIntent, AIRecommendation, EmotionData } from '../../../SHARED/types';
import { aiClient, AIConnection } from '../lib/ai/ai-client';
import { quantumAI } from '../lib/quantum/quantum-ai';
import { useWebSocket } from './useWebSocket';
import { useEventEmitter } from './useEventEmitter';
import { useDebounce } from './useDebounce';

export const useAI = () => {
  const [aiState, setAIState] = useState<{
    status: 'initializing' | 'ready' | 'learning' | 'error';
    modelVersion: string;
    quantumEnhanced: boolean;
    memoryUsage: number;
  }>({
    status: 'initializing',
    modelVersion: 'eva-3.0-quantum',
    quantumEnhanced: true,
    memoryUsage: 0
  });
  
  const [userSentiment, setUserSentiment] = useState<AISentiment | null>(null);
  const [recommendations, setRecommendations] = useState<AIRecommendation[]>([]);
  const [emotionData, setEmotionData] = useState<EmotionData | null>(null);
  const [aiError, setAIError] = useState<string | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [learningProgress, setLearningProgress] = useState(0);
  
  const aiRef = useRef<AIConnection | null>(null);
  const sentimentQueue = useRef<AISentiment[]>([]);
  const recommendationCache = useRef<Map<string, AIRecommendation>>(new Map());
  
  // AI WebSocket Connection
  const { connect: connectWS, send: sendWS, status: wsStatus } = useWebSocket({
    url: process.env.REACT_APP_AI_WS_URL || 'wss://ai-thread.eviabook.com/ws',
    protocols: ['ai-protocol-v2']
  });
  
  // AI Event Emitter
  const { emit, on, off } = useEventEmitter();
  
  // Initialize AI Thread
  useEffect(() => {
    const initializeAI = async () => {
      try {
        console.log('🧠 Initializing AI Thread (EvaAI)...');
        
        // Connect to AI WebSocket
        await connectWS();
        
        // Initialize AI client with quantum enhancement
        aiRef.current = await aiClient.initialize({
          quantumEnhanced: true,
          enableEmotionDetection: true,
          enableRecommendations: true,
          modelVersion: 'eva-3.0-quantum'
        });
        
        // Connect to quantum AI layer
        await quantumAI.connect(aiRef.current);
        
        // Register event handlers
        on('ai:sentiment', handleSentimentUpdate);
        on('ai:recommendation', handleRecommendation);
        on('ai:emotion', handleEmotionUpdate);
        on('ai:learning', handleLearningUpdate);
        on('ai:error', handleAIError);
        
        // Start AI monitoring
        startAIMonitoring();
        
        setIsConnected(true);
        setAIState(prev => ({ ...prev, status: 'ready' }));
        
        console.log('✅ AI Thread Initialized with Quantum Enhancement');
      } catch (error) {
        console.error('❌ AI initialization failed:', error);
        setAIError('Failed to initialize AI system');
        setIsConnected(false);
        setAIState(prev => ({ ...prev, status: 'error' }));
      }
    };
    
    initializeAI();
    
    // Cleanup
    return () => {
      if (aiRef.current) {
        aiRef.current.disconnect();
      }
      quantumAI.disconnect();
      off('ai:sentiment', handleSentimentUpdate);
      off('ai:recommendation', handleRecommendation);
      off('ai:emotion', handleEmotionUpdate);
      off('ai:learning', handleLearningUpdate);
      off('ai:error', handleAIError);
    };
  }, []);
  
  // AI Monitoring
  const startAIMonitoring = useCallback(() => {
    const monitor = setInterval(async () => {
      if (!aiRef.current || !isConnected) return;
      
      try {
        // Update AI state
        const state = await aiRef.current.getState();
        setAIState(state);
        
        // Process sentiment queue
        processSentimentQueue();
        
        // Update learning progress
        const progress = await quantumAI.getLearningProgress();
        setLearningProgress(progress);
        
        // Check recommendation freshness
        await refreshStaleRecommendations();
        
      } catch (error) {
        console.error('AI monitoring error:', error);
      }
    }, 2000); // Update every 2 seconds
    
    return () => clearInterval(monitor);
  }, [isConnected]);
  
  // Handle Sentiment Updates
  const handleSentimentUpdate = useCallback((sentiment: AISentiment) => {
    console.log('😊 Sentiment update:', sentiment.emotion);
    
    // Add to queue for batch processing
    sentimentQueue.current.push(sentiment);
    
    // Update state
    setUserSentiment(sentiment);
    
    // Emit sentiment event
    emit('sentiment:processed', sentiment);
  }, []);
  
  // Handle Recommendations
  const handleRecommendation = useCallback((recommendation: AIRecommendation) => {
    console.log('💡 AI recommendation:', recommendation.type);
    
    // Update cache
    recommendationCache.current.set(recommendation.id, recommendation);
    
    // Update state
    setRecommendations(prev => {
      const index = prev.findIndex(r => r.id === recommendation.id);
      if (index >= 0) {
        const updated = [...prev];
        updated[index] = recommendation;
        return updated;
      } else {
        return [...prev, recommendation].slice(-20); // Keep last 20
      }
    });
    
    // Quantum-enhanced recommendation processing
    quantumAI.processRecommendation(recommendation);
  }, []);
  
  // Handle Emotion Updates
  const handleEmotionUpdate = useCallback((emotion: EmotionData) => {
    console.log('🎭 Emotion update:', emotion.currentEmotion);
    
    // Update state
    setEmotionData(emotion);
    
    // Quantum emotion analysis
    quantumAI.analyzeEmotion(emotion);
  }, []);
  
  // Handle Learning Updates
  const handleLearningUpdate = useCallback((update: any) => {
    console.log('📚 Learning update:', update.progress);
    
    setLearningProgress(update.progress);
    
    if (update.progress === 100) {
      console.log('✅ AI learning complete');
      emit('ai:learningComplete', update);
    }
  }, []);
  
  // Handle AI Errors
  const handleAIError = useCallback((error: any) => {
    console.error('💥 AI error:', error);
    setAIError(error.message || 'AI operation failed');
    
    // Attempt recovery
    setTimeout(() => {
      attemptAIRecovery();
    }, 3000);
  }, []);
  
  // Process Sentiment Queue
  const processSentimentQueue = useCallback(async () => {
    if (sentimentQueue.current.length === 0) return;
    
    const batch = [...sentimentQueue.current];
    sentimentQueue.current = [];
    
    try {
      // Send batch to AI for quantum-enhanced processing
      if (aiRef.current) {
        const processed = await quantumAI.processSentimentBatch(batch);
        
        // Update quantum state with sentiment data
        await quantumAI.updateQuantumState('sentiment', processed);
      }
      
      console.log(`📦 Processed ${batch.length} sentiment updates`);
    } catch (error) {
      console.error('Failed to process sentiment batch:', error);
      // Requeue failed batch
      sentimentQueue.current = [...batch, ...sentimentQueue.current];
    }
  }, []);
  
  // Refresh Stale Recommendations
  const refreshStaleRecommendations = useCallback(async () => {
    const now = Date.now();
    const staleTime = 5 * 60 * 1000; // 5 minutes
    
    const staleIds = Array.from(recommendationCache.current.entries())
      .filter(([_, rec]) => now - rec.timestamp > staleTime)
      .map(([id]) => id);
    
    if (staleIds.length === 0) return;
    
    try {
      if (aiRef.current) {
        const refreshed = await aiRef.current.refreshRecommendations(staleIds);
        
        // Update cache and state
        refreshed.forEach(rec => {
          recommendationCache.current.set(rec.id, rec);
        });
        
        setRecommendations(prev => 
          prev.map(rec => 
            refreshed.find(r => r.id === rec.id) || rec
          )
        );
        
        console.log(`🔄 Refreshed ${refreshed.length} stale recommendations`);
      }
    } catch (error) {
      console.error('Failed to refresh recommendations:', error);
    }
  }, []);
  
  // Attempt AI Recovery
  const attemptAIRecovery = useCallback(async () => {
    console.log('🔄 Attempting AI recovery...');
    
    try {
      if (aiRef.current) {
        await aiRef.current.reconnect();
        await quantumAI.reconnect();
        
        setIsConnected(true);
        setAIError(null);
        console.log('✅ AI recovery successful');
      }
    } catch (error) {
      console.error('❌ AI recovery failed:', error);
      setAIError('AI system recovery failed');
    }
  }, []);
  
  // Public API
  const getUserHistory = useCallback(async (): Promise<any[]> => {
    if (!aiRef.current) throw new Error('AI not connected');
    
    try {
      return await aiRef.current.getUserHistory();
    } catch (error) {
      console.error('Failed to get user history:', error);
      throw error;
    }
  }, []);
  
  const analyzeUserIntent = useCallback(async (data: any): Promise<UserIntent> => {
    if (!aiRef.current) throw new Error('AI not connected');
    
    try {
      // Quantum-enhanced intent analysis
      const intent = await quantumAI.analyzeIntent(data);
      
      // Update sentiment
      if (intent.emotionalState) {
        setUserSentiment(prev => ({
          ...prev,
          emotion: intent.emotionalState,
          confidence: intent.confidence || 0.8
        }));
      }
      
      console.log(`🎯 Analyzed user intent: ${intent.travelStyle}`);
      return intent;
    } catch (error) {
      console.error('Failed to analyze user intent:', error);
      throw error;
    }
  }, []);
  
  const updateIntentFromSelection = useCallback(async (
    currentIntent: UserIntent,
    selection: any
  ): Promise<UserIntent> => {
    if (!aiRef.current) throw new Error('AI not connected');
    
    try {
      // Quantum learning from selection
      const updatedIntent = await quantumAI.learnFromSelection(currentIntent, selection);
      
      console.log(`📚 Updated intent from selection: ${updatedIntent.travelStyle}`);
      return updatedIntent;
    } catch (error) {
      console.error('Failed to update intent:', error);
      throw error;
    }
  }, []);
  
  const generateQuantumRecommendations = useCallback(async (context: any): Promise<AIRecommendation[]> => {
    if (!aiRef.current) throw new Error('AI not connected');
    
    try {
      // Quantum-enhanced recommendation generation
      const recommendations = await quantumAI.generateRecommendations(context);
      
      // Cache recommendations
      recommendations.forEach(rec => {
        recommendationCache.current.set(rec.id, rec);
      });
      
      // Update state
      setRecommendations(prev => [...prev, ...recommendations].slice(-20));
      
      console.log(`✨ Generated ${recommendations.length} quantum recommendations`);
      return recommendations;
    } catch (error) {
      console.error('Failed to generate recommendations:', error);
      throw error;
    }
  }, []);
  
  const analyzeBookingSentiment = useCallback(async (bookingContext: any): Promise<AISentiment> => {
    if (!aiRef.current) throw new Error('AI not connected');
    
    try {
      // Quantum sentiment analysis
      const sentiment = await quantumAI.analyzeBookingSentiment(bookingContext);
      
      // Update state
      setUserSentiment(sentiment);
      
      console.log(`😊 Analyzed booking sentiment: ${sentiment.emotion}`);
      return sentiment;
    } catch (error) {
      console.error('Failed to analyze booking sentiment:', error);
      throw error;
    }
  }, []);
  
  const optimizeBookingDetails = useCallback(async (booking: any): Promise<any> => {
    if (!aiRef.current) throw new Error('AI not connected');
    
    try {
      // Quantum optimization
      const optimized = await quantumAI.optimizeBooking(booking);
      
      console.log(`⚡ Optimized booking with quantum AI`);
      return optimized;
    } catch (error) {
      console.error('Failed to optimize booking:', error);
      throw error;
    }
  }, []);
  
  const generatePersonalizedExperience = useCallback(async (context: any): Promise<any> => {
    if (!aiRef.current) throw new Error('AI not connected');
    
    try {
      // Quantum personalization
      const experience = await quantumAI.createPersonalizedExperience(context);
      
      console.log(`🎨 Generated personalized experience`);
      return experience;
    } catch (error) {
      console.error('Failed to generate personalized experience:', error);
      throw error;
    }
  }, []);
  
  const createPersonalizedAI = useCallback(async (userData: any): Promise<void> => {
    if (!aiRef.current) throw new Error('AI not connected');
    
    try {
      // Create quantum-enhanced personalized AI model
      await quantumAI.createPersonalizedModel(userData);
      
      console.log(`🤖 Created personalized quantum AI model`);
    } catch (error) {
      console.error('Failed to create personalized AI:', error);
      throw error;
    }
  }, []);
  
  const predictFutureBookings = useCallback(async (): Promise<any[]> => {
    if (!aiRef.current) throw new Error('AI not connected');
    
    try {
      // Quantum prediction
      const predictions = await quantumAI.predictBookings();
      
      console.log(`🔮 Generated ${predictions.length} quantum predictions`);
      return predictions;
    } catch (error) {
      console.error('Failed to predict future bookings:', error);
      throw error;
    }
  }, []);
  
  const generateUserInsights = useCallback(async (userContext: any): Promise<any> => {
    if (!aiRef.current) throw new Error('AI not connected');
    
    try {
      // Quantum insights generation
      const insights = await quantumAI.generateInsights(userContext);
      
      console.log(`📊 Generated quantum user insights`);
      return insights;
    } catch (error) {
      console.error('Failed to generate user insights:', error);
      throw error;
    }
  }, []);
  
  const analyzeSpatialEmotion = useCallback(async (spatialContext: any): Promise<EmotionData> => {
    if (!aiRef.current) throw new Error('AI not connected');
    
    try {
      // Quantum spatial emotion analysis
      const emotion = await quantumAI.analyzeSpatialEmotion(spatialContext);
      
      // Update state
      setEmotionData(emotion);
      
      console.log(`🏙️ Analyzed spatial emotion: ${emotion.currentEmotion}`);
      return emotion;
    } catch (error) {
      console.error('Failed to analyze spatial emotion:', error);
      throw error;
    }
  }, []);
  
  const optimizeARSettings = useCallback(async (arSession: any, emotionData: EmotionData): Promise<any> => {
    if (!aiRef.current) throw new Error('AI not connected');
    
    try {
      // Quantum AR optimization
      const optimized = await quantumAI.optimizeAR(arSession, emotionData);
      
      console.log(`👓 Optimized AR settings with quantum AI`);
      return optimized;
    } catch (error) {
      console.error('Failed to optimize AR settings:', error);
      throw error;
    }
  }, []);
  
  // Hook state and methods
  const ai = useMemo(() => ({
    // State
    state: aiState,
    sentiment: userSentiment,
    recommendations,
    emotion: emotionData,
    error: aiError,
    isConnected,
    learningProgress,
    
    // Core operations
    getUserHistory,
    analyzeUserIntent,
    updateIntentFromSelection,
    generateQuantumRecommendations,
    analyzeBookingSentiment,
    optimizeBookingDetails,
    generatePersonalizedExperience,
    createPersonalizedAI,
    predictFutureBookings,
    generateUserInsights,
    analyzeSpatialEmotion,
    optimizeARSettings,
    
    // Event management
    on,
    off,
    emit,
    
    // Cache management
    clearCache: () => {
      recommendationCache.current.clear();
      setRecommendations([]);
      sentimentQueue.current = [];
    },
    
    // Recovery
    attemptRecovery: attemptAIRecovery,
    
    // Quantum AI methods
    quantumAI: {
      getState: () => quantumAI.getState(),
      processBatch: (data: any) => quantumAI.processBatch(data),
      trainModel: (data: any) => quantumAI.trainModel(data)
    }
  }), [
    aiState,
    userSentiment,
    recommendations,
    emotionData,
    aiError,
    isConnected,
    learningProgress,
    getUserHistory,
    analyzeUserIntent,
    updateIntentFromSelection,
    generateQuantumRecommendations,
    analyzeBookingSentiment,
    optimizeBookingDetails,
    generatePersonalizedExperience,
    createPersonalizedAI,
    predictFutureBookings,
    generateUserInsights,
    analyzeSpatialEmotion,
    optimizeARSettings,
    on,
    off,
    emit,
    attemptAIRecovery
  ]);
  
  return ai;
};