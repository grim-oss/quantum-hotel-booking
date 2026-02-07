// APPS-THREAD/customer-web/src/components/layout/Layout.tsx
import React, { useEffect, useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { QuantumEntanglement } from '@quantum-core-thread';
import { Navbar } from './Navbar';
import { QuantumSpinner } from '../ui/LoadingSpinner';
import { useQuantumLocalization } from '../../hooks/useQuantumLocalization';
import { useQuantumState } from '../../hooks/useQuantumUI';

interface QuantumLayoutProps {
  children: React.ReactNode;
  showEntanglement?: boolean;
  superposition?: boolean;
  loading?: boolean;
  threadConnections?: string[];
  className?: string;
}

export const QuantumLayout: React.FC<QuantumLayoutProps> = ({
  children,
  showEntanglement = true,
  superposition = false,
  loading = false,
  threadConnections = ['ai', 'blockchain', 'spatial', 'iot'],
  className = '',
}) => {
  const { t, currentLang } = useQuantumLocalization();
  const [entanglementState, setEntanglementState] = useState<number>(0);
  const [quantumField, setQuantumField] = useState<Array<{ x: number; y: number; amplitude: number }>>([]);
  const [collapsed, setCollapsed] = useState(false);
  const layoutRef = useRef<HTMLDivElement>(null);
  const { state: quantumState, collapse } = useQuantumState();
  
  // Initialize quantum entanglement between threads
  useEffect(() => {
    if (!showEntanglement) return;
    
    const quantum = new QuantumEntanglement('layout-thread');
    
    // Connect to all threads
    threadConnections.forEach((thread) => {
      quantum.connect(thread, (threadState) => {
        setEntanglementState((prev) => prev + threadState);
      });
    });
    
    // Generate quantum field for background
    const generateQuantumField = () => {
      const field = [];
      const width = window.innerWidth;
      const height = window.innerHeight;
      const density = 50; // particles per 1000px²
      
      for (let i = 0; i < (width * height) / 1000000 * density; i++) {
        field.push({
          x: Math.random() * width,
          y: Math.random() * height,
          amplitude: Math.random(),
        });
      }
      
      setQuantumField(field);
    };
    
    generateQuantumField();
    window.addEventListener('resize', generateQuantumField);
    
    // Quantum field animation
    const fieldInterval = setInterval(() => {
      setQuantumField((prev) =>
        prev.map((particle) => ({
          ...particle,
          amplitude: (particle.amplitude + 0.02) % 1,
        }))
      );
    }, 100);
    
    return () => {
      quantum.disconnect();
      window.removeEventListener('resize', generateQuantumField);
      clearInterval(fieldInterval);
    };
  }, [showEntanglement, threadConnections]);
  
  const handleQuantumCollapse = () => {
    collapse();
    
    // Visual collapse effect
    if (layoutRef.current) {
      layoutRef.current.classList.add('quantum-collapse');
      setTimeout(() => {
        layoutRef.current?.classList.remove('quantum-collapse');
      }, 500);
    }
  };
  
  const handleToggleCollapse = () => {
    setCollapsed(!collapsed);
  };
  
  return (
    <div 
      ref={layoutRef}
      className={`relative min-h-screen bg-gradient-to-br from-gray-950 via-gray-900 to-gray-950 overflow-hidden ${className}`}
      lang={currentLang}
      dir={t('meta.rtl') ? 'rtl' : 'ltr'}
    >
      {/* Quantum Field Background */}
      {showEntanglement && (
        <div className="fixed inset-0 -z-10 pointer-events-none">
          <svg className="w-full h-full">
            {quantumField.map((particle, index) => (
              <circle
                key={index}
                cx={particle.x}
                cy={particle.y}
                r={particle.amplitude * 3 + 1}
                fill={`rgba(99, 102, 241, ${particle.amplitude * 0.3})`}
              />
            ))}
            
            {/* Entanglement connections */}
            <defs>
              <linearGradient id="entanglementGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#8b5cf6" stopOpacity="0.5" />
                <stop offset="50%" stopColor="#ec4899" stopOpacity="0.3" />
                <stop offset="100%" stopColor="#3b82f6" stopOpacity="0.5" />
              </linearGradient>
            </defs>
            
            {/* Draw connections between threads */}
            {threadConnections.map((_, index) => {
              const angle = (index * (360 / threadConnections.length)) * (Math.PI / 180);
              const x1 = window.innerWidth / 2 + Math.cos(angle) * 100;
              const y1 = window.innerHeight / 2 + Math.sin(angle) * 100;
              const x2 = window.innerWidth / 2 + Math.cos(angle + 0.5) * 200;
              const y2 = window.innerHeight / 2 + Math.sin(angle + 0.5) * 200;
              
              return (
                <path
                  key={index}
                  d={`M${x1},${y1} Q${(x1 + x2) / 2},${(y1 + y2) / 2 - 50} ${x2},${y2}`}
                  stroke="url(#entanglementGradient)"
                  strokeWidth="1"
                  fill="none"
                  strokeDasharray="5,5"
                >
                  <animate
                    attributeName="stroke-dashoffset"
                    from="0"
                    to="10"
                    dur="2s"
                    repeatCount="indefinite"
                  />
                </path>
              );
            })}
          </svg>
          
          {/* Quantum glow effects */}
          <div className="absolute inset-0">
            <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-quantum-blue/10 rounded-full blur-3xl" />
            <div className="absolute top-1/3 right-1/4 w-96 h-96 bg-quantum-purple/10 rounded-full blur-3xl" />
            <div className="absolute bottom-1/4 left-1/3 w-96 h-96 bg-quantum-pink/10 rounded-full blur-3xl" />
          </div>
        </div>
      )}
      
      {/* Navigation */}
      <Navbar 
        onCollapse={handleToggleCollapse}
        collapsed={collapsed}
        quantumState={quantumState}
        entanglementLevel={entanglementState}
      />
      
      {/* Main Content */}
      <main className={`relative transition-all duration-500 ${collapsed ? 'ml-20' : 'ml-64'}`}>
        {/* Quantum Loading Overlay */}
        <AnimatePresence>
          {loading && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm"
            >
              <QuantumSpinner
                size="xl"
                color="rainbow"
                text={t('common.loading')}
                quantumEffect={true}
                superposition={true}
              />
            </motion.div>
          )}
        </AnimatePresence>
        
        {/* Content Area */}
        <div className="min-h-screen p-6">
          {/* Quantum State Indicator */}
          {showEntanglement && (
            <div className="mb-6">
              <div className="flex items-center justify-between p-4 rounded-2xl bg-white/5 backdrop-blur-sm border border-white/10">
                <div className="flex items-center space-x-4">
                  <div className="flex items-center space-x-2">
                    <div className={`w-3 h-3 rounded-full ${quantumState ? 'bg-green-500' : 'bg-blue-500'}`} />
                    <span className="text-sm text-white/80">
                      Quantum State: {quantumState ? '|1⟩' : '|0⟩'}
                    </span>
                  </div>
                  <div className="text-sm text-white/60">
                    Entanglement: {Math.min(Math.floor(entanglementState / threadConnections.length * 100), 100)}%
                  </div>
                </div>
                
                <button
                  onClick={handleQuantumCollapse}
                  className="px-4 py-2 text-sm rounded-lg bg-gradient-to-r from-quantum-blue to-quantum-purple hover:from-quantum-purple hover:to-quantum-pink transition-all duration-300"
                >
                  Collapse Wavefunction
                </button>
              </div>
            </div>
          )}
          
          {/* Thread Connections Visualization */}
          {showEntanglement && (
            <div className="mb-8">
              <h3 className="text-lg font-semibold text-white mb-4">Thread Entanglement</h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {threadConnections.map((thread, index) => (
                  <div
                    key={thread}
                    className="p-4 rounded-xl bg-gradient-to-br from-white/5 to-white/10 backdrop-blur-sm border border-white/10 hover:border-quantum-blue/50 transition-all duration-300"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <div 
                          className="w-3 h-3 rounded-full animate-pulse"
                          style={{
                            backgroundColor: `hsl(${index * 60}, 100%, 60%)`,
                            boxShadow: `0 0 10px hsl(${index * 60}, 100%, 50%)`,
                          }}
                        />
                        <span className="font-medium text-white capitalize">{thread} Thread</span>
                      </div>
                      <div className="text-xs text-white/60">
                        {Math.floor(Math.random() * 100)}% Synced
                      </div>
                    </div>
                    <div className="mt-3 h-1 bg-white/10 rounded-full overflow-hidden">
                      <div 
                        className="h-full rounded-full transition-all duration-1000"
                        style={{
                          width: `${Math.floor(Math.random() * 100)}%`,
                          background: `linear-gradient(90deg, hsl(${index * 60}, 100%, 50%), hsl(${index * 60 + 30}, 100%, 50%))`,
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
          
          {/* Children Content */}
          <div className={superposition ? 'relative quantum-superposition' : ''}>
            {children}
          </div>
        </div>
      </main>
      
      {/* Quantum Sidebar (Collapsible) */}
      <AnimatePresence>
        {!collapsed && (
          <motion.aside
            initial={{ x: -300, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: -300, opacity: 0 }}
            transition={{ type: 'spring', damping: 25 }}
            className="fixed left-0 top-16 bottom-0 w-64 bg-gradient-to-b from-gray-900/90 to-gray-950/90 backdrop-blur-xl border-r border-white/10 z-40 overflow-y-auto"
          >
            <div className="p-6">
              <h3 className="text-lg font-semibold text-white mb-4">Quantum Navigation</h3>
              
              {/* Thread Quick Actions */}
              <div className="space-y-3 mb-8">
                <h4 className="text-sm font-medium text-white/60 mb-2">Thread Actions</h4>
                {['AI Assistant', 'Blockchain NFTs', 'Spatial View', 'IoT Control'].map((action, index) => (
                  <button
                    key={action}
                    className="w-full px-4 py-3 rounded-lg text-left hover:bg-white/5 transition-colors duration-200 group"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-white/90">{action}</span>
                      <div className="opacity-0 group-hover:opacity-100 transition-opacity">
                        <div className="w-2 h-2 rounded-full bg-quantum-blue" />
                      </div>
                    </div>
                  </button>
                ))}
              </div>
              
              {/* Quantum States */}
              <div className="space-y-4">
                <h4 className="text-sm font-medium text-white/60 mb-2">Quantum States</h4>
                <div className="space-y-2">
                  {[
                    { label: 'Superposition', value: 75, color: 'from-quantum-green to-quantum-teal' },
                    { label: 'Entanglement', value: 60, color: 'from-quantum-blue to-quantum-purple' },
                    { label: 'Coherence', value: 85, color: 'from-quantum-orange to-quantum-yellow' },
                    { label: 'Decoherence', value: 25, color: 'from-quantum-red to-quantum-pink' },
                  ].map((state) => (
                    <div key={state.label} className="space-y-1">
                      <div className="flex justify-between text-xs text-white/70">
                        <span>{state.label}</span>
                        <span>{state.value}%</span>
                      </div>
                      <div className="h-1 bg-white/10 rounded-full overflow-hidden">
                        <div 
                          className={`h-full rounded-full bg-gradient-to-r ${state.color}`}
                          style={{ width: `${state.value}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              
              {/* Quantum Controls */}
              <div className="mt-8 space-y-3">
                <button className="w-full px-4 py-3 rounded-lg bg-gradient-to-r from-quantum-blue/20 to-quantum-purple/20 border border-quantum-blue/30 hover:border-quantum-blue/50 transition-all duration-300">
                  <span className="text-white">Quantum Search</span>
                </button>
                <button className="w-full px-4 py-3 rounded-lg bg-gradient-to-r from-quantum-green/20 to-quantum-teal/20 border border-quantum-green/30 hover:border-quantum-green/50 transition-all duration-300">
                  <span className="text-white">AI Enhancement</span>
                </button>
                <button className="w-full px-4 py-3 rounded-lg bg-gradient-to-r from-quantum-orange/20 to-quantum-yellow/20 border border-quantum-orange/30 hover:border-quantum-orange/50 transition-all duration-300">
                  <span className="text-white">Spatial View</span>
                </button>
              </div>
            </div>
            
            {/* Quantum Particles in Sidebar */}
            <div className="absolute inset-0 -z-10 pointer-events-none">
              {Array.from({ length: 20 }).map((_, i) => (
                <div
                  key={i}
                  className="absolute w-1 h-1 rounded-full bg-quantum-blue/30"
                  style={{
                    left: `${Math.random() * 100}%`,
                    top: `${Math.random() * 100}%`,
                    animation: `quantum-float ${3 + Math.random() * 2}s ease-in-out infinite`,
                    animationDelay: `${Math.random() * 2}s`,
                  }}
                />
              ))}
            </div>
          </motion.aside>
        )}
      </AnimatePresence>
      
      {/* Quantum Footer */}
      <footer className={`relative border-t border-white/10 bg-gray-900/50 backdrop-blur-sm transition-all duration-500 ${collapsed ? 'ml-20' : 'ml-64'}`}>
        <div className="px-6 py-4">
          <div className="flex flex-col md:flex-row items-center justify-between">
            <div className="flex items-center space-x-4 mb-4 md:mb-0">
              <div className="text-sm text-white/60">
                © {new Date().getFullYear()} EVIA Quantum Hotel Booking
              </div>
              <div className="flex items-center space-x-2">
                <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                <span className="text-xs text-white/50">Quantum System Online</span>
              </div>
            </div>
            
            <div className="flex items-center space-x-6">
              <div className="flex items-center space-x-2">
                {['quantum', 'ai', 'blockchain', 'spatial'].map((thread) => (
                  <div
                    key={thread}
                    className="w-3 h-3 rounded-full bg-gradient-to-r from-quantum-blue to-quantum-purple"
                    title={`${thread} thread active`}
                  />
                ))}
              </div>
              <div className="text-xs text-white/50">
                Entanglement Level: {Math.floor(entanglementState / threadConnections.length * 100)}%
              </div>
            </div>
          </div>
        </div>
      </footer>
      
      {/* Quantum Error Boundary Fallback */}
      <div id="quantum-error-boundary" className="hidden">
        <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/90">
          <div className="max-w-md p-8 rounded-2xl bg-gradient-to-br from-red-900/30 to-red-950/30 backdrop-blur-xl border border-red-500/30">
            <h2 className="text-2xl font-bold text-white mb-2">Quantum Decoherence Detected</h2>
            <p className="text-white/80 mb-6">
              The quantum state has collapsed unexpectedly. System is attempting to reinitialize entanglement...
            </p>
            <button
              onClick={() => window.location.reload()}
              className="px-6 py-3 rounded-lg bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 transition-all duration-300 text-white font-medium"
            >
              Reinitialize Quantum State
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

// Error Boundary for Quantum Layout
export class QuantumErrorBoundary extends React.Component<
  { children: React.ReactNode; fallback?: React.ReactNode },
  { hasError: boolean; error: Error | null }
> {
  constructor(props: { children: React.ReactNode; fallback?: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    // Log to quantum error tracking
    console.error('Quantum Error:', error, errorInfo);
    
    // Show quantum error overlay
    const errorElement = document.getElementById('quantum-error-boundary');
    if (errorElement) {
      errorElement.classList.remove('hidden');
    }
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback || (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-950 to-gray-900">
          <div className="text-center">
            <div className="mb-6">
              <QuantumSpinner size="lg" color="rainbow" quantumEffect={true} />
            </div>
            <h2 className="text-2xl font-bold text-white mb-2">Quantum State Lost</h2>
            <p className="text-white/70 mb-6 max-w-md">
              The quantum wavefunction has collapsed unexpectedly. Reinitializing entanglement...
            </p>
            <button
              onClick={() => this.setState({ hasError: false, error: null })}
              className="px-6 py-3 rounded-lg bg-gradient-to-r from-quantum-blue to-quantum-purple hover:from-quantum-purple hover:to-quantum-pink transition-all duration-300 text-white font-medium"
            >
              Restore Quantum State
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}