import React from 'react';
import ReactDOM from 'react-dom/client';
import { ErrorBoundary } from 'react-error-boundary';
import * as Sentry from '@sentry/react';
import posthog from 'posthog-js';

// Quantum Providers
import { QuantumProvider } from '@quantum-thread/QuantumProvider';
import { AIProvider } from '@ai-thread/AIProvider';
import { BlockchainProvider } from '@blockchain-thread/BlockchainProvider';
import { SpatialIoTProvider } from '@spatial-iot-thread/SpatialIoTProvider';
import { ThreadOrchestrator } from '@thread-orchestration/ThreadOrchestrator';

// Application
import App from './App';
import { QuantumErrorFallback } from './components/quantum/QuantumErrorFallback';
import { QuantumLoader } from './components/quantum/QuantumLoader';

// Styles
import './styles/global.css';
import './styles/quantum-theme.css';
import './styles/animations.css';
import './styles/quantum-ui.css';

// Initialize monitoring
if (import.meta.env.PROD) {
  Sentry.init({
    dsn: import.meta.env.VITE_SENTRY_DSN,
    integrations: [
      new Sentry.BrowserTracing({
        tracePropagationTargets: [
          'localhost',
          /^https:\/\/evia\./,
        ],
      }),
      new Sentry.Replay(),
    ],
    tracesSampleRate: 0.1,
    replaysSessionSampleRate: 0.1,
    replaysOnErrorSampleRate: 1.0,
  });

  posthog.init(import.meta.env.VITE_POSTHOG_KEY, {
    api_host: import.meta.env.VITE_POSTHOG_HOST,
    person_profiles: 'identified_only',
    capture_pageview: true,
    capture_pageleave: true,
  });
}

// Quantum Pre-initialization
async function initializeQuantum() {
  try {
    // Check quantum capabilities
    if (!window.quantumPreflight?.wasmSupported) {
      console.warn('Quantum: WebAssembly not supported, using fallback');
    }

    // Initialize quantum workers
    if (window.Worker) {
      const quantumWorker = new Worker(
        new URL('./workers/quantum.worker.ts', import.meta.url),
        { type: 'module' }
      );
      window.quantumWorker = quantumWorker;
    }

    // Load quantum WASM modules
    await Promise.all([
      import('./lib/quantum/quantum-wasm-loader').then(m => m.loadQuantumCrypto()),
      import('./lib/quantum/quantum-wasm-loader').then(m => m.loadQuantumSimulator()),
    ]);

    return true;
  } catch (error) {
    console.error('Quantum initialization failed:', error);
    Sentry.captureException(error);
    return false;
  }
}

// Main render function
async function renderApp() {
  const rootElement = document.getElementById('quantum-root');
  const loaderElement = document.getElementById('quantum-loader');

  if (!rootElement) {
    throw new Error('Quantum root element not found');
  }

  try {
    // Show quantum loader
    if (loaderElement) {
      loaderElement.classList.remove('hidden');
    }

    // Initialize quantum subsystems
    const quantumReady = await initializeQuantum();
    
    if (!quantumReady) {
      console.warn('Proceeding with limited quantum capabilities');
    }

    // Initialize thread orchestrator
    const orchestrator = new ThreadOrchestrator();
    await orchestrator.initialize();

    // Render application
    const root = ReactDOM.createRoot(rootElement);

    root.render(
      <React.StrictMode>
        <ErrorBoundary
          FallbackComponent={QuantumErrorFallback}
          onError={(error, info) => {
            Sentry.captureException(error, { extra: info });
          }}
        >
          <QuantumProvider
            config={{
              wasmSupported: quantumReady,
              threads: ['ai', 'blockchain', 'spatial'],
              debug: !import.meta.env.PROD,
            }}
          >
            <AIProvider>
              <BlockchainProvider>
                <SpatialIoTProvider>
                  <ThreadOrchestrator.Provider value={orchestrator}>
                    <App />
                  </ThreadOrchestrator.Provider>
                </SpatialIoTProvider>
              </BlockchainProvider>
            </AIProvider>
          </QuantumProvider>
        </ErrorBoundary>
      </React.StrictMode>
    );

    // Hide loader
    if (loaderElement) {
      loaderElement.classList.add('hidden');
    }
    
    // Show quantum root
    rootElement.classList.remove('hidden');

    // Initialize quantum animations
    import('./lib/quantum/quantum-animations').then(m => m.initQuantumAnimations());

  } catch (error) {
    console.error('Failed to render application:', error);
    Sentry.captureException(error);
    
    // Show error state
    if (loaderElement) {
      loaderElement.innerHTML = `
        <div class="quantum-error-state">
          <div class="error-icon">⚡</div>
          <h2>Quantum Decoherence</h2>
          <p>Failed to initialize quantum threads. Please refresh.</p>
          <button onclick="location.reload()">Retry</button>
        </div>
      `;
    }
  }
}

// Quantum recovery handler
window.quantumRecovery = {
  recover: () => {
    localStorage.removeItem('quantum-state');
    sessionStorage.clear();
    location.reload();
  },
  resetThread: (threadId: string) => {
    // Implementation for thread recovery
  },
};

// Start the application
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', renderApp);
} else {
  renderApp();
}

// Global type declarations
declare global {
  interface Window {
    quantumPreflight: {
      wasmSupported: boolean;
      workerSupported: boolean;
      cryptoSupported: boolean;
      threads: string[];
    };
    quantumWorker: Worker;
    quantumRecovery: {
      recover: () => void;
      resetThread: (threadId: string) => void;
    };
  }
}