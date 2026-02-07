import React, { useState, useEffect } from 'react';
import { LineChart, Line, BarChart, Bar, PieChart, Pie, Cell } from 'recharts';
import { QuantumGates } from '@quantum-hooks/gates';
import { ThreadControl } from './ThreadControl';

interface ThreadMetrics {
  id: string;
  name: string;
  status: 'active' | 'idle' | 'error' | 'entangled' | 'paused';
  cpuUsage: number;
  memoryUsage: number;
  quantumBits: number;
  entanglementCount: number;
  lastUpdate: number;
  errors: Array<{ id: string; message: string; severity: 'low' | 'medium' | 'high' }>;
}

interface DetailedMetrics {
  cpuHistory: Array<{ timestamp: number; value: number }>;
  memoryHistory: Array<{ timestamp: number; value: number }>;
  quantumOperations: Array<{ gate: string; time: number; result: any }>;
  entanglementPartners: Array<{ threadId: string; strength: number; type: string }>;
  resourceUsage: {
    cpu: { user: number; system: number; idle: number };
    memory: { used: number; free: number; cache: number };
    network: { in: number; out: number };
  };
  quantumState: {
    qubits: Array<{ id: string; state: string; amplitude: number }>;
    gates: Array<{ name: string; qubits: string[]; matrix: number[][] }>;
    measurements: Array<{ qubit: string; result: number; time: number }>;
  };
}

interface ThreadMonitorProps {
  thread: ThreadMetrics;
  detailedMetrics?: DetailedMetrics;
  onControl: (threadId: string, action: string) => void;
  showDetails?: boolean;
}

