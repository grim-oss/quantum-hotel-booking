// APPS-THREAD/customer-web/src/stores/ui.store.ts
import { QuantumStoreBase, QuantumStoreConfig } from './base.store';
import { QuantumLogger } from '../lib/utils/logger';

export interface Theme {
  name: 'light' | 'dark' | 'quantum';
  colors: {
    primary: string;
    secondary: string;
    background: string;
    surface: string;
    error: string;
    success: string;
    warning: string;
    info: string;
    text: {
      primary: string;
      secondary: string;
      disabled: string;
    };
    quantum: {
      entanglement: string;
      superposition: string;
      coherence: string;
      measurement: string;
    };
  };
  typography: {
    fontFamily: string;
    fontSize: {
      small: string;
      medium: string;
      large: string;
      xlarge: string;
    };
  };
  spacing: {
    unit: number;
    small: string;
    medium: string;
    large: string;
  };
  borderRadius: {
    small: string;
    medium: string;
    large: string;
  };
  shadows: {
    low: string;
    medium: string;
    high: string;
    quantum: string;
  };
  animations: {
    fast: string;
    medium: string;
    slow: string;
    quantum: string;
  };
}

export interface Layout {
  sidebar: {
    open: boolean;
    width: number;
    collapsedWidth: number;
  };
  header: {
    height: number;
    visible: boolean;
  };
  footer: {
    height: number;
    visible: boolean;
  };
  grid: {
    columns: number;
    gutter: number;
  };
}

export interface UIComponentState {
  visible: boolean;
  loading: boolean;
  error: string | null;
  data: any;
  quantumState?: any;
}

export interface UIState {
  theme: Theme;
  layout: Layout;
  components: Record<string, UIComponentState>;
  modals: Array<{
    id: string;
    type: string;
    props: any;
    visible: boolean;
    quantumOverlay: boolean;
  }>;
  notifications: Array<{
    id: string;
    type: 'info' | 'success' | 'warning' | 'error' | 'quantum';
    title: string;
    message: string;
    duration: number;
    createdAt: number;
    read: boolean;
    quantumContext?: any;
  }>;
  loadingStates: Record<string, boolean>;
  errors: Record<string, string | null>;
  currentRoute: string;
  previousRoute: string;
  viewport: {
    width: number;
    height: number;
    isMobile: boolean;
    isTablet: boolean;
    isDesktop: boolean;
    orientation: 'portrait' | 'landscape';
  };
  scrollPositions: Record<string, number>;
  quantumUI: {
    enabled: boolean;
    superpositionMode: boolean;
    entanglementVisualization: boolean;
    quantumAnimations: boolean;
    coherenceIndicator: boolean;
  };
  preferences: {
    reducedMotion: boolean;
    highContrast: boolean;
    largeText: boolean;
    quantumEffects: 'full' | 'reduced' | 'none';
  };
}

const lightTheme: Theme = {
  name: 'light',
  colors: {
    primary: '#6366f1',
    secondary: '#8b5cf6',
    background: '#f8fafc',
    surface: '#ffffff',
    error: '#ef4444',
    success: '#10b981',
    warning: '#f59e0b',
    info: '#3b82f6',
    text: {
      primary: '#1e293b',
      secondary: '#64748b',
      disabled: '#94a3b8'
    },
    quantum: {
      entanglement: '#8b5cf6',
      superposition: '#06b6d4',
      coherence: '#10b981',
      measurement: '#f59e0b'
    }
  },
  typography: {
    fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
    fontSize: {
      small: '0.875rem',
      medium: '1rem',
      large: '1.25rem',
      xlarge: '1.5rem'
    }
  },
  spacing: {
    unit: 8,
    small: '0.5rem',
    medium: '1rem',
    large: '1.5rem'
  },
  borderRadius: {
    small: '0.25rem',
    medium: '0.5rem',
    large: '1rem'
  },
  shadows: {
    low: '0 1px 3px rgba(0, 0, 0, 0.1)',
    medium: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
    high: '0 10px 15px -3px rgba(0, 0, 0, 0.1)',
    quantum: '0 0 20px rgba(139, 92, 246, 0.3)'
  },
  animations: {
    fast: '150ms ease',
    medium: '300ms ease',
    slow: '500ms ease',
    quantum: '1000ms cubic-bezier(0.4, 0, 0.2, 1)'
  }
};

