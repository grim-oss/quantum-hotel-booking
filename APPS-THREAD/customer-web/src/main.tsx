import React from 'react';
import ReactDOM from 'react-dom/client';
import { StrictMode } from 'react';
import { BrowserRouter } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
import { ErrorBoundary } from 'react-error-boundary';

// Quantum Providers
import { QuantumProvider } from '@quantum-thread';
import { AIProvider } from '@ai-thread';
import { BlockchainProvider } from '@blockchain-thread';
import { SpatialIoTProvider } from '@spatial-iot-thread';

// Quantum Monitoring & Analytics
import { QuantumMonitor } from './utils/quantum/quantum-monitor';
import { QuantumAnalytics } from './utils/quantum/quantum-analytics';
import { QuantumErrorTracker } from './utils/quantum/quantum-error-tracker';

// PWA Service Worker
import * as serviceWorkerRegistration from './serviceWorkerRegistration';

// Quantum Styles & Theme
import './styles/quantum-theme.css';
import './styles/quantum-layout.css';
import './styles/quantum-animations.css';
import './styles/global.css';

// Quantum Fonts
import './fonts/quantum-fonts.css';

// Quantum WASM
import { initQuantumWASM } from './wasm/quantum-wasm-loader';

// Main App
import App from './App';

// Error Fallback Component
const QuantumErrorFallback = ({ error, resetErrorBoundary }: any) => {
  const handleQuantumRecovery = () => {
    // Attempt quantum error correction
    QuantumErrorTracker.correctQuantumError(error);
    resetErrorBoundary();
  };

  const handleClassicalReset = () => {
    // Full reset
    window.location.reload();
  };

  return (
    <div className="quantum-error-fallback">
      <div className="quantum-error-container">
        <div className="quantum-error-icon">⚛️</div>
        <h1 className="quantum-error-title">Quantum Decoherence Detected</h1>
        <p className="quantum-error-message">
          The quantum state has collapsed. Don't worry, this happens when observing complex systems.
        </p>
        
        <div className="quantum-error-details">
          <pre className="quantum-error-code">
            {error.message || 'Unknown quantum fluctuation'}
          </pre>
          <div className="quantum-error-stack">
            {error.stack && (
              <details>
                <summary>Quantum Stack Trace</summary>
                <pre>{error.stack}</pre>
              </details>
            )}
          </div>
        </div>

        <div className="quantum-error-actions">
          <button 
            onClick={handleQuantumRecovery}
            className="quantum-recovery-btn"
          >
            <span className="quantum-spinner"></span>
            Attempt Quantum Recovery
          </button>
          
          <button 
            onClick={handleClassicalReset}
            className="classical-reset-btn"
          >
            Reinitialize Quantum System
          </button>
          
          <button 
            onClick={() => QuantumErrorTracker.reportError(error)}
            className="error-report-btn"
          >
            Report Quantum Anomaly
          </button>
        </div>

        <div className="quantum-error-tips">
          <h3>Quantum Tips:</h3>
          <ul>
            <li>Check your entanglement connections</li>
            <li>Verify superposition states</li>
            <li>Ensure measurement basis alignment</li>
            <li>Reduce environmental decoherence</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

// Quantum Performance Monitoring
const initQuantumPerformance = () => {
  if (import.meta.env.PROD) {
    // Initialize quantum performance monitoring
    QuantumMonitor.init({
      sampleRate: 0.1,
      maxMeasurements: 1000,
      reportErrors: true,
      quantumEnhanced: true
    });

    // Initialize quantum analytics
    QuantumAnalytics.init({
      trackingId: import.meta.env.VITE_GA_TRACKING_ID,
      quantumEvents: true,
      entanglementTracking: true
    });

    // Initialize quantum error tracking
    QuantumErrorTracker.init({
      dsn: import.meta.env.VITE_SENTRY_DSN,
      environment: import.meta.env.VITE_APP_ENV,
      release: import.meta.env.VITE_APP_VERSION,
      quantumContext: true
    });
  }
};

// Quantum System Initialization
const initQuantumSystem = async () => {
  console.log('🚀 Initializing Quantum Hotel Booking System...');
  
  try {
    // Initialize quantum WASM
    await initQuantumWASM();
    console.log('✅ Quantum WASM initialized');
    
    // Initialize quantum performance monitoring
    initQuantumPerformance();
    console.log('✅ Quantum monitoring initialized');
    
    // Check for quantum hardware acceleration
    const hasQuantumAcceleration = await checkQuantumAcceleration();
    if (hasQuantumAcceleration) {
      console.log('⚡ Quantum hardware acceleration available');
    }
    
    // Initialize quantum service worker
    if ('serviceWorker' in navigator) {
      serviceWorkerRegistration.register({
        onSuccess: () => console.log('✅ Quantum Service Worker registered'),
        onUpdate: () => console.log('🔄 Quantum Service Worker updated')
      });
    }
    
    // Register quantum beforeinstallprompt
    registerQuantumPWA();
    
    console.log('🎉 Quantum system initialization complete');
  } catch (error) {
    console.error('❌ Quantum system initialization failed:', error);
    QuantumErrorTracker.captureException(error, {
      context: 'quantum-initialization',
      severity: 'critical'
    });
  }
};

// Check for quantum hardware acceleration
const checkQuantumAcceleration = async (): Promise<boolean> => {
  if ('gpu' in navigator) {
    try {
      const adapter = await (navigator as any).gpu.requestAdapter();
      return adapter !== null;
    } catch {
      return false;
    }
  }
  return false;
};

// Register PWA installation prompt
const registerQuantumPWA = () => {
  let deferredPrompt: BeforeInstallPromptEvent | null = null;

  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredPrompt = e;
    
    // Store for later use
    (window as any).quantumInstallPrompt = deferredPrompt;
    
    console.log('📱 Quantum PWA install prompt available');
  });

  window.addEventListener('appinstalled', () => {
    console.log('✅ Quantum PWA installed successfully');
    deferredPrompt = null;
    
    QuantumAnalytics.trackEvent('pwa_installed', {
      platform: navigator.platform,
      userAgent: navigator.userAgent
    });
  });
};