export const ThreadMonitor: React.FC<ThreadMonitorProps> = ({
  thread,
  detailedMetrics,
  onControl,
  showDetails = true
}) => {
  const [selectedTab, setSelectedTab] = useState<'overview' | 'quantum' | 'resources' | 'errors'>('overview');
  const [timeRange, setTimeRange] = useState<'1m' | '5m' | '15m' | '1h'>('5m');
  const [quantumGate, setQuantumGate] = useState<string>('H');
  const [gateResult, setGateResult] = useState<any>(null);
  
  // Calculate thread health score
  const calculateHealthScore = (): number => {
    let score = 100;
    
    // Deduct for errors
    score -= thread.errors.length * 5;
    
    // Deduct for high resource usage
    if (thread.cpuUsage > 80) score -= 15;
    if (thread.memoryUsage > 85) score -= 15;
    
    // Bonus for entanglement
    if (thread.entanglementCount > 0) score += 5;
    
    return Math.max(0, Math.min(100, score));
  };
  
  const healthScore = calculateHealthScore();
  
  // Get status color
  const getStatusColor = (status: string): string => {
    const colors: Record<string, string> = {
      active: '#10b981',
      idle: '#6b7280',
      error: '#ef4444',
      entangled: '#8b5cf6',
      paused: '#f59e0b'
    };
    return colors[status] || '#6b7280';
  };
  
  // Format last update time
  const formatLastUpdate = (timestamp: number): string => {
    const now = Date.now();
    const diff = now - timestamp;
    
    if (diff < 1000) return 'Just now';
    if (diff < 60000) return `${Math.floor(diff / 1000)}s ago`;
    if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`;
    return `${Math.floor(diff / 3600000)}h ago`;
  };
  
  // Apply quantum gate
  const applyQuantumGate = async () => {
    try {
      const result = await QuantumGates.applyGate(quantumGate, thread.id);
      setGateResult(result);
    } catch (error) {
      console.error('Failed to apply quantum gate:', error);
    }
  };
  
  // Render CPU/Memory history chart
  const renderResourceChart = () => {
    if (!detailedMetrics?.cpuHistory || detailedMetrics.cpuHistory.length === 0) {
      return <div className="no-data">No historical data available</div>;
    }
    
    const data = detailedMetrics.cpuHistory.map((cpu, index) => ({
      time: new Date(cpu.timestamp).toLocaleTimeString([], { minute: '2-digit', second: '2-digit' }),
      cpu: cpu.value,
      memory: detailedMetrics.memoryHistory[index]?.value || 0
    }));
    
    return (
      <div className="resource-chart">
        <LineChart width={400} height={200} data={data}>
          <Line type="monotone" dataKey="cpu" stroke="#3b82f6" strokeWidth={2} />
          <Line type="monotone" dataKey="memory" stroke="#10b981" strokeWidth={2} />
        </LineChart>
      </div>
    );
  };
  
  // Render quantum state visualization
  const renderQuantumState = () => {
    if (!detailedMetrics?.quantumState) {
      return <div className="no-data">No quantum state data</div>;
    }
    
    const { qubits, gates, measurements } = detailedMetrics.quantumState;
    
    return (
      <div className="quantum-state-viz">
        <div className="qubits-grid">
          {qubits.map(qubit => (
            <div key={qubit.id} className="qubit-card">
              <div className="qubit-id">Q{qubit.id}</div>
              <div className="qubit-state">{qubit.state}</div>
              <div className="qubit-amplitude">
                <div className="amplitude-bar">
                  <div 
                    className="amplitude-fill"
                    style={{ width: `${qubit.amplitude * 100}%` }}
                  ></div>
                </div>
                <span>{qubit.amplitude.toFixed(3)}</span>
              </div>
            </div>
          ))}
        </div>
        
        <div className="quantum-operations">
          <h4>Recent Operations</h4>
          <div className="operations-list">
            {gates.slice(0, 5).map((gate, index) => (
              <div key={index} className="operation">
                <span className="gate-name">{gate.name}</span>
                <span className="gate-qubits">Q[{gate.qubits.join(', ')}]</span>
                <span className="gate-time">{(gate.time || 0).toFixed(2)}ms</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  };
  
  // Render error list
  const renderErrors = () => {
    if (thread.errors.length === 0) {
      return <div className="no-errors">No errors reported</div>;
    }
    
    return (
      <div className="errors-list">
        {thread.errors.map(error => (
          <div key={error.id} className={`error-item ${error.severity}`}>
            <div className="error-header">
              <span className="error-severity">{error.severity.toUpperCase()}</span>
              <span className="error-time">{formatLastUpdate(Date.now())}</span>
            </div>
            <div className="error-message">{error.message}</div>
          </div>
        ))}
      </div>
    );
  };
  
  return (
    <div className="thread-monitor">
      {/* Thread Header */}
      <div className="thread-header">
        <div className="thread-info">
          <h3 className="thread-name">
            <span 
              className="status-dot"
              style={{ backgroundColor: getStatusColor(thread.status) }}
            ></span>
            {thread.name}
          </h3>
          <span className="thread-id">ID: {thread.id}</span>
        </div>
        
        <div className="thread-health">
          <div className="health-score">
            <span className="score-value">{healthScore}</span>
            <span className="score-label">Health</span>
          </div>
          <div className="health-bar">
            <div 
              className="health-fill"
              style={{ 
                width: `${healthScore}%`,
                backgroundColor: healthScore > 70 ? '#10b981' : 
                               healthScore > 40 ? '#f59e0b' : '#ef4444'
              }}
            ></div>
          </div>
        </div>
      </div>
      
      {/* Thread Controls */}
      <ThreadControl
        threadId={thread.id}
        threadStatus={thread.status}
        onControl={onControl}
        showAdvanced={showDetails}
      />
      
      {/* Tabs */}
      <div className="monitor-tabs">
        <button 
          className={`tab ${selectedTab === 'overview' ? 'active' : ''}`}
          onClick={() => setSelectedTab('overview')}
        >
          Overview
        </button>
        <button 
          className={`tab ${selectedTab === 'quantum' ? 'active' : ''}`}
          onClick={() => setSelectedTab('quantum')}
        >
          Quantum State
        </button>
        <button 
          className={`tab ${selectedTab === 'resources' ? 'active' : ''}`}
          onClick={() => setSelectedTab('resources')}
        >
          Resources
        </button>
        <button 
          className={`tab ${selectedTab === 'errors' ? 'active' : ''}`}
          onClick={() => setSelectedTab('errors')}
        >
          Errors ({thread.errors.length})
        </button>
      </div>
      
      {/* Tab Content */}
      <div className="tab-content">
        {selectedTab === 'overview' && (
          <div className="overview-content">
            <div className="metrics-grid">
              <div className="metric-card">
                <div className="metric-label">CPU Usage</div>
                <div className="metric-value">
                  {thread.cpuUsage}%
                </div>
                <div className="metric-bar">
                  <div 
                    className="bar-fill"
                    style={{ 
                      width: `${thread.cpuUsage}%`,
                      backgroundColor: thread.cpuUsage > 80 ? '#ef4444' : 
                                     thread.cpuUsage > 60 ? '#f59e0b' : '#10b981'
                    }}
                  ></div>
                </div>
              </div>
              
              <div className="metric-card">
                <div className="metric-label">Memory Usage</div>
                <div className="metric-value">
                  {thread.memoryUsage} MB
                </div>
                <div className="metric-bar">
                  <div 
                    className="bar-fill"
                    style={{ 
                      width: `${thread.memoryUsage}%`,
                      backgroundColor: thread.memoryUsage > 80 ? '#ef4444' : 
                                     thread.memoryUsage > 60 ? '#f59e0b' : '#10b981'
                    }}
                  ></div>
                </div>
              </div>
              
              <div className="metric-card">
                <div className="metric-label">Quantum Bits</div>
                <div className="metric-value">
                  {thread.quantumBits}
                </div>
                <div className="metric-trend">
                  <span className="trend-up">↑ 12%</span>
                </div>
              </div>
              
              <div className="metric-card">
                <div className="metric-label">Entanglements</div>
                <div className="metric-value">
                  {thread.entanglementCount}
                </div>
                <div className="metric-partners">
                  {detailedMetrics?.entanglementPartners.slice(0, 3).map(partner => (
                    <span key={partner.threadId} className="partner-tag">
                      {partner.threadId}
                    </span>
                  ))}
                </div>
              </div>
            </div>
            
            <div className="last-update">
              Last updated: {formatLastUpdate(thread.lastUpdate)}
            </div>
          </div>
        )}
        
        {selectedTab === 'quantum' && (
          <div className="quantum-content">
            <div className="quantum-controls">
              <div className="gate-selector">
                <label>Apply Quantum Gate:</label>
                <select 
                  value={quantumGate}
                  onChange={(e) => setQuantumGate(e.target.value)}
                >
                  <option value="H">Hadamard (H)</option>
                  <option value="X">Pauli-X (X)</option>
                  <option value="Y">Pauli-Y (Y)</option>
                  <option value="Z">Pauli-Z (Z)</option>
                  <option value="CNOT">CNOT</option>
                  <option value="SWAP">SWAP</option>
                  <option value="RX">Rotation-X (RX)</option>
                  <option value="RY">Rotation-Y (RY)</option>
                  <option value="RZ">Rotation-Z (RZ)</option>
                </select>
                <button onClick={applyQuantumGate}>
                  Apply Gate
                </button>
              </div>
              
              {gateResult && (
                <div className="gate-result">
                  <h4>Gate Result:</h4>
                  <pre>{JSON.stringify(gateResult, null, 2)}</pre>
                </div>
              )}
            </div>
            
            {renderQuantumState()}
          </div>
        )}
        
        {selectedTab === 'resources' && (
          <div className="resources-content">
            <div className="time-range-selector">
              <label>Time Range:</label>
              <div className="range-buttons">
                {(['1m', '5m', '15m', '1h'] as const).map(range => (
                  <button
                    key={range}
                    className={`range-btn ${timeRange === range ? 'active' : ''}`}
                    onClick={() => setTimeRange(range)}
                  >
                    {range}
                  </button>
                ))}
              </div>
            </div>
            
            {renderResourceChart()}
            
            {detailedMetrics?.resourceUsage && (
              <div className="detailed-resources">
                <div className="resource-detail">
                  <h4>CPU Breakdown</h4>
                  <div className="breakdown">
                    <span className="breakdown-item">
                      User: {detailedMetrics.resourceUsage.cpu.user}%
                    </span>
                    <span className="breakdown-item">
                      System: {detailedMetrics.resourceUsage.cpu.system}%
                    </span>
                    <span className="breakdown-item">
                      Idle: {detailedMetrics.resourceUsage.cpu.idle}%
                    </span>
                  </div>
                </div>
                
                <div className="resource-detail">
                  <h4>Memory Breakdown</h4>
                  <div className="breakdown">
                    <span className="breakdown-item">
                      Used: {detailedMetrics.resourceUsage.memory.used} MB
                    </span>
                    <span className="breakdown-item">
                      Free: {detailedMetrics.resourceUsage.memory.free} MB
                    </span>
                    <span className="breakdown-item">
                      Cache: {detailedMetrics.resourceUsage.memory.cache} MB
                    </span>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
        
        {selectedTab === 'errors' && renderErrors()}
      </div>
      
      {/* Quantum Operations */}
      {showDetails && detailedMetrics?.quantumOperations && (
        <div className="quantum-operations-history">
          <h4>Recent Quantum Operations</h4>
          <div className="operations-table">
            <table>
              <thead>
                <tr>
                  <th>Gate</th>
                  <th>Time (ms)</th>
                  <th>Qubits</th>
                  <th>Result</th>
                </tr>
              </thead>
              <tbody>
                {detailedMetrics.quantumOperations.slice(0, 10).map((op, index) => (
                  <tr key={index}>
                    <td>{op.gate}</td>
                    <td>{op.time.toFixed(3)}</td>
                    <td>{Array.isArray(op.result?.qubits) ? op.result.qubits.join(', ') : 'N/A'}</td>
                    <td>
                      <code className="result-code">
                        {JSON.stringify(op.result).substring(0, 50)}...
                      </code>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
      
      {/* Thread Footer */}
      <div className="thread-footer">
        <div className="thread-tags">
          <span className="thread-tag">{thread.status.toUpperCase()}</span>
          <span className="thread-tag">{thread.quantumBits} QUBITS</span>
          <span className="thread-tag">{thread.entanglementCount} ENTANGLED</span>
        </div>
        
        <div className="thread-actions">
          <button 
            className="action-btn refresh"
            onClick={() => onControl(thread.id, 'refresh')}
          >
            Refresh
          </button>
          <button 
            className="action-btn logs"
            onClick={() => onControl(thread.id, 'view_logs')}
          >
            View Logs
          </button>
        </div>
      </div>
    </div>
  );
};

// Thread Control Component
export const ThreadControl: React.FC<{
  threadId: string;
  threadStatus: string;
  onControl: (threadId: string, action: string) => void;
  showAdvanced?: boolean;
}> = ({ threadId, threadStatus, onControl, showAdvanced = false }) => {
  const [showAdvancedControls, setShowAdvancedControls] = useState(false);
  
  return (
    <div className="thread-control">
      <div className="basic-controls">
        <button
          className={`control-btn ${threadStatus === 'paused' ? 'resume' : 'pause'}`}
          onClick={() => onControl(threadId, threadStatus === 'paused' ? 'resume' : 'pause')}
        >
          {threadStatus === 'paused' ? '▶ Resume' : '⏸ Pause'}
        </button>
        
        <button
          className="control-btn restart"
          onClick={() => onControl(threadId, 'restart')}
        >
          ↻ Restart
        </button>
        
        <button
          className="control-btn entangle"
          onClick={() => onControl(threadId, 'entangle')}
        >
          ⚛ Entangle
        </button>
        
        {showAdvanced && (
          <button
            className="control-btn advanced"
            onClick={() => setShowAdvancedControls(!showAdvancedControls)}
          >
            {showAdvancedControls ? '▲ Advanced' : '▼ Advanced'}
          </button>
        )}
      </div>
      
      {showAdvancedControls && (
        <div className="advanced-controls">
          <div className="advanced-section">
            <h4>Quantum Operations</h4>
            <div className="quantum-ops">
              <button onClick={() => onControl(threadId, 'measure_all')}>
                Measure All Qubits
              </button>
              <button onClick={() => onControl(threadId, 'reset_qubits')}>
                Reset Qubits
              </button>
              <button onClick={() => onControl(threadId, 'create_bell_pair')}>
                Create Bell Pair
              </button>
            </div>
          </div>
          
          <div className="advanced-section">
            <h4>Debug Operations</h4>
            <div className="debug-ops">
              <button onClick={() => onControl(threadId, 'dump_state')}>
                Dump State
              </button>
              <button onClick={() => onControl(threadId, 'force_gc')}>
                Force GC
              </button>
              <button onClick={() => onControl(threadId, 'clear_cache')}>
                Clear Cache
              </button>
            </div>
          </div>
          
          <div className="advanced-section">
            <h4>Danger Zone</h4>
            <div className="danger-ops">
              <button 
                className="danger-btn"
                onClick={() => {
                  if (window.confirm('Are you sure you want to force stop this thread?')) {
                    onControl(threadId, 'force_stop');
                  }
                }}
              >
                Force Stop
              </button>
              <button 
                className="danger-btn"
                onClick={() => {
                  if (window.confirm('Are you sure you want to reset quantum state? This cannot be undone.')) {
                    onControl(threadId, 'hard_reset');
                  }
                }}
              >
                Hard Reset
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};