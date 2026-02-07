import { API_ENDPOINTS, QUANTUM_CONSTANTS } from '../constants';
import { QuantumPerformanceMonitor, QuantumStringHelper } from '../helpers';

export interface AIResponse {
  id: string;
  text: string;
  emotion?: EmotionAnalysis;
  sentiment?: SentimentAnalysis;
  confidence: number;
  quantumContext?: QuantumContext;
  timestamp: number;
}

export interface EmotionAnalysis {
  primary: EmotionType;
  secondary?: EmotionType;
  intensity: number;
  confidence: number;
  quantumEncoding?: string;
}

export interface SentimentAnalysis {
  polarity: number; // -1 to 1
  subjectivity: number; // 0 to 1
  confidence: number;
  quantumState?: string;
}

export interface QuantumContext {
  superpositionId?: string;
  entanglementPairs?: string[];
  measurementBasis?: string;
  collapsedState?: any;
}

export type EmotionType = 
  | 'joy' | 'trust' | 'fear' | 'surprise' 
  | 'sadness' | 'disgust' | 'anger' | 'anticipation'
  | 'quantum' | 'entangled' | 'superposition';

export interface ConversationMemory {
  id: string;
  messages: Array<{
    role: 'user' | 'assistant' | 'system';
    content: string;
    timestamp: number;
    quantumContext?: QuantumContext;
  }>;
  context: Record<string, any>;
  quantumEntangled: boolean;
}

export class QuantumAIClient {
  private static instance: QuantumAIClient;
  private conversationMemories: Map<string, ConversationMemory> = new Map();
  private currentConversationId: string | null = null;
  private quantumContext: QuantumContext = {};

  private constructor() {
    this.initializeQuantumAI();
  }

  static getInstance(): QuantumAIClient {
    if (!QuantumAIClient.instance) {
      QuantumAIClient.instance = new QuantumAIClient();
    }
    return QuantumAIClient.instance;
  }

