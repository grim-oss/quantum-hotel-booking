// APPS-THREAD/customer-web/src/stores/user.store.ts
import { QuantumStoreBase, QuantumStoreConfig } from './base.store';
import { AIClient, EmotionData } from '../lib/ai/ai-client';
import { QuantumLogger } from '../lib/utils/logger';
import { AuthStore } from './auth.store';

export interface UserPreference {
  category: 'hotel' | 'travel' | 'dining' | 'entertainment' | 'quantum';
  key: string;
  value: any;
  weight: number; // 0-1, how important this preference is
  lastUpdated: number;
}

export interface UserActivity {
  id: string;
  type: 'search' | 'booking' | 'view' | 'interaction' | 'preference_change';
  details: any;
  timestamp: number;
  duration?: number;
  quantumContext?: any;
}

export interface UserSession {
  id: string;
  startTime: number;
  endTime?: number;
  activities: UserActivity[];
  device: {
    type: 'desktop' | 'mobile' | 'tablet' | 'vr';
    browser: string;
    os: string;
    screen: { width: number; height: number };
  };
  quantumMetrics: {
    coherence: number;
    entanglementCount: number;
    superpositionDepth: number;
  };
}

export interface UserAnalytics {
  totalSessions: number;
  totalTimeSpent: number;
  averageSessionDuration: number;
  favoriteHotels: string[];
  searchPatterns: Array<{
    pattern: string;
    frequency: number;
    lastUsed: number;
  }>;
  bookingConversionRate: number;
  emotionHistory: EmotionData[];
  quantumEngagement: {
    quantumFeaturesUsed: string[];
    quantumTimeSpent: number;
    entanglementCreated: number;
    superpositionUsed: number;
  };
}

export interface UserState {
  preferences: UserPreference[];
  currentSession: UserSession | null;
  sessionHistory: UserSession[];
  activities: UserActivity[];
  analytics: UserAnalytics;
  aiContext: any;
  emotionState: EmotionData | null;
  notificationPreferences: {
    email: boolean;
    push: boolean;
    quantum: boolean;
    categories: {
      bookings: boolean;
      promotions: boolean;
      quantum: boolean;
      system: boolean;
    };
  };
  privacySettings: {
    dataCollection: boolean;
    quantumDataSharing: boolean;
    personalizedAds: boolean;
    locationTracking: boolean;
  };
  quantumIdentity: string | null;
}

const initialState: UserState = {
  preferences: [
    { category: 'hotel', key: 'price_range', value: { min: 100, max: 500 }, weight: 0.8, lastUpdated: Date.now() },
    { category: 'hotel', key: 'rating_min', value: 4.0, weight: 0.7, lastUpdated: Date.now() },
    { category: 'hotel', key: 'amenities', value: ['wifi', 'pool', 'gym'], weight: 0.6, lastUpdated: Date.now() },
    { category: 'travel', key: 'destination_type', value: ['city', 'beach'], weight: 0.5, lastUpdated: Date.now() },
    { category: 'quantum', key: 'feature_preference', value: ['superposition', 'entanglement'], weight: 0.9, lastUpdated: Date.now() }
  ],
  currentSession: null,
  sessionHistory: [],
  activities: [],
  analytics: {
    totalSessions: 0,
    totalTimeSpent: 0,
    averageSessionDuration: 0,
    favoriteHotels: [],
    searchPatterns: [],
    bookingConversionRate: 0,
    emotionHistory: [],
    quantumEngagement: {
      quantumFeaturesUsed: [],
      quantumTimeSpent: 0,
      entanglementCreated: 0,
      superpositionUsed: 0
    }
  },
  aiContext: null,
  emotionState: null,
  notificationPreferences: {
    email: true,
    push: true,
    quantum: true,
    categories: {
      bookings: true,
      promotions: false,
      quantum: true,
      system: true
    }
  },
  privacySettings: {
    dataCollection: true,
    quantumDataSharing: true,
    personalizedAds: false,
    locationTracking: true
  },
  quantumIdentity: null
};

export class UserStore extends QuantumStoreBase<UserState> {
  private static instance: UserStore;
  private authStore: AuthStore;
  private aiClient: AIClient;
  private sessionTimer: NodeJS.Timeout | null = null;
  private emotionCheckTimer: NodeJS.Timeout | null = null;
  private analyticsTimer: NodeJS.Timeout | null = null;

