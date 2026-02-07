// APPS-THREAD/customer-web/src/stores/auth.store.ts
import { QuantumStoreBase, QuantumStoreConfig } from './base.store';
import { QuantumAuth, QuantumAuthSession } from '../lib/auth/quantum-auth';
import { QuantumWallet, QuantumWalletSession } from '../lib/blockchain/wallet';
import { QuantumLogger } from '../lib/utils/logger';

export interface UserProfile {
  id: string;
  email: string;
  name: string;
  avatar?: string;
  preferences: {
    language: string;
    currency: string;
    notifications: boolean;
    theme: 'light' | 'dark' | 'quantum';
    quantumPreferences: {
      entanglementLevel: 'low' | 'medium' | 'high';
      superpositionEnabled: boolean;
      coherenceMonitoring: boolean;
    };
  };
  walletAddress?: string;
  nftCount: number;
  bookingCount: number;
  createdAt: number;
  lastLogin: number;
  quantumIdentity: string;
}

export interface AuthState {
  isInitialized: boolean;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
  session: QuantumAuthSession | null;
  walletSession: QuantumWalletSession | null;
  userProfile: UserProfile | null;
  permissions: string[];
  pendingChallenge: any | null;
  quantumTokens: string[];
  lastActivity: number;
  sessionExpiry: number;
}

const initialState: AuthState = {
  isInitialized: false,
  isAuthenticated: false,
  isLoading: false,
  error: null,
  session: null,
  walletSession: null,
  userProfile: null,
  permissions: [],
  pendingChallenge: null,
  quantumTokens: [],
  lastActivity: Date.now(),
  sessionExpiry: Date.now() + 3600000 // 1 hour
};

export class AuthStore extends QuantumStoreBase<AuthState> {
  private static instance: AuthStore;
  private quantumAuth: QuantumAuth;
  private quantumWallet: QuantumWallet;
  private activityTimer: NodeJS.Timeout | null = null;
  private sessionCheckTimer: NodeJS.Timeout | null = null;

  private constructor() {
    super(initialState, {
      name: 'auth',
      enableQuantumPersistence: true,
      quantumPersistenceInterval: 30000,
      enableQuantumBackup: true,
      quantumBackupInterval: 60000,
      enableQuantumRecovery: true,
      maxQuantumStates: 50
    });

    this.quantumAuth = QuantumAuth.getInstance();
    this.quantumWallet = QuantumWallet.getInstance();
    this.initialize().catch(console.error);
  }

  static getInstance(): AuthStore {
    if (!AuthStore.instance) {
      AuthStore.instance = new AuthStore();
    }
    return AuthStore.instance;
  }

  private async initialize(): Promise<void> {
    try {
      await this.logger.info('Initializing auth store');

      // Load saved state from localStorage
      await this.loadPersistedState();

      // Initialize activity monitoring
      this.startActivityMonitoring();

      // Initialize session checking
      this.startSessionChecking();

      // Update initialization state
      await this.setState({
        isInitialized: true,
        lastActivity: Date.now()
      });

      await this.logger.info('Auth store initialized');
    } catch (error) {
      await this.logger.error('Auth store initialization failed', { error });
      await this.setState({ error: error.message });
    }
  }

  private async loadPersistedState(): Promise<void> {
    try {
      const saved = localStorage.getItem('quantum_auth_state');
      if (saved) {
        const parsed = JSON.parse(saved);
        
        // Only restore non-sensitive data
        await this.setState({
          userProfile: parsed.userProfile || null,
          lastActivity: parsed.lastActivity || Date.now(),
          sessionExpiry: parsed.sessionExpiry || Date.now() + 3600000
        });

        await this.logger.debug('Persisted auth state loaded');
      }
    } catch (error) {
      await this.logger.warn('Failed to load persisted auth state', { error });
    }
  }

  private async savePersistedState(): Promise<void> {
    try {
      const state = this.getState();
      const toSave = {
        userProfile: state.userProfile,
        lastActivity: state.lastActivity,
        sessionExpiry: state.sessionExpiry,
        timestamp: Date.now()
      };

      localStorage.setItem('quantum_auth_state', JSON.stringify(toSave));
    } catch (error) {
      await this.logger.warn('Failed to persist auth state', { error });
    }
  }

  private startActivityMonitoring(): void {
    // Update activity timestamp on user interaction
    const updateActivity = () => {
      this.setState({ lastActivity: Date.now() });
    };

    // Listen for user activities
    ['mousemove', 'keydown', 'click', 'scroll'].forEach(event => {
      window.addEventListener(event, updateActivity, { passive: true });
    });

    // Activity timer for periodic updates
    this.activityTimer = setInterval(() => {
      this.setState({ lastActivity: Date.now() });
    }, 60000); // Update every minute
  }