const darkTheme: Theme = {
  ...lightTheme,
  name: 'dark',
  colors: {
    ...lightTheme.colors,
    background: '#0f172a',
    surface: '#1e293b',
    text: {
      primary: '#f1f5f9',
      secondary: '#cbd5e1',
      disabled: '#64748b'
    }
  }
};

const quantumTheme: Theme = {
  ...darkTheme,
  name: 'quantum',
  colors: {
    ...darkTheme.colors,
    quantum: {
      entanglement: '#a78bfa',
      superposition: '#22d3ee',
      coherence: '#34d399',
      measurement: '#fbbf24'
    }
  },
  shadows: {
    ...darkTheme.shadows,
    quantum: '0 0 30px rgba(167, 139, 250, 0.5)'
  }
};

const initialState: UIState = {
  theme: quantumTheme,
  layout: {
    sidebar: {
      open: true,
      width: 280,
      collapsedWidth: 80
    },
    header: {
      height: 64,
      visible: true
    },
    footer: {
      height: 60,
      visible: true
    },
    grid: {
      columns: 12,
      gutter: 24
    }
  },
  components: {},
  modals: [],
  notifications: [],
  loadingStates: {},
  errors: {},
  currentRoute: '/',
  previousRoute: '/',
  viewport: {
    width: window.innerWidth,
    height: window.innerHeight,
    isMobile: window.innerWidth < 768,
    isTablet: window.innerWidth >= 768 && window.innerWidth < 1024,
    isDesktop: window.innerWidth >= 1024,
    orientation: window.innerWidth > window.innerHeight ? 'landscape' : 'portrait'
  },
  scrollPositions: {},
  quantumUI: {
    enabled: true,
    superpositionMode: false,
    entanglementVisualization: true,
    quantumAnimations: true,
    coherenceIndicator: true
  },
  preferences: {
    reducedMotion: false,
    highContrast: false,
    largeText: false,
    quantumEffects: 'full'
  }
};

export class UIStore extends QuantumStoreBase<UIState> {
  private static instance: UIStore;
  private resizeTimer: NodeJS.Timeout | null = null;
  private scrollTimer: NodeJS.Timeout | null = null;
  private cleanupTimer: NodeJS.Timeout | null = null;

  private constructor() {
    super(initialState, {
      name: 'ui',
      enableQuantumPersistence: true,
      quantumPersistenceInterval: 30000,
      enableQuantumBackup: true,
      quantumBackupInterval: 60000,
      enableQuantumRecovery: false,
      maxQuantumStates: 50
    });

    this.initialize().catch(console.error);
  }

  static getInstance(): UIStore {
    if (!UIStore.instance) {
      UIStore.instance = new UIStore();
    }
    return UIStore.instance;
  }

  private async initialize(): Promise<void> {
    try {
      await this.logger.info('Initializing UI store');

      // Load saved theme and preferences
      await this.loadSavedPreferences();

      // Setup event listeners
      this.setupEventListeners();

      // Start cleanup timer
      this.startCleanupTimer();

      await this.logger.info('UI store initialized', {
        theme: this.state.theme.name,
        viewport: this.state.viewport
      });

    } catch (error) {
      await this.logger.error('UI store initialization failed', { error });
    }
  }

  private async loadSavedPreferences(): Promise<void> {
    try {
      const saved = localStorage.getItem('ui_preferences');
      if (saved) {
        const parsed = JSON.parse(saved);
        
        if (parsed.theme) {
          const theme = parsed.theme === 'light' ? lightTheme :
                       parsed.theme === 'dark' ? darkTheme :
                       quantumTheme;
          await this.setState({ theme });
        }

        if (parsed.quantumUI) {
          await this.setState({
            quantumUI: { ...this.state.quantumUI, ...parsed.quantumUI }
          });
        }

        if (parsed.preferences) {
          await this.setState({
            preferences: { ...this.state.preferences, ...parsed.preferences }
          });
        }

        if (parsed.layout) {
          await this.setState({
            layout: { ...this.state.layout, ...parsed.layout }
          });
        }

        await this.logger.debug('UI preferences loaded from storage');
      }
    } catch (error) {
      await this.logger.warn('Failed to load UI preferences', { error });
    }
  }

