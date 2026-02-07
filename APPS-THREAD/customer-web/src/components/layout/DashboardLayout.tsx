// APPS-THREAD/customer-web/src/components/layout/DashboardLayout.tsx
import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { QuantumEntanglement, QuantumSuperposition } from '@quantum-core-thread';
import { QuantumCard, QuantumCardGrid } from '../ui/Card';
import { QuantumSpinner } from '../ui/LoadingSpinner';
import { useQuantumLocalization } from '../../hooks/useQuantumLocalization';

interface DashboardLayoutProps {
  children: React.ReactNode;
  title?: string;
  subtitle?: string;
  widgets?: Array<{
    id: string;
    title: string;
    content: React.ReactNode;
    size?: 'small' | 'medium' | 'large';
    thread?: string;
  }>;
  showQuantumMetrics?: boolean;
  superpositionMode?: boolean;
}

export const DashboardLayout: React.FC<DashboardLayoutProps> = ({
  children,
  title = 'Quantum Dashboard',
  subtitle = 'Real-time monitoring of all quantum threads',
  widgets = [],
  showQuantumMetrics = true,
  superpositionMode = false,
}) => {
  const { t } = useQuantumLocalization();
  const [quantumMetrics, setQuantumMetrics] = useState({
    coherence: 85,
    entanglement: 72,
    superposition: 45,
    decoherence: 15,
  });
  const [activeThreads, setActiveThreads] = useState<string[]>(['quantum', 'ai']);
  const [quantumOscillation, setQuantumOscillation] = useState(0);
  const dashboardRef = useRef<HTMLDivElement>(null);
  
  // Real-time quantum metrics update
  useEffect(() => {
    const updateMetrics = () => {
      setQuantumMetrics(prev => ({
        coherence: Math.min(100, Math.max(70, prev.coherence + (Math.random() - 0.5) * 5)),
        entanglement: Math.min(100, Math.max(60, prev.entanglement + (Math.random() - 0.5) * 3)),
        superposition: Math.min(100, Math.max(30, prev.superposition + (Math.random() - 0.5) * 10)),
        decoherence: Math.min(30, Math.max(5, prev.decoherence + (Math.random() - 0.5) * 2)),
      }));
      
      setQuantumOscillation(Date.now() % 1000 / 1000);
    };
    
    const interval = setInterval(updateMetrics, 2000);
    return () => clearInterval(interval);
  }, []);
  
  // Thread monitoring
  useEffect(() => {
    const quantum = new QuantumEntanglement('dashboard');
    
    const threads = ['ai', 'blockchain', 'spatial', 'iot'];
    threads.forEach(thread => {
      quantum.connect(thread, (state) => {
        if (state === 1 && !activeThreads.includes(thread)) {
          setActiveThreads(prev => [...prev, thread]);
        }
      });
    });
    
    return () => quantum.disconnect();
  }, [activeThreads]);
  
  const defaultWidgets = [
    {
      id: 'quantum-state',
      title: 'Quantum State Monitor',
      content: (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-white/70">Coherence</span>
            <span className="text-quantum-sparkle font-semibold">{quantumMetrics.coherence.toFixed(1)}%</span>
          </div>
          <div className="h-2 bg-white/10 rounded-full overflow-hidden">
            <div 
              className="h-full bg-gradient-to-r from-green-500 to-teal-500 rounded-full transition-all duration-1000"
              style={{ width: `${quantumMetrics.coherence}%` }}
            />
          </div>
        </div>
      ),
      size: 'small' as const,
      thread: 'quantum',
    },
    {
      id: 'ai-performance',
      title: 'AI Assistant Performance',
      content: (
        <div className="space-y-3">
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 rounded-full bg-green-500 animate-pulse" />
            <span className="text-white">Eva AI Online</span>
          </div>
          <div className="text-sm text-white/60">
            Processing quantum-enhanced requests
          </div>
        </div>
      ),
      size: 'small' as const,
      thread: 'ai',
    },
    {
      id: 'blockchain-stats',
      title: 'Blockchain Transactions',
      content: (
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-white/70">NFTs Minted</span>
            <span className="text-quantum-sparkle">1,247</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-white/70">Quantum Proofs</span>
            <span className="text-quantum-sparkle">892</span>
          </div>
        </div>
      ),
      size: 'small' as const,
      thread: 'blockchain',
    },
    {
      id: 'spatial-metrics',
      title: 'Spatial Computing',
      content: (
        <div className="space-y-2">
          <div className="flex items-center space-x-2">
            <div className="w-2 h-2 rounded-full bg-blue-500" />
            <span className="text-white/70">AR Sessions: 156</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-2 h-2 rounded-full bg-purple-500" />
            <span className="text-white/70">VR Tours: 89</span>
          </div>
        </div>
      ),
      size: 'small' as const,
      thread: 'spatial',
    },
  ];
  
  const allWidgets = [...defaultWidgets, ...widgets];
  
  return (
    <div ref={dashboardRef} className="relative">
      {/* Quantum Oscillation Effect */}
      <div 
        className="absolute inset-0 pointer-events-none"
        style={{
          background: `radial-gradient(circle at ${quantumOscillation * 100}% 50%, rgba(99, 102, 241, 0.05) 0%, transparent 50%)`,
        }}
      />
      
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-white mb-2">{title}</h1>
            {subtitle && (
              <p className="text-white/60">{subtitle}</p>
            )}
          </div>
          
          {showQuantumMetrics && (
            <div className="flex items-center space-x-4">
              <div className="px-4 py-2 rounded-xl bg-white/5 border border-white/10">
                <div className="flex items-center space-x-3">
                  <div className="text-sm text-white/70">Active Threads:</div>
                  <div className="flex items-center space-x-1">
                    {activeThreads.map((thread) => (
                      <div
                        key={thread}
                        className="px-2 py-1 rounded-lg bg-gradient-to-r from-quantum-blue/20 to-quantum-purple/20 text-xs text-white capitalize"
                      >
                        {thread}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
              
              <button className="px-4 py-2 rounded-xl bg-gradient-to-r from-quantum-blue to-quantum-purple hover:from-quantum-purple hover:to-quantum-pink transition-all duration-300 text-white font-medium">
                Quantum Refresh
              </button>
            </div>
          )}
        </div>
        
        {/* Quantum Metrics Bar */}
        {showQuantumMetrics && (
          <div className="mt-6 grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { label: 'Quantum Coherence', value: quantumMetrics.coherence, color: 'from-green-500 to-teal-500' },
              { label: 'Thread Entanglement', value: quantumMetrics.entanglement, color: 'from-blue-500 to-purple-500' },
              { label: 'State Superposition', value: quantumMetrics.superposition, color: 'from-orange-500 to-yellow-500' },
              { label: 'Decoherence Rate', value: quantumMetrics.decoherence, color: 'from-red-500 to-pink-500' },
            ].map((metric) => (
              <div key={metric.label} className="p-4 rounded-xl bg-white/5 backdrop-blur-sm border border-white/10">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm text-white/70">{metric.label}</span>
                  <span className="text-lg font-semibold text-white">{metric.value.toFixed(1)}%</span>
                </div>
                <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                  <div 
                    className={`h-full rounded-full bg-gradient-to-r ${metric.color} transition-all duration-1000`}
                    style={{ width: `${metric.value}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
      
      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        {/* Left Column - Widgets */}
        <div className="lg:col-span-2">
          <QuantumCardGrid columns={2} gap="md" entangled={true}>
            {allWidgets.map((widget) => (
              <QuantumCard
                key={widget.id}
                title={widget.title}
                superposition={superpositionMode}
                probability={Math.random()}
                entangledWith={[widget.thread || 'quantum']}
                className={widget.size === 'large' ? 'lg:col-span-2' : ''}
              >
                {widget.content}
              </QuantumCard>
            ))}
          </QuantumCardGrid>
          
          {/* Main Content Area */}
          <div className="mt-6">
            <QuantumCard
              title="Quantum Thread Orchestration"
              subtitle="Real-time monitoring and control of all quantum threads"
              superposition={true}
            >
              {children}
            </QuantumCard>
          </div>
        </div>
        
        {/* Right Column - Thread Monitoring */}
        <div className="space-y-6">
          {/* Thread Status */}
          <QuantumCard title="Thread Status" superposition={true}>
            <div className="space-y-4">
              {[
                { thread: 'Quantum Core', status: 'online', latency: '2ms', color: 'bg-blue-500' },
                { thread: 'AI Assistant', status: 'online', latency: '5ms', color: 'bg-green-500' },
                { thread: 'Blockchain', status: 'syncing', latency: '12ms', color: 'bg-purple-500' },
                { thread: 'Spatial IoT', status: 'online', latency: '8ms', color: 'bg-pink-500' },
                { thread: 'Apps Thread', status: 'online', latency: '3ms', color: 'bg-orange-500' },
              ].map((thread) => (
                <div key={thread.thread} className="flex items-center justify-between p-3 rounded-lg hover:bg-white/5 transition-colors duration-200">
                  <div className="flex items-center space-x-3">
                    <div className={`w-3 h-3 rounded-full ${thread.color} animate-pulse`} />
                    <div>
                      <div className="font-medium text-white">{thread.thread}</div>
                      <div className="text-sm text-white/60">Latency: {thread.latency}</div>
                    </div>
                  </div>
                  <div className={`px-3 py-1 rounded-full text-xs font-medium ${
                    thread.status === 'online' 
                      ? 'bg-green-500/20 text-green-400' 
                      : 'bg-yellow-500/20 text-yellow-400'
                  }`}>
                    {thread.status}
                  </div>
                </div>
              ))}
            </div>
          </QuantumCard>
          
          {/* Entanglement Network */}
          <QuantumCard title="Entanglement Network" superposition={true}>
            <div className="relative h-64">
              <svg className="w-full h-full">
                <defs>
                  <linearGradient id="entanglementLine" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#3b82f6" stopOpacity="0.7" />
                    <stop offset="100%" stopColor="#8b5cf6" stopOpacity="0.7" />
                  </linearGradient>
                </defs>
                
                {/* Draw entanglement connections */}
                {[
                  { x1: 50, y1: 50, x2: 150, y2: 100 },
                  { x1: 50, y1: 50, x2: 100, y2: 200 },
                  { x1: 50, y1: 50, x2: 250, y2: 150 },
                  { x1: 150, y1: 100, x2: 250, y2: 150 },
                  { x1: 100, y1: 200, x2: 250, y2: 150 },
                ].map((line, index) => (
                  <line
                    key={index}
                    x1={line.x1}
                    y1={line.y1}
                    x2={line.x2}
                    y2={line.y2}
                    stroke="url(#entanglementLine)"
                    strokeWidth="2"
                    strokeDasharray="5,5"
                  >
                    <animate
                      attributeName="stroke-dashoffset"
                      from="0"
                      to="10"
                      dur="2s"
                      repeatCount="indefinite"
                    />
                  </line>
                ))}
                
                {/* Thread Nodes */}
                {[
                  { x: 50, y: 50, label: 'Quantum', color: '#3b82f6' },
                  { x: 150, y: 100, label: 'AI', color: '#10b981' },
                  { x: 100, y: 200, label: 'Blockchain', color: '#8b5cf6' },
                  { x: 250, y: 150, label: 'Spatial', color: '#ec4899' },
                ].map((node) => (
                  <g key={node.label}>
                    <circle
                      cx={node.x}
                      cy={node.y}
                      r="20"
                      fill={node.color}
                      fillOpacity="0.2"
                      stroke={node.color}
                      strokeWidth="2"
                    />
                    <circle
                      cx={node.x}
                      cy={node.y}
                      r="8"
                      fill={node.color}
                    />
                    <text
                      x={node.x}
                      y={node.y + 40}
                      textAnchor="middle"
                      fill="white"
                      fontSize="12"
                    >
                      {node.label}
                    </text>
                  </g>
                ))}
              </svg>
            </div>
          </QuantumCard>
          
          {/* Quantum Controls */}
          <QuantumCard title="Quantum Controls">
            <div className="space-y-3">
              <button className="w-full px-4 py-3 rounded-lg bg-gradient-to-r from-quantum-blue/20 to-quantum-purple/20 border border-quantum-blue/30 hover:border-quantum-blue/50 transition-all duration-300 text-white">
                <div className="flex items-center justify-between">
                  <span>Superposition Mode</span>
                  <div className="w-8 h-4 rounded-full bg-white/20 relative">
                    <div className="absolute top-0.5 left-0.5 w-3 h-3 rounded-full bg-white" />
                  </div>
                </div>
              </button>
              
              <button className="w-full px-4 py-3 rounded-lg bg-gradient-to-r from-quantum-green/20 to-quantum-teal/20 border border-quantum-green/30 hover:border-quantum-green/50 transition-all duration-300 text-white">
                <div className="flex items-center justify-between">
                  <span>Entanglement Sync</span>
                  <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                </div>
              </button>
              
              <button className="w-full px-4 py-3 rounded-lg bg-gradient-to-r from-quantum-orange/20 to-quantum-yellow/20 border border-quantum-orange/30 hover:border-quantum-orange/50 transition-all duration-300 text-white">
                <div className="flex items-center justify-between">
                  <span>Quantum Measurement</span>
                  <div className="text-xs text-white/60">Ready</div>
                </div>
              </button>
            </div>
          </QuantumCard>
        </div>
      </div>
      
      {/* Real-time Data Stream */}
      <div className="mt-8">
        <QuantumCard title="Quantum Data Stream" superposition={true}>
          <div className="relative h-32 overflow-hidden rounded-xl">
            {/* Real-time data visualization */}
            <svg className="w-full h-full">
              <defs>
                <linearGradient id="dataStreamGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#3b82f6" stopOpacity="0.8" />
                  <stop offset="50%" stopColor="#8b5cf6" stopOpacity="0.6" />
                  <stop offset="100%" stopColor="#ec4899" stopOpacity="0.8" />
                </linearGradient>
              </defs>
              
              {/* Animated data stream */}
              <path
                d={`
                  M0,${64 + Math.sin(0) * 30}
                  ${Array.from({ length: 50 }).map((_, i) => {
                    const x = i * (window.innerWidth / 50);
                    const y = 64 + Math.sin(i * 0.5 + Date.now() / 1000) * 30;
                    return `L${x},${y}`;
                  }).join(' ')}
                `}
                stroke="url(#dataStreamGradient)"
                strokeWidth="2"
                fill="none"
              />
              
              {/* Secondary stream */}
              <path
                d={`
                  M0,${64 + Math.cos(0) * 20}
                  ${Array.from({ length: 50 }).map((_, i) => {
                    const x = i * (window.innerWidth / 50);
                    const y = 64 + Math.cos(i * 0.3 + Date.now() / 800) * 20;
                    return `L${x},${y}`;
                  }).join(' ')}
                `}
                stroke="rgba(16, 185, 129, 0.6)"
                strokeWidth="1.5"
                fill="none"
                strokeDasharray="5,5"
              />
            </svg>
            
            {/* Data points */}
            <div className="absolute bottom-4 left-4">
              <div className="text-sm text-white/60">Real-time quantum data streaming at 1.2M qubits/sec</div>
            </div>
          </div>
        </QuantumCard>
      </div>
    </div>
  );
};