  private startSessionChecking(): void {
    this.sessionCheckTimer = setInterval(async () => {
      await this.checkSessionValidity();
    }, 30000); // Check every 30 seconds
  }

  private async checkSessionValidity(): Promise<void> {
    const state = this.getState();
    
    if (!state.isAuthenticated || !state.session) {
      return;
    }

    const now = Date.now();
    
    // Check session expiry
    if (now > state.sessionExpiry) {
      await this.logger.warn('Session expired, logging out');
      await this.logout();
      return;
    }

    // Check inactivity timeout (30 minutes)
    const inactiveTime = now - state.lastActivity;
    if (inactiveTime > 1800000) {
      await this.logger.warn('User inactive for 30 minutes, logging out');
      await this.logout();
      return;
    }

    // Refresh session if nearing expiry
    if (state.sessionExpiry - now < 300000) { // 5 minutes left
      await this.refreshSession();
    }
  }

  async login(email: string, password: string): Promise<void> {
    try {
      await this.setState({ isLoading: true, error: null });

      // Create quantum authentication challenge
      const challenge = await this.quantumAuth.createAuthChallenge(email);
      await this.setState({ pendingChallenge: challenge });

      // Simulate password verification (in production, this would be server-side)
      // For demo, we'll use a simple check
      const isValid = this.validatePassword(email, password);
      if (!isValid) {
        throw new Error('Invalid credentials');
      }

      // Verify challenge with quantum proof
      const signature = this.createSignature(email, password);
      const session = await this.quantumAuth.verifyAuthChallenge(
        email,
        signature,
        challenge.challenge
      );

      // Load user profile
      const userProfile = await this.loadUserProfile(email);

      // Update state
      await this.setState({
        isAuthenticated: true,
        session,
        userProfile,
        permissions: session.permissions,
        pendingChallenge: null,
        lastActivity: Date.now(),
        sessionExpiry: Date.now() + 3600000,
        isLoading: false
      });

      // Save persisted state
      await this.savePersistedState();

      // Create login operation
      await this.createOperation('LOGIN', {
        email,
        sessionId: session.sessionId,
        timestamp: Date.now()
      }, email);

      await this.logger.info('User logged in', { email });

    } catch (error) {
      await this.setState({ 
        error: error.message, 
        isLoading: false,
        pendingChallenge: null
      });
      await this.logger.error('Login failed', { email, error });
      throw error;
    }
  }

  async loginWithWallet(): Promise<void> {
    try {
      await this.setState({ isLoading: true, error: null });

      // Connect wallet
      const walletSession = await this.quantumWallet.connect();

      // Create authentication with wallet
      const challenge = await this.quantumAuth.createAuthChallenge(
        walletSession.walletAddress,
        walletSession.walletAddress
      );

      // Verify with wallet signature (simplified)
      const signature = `wallet_signature_${Date.now()}`;
      const session = await this.quantumAuth.verifyAuthChallenge(
        walletSession.walletAddress,
        signature,
        challenge.challenge
      );

      // Load or create user profile for wallet
      const userProfile = await this.loadWalletUserProfile(walletSession);

      // Update state
      await this.setState({
        isAuthenticated: true,
        session,
        walletSession,
        userProfile,
        permissions: [...session.permissions, 'wallet_user'],
        lastActivity: Date.now(),
        sessionExpiry: Date.now() + 3600000,
        isLoading: false
      });

      // Save persisted state
      await this.savePersistedState();

      // Create wallet login operation
      await this.createOperation('WALLET_LOGIN', {
        walletAddress: walletSession.walletAddress,
        sessionId: session.sessionId,
        timestamp: Date.now()
      }, walletSession.walletAddress);

      await this.logger.info('Wallet login successful', {
        walletAddress: walletSession.walletAddress
      });

    } catch (error) {
      await this.setState({ error: error.message, isLoading: false });
      await this.logger.error('Wallet login failed', { error });
      throw error;
    }
  }

  async logout(): Promise<void> {
    try {
      await this.setState({ isLoading: true });

      const state = this.getState();

      // Invalidate quantum session
      if (state.session) {
        await this.quantumAuth.invalidateSession(state.session.sessionId);
      }

      // Disconnect wallet if connected
      if (state.walletSession) {
        await this.quantumWallet.disconnect();
      }

      // Create logout operation
      await this.createOperation('LOGOUT', {
        userId: state.userProfile?.id || 'unknown',
        timestamp: Date.now()
      }, state.userProfile?.id);

      // Reset to initial state (keep initialization)
      await this.setState({
        ...initialState,
        isInitialized: true
      });

      // Clear persisted state
      localStorage.removeItem('quantum_auth_state');

      await this.logger.info('User logged out');

    } catch (error) {
      await this.logger.error('Logout failed', { error });
      throw error;
    } finally {
      await this.setState({ isLoading: false });
    }
  }