  private async savePreferences(): Promise<void> {
    try {
      const toSave = {
        theme: this.state.theme.name,
        quantumUI: this.state.quantumUI,
        preferences: this.state.preferences,
        layout: this.state.layout,
        timestamp: Date.now()
      };

      localStorage.setItem('ui_preferences', JSON.stringify(toSave));
    } catch (error) {
      await this.logger.warn('Failed to save UI preferences', { error });
    }
  }

  private setupEventListeners(): void {
    // Window resize
    window.addEventListener('resize', this.handleResize.bind(this));

    // Route changes (if using a router)
    window.addEventListener('popstate', this.handleRouteChange.bind(this));

    // Scroll positions
    window.addEventListener('scroll', this.handleScroll.bind(this));

    // Keyboard shortcuts
    window.addEventListener('keydown', this.handleKeyboardShortcut.bind(this));
  }

  private handleResize(): void {
    // Debounce resize events
    if (this.resizeTimer) {
      clearTimeout(this.resizeTimer);
    }

    this.resizeTimer = setTimeout(async () => {
      const width = window.innerWidth;
      const height = window.innerHeight;

      await this.setState({
        viewport: {
          width,
          height,
          isMobile: width < 768,
          isTablet: width >= 768 && width < 1024,
          isDesktop: width >= 1024,
          orientation: width > height ? 'landscape' : 'portrait'
        }
      });

      // Adjust layout based on viewport
      await this.adjustLayoutForViewport(width);

    }, 250);
  }

  private async adjustLayoutForViewport(width: number): Promise<void> {
    if (width < 768) {
      // Mobile: close sidebar
      await this.setState({
        layout: {
          ...this.state.layout,
          sidebar: { ...this.state.layout.sidebar, open: false }
        }
      });
    } else if (width < 1024) {
      // Tablet: adjust sidebar width
      await this.setState({
        layout: {
          ...this.state.layout,
          sidebar: { 
            ...this.state.layout.sidebar, 
            open: true,
            width: 240 
          }
        }
      });
    } else {
      // Desktop: restore full sidebar
      await this.setState({
        layout: {
          ...this.state.layout,
          sidebar: { 
            ...this.state.layout.sidebar, 
            open: true,
            width: 280 
          }
        }
      });
    }
  }

  private handleRouteChange(): void {
    const newRoute = window.location.pathname;
    this.setRoute(newRoute);
  }

  private handleScroll(): void {
    if (this.scrollTimer) {
      clearTimeout(this.scrollTimer);
    }

    this.scrollTimer = setTimeout(async () => {
      const scrollPositions = { ...this.state.scrollPositions };
      scrollPositions[this.state.currentRoute] = window.scrollY;

      await this.setState({ scrollPositions });
    }, 100);
  }

  private handleKeyboardShortcut(event: KeyboardEvent): void {
    // Toggle sidebar with Ctrl+B
    if (event.ctrlKey && event.key === 'b') {
      event.preventDefault();
      this.toggleSidebar();
    }

    // Toggle theme with Ctrl+T
    if (event.ctrlKey && event.key === 't') {
      event.preventDefault();
      this.toggleTheme();
    }

    // Toggle quantum UI with Ctrl+Q
    if (event.ctrlKey && event.key === 'q') {
      event.preventDefault();
      this.toggleQuantumUI();
    }
  }

  private startCleanupTimer(): void {
    this.cleanupTimer = setInterval(async () => {
      await this.cleanupOldNotifications();
      await this.cleanupOldModals();
    }, 60000); // Cleanup every minute
  }

  private async cleanupOldNotifications(): Promise<void> {
    const now = Date.now();
    const notifications = this.state.notifications.filter(notification => {
      // Keep notifications that are less than 24 hours old or unread
      const age = now - notification.createdAt;
      return age < 86400000 || !notification.read;
    });

    if (notifications.length !== this.state.notifications.length) {
      await this.setState({ notifications });
    }
  }

  private async cleanupOldModals(): Promise<void> {
    const modals = this.state.modals.filter(modal => modal.visible);
    if (modals.length !== this.state.modals.length) {
      await this.setState({ modals });
    }
  }

  async setTheme(themeName: 'light' | 'dark' | 'quantum'): Promise<void> {
    try {
      const theme = themeName === 'light' ? lightTheme :
                   themeName === 'dark' ? darkTheme :
                   quantumTheme;

      await this.setState({ theme });

      // Apply theme to document
      this.applyThemeToDocument(theme);

      // Save preferences
      await this.savePreferences();

      await this.createOperation('SET_THEME', {
        theme: themeName,
        timestamp: Date.now()
      });

      await this.logger.info('Theme changed', { theme: themeName });

    } catch (error) {
      await this.logger.error('Failed to set theme', { themeName, error });
      throw error;
    }
  }

