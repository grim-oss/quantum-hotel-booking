import React, { Suspense, lazy, useEffect, useState, useCallback } from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { AnimatePresence, motion } from 'framer-motion';

// Quantum Hooks
import { useQuantum, useQuantumEvents } from './utils/quantum/quantum-hooks';
import { useQuantumPerformance } from './utils/quantum/quantum-performance';

// Quantum Context
import { QuantumContext } from './contexts/QuantumContext';
import { AIContext } from './contexts/AIContext';
import { BlockchainContext } from './contexts/BlockchainContext';
import { SpatialContext } from './contexts/SpatialContext';

// Quantum Components
import { QuantumLoader } from './components/quantum/QuantumLoader';
import { QuantumNotification } from './components/quantum/QuantumNotification';
import { QuantumSidebar } from './components/quantum/QuantumSidebar';
import { QuantumNavbar } from './components/layout/Navbar';
import { QuantumFooter } from './components/layout/QuantumFooter';
import { QuantumBackground } from './components/quantum/QuantumBackground';

// Quantum Stores
import { useAuthStore } from './stores/auth.store';
import { useBookingStore } from './stores/booking.store';
import { useQuantumStore } from './stores/quantum.store';
import { useUIStore } from './stores/ui.store';

// Quantum Utilities
import { QuantumAnalytics } from './utils/quantum/quantum-analytics';
import { QuantumErrorTracker } from './utils/quantum/quantum-error-tracker';
import { QUANTUM_CONSTANTS } from './utils/constants';

// Lazy-loaded Pages (Code Splitting)
const HomePage = lazy(() => import('./pages/Home').then(module => ({ 
  default: module.Home 
})));
const BookingPage = lazy(() => import('./pages/Booking').then(module => ({ 
  default: module.Booking 
})));
const DashboardPage = lazy(() => import('./pages/Dashboard').then(module => ({ 
  default: module.Dashboard 
})));
const ARViewPage = lazy(() => import('./pages/ARView').then(module => ({ 
  default: module.ARView 
})));
const VRHotelTour = lazy(() => import('./pages/VRHotelTour').then(module => ({ 
  default: module.VRHotelTour 
})));
const NFTGallery = lazy(() => import('./pages/NFTGallery').then(module => ({ 
  default: module.NFTGallery 
})));
const QuantumSettings = lazy(() => import('./pages/QuantumSettings').then(module => ({ 
  default: module.QuantumSettings 
})));
const AIAssistant = lazy(() => import('./pages/AIAssistant').then(module => ({ 
  default: module.AIAssistant 
})));
const NotFoundPage = lazy(() => import('./pages/NotFound').then(module => ({ 
  default: module.NotFound 
})));

// Quantum Layout
const MainLayout = lazy(() => import('./components/layout/Layout').then(module => ({ 
  default: module.Layout 
})));

interface AppProps {
  // Quantum configuration
  quantumConfig?: {
    qubits: number;
    entanglementDepth: number;
    superposition: boolean;
  };
}