  async refreshSession(): Promise<void> {
    try {
      const state = this.getState();
      if (!state.session) {
        throw new Error('No active session');
      }

      const refreshedSession = await this.quantumAuth.refreshSession(
        state.session.sessionId
      );

      await this.setState({
        session: refreshedSession,
        sessionExpiry: Date.now() + 3600000,
        lastActivity: Date.now()
      });

      await this.createOperation('SESSION_REFRESH', {
        oldSessionId: state.session.sessionId,
        newSessionId: refreshedSession.sessionId,
        timestamp: Date.now()
      }, state.userProfile?.id);

      await this.logger.debug('Session refreshed');

    } catch (error) {
      await this.logger.error('Session refresh failed', { error });
      // If refresh fails, log out
      await this.logout();
    }
  }

  async updateUserProfile(updates: Partial<UserProfile>): Promise<void> {
    try {
      const state = this.getState();
      if (!state.userProfile) {
        throw new Error('No user profile found');
      }

      const updatedProfile: UserProfile = {
        ...state.userProfile,
        ...updates
      };

      await this.setState({ userProfile: updatedProfile });

      // Save persisted state
      await this.savePersistedState();

      // Create update operation
      await this.createOperation('UPDATE_PROFILE', {
        userId: state.userProfile.id,
        updates,
        timestamp: Date.now()
      }, state.userProfile.id);

      await this.logger.info('User profile updated', { updates });

    } catch (error) {
      await this.logger.error('Profile update failed', { error });
      throw error;
    }
  }

  async updatePreferences(preferences: Partial<UserProfile['preferences']>): Promise<void> {
    try {
      const state = this.getState();
      if (!state.userProfile) {
        throw new Error('No user profile found');
      }

      const updatedPreferences: UserProfile['preferences'] = {
        ...state.userProfile.preferences,
        ...preferences
      };

      await this.updateUserProfile({
        preferences: updatedPreferences
      });

    } catch (error) {
      await this.logger.error('Preferences update failed', { error });
      throw error;
    }
  }

  async connectWallet(): Promise<void> {
    try {
      await this.setState({ isLoading: true, error: null });

      const walletSession = await this.quantumWallet.connect();
      
      await this.setState({
        walletSession,
        isLoading: false
      });

      // Update user profile with wallet address
      const state = this.getState();
      if (state.userProfile) {
        await this.updateUserProfile({
          walletAddress: walletSession.walletAddress
        });
      }

      await this.createOperation('WALLET_CONNECT', {
        walletAddress: walletSession.walletAddress,
        timestamp: Date.now()
      }, state.userProfile?.id);

      await this.logger.info('Wallet connected', {
        address: walletSession.walletAddress
      });

    } catch (error) {
      await this.setState({ error: error.message, isLoading: false });
      await this.logger.error('Wallet connection failed', { error });
      throw error;
    }
  }

  async disconnectWallet(): Promise<void> {
    try {
      await this.setState({ isLoading: true });

      await this.quantumWallet.disconnect();

      await this.setState({
        walletSession: null,
        isLoading: false
      });

      // Update user profile
      const state = this.getState();
      if (state.userProfile) {
        await this.updateUserProfile({
          walletAddress: undefined
        });
      }

      await this.createOperation('WALLET_DISCONNECT', {
        timestamp: Date.now()
      }, state.userProfile?.id);

      await this.logger.info('Wallet disconnected');

    } catch (error) {
      await this.setState({ isLoading: false });
      await this.logger.error('Wallet disconnection failed', { error });
      throw error;
    }
  }

  async checkPermission(permission: string): Promise<boolean> {
    const state = this.getState();
    if (!state.isAuthenticated) {
      return false;
    }

    // Check direct permissions
    if (state.permissions.includes(permission)) {
      return true;
    }

    // Check wildcard permissions
    const wildcardPermission = permission.split(':')[0] + ':*';
    if (state.permissions.includes(wildcardPermission)) {
      return true;
    }

    // Check admin permission
    if (state.permissions.includes('admin:*')) {
      return true;
    }

    return false;
  }