  private applyThemeToDocument(theme: Theme): void {
    const root = document.documentElement;

    // Set CSS variables
    Object.entries(theme.colors).forEach(([key, value]) => {
      if (typeof value === 'string') {
        root.style.setProperty(`--color-${key}`, value);
      } else if (typeof value === 'object') {
        Object.entries(value).forEach(([subKey, subValue]) => {
          root.style.setProperty(`--color-${key}-${subKey}`, subValue);
        });
      }
    });

    // Set other theme properties
    root.style.setProperty('--font-family', theme.typography.fontFamily);
    root.style.setProperty('--border-radius-small', theme.borderRadius.small);
    root.style.setProperty('--border-radius-medium', theme.borderRadius.medium);
    root.style.setProperty('--border-radius-large', theme.borderRadius.large);
  }

  async toggleTheme(): Promise<void> {
    const current = this.state.theme.name;
    const next = current === 'light' ? 'dark' :
                current === 'dark' ? 'quantum' :
                'light';

    await this.setTheme(next);
  }

  async toggleSidebar(): Promise<void> {
    await this.setState({
      layout: {
        ...this.state.layout,
        sidebar: {
          ...this.state.layout.sidebar,
          open: !this.state.layout.sidebar.open
        }
      }
    });

    await this.savePreferences();

    await this.createOperation('TOGGLE_SIDEBAR', {
      open: this.state.layout.sidebar.open,
      timestamp: Date.now()
    });
  }

  async setSidebarOpen(open: boolean): Promise<void> {
    await this.setState({
      layout: {
        ...this.state.layout,
        sidebar: {
          ...this.state.layout.sidebar,
          open
        }
      }
    });

    await this.savePreferences();

    await this.createOperation('SET_SIDEBAR_OPEN', {
      open,
      timestamp: Date.now()
    });
  }

  async toggleQuantumUI(): Promise<void> {
    const enabled = !this.state.quantumUI.enabled;
    
    await this.setState({
      quantumUI: {
        ...this.state.quantumUI,
        enabled
      }
    });

    await this.savePreferences();

    await this.createOperation('TOGGLE_QUANTUM_UI', {
      enabled,
      timestamp: Date.now()
    });

    if (enabled) {
      await this.showNotification({
        type: 'quantum',
        title: 'Quantum UI Enabled',
        message: 'Quantum interface features are now active',
        duration: 3000
      });
    }
  }

  async setQuantumUIFeature(
    feature: keyof UIState['quantumUI'],
    value: boolean
  ): Promise<void> {
    await this.setState({
      quantumUI: {
        ...this.state.quantumUI,
        [feature]: value
      }
    });

    await this.savePreferences();

    await this.createOperation('SET_QUANTUM_UI_FEATURE', {
      feature,
      value,
      timestamp: Date.now()
    });
  }

  async setPreference(
    key: keyof UIState['preferences'],
    value: any
  ): Promise<void> {
    await this.setState({
      preferences: {
        ...this.state.preferences,
        [key]: value
      }
    });

    await this.savePreferences();

    await this.createOperation('SET_PREFERENCE', {
      key,
      value,
      timestamp: Date.now()
    });
  }

  async setRoute(route: string): Promise<void> {
    await this.setState({
      previousRoute: this.state.currentRoute,
      currentRoute: route
    });

    // Restore scroll position if available
    const savedPosition = this.state.scrollPositions[route];
    if (savedPosition !== undefined) {
      window.scrollTo(0, savedPosition);
    } else {
      window.scrollTo(0, 0);
    }

    await this.createOperation('SET_ROUTE', {
      route,
      previousRoute: this.state.previousRoute,
      timestamp: Date.now()
    });
  }