  private constructor() {
    super(initialState, {
      name: 'user',
      enableQuantumPersistence: true,
      quantumPersistenceInterval: 30000,
      enableQuantumBackup: true,
      quantumBackupInterval: 60000,
      enableQuantumRecovery: true,
      maxQuantumStates: 100
    });

    this.authStore = AuthStore.getInstance();
    this.aiClient = AIClient.getInstance();
    this.initialize().catch(console.error);
  }

  static getInstance(): UserStore {
    if (!UserStore.instance) {
      UserStore.instance = new UserStore();
    }
    return UserStore.instance;
  }

  private async initialize(): Promise<void> {
    try {
      await this.logger.info('Initializing user store');

      // Load user data if authenticated
      await this.loadUserData();

      // Start new session
      await this.startNewSession();

      // Start emotion monitoring
      this.startEmotionMonitoring();

      // Start analytics updates
      this.startAnalyticsUpdates();

      await this.logger.info('User store initialized');

    } catch (error) {
      await this.logger.error('User store initialization failed', { error });
    }
  }

  private async loadUserData(): Promise<void> {
    try {
      const authState = this.authStore.getState();
      if (!authState.isAuthenticated || !authState.userProfile) {
        return;
      }

      // Load saved preferences from localStorage
      const saved = localStorage.getItem(`user_preferences_${authState.userProfile.id}`);
      if (saved) {
        const parsed = JSON.parse(saved);
        await this.setState({
          preferences: parsed.preferences || this.state.preferences,
          notificationPreferences: parsed.notificationPreferences || this.state.notificationPreferences,
          privacySettings: parsed.privacySettings || this.state.privacySettings
        });
      }

      // Load session history
      const savedSessions = localStorage.getItem(`user_sessions_${authState.userProfile.id}`);
      if (savedSessions) {
        const parsedSessions = JSON.parse(savedSessions);
        await this.setState({ sessionHistory: parsedSessions });
      }

      // Load analytics
      const savedAnalytics = localStorage.getItem(`user_analytics_${authState.userProfile.id}`);
      if (savedAnalytics) {
        const parsedAnalytics = JSON.parse(savedAnalytics);
        await this.setState({ analytics: parsedAnalytics });
      }

      await this.logger.debug('User data loaded', { userId: authState.userProfile.id });

    } catch (error) {
      await this.logger.warn('Failed to load user data', { error });
    }
  }

  private async saveUserData(): Promise<void> {
    try {
      const authState = this.authStore.getState();
      if (!authState.isAuthenticated || !authState.userProfile) {
        return;
      }

      const data = {
        preferences: this.state.preferences,
        notificationPreferences: this.state.notificationPreferences,
        privacySettings: this.state.privacySettings,
        timestamp: Date.now()
      };

      localStorage.setItem(`user_preferences_${authState.userProfile.id}`, JSON.stringify(data));
      localStorage.setItem(`user_sessions_${authState.userProfile.id}`, JSON.stringify(this.state.sessionHistory));
      localStorage.setItem(`user_analytics_${authState.userProfile.id}`, JSON.stringify(this.state.analytics));

    } catch (error) {
      await this.logger.warn('Failed to save user data', { error });
    }
  }

  async startNewSession(): Promise<void> {
    try {
      const authState = this.authStore.getState();
      
      // End current session if exists
      if (this.state.currentSession) {
        await this.endCurrentSession();
      }

      // Get device information
      const device = this.getDeviceInfo();

      // Create new session
      const session: UserSession = {
        id: `session_${Date.now()}`,
        startTime: Date.now(),
        activities: [],
        device,
        quantumMetrics: {
          coherence: 1,
          entanglementCount: 0,
          superpositionDepth: 0
        }
      };

      await this.setState({ currentSession: session });

      // Start session timer
      this.sessionTimer = setInterval(() => {
        this.updateSessionMetrics();
      }, 30000); // Update every 30 seconds

      await this.createOperation('START_SESSION', {
        sessionId: session.id,
        device,
        timestamp: session.startTime
      });

      await this.logger.info('New user session started', { sessionId: session.id });

    } catch (error) {
      await this.logger.error('Failed to start new session', { error });
    }
  }