// Quantum Root Component
const QuantumRoot = () => {
  const [quantumReady, setQuantumReady] = React.useState(false);
  const [initError, setInitError] = React.useState<Error | null>(null);

  React.useEffect(() => {
    const initialize = async () => {
      try {
        await initQuantumSystem();
        setQuantumReady(true);
      } catch (error) {
        setInitError(error as Error);
        QuantumErrorTracker.captureException(error as Error, {
          context: 'root-initialization',
          severity: 'critical'
        });
      }
    };

    initialize();
  }, []);

  if (initError) {
    return (
      <div className="quantum-init-error">
        <h1>Quantum System Failure</h1>
        <p>Failed to initialize quantum system: {initError.message}</p>
        <button onClick={() => window.location.reload()}>
          Retry Quantum Initialization
        </button>
      </div>
    );
  }

  if (!quantumReady) {
    return (
      <div className="quantum-loading-screen">
        <div className="quantum-loader">
          <div className="quantum-spinner">
            <div className="qubit qubit-1"></div>
            <div className="qubit qubit-2"></div>
            <div className="qubit qubit-3"></div>
            <div className="qubit qubit-4"></div>
            <div className="entanglement-line"></div>
          </div>
          <div className="quantum-loading-text">
            <h2>Initializing Quantum System</h2>
            <p>Creating entanglement between threads...</p>
            <div className="quantum-progress">
              <div className="quantum-progress-bar"></div>
            </div>
            <div className="quantum-status">
              <span className="status-item">Quantum Core: Initializing</span>
              <span className="status-item">AI Thread: Connecting</span>
              <span className="status-item">Blockchain: Synchronizing</span>
              <span className="status-item">Spatial-IoT: Calibrating</span>
            </div>
          </div>
        </div>
        
        <div className="quantum-loading-tips">
          <h3>Quantum Loading Tips:</h3>
          <ul>
            <li>Quantum entanglement takes approximately 3.14π seconds</li>
            <li>Superposition states are being prepared</li>
            <li>Measurement apparatus is calibrating</li>
            <li>Thread communications are establishing</li>
          </ul>
        </div>
      </div>
    );
  }

  return (
    <StrictMode>
      <ErrorBoundary
        FallbackComponent={QuantumErrorFallback}
        onError={(error, info) => {
          QuantumErrorTracker.captureException(error, {
            componentStack: info.componentStack,
            context: 'react-error-boundary'
          });
        }}
        onReset={() => {
          // Quantum state recovery
          QuantumMonitor.captureMeasurement('error-boundary-recovery', {
            timestamp: Date.now(),
            recovery: 'quantum'
          });
        }}
      >
        <HelmetProvider>
          <BrowserRouter 
            future={{
              v7_startTransition: true,
              v7_relativeSplatPath: true
            }}
          >
            <QuantumProvider
              config={{
                qubits: parseInt(import.meta.env.VITE_QUANTUM_MAX_QUBITS || '2048'),
                entanglementDepth: parseInt(import.meta.env.VITE_QUANTUM_ENTANGLEMENT_DEPTH || '3'),
                superposition: true,
                teleportation: true,
                errorCorrection: true
              }}
              onReady={() => {
                QuantumAnalytics.trackEvent('quantum_core_ready', {
                  qubits: parseInt(import.meta.env.VITE_QUANTUM_MAX_QUBITS || '2048')
                });
              }}
            >
              <AIProvider
                config={{
                  model: import.meta.env.VITE_AI_MODEL || 'eva-ultimate',
                  maxTokens: parseInt(import.meta.env.VITE_AI_MAX_TOKENS || '4096'),
                  temperature: parseFloat(import.meta.env.VITE_AI_TEMPERATURE || '0.7'),
                  quantumEnhanced: true,
                  emotionDetection: true,
                  sentimentAnalysis: true
                }}
              >
                <BlockchainProvider
                  config={{
                    network: import.meta.env.VITE_BLOCKCHAIN_NETWORK || 'testnet',
                    chainId: parseInt(import.meta.env.VITE_BLOCKCHAIN_CHAIN_ID || '5'),
                    contractAddress: import.meta.env.VITE_CONTRACT_ADDRESS,
                    nftContractAddress: import.meta.env.VITE_NFT_CONTRACT_ADDRESS,
                    quantumSafe: true,
                    autoConnect: true
                  }}
                >
                  <SpatialIoTProvider
                    config={{
                      arEnabled: import.meta.env.VITE_AR_ENABLED === 'true',
                      vrEnabled: import.meta.env.VITE_VR_ENABLED === 'true',
                      iotGatewayUrl: import.meta.env.VITE_IOT_GATEWAY_URL,
                      quantumRendering: true,
                      spatialMapping: true
                    }}
                  >
                    <App />
                  </SpatialIoTProvider>
                </BlockchainProvider>
              </AIProvider>
            </QuantumProvider>
          </BrowserRouter>
        </HelmetProvider>
      </ErrorBoundary>
    </StrictMode>
  );
};