  async showModal(
    type: string,
    props: any = {},
    quantumOverlay: boolean = false
  ): Promise<string> {
    const modalId = `modal_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

    const modal = {
      id: modalId,
      type,
      props,
      visible: true,
      quantumOverlay
    };

    await this.setState({
      modals: [...this.state.modals, modal]
    });

    // Create quantum state for modal if quantum overlay is enabled
    if (quantumOverlay) {
      await this.createModalQuantumState(modalId);
    }

    await this.createOperation('SHOW_MODAL', {
      modalId,
      type,
      quantumOverlay,
      timestamp: Date.now()
    });

    await this.logger.info('Modal shown', { modalId, type, quantumOverlay });

    return modalId;
  }

  private async createModalQuantumState(modalId: string): Promise<void> {
    const connection = await this.quantumClient.createConnection({
      threadId: `modal_${modalId}`,
      amplitude: 0.5,
      phase: Math.PI / 4
    });

    // Apply quantum operations for modal effects
    await this.quantumClient.applyOperation({
      operation: 'HADAMARD',
      qubits: [connection.id],
      parameters: { modalId, effect: 'quantum_overlay' }
    });

    // Update component state with quantum state
    await this.setComponentState(`modal_${modalId}`, {
      quantumState: connection.state
    });
  }

  async hideModal(modalId: string): Promise<void> {
    const updatedModals = this.state.modals.map(modal => {
      if (modal.id === modalId) {
        return { ...modal, visible: false };
      }
      return modal;
    });

    await this.setState({ modals: updatedModals });

    // Clean up quantum state
    await this.cleanupModalQuantumState(modalId);

    await this.createOperation('HIDE_MODAL', {
      modalId,
      timestamp: Date.now()
    });
  }

  private async cleanupModalQuantumState(modalId: string): Promise<void> {
    const componentKey = `modal_${modalId}`;
    const component = this.state.components[componentKey];
    
    if (component?.quantumState) {
      await this.quantumClient.applyOperation({
        operation: 'PAULI_Z',
        qubits: [component.quantumState.id]
      });
    }

    // Remove component state
    await this.removeComponentState(componentKey);
  }

  async showNotification(
    notification: {
      type: UIState['notifications'][0]['type'];
      title: string;
      message: string;
      duration?: number;
      quantumContext?: any;
    }
  ): Promise<string> {
    const notificationId = `notification_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

    const fullNotification = {
      id: notificationId,
      type: notification.type,
      title: notification.title,
      message: notification.message,
      duration: notification.duration || 5000,
      createdAt: Date.now(),
      read: false,
      quantumContext: notification.quantumContext
    };

    await this.setState({
      notifications: [fullNotification, ...this.state.notifications]
    });

    // Auto-dismiss if duration is set
    if (fullNotification.duration > 0) {
      setTimeout(async () => {
        await this.dismissNotification(notificationId);
      }, fullNotification.duration);
    }

    // Create quantum notification if type is quantum
    if (notification.type === 'quantum') {
      await this.createQuantumNotification(notificationId);
    }

    await this.createOperation('SHOW_NOTIFICATION', {
      notificationId,
      type: notification.type,
      title: notification.title,
      timestamp: Date.now()
    });

    await this.logger.info('Notification shown', {
      notificationId,
      type: notification.type,
      title: notification.title
    });

    return notificationId;
  }

  private async createQuantumNotification(notificationId: string): Promise<void> {
    const connection = await this.quantumClient.createConnection({
      threadId: `notification_${notificationId}`,
      amplitude: 0.7,
      phase: Math.PI / 2
    });

    // Apply quantum notification effects
    await this.quantumClient.applyOperation({
      operation: 'PAULI_X',
      qubits: [connection.id],
      parameters: { notificationId, effect: 'quantum_pulse' }
    });

    // Update component state
    await this.setComponentState(`notification_${notificationId}`, {
      quantumState: connection.state
    });
  }

  async dismissNotification(notificationId: string): Promise<void> {
    const updatedNotifications = this.state.notifications.map(notification => {
      if (notification.id === notificationId) {
        return { ...notification, read: true };
      }
      return notification;
    });

    await this.setState({ notifications: updatedNotifications });

    // Clean up quantum state
    await this.cleanupNotificationQuantumState(notificationId);

    await this.createOperation('DISMISS_NOTIFICATION', {
      notificationId,
      timestamp: Date.now()
    });
  }

  private async cleanupNotificationQuantumState(notificationId: string): Promise<void> {
    const componentKey = `notification_${notificationId}`;
    const component = this.state.components[componentKey];
    
    if (component?.quantumState) {
      await this.quantumClient.applyOperation({
        operation: 'PAULI_Z',
        qubits: [component.quantumState.id]
      });
    }

    // Remove component state
    await this.removeComponentState(componentKey);
  }