  private getDeviceInfo(): UserSession['device'] {
    const userAgent = navigator.userAgent;
    const screen = {
      width: window.screen.width,
      height: window.screen.height
    };

    let type: UserSession['device']['type'] = 'desktop';
    let browser = 'unknown';
    let os = 'unknown';

    // Detect device type
    if (/Mobi|Android/i.test(userAgent)) {
      type = 'mobile';
    } else if (/Tablet|iPad/i.test(userAgent)) {
      type = 'tablet';
    }

    // Detect browser
    if (/Chrome/.test(userAgent)) {
      browser = 'Chrome';
    } else if (/Firefox/.test(userAgent)) {
      browser = 'Firefox';
    } else if (/Safari/.test(userAgent)) {
      browser = 'Safari';
    } else if (/Edge/.test(userAgent)) {
      browser = 'Edge';
    }

    // Detect OS
    if (/Windows/.test(userAgent)) {
      os = 'Windows';
    } else if (/Mac OS/.test(userAgent)) {
      os = 'macOS';
    } else if (/Android/.test(userAgent)) {
      os = 'Android';
    } else if (/iOS|iPhone|iPad|iPod/.test(userAgent)) {
      os = 'iOS';
    } else if (/Linux/.test(userAgent)) {
      os = 'Linux';
    }

    return { type, browser, os, screen };
  }

  async endCurrentSession(): Promise<void> {
    try {
      if (!this.state.currentSession) {
        return;
      }

      // Clear session timer
      if (this.sessionTimer) {
        clearInterval(this.sessionTimer);
        this.sessionTimer = null;
      }

      const session = {
        ...this.state.currentSession,
        endTime: Date.now()
      };

      // Update session history
      await this.setState({
        sessionHistory: [session, ...this.state.sessionHistory.slice(0, 49)], // Keep last 50 sessions
        currentSession: null
      });

      // Update analytics
      await this.updateAnalytics(session);

      // Save user data
      await this.saveUserData();

      await this.createOperation('END_SESSION', {
        sessionId: session.id,
        duration: session.endTime! - session.startTime,
        activityCount: session.activities.length,
        timestamp: session.endTime
      });

      await this.logger.info('User session ended', {
        sessionId: session.id,
        duration: session.endTime! - session.startTime,
        activities: session.activities.length
      });

    } catch (error) {
      await this.logger.error('Failed to end session', { error });
    }
  }

  private async updateSessionMetrics(): Promise<void> {
    if (!this.state.currentSession) return;

    // Update quantum metrics
    const quantumMetrics = await this.calculateQuantumMetrics();

    await this.setState({
      currentSession: {
        ...this.state.currentSession,
        quantumMetrics
      }
    });
  }

  private async calculateQuantumMetrics(): Promise<UserSession['quantumMetrics']> {
    try {
      // Get quantum connections
      const allConnections = this.quantumClient.getAllConnections();
      const userConnections = allConnections.filter(conn => 
        conn.threadId.includes('user') || conn.threadId.includes('session')
      );

      // Calculate coherence
      const coherence = userConnections.length > 0
        ? userConnections.reduce((sum, conn) => {
            const timeLeft = conn.coherenceTime - Date.now();
            return sum + Math.max(0, Math.min(1, timeLeft / 3600000));
          }, 0) / userConnections.length
        : 1;

      // Calculate entanglement count
      const entanglementGraph = this.quantumClient.getEntanglementGraph();
      const entanglementCount = userConnections.reduce((sum, conn) => {
        return sum + (entanglementGraph.get(conn.id)?.length || 0);
      }, 0) / 2; // Divide by 2 for bidirectional

      // Calculate superposition depth
      const superpositionDepth = userConnections.filter(conn => 
        conn.state.includes('superposition') || conn.threadId.includes('superposition')
      ).length;

      return {
        coherence,
        entanglementCount,
        superpositionDepth
      };

    } catch (error) {
      await this.logger.warn('Failed to calculate quantum metrics', { error });
      return {
        coherence: 0.5,
        entanglementCount: 0,
        superpositionDepth: 0
      };
    }
  }

