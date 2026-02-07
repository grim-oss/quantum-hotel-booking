import React, { useState, useEffect, useRef, useCallback } from 'react';
import { WebSocketClient } from '@quantum-hooks/websocket';
import { QuantumLogParser } from '@quantum-hooks/parsers';

interface LogEntry {
  id: string;
  timestamp: number;
  level: 'debug' | 'info' | 'warn' | 'error' | 'quantum';
  thread: string;
  component: string;
  message: string;
  data?: any;
  tags: string[];
  quantumState?: {
    qubits: number;
    amplitude: number;
    entanglement: string[];
  };
}

interface QuantumLoggerProps {
  logs: LogEntry[];
  filterLevels?: string[];
  onClear?: () => void;
  realTime?: boolean;
  maxLogs?: number;
  showQuantumDetails?: boolean;
}

export const QuantumLogger: React.FC<QuantumLoggerProps> = ({
  logs: initialLogs,
  filterLevels = ['error', 'warn', 'info', 'debug', 'quantum'],
  onClear,
  realTime = true,
  maxLogs = 1000,
  showQuantumDetails = true
}) => {
  const [logs, setLogs] = useState<LogEntry[]>(initialLogs);
  const [filters, setFilters] = useState({
    levels: [...filterLevels],
    threads: [] as string[],
    components: [] as string[],
    search: '',
    timeRange: 'all' as '1h' | '6h' | '24h' | '7d' | 'all'
  });
  const [groupedBy, setGroupedBy] = useState<'none' | 'thread' | 'component' | 'level'>('none');
  const [sortBy, setSortBy] = useState<'timestamp' | 'level' | 'thread'>('timestamp');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [selectedLog, setSelectedLog] = useState<LogEntry | null>(null);
  const [paused, setPaused] = useState<boolean>(false);
  const [highlightQuantum, setHighlightQuantum] = useState<boolean>(true);
  
  const logContainerRef = useRef<HTMLDivElement>(null);
  const wsRef = useRef<WebSocketClient | null>(null);
  const logParser = useRef(new QuantumLogParser());
  
  // Initialize WebSocket connection for real-time logs
  useEffect(() => {
    if (!realTime) return;
    
    const wsClient = new WebSocketClient({
      url: 'wss://quantum-logs.example.com/ws',
      protocols: ['quantum-logs-v1'],
      autoReconnect: true,
      maxReconnectAttempts: Infinity,
      reconnectDelay: 1000
    });
    
    wsRef.current = wsClient;
    
    wsClient.onMessage = (event) => {
      if (paused) return;
      
      try {
        const logData = JSON.parse(event.data);
        const parsedLog = logParser.current.parse(logData);
        handleNewLog(parsedLog);
      } catch (error) {
        console.error('Failed to parse log:', error);
      }
    };
    
    wsClient.connect();
    
    return () => {
      if (wsRef.current) {
        wsRef.current.disconnect();
      }
    };
  }, [realTime, paused]);
  
  // Handle new log entry
  const handleNewLog = useCallback((log: LogEntry) => {
    setLogs(prev => {
      const updated = [log, ...prev];
      // Keep only maxLogs
      if (updated.length > maxLogs) {
        updated.pop();
      }
      return updated;
    });
    
    // Auto-scroll to new logs
    if (logContainerRef.current && !paused) {
      setTimeout(() => {
        if (logContainerRef.current) {
          logContainerRef.current.scrollTop = 0;
        }
      }, 100);
    }
  }, [maxLogs, paused]);
  
  // Filter logs
  const filteredLogs = logs.filter(log => {
    // Filter by level
    if (!filters.levels.includes(log.level)) return false;
    
    // Filter by thread
    if (filters.threads.length > 0 && !filters.threads.includes(log.thread)) return false;
    
    // Filter by component
    if (filters.components.length > 0 && !filters.components.includes(log.component)) return false;
    
    // Filter by time range
    if (filters.timeRange !== 'all') {
      const now = Date.now();
      let cutoff = now;
      
      switch (filters.timeRange) {
        case '1h': cutoff = now - 3600000; break;
        case '6h': cutoff = now - 21600000; break;
        case '24h': cutoff = now - 86400000; break;
        case '7d': cutoff = now - 604800000; break;
      }
      
      if (log.timestamp < cutoff) return false;
    }
    
    // Filter by search
    if (filters.search && 
        !log.message.toLowerCase().includes(filters.search.toLowerCase()) &&
        !log.component.toLowerCase().includes(filters.search.toLowerCase()) &&
        !log.thread.toLowerCase().includes(filters.search.toLowerCase())) {
      return false;
    }
    
    return true;
  });
  
  // Sort logs
  const sortedLogs = [...filteredLogs].sort((a, b) => {
    let comparison = 0;
    
    switch (sortBy) {
      case 'timestamp':
        comparison = b.timestamp - a.timestamp;
        break;
      case 'level':
        const levelOrder = { error: 0, warn: 1, info: 2, debug: 3, quantum: 4 };
        comparison = (levelOrder[a.level] || 5) - (levelOrder[b.level] || 5);
        break;
      case 'thread':
        comparison = a.thread.localeCompare(b.thread);
        break;
    }
    
    return sortOrder === 'asc' ? -comparison : comparison;
  });
  
  // Group logs
  const groupedLogs = useMemo(() => {
    if (groupedBy === 'none') {
      return { 'All Logs': sortedLogs };
    }
    
    const groups: Record<string, LogEntry[]> = {};
    
    sortedLogs.forEach(log => {
      let key = '';
      
      switch (groupedBy) {
        case 'thread':
          key = log.thread;
          break;
        case 'component':
          key = log.component;
          break;
        case 'level':
          key = log.level.toUpperCase();
          break;
      }
      
      if (!groups[key]) {
        groups[key] = [];
      }
      groups[key].push(log);
    });
    
    return groups;
  }, [sortedLogs, groupedBy]);
  
  // Get unique threads and components for filters
  const uniqueThreads = useMemo(() => 
    Array.from(new Set(logs.map(log => log.thread))), [logs]);
  
  const uniqueComponents = useMemo(() => 
    Array.from(new Set(logs.map(log => log.component))), [logs]);
  
  // Clear logs
  const handleClear = () => {
    setLogs([]);
    if (onClear) onClear();
  };
  
  // Export logs
  const exportLogs = () => {
    const dataStr = JSON.stringify(logs, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,' + encodeURIComponent(dataStr);
    const link = document.createElement('a');
    link.setAttribute('href', dataUri);
    link.setAttribute('download', `quantum-logs-${Date.now()}.json`);
    link.click();
  };
  
  // Download logs as text file
  const downloadLogsAsText = () => {
    const logText = logs.map(log => 
      `${new Date(log.timestamp).toISOString()} [${log.level.toUpperCase()}] [${log.thread}] [${log.component}] ${log.message}`
    ).join('\n');
    
    const blob = new Blob([logText], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `quantum-logs-${Date.now()}.txt`;
    link.click();
    URL.revokeObjectURL(url);
  };
  
  // Get log statistics
  const getLogStats = () => {
    const total = logs.length;
    const error = logs.filter(l => l.level === 'error').length;
    const warn = logs.filter(l => l.level === 'warn').length;
    const info = logs.filter(l => l.level === 'info').length;
    const debug = logs.filter(l => l.level === 'debug').length;
    const quantum = logs.filter(l => l.level === 'quantum').length;
    
    return { total, error, warn, info, debug, quantum };
  };
  
  const stats = getLogStats();
  
  // Get level color
  const getLevelColor = (level: string): string => {
    const colors = {
      error: '#ef4444',
      warn: '#f59e0b',
      info: '#3b82f6',
      debug: '#6b7280',
      quantum: '#8b5cf6'
    };
    return colors[level] || '#6b7280';
  };
  
  // Format timestamp
  const formatTimestamp = (timestamp: number): string => {
    return new Date(timestamp).toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      fractionalSecondDigits: 3
    });
  };
  
  // Render log entry
  const renderLogEntry = (log: LogEntry, index: number) => {
    const isQuantum = log.level === 'quantum';
    const isSelected = selectedLog?.id === log.id;
    
    return (
      <div
        key={log.id}
        className={`log-entry ${log.level} ${isQuantum ? 'quantum' : ''} ${isSelected ? 'selected' : ''}`}
        onClick={() => setSelectedLog(log)}
        style={{
          borderLeftColor: getLevelColor(log.level),
          backgroundColor: isQuantum && highlightQuantum ? 'rgba(139, 92, 246, 0.1)' : undefined
        }}
      >
        <div className="log-header">
          <div className="log-meta">
            <span className="log-timestamp">{formatTimestamp(log.timestamp)}</span>
            <span className={`log-level level-${log.level}`}>
              {log.level.toUpperCase()}
            </span>
            <span className="log-thread">{log.thread}</span>
            <span className="log-component">{log.component}</span>
          </div>
          
          {isQuantum && (
            <div className="quantum-indicator">
              <span className="quantum-pulse"></span>
              <span>QUANTUM</span>
            </div>
          )}
        </div>
        
        <div className="log-message">{log.message}</div>
        
        {log.tags && log.tags.length > 0 && (
          <div className="log-tags">
            {log.tags.map(tag => (
              <span key={tag} className="log-tag">{tag}</span>
            ))}
          </div>
        )}
        
        {log.data && (
          <div className="log-data-preview">
            <span className="data-label">Data:</span>
            <code className="data-preview">
              {JSON.stringify(log.data).substring(0, 100)}...
            </code>
          </div>
        )}
        
        {isQuantum && log.quantumState && showQuantumDetails && (
          <div className="quantum-details">
            <div className="quantum-state">
              <span className="state-label">Qubits:</span>
              <span className="state-value">{log.quantumState.qubits}</span>
              <span className="state-label">Amplitude:</span>
              <span className="state-value">{log.quantumState.amplitude.toFixed(3)}</span>
              {log.quantumState.entanglement.length > 0 && (
                <>
                  <span className="state-label">Entangled:</span>
                  <span className="state-value">
                    {log.quantumState.entanglement.join(', ')}
                  </span>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    );
  };
  
  return (
    <div className="quantum-logger">
      {/* Header */}
      <div className="logger-header">
        <h3 className="logger-title">
          Quantum Log Viewer
          <span className="log-count">{stats.total}</span>
        </h3>
        
        <div className="logger-stats">
          <div className="stat-item error">
            <span className="stat-value">{stats.error}</span>
            <span className="stat-label">Error</span>
          </div>
          <div className="stat-item warn">
            <span className="stat-value">{stats.warn}</span>
            <span className="stat-label">Warn</span>
          </div>
          <div className="stat-item info">
            <span className="stat-value">{stats.info}</span>
            <span className="stat-label">Info</span>
          </div>
          <div className="stat-item quantum">
            <span className="stat-value">{stats.quantum}</span>
            <span className="stat-label">Quantum</span>
          </div>
        </div>
      </div>
      
      {/* Controls */}
      <div className="logger-controls">
        <div className="filter-controls">
          <div className="level-filters">
            {['error', 'warn', 'info', 'debug', 'quantum'].map(level => (
              <label key={level} className="level-filter">
                <input
                  type="checkbox"
                  checked={filters.levels.includes(level)}
                  onChange={(e) => {
                    setFilters(prev => ({
                      ...prev,
                      levels: e.target.checked
                        ? [...prev.levels, level]
                        : prev.levels.filter(l => l !== level)
                    }));
                  }}
                />
                <span className={`level-badge ${level}`}>{level}</span>
              </label>
            ))}
          </div>
          
          <div className="thread-filters">
            <select
              multiple
              value={filters.threads}
              onChange={(e) => {
                const selected = Array.from(e.target.selectedOptions).map(opt => opt.value);
                setFilters(prev => ({ ...prev, threads: selected }));
              }}
              className="thread-select"
              size={3}
            >
              <option value="">All Threads</option>
              {uniqueThreads.map(thread => (
                <option key={thread} value={thread}>
                  {thread}
                </option>
              ))}
            </select>
          </div>
          
          <div className="component-filters">
            <select
              multiple
              value={filters.components}
              onChange={(e) => {
                const selected = Array.from(e.target.selectedOptions).map(opt => opt.value);
                setFilters(prev => ({ ...prev, components: selected }));
              }}
              className="component-select"
              size={3}
            >
              <option value="">All Components</option>
              {uniqueComponents.map(component => (
                <option key={component} value={component}>
                  {component}
                </option>
              ))}
            </select>
          </div>
          
          <div className="time-filter">
            <select
              value={filters.timeRange}
              onChange={(e) => setFilters(prev => ({ ...prev, timeRange: e.target.value as any }))}
              className="time-select"
            >
              <option value="1h">Last 1 Hour</option>
              <option value="6h">Last 6 Hours</option>
              <option value="24h">Last 24 Hours</option>
              <option value="7d">Last 7 Days</option>
              <option value="all">All Time</option>
            </select>
          </div>
          
          <div className="search-filter">
            <input
              type="text"
              placeholder="Search logs..."
              value={filters.search}
              onChange={(e) => setFilters(prev => ({ ...prev, search: e.target.value }))}
              className="search-input"
            />
          </div>
        </div>
        
        <div className="action-controls">
          <div className="sort-controls">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="sort-select"
            >
              <option value="timestamp">Time</option>
              <option value="level">Level</option>
              <option value="thread">Thread</option>
            </select>
            <button
              className="sort-order"
              onClick={() => setSortOrder(prev => prev === 'asc' ? 'desc' : 'asc')}
            >
              {sortOrder === 'asc' ? '↑' : '↓'}
            </button>
          </div>
          
          <div className="group-controls">
            <select
              value={groupedBy}
              onChange={(e) => setGroupedBy(e.target.value as any)}
              className="group-select"
            >
              <option value="none">No Grouping</option>
              <option value="thread">Group by Thread</option>
              <option value="component">Group by Component</option>
              <option value="level">Group by Level</option>
            </select>
          </div>
          
          <div className="view-controls">
            <label className="view-toggle">
              <input
                type="checkbox"
                checked={highlightQuantum}
                onChange={(e) => setHighlightQuantum(e.target.checked)}
              />
              Highlight Quantum
            </label>
            
            {realTime && (
              <label className="view-toggle">
                <input
                  type="checkbox"
                  checked={paused}
                  onChange={(e) => setPaused(e.target.checked)}
                />
                {paused ? 'Resume' : 'Pause'}
              </label>
            )}
          </div>
        </div>
      </div>
      
      {/* Log Groups */}
      <div className="log-groups-container" ref={logContainerRef}>
        {Object.entries(groupedLogs).map(([groupName, groupLogs]) => (
          <div key={groupName} className="log-group">
            <h4 className="group-title">
              {groupName} ({groupLogs.length})
            </h4>
            
            <div className="logs-list">
              {groupLogs.map((log, index) => renderLogEntry(log, index))}
            </div>
          </div>
        ))}
      </div>
      
      {/* Selected Log Details */}
      {selectedLog && (
        <div className="log-details-panel">
          <div className="details-header">
            <h4>Log Details</h4>
            <button 
              className="close-details"
              onClick={() => setSelectedLog(null)}
            >
              ×
            </button>
          </div>
          
          <div className="details-content">
            <div className="detail-section">
              <h5>Basic Information</h5>
              <div className="detail-grid">
                <div className="detail-item">
                  <span className="detail-label">ID:</span>
                  <span className="detail-value">{selectedLog.id}</span>
                </div>
                <div className="detail-item">
                  <span className="detail-label">Level:</span>
                  <span className={`detail-value level-${selectedLog.level}`}>
                    {selectedLog.level.toUpperCase()}
                  </span>
                </div>
                <div className="detail-item">
                  <span className="detail-label">Thread:</span>
                  <span className="detail-value">{selectedLog.thread}</span>
                </div>
                <div className="detail-item">
                  <span className="detail-label">Component:</span>
                  <span className="detail-value">{selectedLog.component}</span>
                </div>
                <div className="detail-item">
                  <span className="detail-label">Time:</span>
                  <span className="detail-value">
                    {new Date(selectedLog.timestamp).toLocaleString()}
                  </span>
                </div>
              </div>
            </div>
            
            <div className="detail-section">
              <h5>Message</h5>
              <div className="log-message-detail">{selectedLog.message}</div>
            </div>
            
            {selectedLog.tags && selectedLog.tags.length > 0 && (
              <div className="detail-section">
                <h5>Tags</h5>
                <div className="log-tags-detail">
                  {selectedLog.tags.map(tag => (
                    <span key={tag} className="log-tag">{tag}</span>
                  ))}
                </div>
              </div>
            )}
            
            {selectedLog.data && (
              <div className="detail-section">
                <h5>Data</h5>
                <pre className="log-data-detail">
                  {JSON.stringify(selectedLog.data, null, 2)}
                </pre>
              </div>
            )}
            
            {selectedLog.level === 'quantum' && selectedLog.quantumState && (
              <div className="detail-section">
                <h5>Quantum State</h5>
                <div className="quantum-state-detail">
                  <div className="state-grid">
                    <div className="state-item">
                      <span className="state-label">Qubits:</span>
                      <span className="state-value">{selectedLog.quantumState.qubits}</span>
                    </div>
                    <div className="state-item">
                      <span className="state-label">Amplitude:</span>
                      <span className="state-value">{selectedLog.quantumState.amplitude.toFixed(6)}</span>
                    </div>
                    <div className="state-item">
                      <span className="state-label">Phase:</span>
                      <span className="state-value">
                        {(selectedLog.quantumState.amplitude * Math.PI).toFixed(3)}π
                      </span>
                    </div>
                    {selectedLog.quantumState.entanglement.length > 0 && (
                      <div className="state-item full-width">
                        <span className="state-label">Entanglement:</span>
                        <div className="entanglement-list">
                          {selectedLog.quantumState.entanglement.map(ent => (
                            <span key={ent} className="entanglement-tag">{ent}</span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}
            
            <div className="detail-section">
              <h5>Raw Log</h5>
              <pre className="raw-log">
                {JSON.stringify(selectedLog, null, 2)}
              </pre>
            </div>
          </div>
        </div>
      )}
      
      {/* Footer */}
      <div className="logger-footer">
        <div className="footer-controls">
          <button
            className="action-btn"
            onClick={handleClear}
            disabled={logs.length === 0}
          >
            Clear All Logs
          </button>
          
          <button
            className="action-btn"
            onClick={exportLogs}
            disabled={logs.length === 0}
          >
            Export as JSON
          </button>
          
          <button
            className="action-btn"
            onClick={downloadLogsAsText}
            disabled={logs.length === 0}
          >
            Download as Text
          </button>
          
          {realTime && (
            <div className="connection-status">
              <span className={`status-indicator ${wsRef.current?.isConnected() ? 'connected' : 'disconnected'}`}>
                {wsRef.current?.isConnected() ? '●' : '○'}
              </span>
              <span className="status-text">
                {wsRef.current?.isConnected() ? 'Connected' : 'Disconnected'}
              </span>
              {!wsRef.current?.isConnected() && (
                <button
                  className="reconnect-btn"
                  onClick={() => wsRef.current?.connect()}
                >
                  Reconnect
                </button>
              )}
            </div>
          )}
        </div>
        
        <div className="footer-info">
          <span className="info-item">
            Total Logs: {logs.length}
          </span>
          <span className="info-item">
            Filtered: {filteredLogs.length}
          </span>
          <span className="info-item">
            Last Log: {logs.length > 0 
              ? formatTimestamp(logs[0].timestamp) 
              : 'Never'
            }
          </span>
          <span className="info-item">
            Memory: {(logs.length * 0.5).toFixed(1)} KB
          </span>
        </div>
      </div>
    </div>
  );
};

// Quantum Log Parser
export class QuantumLogParser {
  parse(rawLog: any): LogEntry {
    return {
      id: rawLog.id || `log_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      timestamp: rawLog.timestamp || Date.now(),
      level: this.normalizeLevel(rawLog.level),
      thread: rawLog.thread || 'unknown',
      component: rawLog.component || 'unknown',
      message: rawLog.message || 'No message',
      data: rawLog.data,
      tags: rawLog.tags || [],
      quantumState: rawLog.quantumState
    };
  }
  
  private normalizeLevel(level: string): LogEntry['level'] {
    const normalized = level.toLowerCase();
    if (['debug', 'info', 'warn', 'error', 'quantum'].includes(normalized)) {
      return normalized as LogEntry['level'];
    }
    return 'info';
  }
  
  parseBatch(rawLogs: any[]): LogEntry[] {
    return rawLogs.map(log => this.parse(log));
  }
  
  filterByLevel(logs: LogEntry[], level: string): LogEntry[] {
    return logs.filter(log => log.level === level);
  }
  
  filterByTime(logs: LogEntry[], startTime: number, endTime?: number): LogEntry[] {
    const end = endTime || Date.now();
    return logs.filter(log => log.timestamp >= startTime && log.timestamp <= end);
  }
  
  searchLogs(logs: LogEntry[], query: string): LogEntry[] {
    const lowerQuery = query.toLowerCase();
    return logs.filter(log => 
      log.message.toLowerCase().includes(lowerQuery) ||
      log.component.toLowerCase().includes(lowerQuery) ||
      log.thread.toLowerCase().includes(lowerQuery) ||
      (log.data && JSON.stringify(log.data).toLowerCase().includes(lowerQuery))
    );
  }
  
  getStatistics(logs: LogEntry[]) {
    const stats = {
      total: logs.length,
      byLevel: {} as Record<string, number>,
      byThread: {} as Record<string, number>,
      byComponent: {} as Record<string, number>,
      timeRange: {
        start: logs.length > 0 ? Math.min(...logs.map(l => l.timestamp)) : 0,
        end: logs.length > 0 ? Math.max(...logs.map(l => l.timestamp)) : 0
      }
    };
    
    logs.forEach(log => {
      stats.byLevel[log.level] = (stats.byLevel[log.level] || 0) + 1;
      stats.byThread[log.thread] = (stats.byThread[log.thread] || 0) + 1;
      stats.byComponent[log.component] = (stats.byComponent[log.component] || 0) + 1;
    });
    
    return stats;
  }
}