import React, { useEffect, useState } from 'react';
import { useQuantumMonitor, useAIMonitor, useBlockchainMonitor, useSpatialMonitor } from '@quantum-hooks/monitors';
import { QuantumViz, EntanglementGraph, QuantumMetrics } from './QuantumViz';
import { ThreadMonitor } from './ThreadMonitor';
import { RealTimeMetrics } from './RealTimeMetrics';
import { AlertSystem } from './AlertSystem';
import { ThreadControlPanel } from './ThreadControlPanel';
import { QuantumLogger } from './QuantumLogger';
import { useQuantumTheme } from '@quantum-hooks/theme';

// Quantum state types
interface QuantumState {
  amplitude: number;
  phase: number;
  entanglement: string[];
  coherenceTime: number;
}

interface ThreadMetrics {
  id: string;
  name: string;
  status: 'active' | 'idle' | 'error' | 'entangled';
  cpuUsage: number;
  memoryUsage: number;
  quantumBits: number;
  entanglementCount: number;
  lastUpdate: number;
  errors: Array<{ id: string; message: string; severity: 'low' | 'medium' | 'high' }>;
}

interface EntanglementLink {
  source: string;
  target: string;
  strength: number;
  type: 'bell' | 'ghz' | 'cluster';
  latency: number;
}