  async logActivity(
    type: UserActivity['type'],
    details: any,
    duration?: number
  ): Promise<void> {
    try {
      const activity: UserActivity = {
        id: `activity_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        type,
        details,
        timestamp: Date.now(),
        duration
      };

      // Add to current session if active
      if (this.state.currentSession) {
        const updatedSession = {
          ...this.state.currentSession,
          activities: [...this.state.currentSession.activities, activity]
        };

        await this.setState({
          currentSession: updatedSession,
          activities: [activity, ...this.state.activities.slice(0, 199)] // Keep last 200 activities
        });
      } else {
        await this.setState({
          activities: [activity, ...this.state.activities.slice(0, 199)]
        });
      }

      // Update analytics based on activity type
      await this.updateActivityAnalytics(activity);

      await this.createOperation('LOG_ACTIVITY', {
        activityId: activity.id,
        type,
        details,
        timestamp: activity.timestamp
      });

      await this.logger.debug('User activity logged', { type, activityId: activity.id });

    } catch (error) {
      await this.logger.error('Failed to log activity', { type, error });
    }
  }

  private async updateActivityAnalytics(activity: UserActivity): Promise<void> {
    const analytics = { ...this.state.analytics };

    switch (activity.type) {
      case 'search':
        await this.updateSearchPatterns(activity.details);
        break;
      case 'booking':
        analytics.bookingConversionRate = this.calculateBookingConversionRate();
        break;
      case 'view':
        if (activity.details.hotelId && !analytics.favoriteHotels.includes(activity.details.hotelId)) {
          analytics.favoriteHotels.push(activity.details.hotelId);
        }
        break;
      case 'interaction':
        if (activity.details.quantumFeature) {
          if (!analytics.quantumEngagement.quantumFeaturesUsed.includes(activity.details.quantumFeature)) {
            analytics.quantumEngagement.quantumFeaturesUsed.push(activity.details.quantumFeature);
          }
          analytics.quantumEngagement.quantumTimeSpent += (activity.duration || 0);
        }
        break;
    }

    await this.setState({ analytics });
  }

  private async updateSearchPatterns(searchDetails: any): Promise<void> {
    const analytics = { ...this.state.analytics };
    const query = searchDetails.query?.toLowerCase() || '';
    const filters = searchDetails.filters || {};

    // Find existing pattern
    let pattern = analytics.searchPatterns.find(p => 
      p.pattern === query && 
      JSON.stringify(filters) === JSON.stringify(p.pattern.filters)
    );

    if (pattern) {
      pattern.frequency += 1;
      pattern.lastUsed = Date.now();
    } else {
      analytics.searchPatterns.push({
        pattern: query,
        frequency: 1,
        lastUsed: Date.now()
      });
    }

    // Keep only top 10 patterns
    analytics.searchPatterns.sort((a, b) => b.frequency - a.frequency);
    analytics.searchPatterns = analytics.searchPatterns.slice(0, 10);

    await this.setState({ analytics });
  }

  private calculateBookingConversionRate(): number {
    const searchActivities = this.state.activities.filter(a => a.type === 'search');
    const bookingActivities = this.state.activities.filter(a => a.type === 'booking');

    if (searchActivities.length === 0) return 0;
    return bookingActivities.length / searchActivities.length;
  }

  private startEmotionMonitoring(): void {
    this.emotionCheckTimer = setInterval(async () => {
      await this.checkEmotionState();
    }, 60000); // Check every minute
  }

  private async checkEmotionState(): Promise<void> {
    try {
      // In production, this would use webcam or voice analysis
      // For demo, simulate emotion detection
      const emotions: EmotionData[] = [
        {
          primary: 'joy',
          secondary: ['trust', 'anticipation'],
          intensity: 0.7,
          valence: 0.8,
          arousal: 0.6
        },
        {
          primary: 'neutral',
          secondary: [],
          intensity: 0.3,
          valence: 0.1,
          arousal: 0.2
        },
        {
          primary: 'anticipation',
          secondary: ['trust'],
          intensity: 0.5,
          valence: 0.6,
          arousal: 0.4
        }
      ];

      const emotion = emotions[Math.floor(Math.random() * emotions.length)];
      
      await this.setState({
        emotionState: emotion,
        analytics: {
          ...this.state.analytics,
          emotionHistory: [emotion, ...this.state.analytics.emotionHistory.slice(0, 99)] // Keep last 100 emotions
        }
      });

      // Update AI context with emotion
      await this.updateAIContext(emotion);

    } catch (error) {
      await this.logger.warn('Emotion check failed', { error });
    }
  }

  private async updateAIContext(emotion: EmotionData): Promise<void> {
    try {
      const authState = this.authStore.getState();
      if (!authState.isAuthenticated || !authState.userProfile) {
        return;
      }

      // Update AI with current emotion
      const message = `User emotion detected: ${emotion.primary} (intensity: ${emotion.intensity})`;
      await this.aiClient.processMessage(message);

      await this.logger.debug('AI context updated with emotion', { emotion: emotion.primary });

    } catch (error) {
      await this.logger.warn('Failed to update AI context', { error });
    }
  }

  private startAnalyticsUpdates(): void {
    this.analyticsTimer = setInterval(async () => {
      await this.updateAnalyticsSummary();
    }, 300000); // Update every 5 minutes
  }

  private async updateAnalyticsSummary(): Promise<void> {
    try {
      const analytics = { ...this.state.analytics };

      // Update total sessions
      analytics.totalSessions = this.state.sessionHistory.length;

      // Update total time spent
      analytics.totalTimeSpent = this.state.sessionHistory.reduce((total, session) => {
        const duration = (session.endTime || Date.now()) - session.startTime;
        return total + duration;
      }, 0);

      // Update average session duration
      analytics.averageSessionDuration = analytics.totalSessions > 0
        ? analytics.totalTimeSpent / analytics.totalSessions
        : 0;

      // Update quantum engagement
      analytics.quantumEngagement.entanglementCreated = await this.countUserEntanglements();
      analytics.quantumEngagement.superpositionUsed = await this.countSuperpositionUses();

      await this.setState({ analytics });

      // Save updated analytics
      await this.saveUserData();

    } catch (error) {
      await this.logger.warn('Failed to update analytics summary', { error });
    }
  }

  private async countUserEntanglements(): Promise<number> {
    try {
      const allConnections = this.quantumClient.getAllConnections();
      const userConnections = allConnections.filter(conn => 
        conn.threadId.includes('user') || conn.threadId.includes('session')
      );

      const entanglementGraph = this.quantumClient.getEntanglementGraph();
      return userConnections.reduce((sum, conn) => {
        return sum + (entanglementGraph.get(conn.id)?.length || 0);
      }, 0) / 2;

    } catch (error) {
      await this.logger.warn('Failed to count entanglements', { error });
      return 0;
    }
  }

  private async countSuperpositionUses(): Promise<number> {
    // Count operations that involve superposition
    const superpositionOperations = this.operations.filter(op => 
      op.type.includes('SUPERPOSITION') || 
      (op.payload && JSON.stringify(op.payload).includes('superposition'))
    );

    return superpositionOperations.length;
  }

  async updatePreference(
    category: UserPreference['category'],
    key: string,
    value: any,
    weight: number = 0.5
  ): Promise<void> {
    try {
      const existingIndex = this.state.preferences.findIndex(
        p => p.category === category && p.key === key
      );

      let updatedPreferences: UserPreference[];

      if (existingIndex >= 0) {
        // Update existing preference
        updatedPreferences = [...this.state.preferences];
        updatedPreferences[existingIndex] = {
          ...updatedPreferences[existingIndex],
          value,
          weight,
          lastUpdated: Date.now()
        };
      } else {
        // Add new preference
        const newPreference: UserPreference = {
          category,
          key,
          value,
          weight,
          lastUpdated: Date.now()
        };
        updatedPreferences = [...this.state.preferences, newPreference];
      }

      await this.setState({ preferences: updatedPreferences });

      // Save user data
      await this.saveUserData();

      // Log activity
      await this.logActivity('preference_change', {
        category,
        key,
        value,
        weight
      });

      await this.createOperation('UPDATE_PREFERENCE', {
        category,
        key,
        value,
        weight,
        timestamp: Date.now()
      });

      await this.logger.info('User preference updated', { category, key, value, weight });

    } catch (error) {
      await this.logger.error('Failed to update preference', { category, key, value, error });
      throw error;
    }
  }

  async getPreference(
    category: UserPreference['category'],
    key: string
  ): Promise<UserPreference | null> {
    return this.state.preferences.find(
      p => p.category === category && p.key === key
    ) || null;
  }

  async getPreferencesByCategory(category: UserPreference['category']): Promise<UserPreference[]> {
    return this.state.preferences.filter(p => p.category === category);
  }

  async updateNotificationPreferences(
    preferences: Partial<UserState['notificationPreferences']>
  ): Promise<void> {
    try {
      const updatedPreferences = {
        ...this.state.notificationPreferences,
        ...preferences,
        categories: {
          ...this.state.notificationPreferences.categories,
          ...(preferences.categories || {})
        }
      };

      await this.setState({ notificationPreferences: updatedPreferences });

      // Save user data
      await this.saveUserData();

      await this.createOperation('UPDATE_NOTIFICATION_PREFERENCES', {
        preferences: updatedPreferences,
        timestamp: Date.now()
      });

      await this.logger.info('Notification preferences updated', { preferences: updatedPreferences });

    } catch (error) {
      await this.logger.error('Failed to update notification preferences', { error });
      throw error;
    }
  }

  async updatePrivacySettings(
    settings: Partial<UserState['privacySettings']>
  ): Promise<void> {
    try {
      const updatedSettings = {
        ...this.state.privacySettings,
        ...settings
      };

      await this.setState({ privacySettings: updatedSettings });

      // Save user data
      await this.saveUserData();

      await this.createOperation('UPDATE_PRIVACY_SETTINGS', {
        settings: updatedSettings,
        timestamp: Date.now()
      });

      await this.logger.info('Privacy settings updated', { settings: updatedSettings });

    } catch (error) {
      await this.logger.error('Failed to update privacy settings', { error });
      throw error;
    }
  }

  async setQuantumIdentity(identity: string): Promise<void> {
    try {
      await this.setState({ quantumIdentity: identity });

      await this.createOperation('SET_QUANTUM_IDENTITY', {
        identity,
        timestamp: Date.now()
      });

      await this.logger.info('Quantum identity set', { identity });

    } catch (error) {
      await this.logger.error('Failed to set quantum identity', { error });
      throw error;
    }
  }

  async getAnalyticsSummary(): Promise<{
    sessionStats: {
      total: number;
      averageDuration: number;
      currentSessionDuration: number;
    };
    activityStats: {
      total: number;
      byType: Record<string, number>;
    };
    preferenceStats: {
      total: number;
      byCategory: Record<string, number>;
    };
    quantumStats: {
      engagement: number;
      featuresUsed: number;
      timeSpent: number;
    };
    emotionStats: {
      current: EmotionData | null;
      recent: EmotionData[];
      averageValence: number;
    };
  }> {
    // Session statistics
    const sessionStats = {
      total: this.state.analytics.totalSessions,
      averageDuration: this.state.analytics.averageSessionDuration,
      currentSessionDuration: this.state.currentSession
        ? Date.now() - this.state.currentSession.startTime
        : 0
    };

    // Activity statistics
    const activityByType: Record<string, number> = {};
    this.state.activities.forEach(activity => {
      activityByType[activity.type] = (activityByType[activity.type] || 0) + 1;
    });

    const activityStats = {
      total: this.state.activities.length,
      byType: activityByType
    };

    // Preference statistics
    const preferencesByCategory: Record<string, number> = {};
    this.state.preferences.forEach(preference => {
      preferencesByCategory[preference.category] = (preferencesByCategory[preference.category] || 0) + 1;
    });

    const preferenceStats = {
      total: this.state.preferences.length,
      byCategory: preferencesByCategory
    };

    // Quantum statistics
    const quantumStats = {
      engagement: this.state.analytics.quantumEngagement.quantumFeaturesUsed.length,
      featuresUsed: this.state.analytics.quantumEngagement.quantumFeaturesUsed.length,
      timeSpent: this.state.analytics.quantumEngagement.quantumTimeSpent
    };

    // Emotion statistics
    const recentEmotions = this.state.analytics.emotionHistory.slice(0, 10);
    const averageValence = recentEmotions.length > 0
      ? recentEmotions.reduce((sum, e) => sum + e.valence, 0) / recentEmotions.length
      : 0;

    const emotionStats = {
      current: this.state.emotionState,
      recent: recentEmotions,
      averageValence
    };

    return {
      sessionStats,
      activityStats,
      preferenceStats,
      quantumStats,
      emotionStats
    };
  }

  async clearUserData(): Promise<void> {
    try {
      const authState = this.authStore.getState();
      if (!authState.isAuthenticated || !authState.userProfile) {
        throw new Error('Authentication required');
      }

      // Clear local data
      await this.setState({
        preferences: initialState.preferences,
        sessionHistory: [],
        activities: [],
        analytics: initialState.analytics,
        notificationPreferences: initialState.notificationPreferences,
        privacySettings: initialState.privacySettings,
        quantumIdentity: null
      });

      // Clear stored data
      localStorage.removeItem(`user_preferences_${authState.userProfile.id}`);
      localStorage.removeItem(`user_sessions_${authState.userProfile.id}`);
      localStorage.removeItem(`user_analytics_${authState.userProfile.id}`);

      await this.createOperation('CLEAR_USER_DATA', {
        userId: authState.userProfile.id,
        timestamp: Date.now()
      });

      await this.logger.info('User data cleared', { userId: authState.userProfile.id });

    } catch (error) {
      await this.logger.error('Failed to clear user data', { error });
      throw error;
    }
  }

  async exportUserData(): Promise<{
    preferences: UserPreference[];
    sessions: UserSession[];
    activities: UserActivity[];
    analytics: UserAnalytics;
    settings: {
      notifications: UserState['notificationPreferences'];
      privacy: UserState['privacySettings'];
    };
    timestamp: number;
    quantumProof: string;
  }> {
    try {
      const authState = this.authStore.getState();
      if (!authState.isAuthenticated || !authState.userProfile) {
        throw new Error('Authentication required');
      }

      const quantumProof = await this.generateQuantumProof('data_export', {
        userId: authState.userProfile.id,
        timestamp: Date.now()
      });

      const exportData = {
        preferences: this.state.preferences,
        sessions: this.state.sessionHistory,
        activities: this.state.activities,
        analytics: this.state.analytics,
        settings: {
          notifications: this.state.notificationPreferences,
          privacy: this.state.privacySettings
        },
        timestamp: Date.now(),
        quantumProof
      };

      await this.createOperation('EXPORT_USER_DATA', {
        userId: authState.userProfile.id,
        dataSize: JSON.stringify(exportData).length,
        timestamp: Date.now()
      });

      await this.logger.info('User data exported', {
        userId: authState.userProfile.id,
        dataSize: JSON.stringify(exportData).length
      });

      return exportData;

    } catch (error) {
      await this.logger.error('Failed to export user data', { error });
      throw error;
    }
  }

  protected getStateSnapshot(): UserState {
    return this.state;
  }

  protected applyStateSnapshot(snapshot: UserState): void {
    this.state = snapshot;
    this.eventEmitter.emit('state-changed', snapshot);
  }

  protected getDefaultState(): UserState {
    return initialState;
  }

  async setState(updates: Partial<UserState>): Promise<void> {
    const operationType = this.getOperationType(updates);
    
    await this.createOperation(operationType, updates);

    this.state = { ...this.state, ...updates };
    this.eventEmitter.emit('state-changed', this.state);
  }

  private getOperationType(updates: Partial<UserState>): string {
    if (updates.preferences !== undefined) return 'UPDATE_PREFERENCES';
    if (updates.currentSession !== undefined) return 'UPDATE_SESSION';
    if (updates.notificationPreferences !== undefined) return 'UPDATE_NOTIFICATIONS';
    if (updates.privacySettings !== undefined) return 'UPDATE_PRIVACY';
    if (updates.emotionState !== undefined) return 'UPDATE_EMOTION';
    return 'UPDATE_STATE';
  }

  getState(): UserState {
    return { ...this.state };
  }

  async destroy(): Promise<void> {
    // Clear timers
    if (this.sessionTimer) {
      clearInterval(this.sessionTimer);
    }
    if (this.emotionCheckTimer) {
      clearInterval(this.emotionCheckTimer);
    }
    if (this.analyticsTimer) {
      clearInterval(this.analyticsTimer);
    }

    // End current session
    await this.endCurrentSession();

    // Call parent destroy
    await super.destroy();
  }
}