const App: React.FC<AppProps> = ({ quantumConfig }) => {
  const location = useLocation();
  const [quantumState, setQuantumState] = useState<any>(null);
  const [entanglementPairs, setEntanglementPairs] = useState<any[]>([]);
  const [superpositions, setSuperpositions] = useState<any[]>([]);
  const [notifications, setNotifications] = useState<any[]>([]);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  
  // Quantum hooks
  const quantum = useQuantum();
  const { performanceStats, quantumEfficiency } = useQuantumPerformance({
    monitorOperations: true,
    updateInterval: 5000
  });
  
  // Quantum events
  useQuantumEvents({
    events: ['entanglement-created', 'superposition-created', 'measurement-completed'],
    onEvent: (event, data) => {
      handleQuantumEvent(event, data);
    }
  });
  
  // Store hooks
  const { user, isAuthenticated } = useAuthStore();
  const { currentBooking } = useBookingStore();
  const { quantumSettings } = useQuantumStore();
  const { theme, language } = useUIStore();
  
  // Handle quantum events
  const handleQuantumEvent = useCallback((event: string, data: any) => {
    switch (event) {
      case 'entanglement-created':
        setEntanglementPairs(prev => [...prev, data.pair]);
        addNotification({
          type: 'quantum',
          title: 'Entanglement Created',
          message: `Quantum entanglement established with fidelity ${data.pair.fidelity.toFixed(3)}`,
          duration: 5000
        });
        break;
        
      case 'superposition-created':
        setSuperpositions(prev => [...prev, data.state]);
        addNotification({
          type: 'quantum',
          title: 'Superposition Created',
          message: `Quantum superposition of ${data.state.states.length} states`,
          duration: 3000
        });
        break;
        
      case 'measurement-completed':
        addNotification({
          type: 'quantum',
          title: 'Measurement Completed',
          message: `Quantum state collapsed with probability ${data.probability.toFixed(3)}`,
          duration: 2000
        });
        break;
    }
  }, []);
  
  // Add notification
  const addNotification = useCallback((notification: any) => {
    setNotifications(prev => [...prev, { ...notification, id: Date.now() }]);
    setTimeout(() => {
      setNotifications(prev => prev.filter(n => n.id !== notification.id));
    }, notification.duration || 3000);
  }, []);
  
  // Initialize quantum system
  useEffect(() => {
    const initializeQuantum = async () => {
      try {
        // Create initial entanglement between threads
        const entanglement = await quantum.createEntanglement('app', 'quantum-core');
        setEntanglementPairs([entanglement]);
        
        // Create superposition of initial states
        const states = ['ready', 'loading', 'initializing'];
        const superposition = await quantum.createSuperposition(states);
        setQuantumState(superposition);
        
        // Measure to collapse to ready state
        const measurement = await quantum.measureState(superposition.id);
        setQuantumState(prev => ({ ...prev, collapsed: measurement.result }));
        
        // Track initialization
        QuantumAnalytics.trackEvent('quantum_initialized', {
          qubits: quantumConfig?.qubits || 2048,
          entanglementPairs: 1,
          superposition: true
        });
        
      } catch (error) {
        QuantumErrorTracker.captureException(error as Error, {
          context: 'app-initialization',
          severity: 'warning'
        });
        console.error('Quantum initialization failed:', error);
      }
    };
    
    if (quantum) {
      initializeQuantum();
    }
  }, [quantum, quantumConfig]);
  
  // Track page views
  useEffect(() => {
    QuantumAnalytics.trackPageView(location.pathname, {
      referrer: document.referrer,
      quantumState: quantumState?.collapsed,
      entanglementCount: entanglementPairs.length
    });
  }, [location.pathname, quantumState, entanglementPairs.length]);
  
  // Handle performance warnings
  useEffect(() => {
    if (quantumEfficiency < 50) {
      addNotification({
        type: 'warning',
        title: 'Quantum Efficiency Low',
        message: `Quantum efficiency at ${quantumEfficiency.toFixed(1)}%. Consider optimization.`,
        duration: 8000
      });
    }
  }, [quantumEfficiency, addNotification]);
  
  // Quantum animation variants
  const pageVariants = {
    initial: {
      opacity: 0,
      x: quantumSettings.teleportation ? -100 : 0
    },
    in: {
      opacity: 1,
      x: 0
    },
    out: {
      opacity: 0,
      x: quantumSettings.teleportation ? 100 : 0
    }
  };
  
  const pageTransition = {
    type: 'tween',
    ease: 'anticipate',
    duration: quantumSettings.teleportation ? 0.8 : 0.3
  };
  
  // Render loading screen
  if (!quantum) {
    return (
      <div className="quantum-loading-container">
        <QuantumLoader 
          qubits={4}
          entanglement={true}
          message="Initializing Quantum Core..."
        />
      </div>
    );
  }
  
  return (
    <QuantumContext.Provider value={{
      quantum,
      state: quantumState,
      entanglementPairs,
      superpositions,
      efficiency: quantumEfficiency
    }}>
      <AIContext.Provider value={{
        assistant: null, // Will be set by AIProvider
        emotions: [],
        recommendations: []
      }}>
        <BlockchainContext.Provider value={{
          wallet: null, // Will be set by BlockchainProvider
          nfts: [],
          transactions: []
        }}>
          <SpatialContext.Provider value={{
            arSession: null,
            vrSession: null,
            coordinates: null
          }}>
            {/* Quantum Head Management */}
            <Helmet>
              <title>
                {quantumState?.collapsed === 'ready' 
                  ? 'Quantum Hotel Booking' 
                  : 'Initializing Quantum System...'}
              </title>
              <meta name="description" content="Experience quantum-enhanced hotel booking with AI, blockchain, and AR/VR" />
              <meta name="theme-color" content={QUANTUM_CONSTANTS.QUANTUM_THEME.PRIMARY_QUBIT} />
              
              {/* Quantum Meta Tags */}
              <meta name="quantum-qubits" content={String(quantumConfig?.qubits || 2048)} />
              <meta name="quantum-entanglement" content={String(entanglementPairs.length)} />
              <meta name="quantum-superposition" content={String(superpositions.length)} />
              
              {/* Open Graph */}
              <meta property="og:type" content="website" />
              <meta property="og:url" content={window.location.href} />
              <meta property="og:title" content="Quantum Hotel Booking" />
              <meta property="og:description" content="Book hotels in quantum superposition states" />
              <meta property="og:image" content="/quantum-og-image.png" />
              
              {/* Twitter */}
              <meta name="twitter:card" content="summary_large_image" />
              <meta name="twitter:title" content="Quantum Hotel Booking" />
              <meta name="twitter:description" content="Experience the future of travel booking" />
              <meta name="twitter:image" content="/quantum-twitter-image.png" />
              
              {/* PWA */}
              <link rel="manifest" href="/manifest.json" />
              <link rel="icon" href="/quantum-favicon.ico" />
              <link rel="apple-touch-icon" href="/quantum-apple-icon.png" />
              
              {/* Quantum Fonts */}
              <link rel="preconnect" href="https://fonts.googleapis.com" />
              <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
              <link 
                href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&family=JetBrains+Mono:wght@400;500&display=swap" 
                rel="stylesheet"
              />
            </Helmet>
            
            {/* Quantum Background Effects */}
            <QuantumBackground 
              intensity={quantumSettings.backgroundEffects ? 0.3 : 0}
              entanglement={entanglementPairs.length > 0}
              superposition={superpositions.length > 0}
            />
            
            {/* Main App Container */}
            <div className={`quantum-app ${theme} ${language}`}>
              {/* Quantum Navbar */}
              <QuantumNavbar 
                onMenuToggle={() => setSidebarOpen(!sidebarOpen)}
                quantumState={quantumState}
                entanglementCount={entanglementPairs.length}
                efficiency={quantumEfficiency}
              />
              
              {/* Quantum Sidebar */}
              <QuantumSidebar 
                isOpen={sidebarOpen}
                onClose={() => setSidebarOpen(false)}
                quantumState={quantumState}
                entanglementPairs={entanglementPairs}
                superpositions={superpositions}
                performanceStats={performanceStats}
              />
              
              {/* Main Content */}
              <main className="quantum-main-content">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={location.pathname}
                    initial="initial"
                    animate="in"
                    exit="out"
                    variants={pageVariants}
                    transition={pageTransition}
                    className="quantum-page-container"
                  >
                    <Suspense fallback={
                      <div className="quantum-page-loader">
                        <QuantumLoader 
                          qubits={2}
                          entanglement={false}
                          message="Loading quantum page..."
                        />
                      </div>
                    }>
                      <Routes location={location}>
                        {/* Public Routes */}
                        <Route path="/" element={
                          <MainLayout>
                            <HomePage />
                          </MainLayout>
                        } />
                        
                        <Route path="/booking" element={
                          <MainLayout>
                            <BookingPage />
                          </MainLayout>
                        } />
                        
                        <Route path="/ar-view" element={
                          import.meta.env.VITE_AR_ENABLED === 'true' ? (
                            <ARViewPage />
                          ) : (
                            <Navigate to="/" replace />
                          )
                        } />
                        
                        <Route path="/vr-tour" element={
                          import.meta.env.VITE_VR_ENABLED === 'true' ? (
                            <VRHotelTour />
                          ) : (
                            <Navigate to="/" replace />
                          )
                        } />
                        
                        {/* Protected Routes */}
                        <Route path="/dashboard" element={
                          isAuthenticated ? (
                            <DashboardPage />
                          ) : (
                            <Navigate to="/" replace />
                          )
                        } />
                        
                        <Route path="/nft-gallery" element={
                          isAuthenticated ? (
                            <MainLayout>
                              <NFTGallery />
                            </MainLayout>
                          ) : (
                            <Navigate to="/" replace />
                          )
                        } />
                        
                        <Route path="/quantum-settings" element={
                          isAuthenticated ? (
                            <MainLayout>
                              <QuantumSettings />
                            </MainLayout>
                          ) : (
                            <Navigate to="/" replace />
                          )
                        } />
                        
                        <Route path="/ai-assistant" element={
                          <MainLayout>
                            <AIAssistant />
                          </MainLayout>
                        } />
                        
                        {/* 404 Route */}
                        <Route path="*" element={
                          <MainLayout>
                            <NotFoundPage />
                          </MainLayout>
                        } />
                      </Routes>
                    </Suspense>
                  </motion.div>
                </AnimatePresence>
              </main>
              
              {/* Quantum Footer */}
              <QuantumFooter 
                quantumVersion={import.meta.env.VITE_APP_VERSION}
                entanglementStatus={entanglementPairs.length > 0}
                efficiency={quantumEfficiency}
              />
              
              {/* Quantum Notifications */}
              <div className="quantum-notifications">
                {notifications.map(notification => (
                  <QuantumNotification
                    key={notification.id}
                    {...notification}
                    onClose={() => {
                      setNotifications(prev => 
                        prev.filter(n => n.id !== notification.id)
                      );
                    }}
                  />
                ))}
              </div>
              
              {/* Quantum Performance Monitor (Dev Only) */}
              {import.meta.env.DEV && (
                <div className="quantum-performance-monitor">
                  <div className="performance-header">
                    <span>Quantum Efficiency: {quantumEfficiency.toFixed(1)}%</span>
                    <button onClick={() => setNotifications([])}>
                      Clear Notifications ({notifications.length})
                    </button>
                  </div>
                  <div className="performance-stats">
                    {Object.entries(performanceStats).map(([key, stats]) => (
                      <div key={key} className="stat-item">
                        <span className="stat-name">{key}:</span>
                        <span className="stat-value">{stats.average?.toFixed(2)}ms</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
              
              {/* Quantum Teleportation Portal (Experimental) */}
              {quantumSettings.teleportation && (
                <div className="quantum-teleportation-portal">
                  <div className="portal-inner">
                    <div className="portal-qubit portal-qubit-1"></div>
                    <div className="portal-qubit portal-qubit-2"></div>
                    <div className="portal-qubit portal-qubit-3"></div>
                    <div className="portal-entanglement"></div>
                  </div>
                </div>
              )}
            </div>
            
            {/* Quantum Error Boundary Catcher */}
            <div id="quantum-error-boundary" style={{ display: 'none' }} />
            
            {/* Quantum Service Worker Update Prompt */}
            <div id="quantum-sw-update" style={{ display: 'none' }} />
            
            {/* Quantum Install Prompt */}
            <div id="quantum-install-prompt" style={{ display: 'none' }} />
          </SpatialContext.Provider>
        </BlockchainContext.Provider>
      </AIContext.Provider>
    </QuantumContext.Provider>
  );
};

// Default quantum configuration
App.defaultProps = {
  quantumConfig: {
    qubits: parseInt(import.meta.env.VITE_QUANTUM_MAX_QUBITS || '2048'),
    entanglementDepth: parseInt(import.meta.env.VITE_QUANTUM_ENTANGLEMENT_DEPTH || '3'),
    superposition: true
  }
};

// Error boundary for App
class AppErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error: Error | null }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    QuantumErrorTracker.captureException(error, {
      componentStack: errorInfo.componentStack,
      context: 'app-error-boundary'
    });
    
    // Attempt quantum error recovery
    this.attemptQuantumRecovery();
  }

  attemptQuantumRecovery = async () => {
    try {
      // Reset quantum state
      if (window.quantum?.state) {
        window.quantum.state.reset();
      }
      
      // Clear notifications
      const notificationContainer = document.querySelector('.quantum-notifications');
      if (notificationContainer) {
        notificationContainer.innerHTML = '';
      }
      
      // Reset stores
      localStorage.removeItem('quantum-error-state');
      
      // After 3 seconds, try to recover
      setTimeout(() => {
        this.setState({ hasError: false, error: null });
      }, 3000);
      
    } catch (recoveryError) {
      console.error('Quantum recovery failed:', recoveryError);
    }
  };

  handleReset = () => {
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="quantum-app-error">
          <div className="error-content">
            <h1>⚛️ Quantum App Collapse</h1>
            <p>The quantum application state has decohered.</p>
            <pre className="error-details">
              {this.state.error?.message || 'Unknown quantum fluctuation'}
            </pre>
            <div className="error-actions">
              <button onClick={this.attemptQuantumRecovery} className="quantum-recovery">
                Attempt Quantum Recovery
              </button>
              <button onClick={this.handleReset} className="hard-reset">
                Reinitialize System
              </button>
            </div>
            <div className="quantum-tips">
              <h3>Quantum Recovery Tips:</h3>
              <ul>
                <li>Check entanglement connections</li>
                <li>Verify superposition coherence</li>
                <li>Ensure measurement consistency</li>
                <li>Reduce environmental interference</li>
              </ul>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

// Export with error boundary
export default function QuantumApp(props: AppProps) {
  return (
    <AppErrorBoundary>
      <App {...props} />
    </AppErrorBoundary>
  );
}

// Export types
export type { AppProps };