export const QuantumDashboard: React.FC = () => {
  const { theme, toggleTheme } = useQuantumTheme();
  const quantumMonitor = useQuantumMonitor();
  const aiMonitor = useAIMonitor();
  const blockchainMonitor = useBlockchainMonitor();
  const spatialMonitor = useSpatialMonitor();
  
  const [selectedThread, setSelectedThread] = useState<string>('quantum');
  const [autoRefresh, setAutoRefresh] = useState<boolean>(true);
  const [refreshInterval, setRefreshInterval] = useState<number>(5000);
  
  // Get entanglement graph data
  const entanglementGraph = quantumMonitor.getEntanglementGraph();
  
  // Get AI thread metrics
  const aiMetrics = aiMonitor.getMetrics();
  
  // Get blockchain statistics
  const blockchainStats = blockchainMonitor.getStats();
  
  // Get spatial IoT data
  const spatialData = spatialMonitor.getSpatialData();
  
  // Combined thread metrics
  const threadMetrics: Record<string, ThreadMetrics> = {
    quantum: {
      id: 'quantum',
      name: 'Quantum Core',
      status: 'active',
      cpuUsage: quantumMonitor.getCPUUsage(),
      memoryUsage: quantumMonitor.getMemoryUsage(),
      quantumBits: quantumMonitor.getQubitCount(),
      entanglementCount: entanglementGraph.nodes.length,
      lastUpdate: Date.now(),
      errors: quantumMonitor.getErrors()
    },
    ai: {
      id: 'ai',
      name: 'AI Thread',
      status: aiMetrics.emotionScore > 0.8 ? 'entangled' : 'active',
      cpuUsage: aiMetrics.cpuUsage,
      memoryUsage: aiMetrics.memoryUsage,
      quantumBits: aiMetrics.quantumBits,
      entanglementCount: aiMetrics.entanglementCount,
      lastUpdate: aiMetrics.timestamp,
      errors: aiMetrics.errors
    },
    blockchain: {
      id: 'blockchain',
      name: 'Blockchain Thread',
      status: blockchainStats.lastBlock > Date.now() - 10000 ? 'active' : 'idle',
      cpuUsage: blockchainStats.cpuUsage,
      memoryUsage: blockchainStats.memoryUsage,
      quantumBits: blockchainStats.quantumProofs,
      entanglementCount: blockchainStats.entangledTransactions,
      lastUpdate: blockchainStats.lastBlock,
      errors: blockchainStats.errors
    },
    spatial: {
      id: 'spatial',
      name: 'Spatial-IoT Thread',
      status: spatialData.devicesActive > 0 ? 'active' : 'idle',
      cpuUsage: spatialData.cpuUsage,
      memoryUsage: spatialData.memoryUsage,
      quantumBits: spatialData.quantumStates,
      entanglementCount: spatialData.entangledDevices,
      lastUpdate: spatialData.lastUpdate,
      errors: spatialData.errors
    }
  };
  
  // Auto-refresh effect
  useEffect(() => {
    if (!autoRefresh) return;
    
    const interval = setInterval(() => {
      quantumMonitor.refresh();
      aiMonitor.refresh();
      blockchainMonitor.refresh();
      spatialMonitor.refresh();
    }, refreshInterval);
    
    return () => clearInterval(interval);
  }, [autoRefresh, refreshInterval]);
  
  // Handle thread selection
  const handleThreadSelect = (threadId: string) => {
    setSelectedThread(threadId);
    // Load detailed metrics for selected thread
    switch (threadId) {
      case 'quantum':
        quantumMonitor.loadDetailedMetrics();
        break;
      case 'ai':
        aiMonitor.loadDetailedMetrics();
        break;
      case 'blockchain':
        blockchainMonitor.loadDetailedMetrics();
        break;
      case 'spatial':
        spatialMonitor.loadDetailedMetrics();
        break;
    }
  };
  
  // Handle thread control
  const handleThreadControl = (threadId: string, action: 'restart' | 'pause' | 'resume' | 'entangle') => {
    switch (action) {
      case 'restart':
        quantumMonitor.restartThread(threadId);
        break;
      case 'pause':
        quantumMonitor.pauseThread(threadId);
        break;
      case 'resume':
        quantumMonitor.resumeThread(threadId);
        break;
      case 'entangle':
        quantumMonitor.createEntanglement(threadId, selectedThread);
        break;
    }
  };
  
  return (
    <div className={`quantum-dashboard ${theme}`}>
      {/* Dashboard Header */}
      <div className="dashboard-header">
        <h1 className="quantum-title">
          <span className="quantum-pulse"></span>
          Quantum Orchestration Dashboard
        </h1>
        <div className="dashboard-controls">
          <button 
            className="theme-toggle"
            onClick={toggleTheme}
            aria-label="Toggle theme"
          >
            {theme === 'dark' ? '☀️' : '🌙'}
          </button>
          <div className="refresh-controls">
            <label className="auto-refresh-label">
              <input
                type="checkbox"
                checked={autoRefresh}
                onChange={(e) => setAutoRefresh(e.target.checked)}
              />
              Auto Refresh
            </label>
            <select
              value={refreshInterval}
              onChange={(e) => setRefreshInterval(Number(e.target.value))}
              className="interval-select"
            >
              <option value={1000}>1s</option>
              <option value={3000}>3s</option>
              <option value={5000}>5s</option>
              <option value={10000}>10s</option>
            </select>
          </div>
          <button className="export-btn" onClick={() => quantumMonitor.exportMetrics()}>
            Export Metrics
          </button>
        </div>
      </div>
      
      {/* Main Dashboard Grid */}
      <div className="dashboard-grid">
        {/* Left Panel - Thread Controls & Status */}
        <div className="left-panel">
          <ThreadControlPanel
            threads={threadMetrics}
            selectedThread={selectedThread}
            onThreadSelect={handleThreadSelect}
            onThreadControl={handleThreadControl}
          />
          
          <RealTimeMetrics
            quantumMetrics={quantumMonitor.getRealTimeMetrics()}
            updateInterval={1000}
          />
        </div>
        
        {/* Center Panel - Quantum Visualization */}
        <div className="center-panel">
          <QuantumViz
            title="Quantum Entanglement Network"
            entanglementGraph={entanglementGraph}
            selectedNode={selectedThread}
            onNodeClick={handleThreadSelect}
            showPhysics={true}
            showAnimations={true}
          />
          
          <div className="metrics-grid">
            <QuantumMetrics
              title="Quantum Core Metrics"
              metrics={[
                { label: 'Active Qubits', value: quantumMonitor.getQubitCount(), unit: 'qubits' },
                { label: 'Entanglement Rate', value: quantumMonitor.getEntanglementRate(), unit: '/s' },
                { label: 'Coherence Time', value: quantumMonitor.getCoherenceTime(), unit: 'ms' },
                { label: 'Quantum Volume', value: quantumMonitor.getQuantumVolume(), unit: '' }
              ]}
              type="quantum"
            />
            
            <QuantumMetrics
              title="System Performance"
              metrics={[
                { label: 'Total CPU Usage', value: Object.values(threadMetrics).reduce((acc, t) => acc + t.cpuUsage, 0), unit: '%' },
                { label: 'Total Memory', value: Object.values(threadMetrics).reduce((acc, t) => acc + t.memoryUsage, 0), unit: 'MB' },
                { label: 'Active Threads', value: Object.values(threadMetrics).filter(t => t.status === 'active').length, unit: '' },
                { label: 'Error Rate', value: Object.values(threadMetrics).reduce((acc, t) => acc + t.errors.length, 0), unit: '' }
              ]}
              type="performance"
            />
          </div>
        </div>
        
        {/* Right Panel - Details & Alerts */}
        <div className="right-panel">
          <ThreadMonitor
            thread={threadMetrics[selectedThread]}
            detailedMetrics={quantumMonitor.getDetailedMetrics(selectedThread)}
            onControl={handleThreadControl}
          />
          
          <AlertSystem
            alerts={quantumMonitor.getAlerts()}
            onAcknowledge={(alertId) => quantumMonitor.acknowledgeAlert(alertId)}
            onResolve={(alertId) => quantumMonitor.resolveAlert(alertId)}
            alertLevels={['critical', 'warning', 'info']}
          />
          
          <QuantumLogger
            logs={quantumMonitor.getLogs()}
            filterLevels={['error', 'warn', 'info', 'debug']}
            onClear={() => quantumMonitor.clearLogs()}
            realTime={true}
          />
        </div>
      </div>
      
      {/* Footer with System Status */}
      <div className="dashboard-footer">
        <div className="system-status">
          <span className={`status-indicator ${quantumMonitor.getSystemHealth()}`}>
            {quantumMonitor.getSystemHealth().toUpperCase()}
          </span>
          <span className="last-update">
            Last Update: {new Date().toLocaleTimeString()}
          </span>
          <span className="quantum-time">
            Quantum Time: {quantumMonitor.getQuantumTime()}
          </span>
        </div>
        
        <div className="thread-status-summary">
          {Object.values(threadMetrics).map(thread => (
            <div key={thread.id} className="thread-status">
              <span className={`thread-dot ${thread.status}`}></span>
              <span className="thread-name">{thread.name}</span>
              <span className="thread-qubits">{thread.quantumBits} Q</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};