  async markNotificationAsRead(notificationId: string): Promise<void> {
    const updatedNotifications = this.state.notifications.map(notification => {
      if (notification.id === notificationId) {
        return { ...notification, read: true };
      }
      return notification;
    });

    await this.setState({ notifications: updatedNotifications });

    await this.createOperation('MARK_NOTIFICATION_READ', {
      notificationId,
      timestamp: Date.now()
    });
  }

  async markAllNotificationsAsRead(): Promise<void> {
    const updatedNotifications = this.state.notifications.map(notification => ({
      ...notification,
      read: true
    }));

    await this.setState({ notifications: updatedNotifications });

    await this.createOperation('MARK_ALL_NOTIFICATIONS_READ', {
      count: updatedNotifications.length,
      timestamp: Date.now()
    });
  }

  async setLoadingState(key: string, loading: boolean): Promise<void> {
    await this.setState({
      loadingStates: {
        ...this.state.loadingStates,
        [key]: loading
      }
    });

    // If starting to load, create quantum loading state
    if (loading) {
      await this.createLoadingQuantumState(key);
    } else {
      await this.cleanupLoadingQuantumState(key);
    }

    await this.createOperation('SET_LOADING_STATE', {
      key,
      loading,
      timestamp: Date.now()
    });
  }

  private async createLoadingQuantumState(key: string): Promise<void> {
    const connection = await this.quantumClient.createConnection({
      threadId: `loading_${key}`,
      amplitude: 0.3,
      phase: 0
    });

    // Apply quantum loading animation
    await this.quantumClient.applyOperation({
      operation: 'HADAMARD',
      qubits: [connection.id],
      parameters: { key, effect: 'loading_pulse' }
    });

    // Update component state
    await this.setComponentState(`loading_${key}`, {
      quantumState: connection.state
    });
  }

  private async cleanupLoadingQuantumState(key: string): Promise<void> {
    const componentKey = `loading_${key}`;
    const component = this.state.components[componentKey];
    
    if (component?.quantumState) {
      await this.quantumClient.applyOperation({
        operation: 'PAULI_Z',
        qubits: [component.quantumState.id]
      });
    }

    // Remove component state
    await this.removeComponentState(componentKey);
  }

  async setErrorState(key: string, error: string | null): Promise<void> {
    await this.setState({
      errors: {
        ...this.state.errors,
        [key]: error
      }
    });

    // If error is set, create quantum error state
    if (error) {
      await this.createErrorQuantumState(key, error);
    } else {
      await this.cleanupErrorQuantumState(key);
    }

    await this.createOperation('SET_ERROR_STATE', {
      key,
      error,
      timestamp: Date.now()
    });
  }

  private async createErrorQuantumState(key: string, error: string): Promise<void> {
    const connection = await this.quantumClient.createConnection({
      threadId: `error_${key}`,
      amplitude: 0.1,
      phase: Math.PI
    });

    // Apply quantum error indication
    await this.quantumClient.applyOperation({
      operation: 'PAULI_X',
      qubits: [connection.id],
      parameters: { key, error, effect: 'error_pulse' }
    });

    // Update component state
    await this.setComponentState(`error_${key}`, {
      quantumState: connection.state
    });
  }

  private async cleanupErrorQuantumState(key: string): Promise<void> {
    const componentKey = `error_${key}`;
    const component = this.state.components[componentKey];
    
    if (component?.quantumState) {
      await this.quantumClient.applyOperation({
        operation: 'PAULI_Z',
        qubits: [component.quantumState.id]
      });
    }

    // Remove component state
    await this.removeComponentState(componentKey);
  }

  async setComponentState(
    componentKey: string,
    state: Partial<UIComponentState>
  ): Promise<void> {
    const existing = this.state.components[componentKey] || {
      visible: true,
      loading: false,
      error: null,
      data: null
    };

    await this.setState({
      components: {
        ...this.state.components,
        [componentKey]: {
          ...existing,
          ...state
        }
      }
    });

    await this.createOperation('SET_COMPONENT_STATE', {
      componentKey,
      state,
      timestamp: Date.now()
    });
  }

  async removeComponentState(componentKey: string): Promise<void> {
    const { [componentKey]: removed, ...remaining } = this.state.components;
    
    await this.setState({ components: remaining });

    await this.createOperation('REMOVE_COMPONENT_STATE', {
      componentKey,
      timestamp: Date.now()
    });
  }