// Create Quantum Root
const container = document.getElementById('root');
if (!container) {
  throw new Error('Root element not found. Quantum system cannot initialize.');
}

const root = ReactDOM.createRoot(container);

// Quantum Render with Error Boundary
try {
  root.render(<QuantumRoot />);
} catch (error) {
  // Fallback to classical render if quantum render fails
  console.error('Quantum render failed, falling back to classical:', error);
  
  const ClassicalFallback = () => (
    <div className="classical-fallback">
      <h1>Classical Mode Activated</h1>
      <p>Quantum rendering failed. Running in classical compatibility mode.</p>
      <button onClick={() => window.location.reload()}>
        Retry Quantum Mode
      </button>
    </div>
  );
  
  root.render(<ClassicalFallback />);
}

// Quantum Performance Monitoring
if (import.meta.env.PROD) {
  // Report Web Vitals
  const reportWebVitals = (metric: any) => {
    QuantumMonitor.captureMeasurement('web_vital', {
      name: metric.name,
      value: metric.value,
      rating: metric.rating,
      delta: metric.delta,
      id: metric.id,
      navigationType: metric.navigationType
    });
  };

  // Listen for web vitals
  import('web-vitals').then(({ onCLS, onFID, onFCP, onLCP, onTTFB }) => {
    onCLS(reportWebVitals);
    onFID(reportWebVitals);
    onFCP(reportWebVitals);
    onLCP(reportWebVitals);
    onTTFB(reportWebVitals);
  });

  // Quantum memory monitoring
  if ('memory' in performance) {
    setInterval(() => {
      const memory = (performance as any).memory;
      if (memory) {
        QuantumMonitor.captureMeasurement('memory_usage', {
          usedJSHeapSize: memory.usedJSHeapSize,
          totalJSHeapSize: memory.totalJSHeapSize,
          jsHeapSizeLimit: memory.jsHeapSizeLimit
        });
      }
    }, 60000); // Every minute
  }
}

// Quantum offline/online detection
window.addEventListener('online', () => {
  QuantumAnalytics.trackEvent('network_online', {
    connectionType: (navigator as any).connection?.effectiveType,
    downlink: (navigator as any).connection?.downlink
  });
});

window.addEventListener('offline', () => {
  QuantumAnalytics.trackEvent('network_offline');
});

// Quantum visibility change detection
document.addEventListener('visibilitychange', () => {
  QuantumAnalytics.trackEvent('visibility_change', {
    hidden: document.hidden,
    visibilityState: document.visibilityState
  });
});

// Quantum beforeunload handler
window.addEventListener('beforeunload', () => {
  QuantumMonitor.captureMeasurement('session_end', {
    duration: performance.now(),
    pageViews: QuantumAnalytics.getPageViewCount(),
    events: QuantumAnalytics.getEventCount()
  });
});

// Quantum page hide handler (for mobile)
window.addEventListener('pagehide', () => {
  QuantumAnalytics.trackEvent('page_hide', {
    timestamp: Date.now()
  });
});

// Export for testing
export { initQuantumSystem, checkQuantumAcceleration };