  // Initialize quantum AI connection
  private async initializeQuantumAI(): Promise<void> {
    try {
      const response = await fetch(`${API_ENDPOINTS.AI_THREAD.BASE}/quantum/initialize`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          quantum_bits: QUANTUM_CONSTANTS.AI_QUANTUM_PARAMS.QUANTUM_NEURAL_LAYERS,
          timestamp: Date.now()
        })
      });

      if (response.ok) {
        const data = await response.json();
        this.quantumContext.superpositionId = data.superpositionId;
        
        this.emitAIEvent('quantum-initialized', {
          superpositionId: data.superpositionId,
          qubits: data.qubits
        });
      }
    } catch (error) {
      console.error('Failed to initialize quantum AI:', error);
    }
  }

  // Send message to AI with quantum enhancement
  async sendMessage(
    message: string,
    options: {
      useQuantum?: boolean;
      includeEmotion?: boolean;
      includeSentiment?: boolean;
      conversationId?: string;
    } = {}
  ): Promise<AIResponse> {
    try {
      const conversationId = options.conversationId || this.currentConversationId;
      const conversation = conversationId ? this.conversationMemories.get(conversationId) : undefined;

      // Prepare message with quantum context
      const quantumEnhancedMessage = await this.enhanceMessageWithQuantum(message);
      
      const response = await QuantumPerformanceMonitor.measureOperation(
        () => fetch(`${API_ENDPOINTS.AI_THREAD.BASE}${API_ENDPOINTS.AI_THREAD.CONSCIOUSNESS}/chat`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            message: quantumEnhancedMessage,
            conversationId,
            context: conversation?.context || {},
            quantum: options.useQuantum ?? true,
            emotion: options.includeEmotion ?? true,
            sentiment: options.includeSentiment ?? true,
            quantumContext: this.quantumContext
          })
        }),
        'ai-chat',
        'ai-operation'
      );

      if (!response.result.ok) {
        throw new Error('AI request failed');
      }

      const data = await response.result.json();
      const aiResponse: AIResponse = {
        id: data.id,
        text: data.text,
        emotion: data.emotion,
        sentiment: data.sentiment,
        confidence: data.confidence,
        quantumContext: data.quantumContext,
        timestamp: Date.now()
      };

      // Update conversation memory
      if (conversationId) {
        this.updateConversationMemory(conversationId, message, aiResponse);
      }

      this.emitAIEvent('ai-response', {
        response: aiResponse,
        conversationId,
        quantumEnhanced: options.useQuantum
      });

      return aiResponse;
    } catch (error) {
      console.error('AI communication failed:', error);
      throw new Error('AI service unavailable');
    }
  }

  // Analyze emotion with quantum neural network
  async analyzeEmotion(
    text: string,
    options: {
      useQuantumNN?: boolean;
      includeQuantumEncoding?: boolean;
    } = {}
  ): Promise<EmotionAnalysis> {
    try {
      const response = await fetch(`${API_ENDPOINTS.AI_THREAD.BASE}${API_ENDPOINTS.AI_THREAD.EMOTION}/analyze`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          text,
          useQuantumNN: options.useQuantumNN ?? true,
          includeQuantumEncoding: options.includeQuantumEncoding ?? true,
          quantumContext: this.quantumContext
        })
      });

      if (!response.ok) {
        throw new Error('Emotion analysis failed');
      }

      const data = await response.json();
      
      this.emitAIEvent('emotion-analyzed', {
        text,
        analysis: data,
        quantumEnhanced: options.useQuantumNN
      });

      return data;
    } catch (error) {
      console.error('Emotion analysis failed:', error);
      return {
        primary: 'quantum',
        intensity: 0.5,
        confidence: 0,
        quantumEncoding: '|0⟩'
      };
    }
  }

  // Get AI recommendations with quantum search
  async getRecommendations(
    query: string,
    context: Record<string, any> = {},
    options: {
      quantumSearch?: boolean;
      maxResults?: number;
      includeQuantumRanking?: boolean;
    } = {}
  ): Promise<Array<{ item: any; score: number; quantumRank?: number }>> {
    try {
      const response = await fetch(`${API_ENDPOINTS.AI_THREAD.BASE}${API_ENDPOINTS.AI_THREAD.RECOMMENDATION}/search`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          query,
          context,
          quantumSearch: options.quantumSearch ?? true,
          maxResults: options.maxResults || 10,
          includeQuantumRanking: options.includeQuantumRanking ?? true,
          quantumContext: this.quantumContext
        })
      });

      if (!response.ok) {
        throw new Error('Recommendation search failed');
      }

      const data = await response.json();
      
      this.emitAIEvent('recommendations-generated', {
        query,
        count: data.length,
        quantumSearch: options.quantumSearch
      });

      return data;
    } catch (error) {
      console.error('Recommendation search failed:', error);
      return [];
    }
  }

  // Create new conversation with quantum memory
  createConversation(context: Record<string, any> = {}): string {
    const conversationId = `conv_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    
    const memory: ConversationMemory = {
      id: conversationId,
      messages: [],
      context,
      quantumEntangled: true
    };

    this.conversationMemories.set(conversationId, memory);
    this.currentConversationId = conversationId;

    this.emitAIEvent('conversation-created', {
      conversationId,
      context,
      quantumEntangled: true
    });

    return conversationId;
  }

  // Get conversation history
  getConversation(conversationId: string): ConversationMemory | undefined {
    return this.conversationMemories.get(conversationId);
  }

  // Update conversation memory
  private updateConversationMemory(
    conversationId: string,
    userMessage: string,
    aiResponse: AIResponse
  ): void {
    const conversation = this.conversationMemories.get(conversationId);
    if (!conversation) return;

    conversation.messages.push(
      {
        role: 'user',
        content: userMessage,
        timestamp: Date.now()
      },
      {
        role: 'assistant',
        content: aiResponse.text,
        timestamp: Date.now(),
        quantumContext: aiResponse.quantumContext
      }
    );

    // Update context with new information
    if (aiResponse.emotion) {
      conversation.context.lastEmotion = aiResponse.emotion;
    }
    if (aiResponse.sentiment) {
      conversation.context.lastSentiment = aiResponse.sentiment;
    }

    this.conversationMemories.set(conversationId, conversation);
  }

  // Enhance message with quantum properties
  private async enhanceMessageWithQuantum(message: string): Promise<{
    text: string;
    quantumEncoding: string;
    entanglementPairs?: string[];
  }> {
    const encoded = QuantumStringHelper.quantumEncodeString(message);
    
    // Create quantum entanglement pairs for important words
    const words = message.split(' ').filter(word => word.length > 3);
    const entanglementPairs = words.slice(0, 3).map(word => 
      `ent_${word}_${Date.now()}`
    );

    return {
      text: encoded.classical,
      quantumEncoding: encoded.quantumState,
      entanglementPairs: entanglementPairs.length > 0 ? entanglementPairs : undefined
    };
  }

  // Subscribe to AI events
  on(event: string, callback: (data: any) => void): () => void {
    const handler = (e: CustomEvent) => {
      if (e.detail?.event === event) {
        callback(e.detail.data);
      }
    };
    
    window.addEventListener('ai-event', handler as EventListener);
    
    return () => {
      window.removeEventListener('ai-event', handler as EventListener);
    };
  }

  private emitAIEvent(event: string, data: any): void {
    const customEvent = new CustomEvent('ai-event', {
      detail: { event, data }
    });
    window.dispatchEvent(customEvent);
  }
}

// Export singleton instance
export const quantumAI = QuantumAIClient.getInstance();