  async addPermission(permission: string): Promise<void> {
    const state = this.getState();
    if (!state.session) {
      throw new Error('No active session');
    }

    await this.quantumAuth.addPermission(state.session.sessionId, permission);

    // Update local permissions
    await this.setState({
      permissions: [...state.permissions, permission]
    });

    await this.createOperation('ADD_PERMISSION', {
      permission,
      timestamp: Date.now()
    }, state.userProfile?.id);
  }

  async removePermission(permission: string): Promise<void> {
    const state = this.getState();
    if (!state.session) {
      throw new Error('No active session');
    }

    await this.quantumAuth.removePermission(state.session.sessionId, permission);

    // Update local permissions
    await this.setState({
      permissions: state.permissions.filter(p => p !== permission)
    });

    await this.createOperation('REMOVE_PERMISSION', {
      permission,
      timestamp: Date.now()
    }, state.userProfile?.id);
  }

  private validatePassword(email: string, password: string): boolean {
    // In production, this would be server-side validation
    // For demo, accept any non-empty password
    return password.length > 0;
  }

  private createSignature(email: string, password: string): string {
    // In production, this would be a proper cryptographic signature
    // For demo, create a simple signature
    return `signature_${email}_${Date.now()}`;
  }

  private async loadUserProfile(email: string): Promise<UserProfile> {
    // In production, this would load from an API
    // For demo, create a mock profile
    return {
      id: `user_${email}_${Date.now()}`,
      email,
      name: email.split('@')[0],
      preferences: {
        language: 'en',
        currency: 'USD',
        notifications: true,
        theme: 'quantum',
        quantumPreferences: {
          entanglementLevel: 'medium',
          superpositionEnabled: true,
          coherenceMonitoring: true
        }
      },
      nftCount: 0,
      bookingCount: 0,
      createdAt: Date.now(),
      lastLogin: Date.now(),
      quantumIdentity: `qid_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
    };
  }

  private async loadWalletUserProfile(
    walletSession: QuantumWalletSession
  ): Promise<UserProfile> {
    // In production, this would load from an API
    // For demo, create a mock profile for wallet user
    return {
      id: `wallet_${walletSession.walletAddress}`,
      email: `${walletSession.walletAddress}@wallet.com`,
      name: `Wallet User ${walletSession.walletAddress.substring(0, 8)}`,
      preferences: {
        language: 'en',
        currency: 'USD',
        notifications: true,
        theme: 'dark',
        quantumPreferences: {
          entanglementLevel: 'high',
          superpositionEnabled: true,
          coherenceMonitoring: true
        }
      },
      walletAddress: walletSession.walletAddress,
      nftCount: 0,
      bookingCount: 0,
      createdAt: Date.now(),
      lastLogin: Date.now(),
      quantumIdentity: `qid_wallet_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
    };
  }

  protected getStateSnapshot(): AuthState {
    return this.state;
  }

  protected applyStateSnapshot(snapshot: AuthState): void {
    this.state = snapshot;
    this.eventEmitter.emit('state-changed', snapshot);
  }

  protected getDefaultState(): AuthState {
    return initialState;
  }

  async setState(updates: Partial<AuthState>): Promise<void> {
    const operationType = this.getOperationType(updates);
    
    await this.createOperation(operationType, updates, this.state.userProfile?.id);

    this.state = { ...this.state, ...updates };
    this.eventEmitter.emit('state-changed', this.state);

    // Auto-save on certain changes
    if (updates.userProfile || updates.lastActivity || updates.sessionExpiry) {
      await this.savePersistedState();
    }
  }

  private getOperationType(updates: Partial<AuthState>): string {
    if (updates.isAuthenticated !== undefined) {
      return updates.isAuthenticated ? 'AUTHENTICATE' : 'UNAUTHENTICATE';
    }
    if (updates.userProfile !== undefined) {
      return 'UPDATE_PROFILE';
    }
    if (updates.permissions !== undefined) {
      return 'UPDATE_PERMISSIONS';
    }
    if (updates.walletSession !== undefined) {
      return updates.walletSession ? 'WALLET_CONNECT' : 'WALLET_DISCONNECT';
    }
    return 'UPDATE_STATE';
  }

  getState(): AuthState {
    return { ...this.state };
  }

  async destroy(): Promise<void> {
    // Clear timers
    if (this.activityTimer) {
      clearInterval(this.activityTimer);
    }
    if (this.sessionCheckTimer) {
      clearInterval(this.sessionCheckTimer);
    }

    // Remove event listeners
    ['mousemove', 'keydown', 'click', 'scroll'].forEach(event => {
      window.removeEventListener(event, () => {});
    });

    // Call parent destroy
    await super.destroy();
  }
}