  async getComponentState(componentKey: string): Promise<UIComponentState | null> {
    return this.state.components[componentKey] || null;
  }

  async clearAllErrors(): Promise<void> {
    await this.setState({ errors: {} });

    // Clean up all error quantum states
    for (const key in this.state.components) {
      if (key.startsWith('error_')) {
        await this.removeComponentState(key);
      }
    }

    await this.createOperation('CLEAR_ALL_ERRORS', {
      timestamp: Date.now()
    });
  }

  async clearAllLoading(): Promise<void> {
    await this.setState({ loadingStates: {} });

    // Clean up all loading quantum states
    for (const key in this.state.components) {
      if (key.startsWith('loading_')) {
        await this.removeComponentState(key);
      }
    }

    await this.createOperation('CLEAR_ALL_LOADING', {
      timestamp: Date.now()
    });
  }

  async getUIStats(): Promise<{
    theme: string;
    viewport: string;
    componentCount: number;
    modalCount: number;
    notificationCount: number;
    loadingCount: number;
    errorCount: number;
    quantumUIEnabled: boolean;
    preferences: UIState['preferences'];
  }> {
    const loadingCount = Object.values(this.state.loadingStates).filter(Boolean).length;
    const errorCount = Object.values(this.state.errors).filter(e => e !== null).length;

    return {
      theme: this.state.theme.name,
      viewport: `${this.state.viewport.width}x${this.state.viewport.height} (${this.state.viewport.orientation})`,
      componentCount: Object.keys(this.state.components).length,
      modalCount: this.state.modals.filter(m => m.visible).length,
      notificationCount: this.state.notifications.filter(n => !n.read).length,
      loadingCount,
      errorCount,
      quantumUIEnabled: this.state.quantumUI.enabled,
      preferences: this.state.preferences
    };
  }

  protected getStateSnapshot(): UIState {
    return this.state;
  }

  protected applyStateSnapshot(snapshot: UIState): void {
    this.state = snapshot;
    this.eventEmitter.emit('state-changed', snapshot);
  }

  protected getDefaultState(): UIState {
    return initialState;
  }

  async setState(updates: Partial<UIState>): Promise<void> {
    const operationType = this.getOperationType(updates);
    
    await this.createOperation(operationType, updates);

    this.state = { ...this.state, ...updates };
    this.eventEmitter.emit('state-changed', this.state);
  }

  private getOperationType(updates: Partial<UIState>): string {
    if (updates.theme !== undefined) return 'UPDATE_THEME';
    if (updates.layout !== undefined) return 'UPDATE_LAYOUT';
    if (updates.modals !== undefined) return 'UPDATE_MODALS';
    if (updates.notifications !== undefined) return 'UPDATE_NOTIFICATIONS';
    if (updates.loadingStates !== undefined) return 'UPDATE_LOADING';
    if (updates.errors !== undefined) return 'UPDATE_ERRORS';
    if (updates.currentRoute !== undefined) return 'UPDATE_ROUTE';
    if (updates.quantumUI !== undefined) return 'UPDATE_QUANTUM_UI';
    if (updates.preferences !== undefined) return 'UPDATE_PREFERENCES';
    return 'UPDATE_STATE';
  }

  getState(): UIState {
    return { ...this.state };
  }

  async destroy(): Promise<void> {
    // Clear timers
    if (this.resizeTimer) {
      clearTimeout(this.resizeTimer);
    }
    if (this.scrollTimer) {
      clearTimeout(this.scrollTimer);
    }
    if (this.cleanupTimer) {
      clearInterval(this.cleanupTimer);
    }

    // Remove event listeners
    window.removeEventListener('resize', this.handleResize.bind(this));
    window.removeEventListener('popstate', this.handleRouteChange.bind(this));
    window.removeEventListener('scroll', this.handleScroll.bind(this));
    window.removeEventListener('keydown', this.handleKeyboardShortcut.bind(this));

    // Clean up all quantum states
    for (const componentKey in this.state.components) {
      const component = this.state.components[componentKey];
      if (component?.quantumState) {
        await this.quantumClient.applyOperation({
          operation: 'PAULI_Z',
          qubits: [component.quantumState.id]
        });
      }
    }

    // Call parent destroy
    await super.destroy();
  }
} 