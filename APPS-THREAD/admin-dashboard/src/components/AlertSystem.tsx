import React, { useState, useEffect, useCallback } from 'react';
import { WebSocketClient } from '@quantum-hooks/websocket';
import { Alert, AlertFilters } from './types/alert-types';
import { AlertCard } from './AlertCard';
import { AlertConfiguration } from './AlertConfiguration';

interface AlertSystemProps {
  alerts: Alert[];
  onAcknowledge: (alertId: string) => void;
  onResolve: (alertId: string) => void;
  alertLevels?: string[];
  maxAlerts?: number;
  autoAcknowledge?: boolean;
  showHistory?: boolean;
}

export const AlertSystem: React.FC<AlertSystemProps> = ({
  alerts: initialAlerts,
  onAcknowledge,
  onResolve,
  alertLevels = ['critical', 'warning', 'info'],
  maxAlerts = 100,
  autoAcknowledge = false,
  showHistory = true
}) => {
  const [alerts, setAlerts] = useState<Alert[]>(initialAlerts);
  const [filters, setFilters] = useState<AlertFilters>({
    levels: [...alertLevels],
    threads: [],
    acknowledged: false,
    resolved: false,
    search: ''
  });
  const [groupedBy, setGroupedBy] = useState<'level' | 'thread' | 'time' | 'none'>('level');
  const [sortBy, setSortBy] = useState<'timestamp' | 'level' | 'thread'>('timestamp');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [selectedAlert, setSelectedAlert] = useState<Alert | null>(null);
  const [showConfig, setShowConfig] = useState<boolean>(false);
  
  const wsRef = useRef<WebSocketClient | null>(null);
  
  // Initialize WebSocket for real-time alerts
  useEffect(() => {
    const wsClient = new WebSocketClient({
      url: 'wss://quantum-alerts.example.com/ws',
      protocols: ['quantum-alerts-v1'],
      autoReconnect: true
    });
    
    wsRef.current = wsClient;
    
    wsClient.onMessage = (event) => {
      try {
        const alertData = JSON.parse(event.data);
        handleNewAlert(alertData);
      } catch (error) {
        console.error('Failed to parse alert:', error);
      }
    };
    
    wsClient.connect();
    
    return () => {
      if (wsRef.current) {
        wsRef.current.disconnect();
      }
    };
  }, []);
  
  // Handle new alert
  const handleNewAlert = useCallback((alertData: any) => {
    const newAlert: Alert = {
      id: `alert_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      level: alertData.level || 'info',
      title: alertData.title,
      message: alertData.message,
      thread: alertData.thread || 'system',
      timestamp: alertData.timestamp || Date.now(),
      acknowledged: false,
      resolved: false,
      data: alertData.data || {},
      actions: alertData.actions || [],
      source: alertData.source || 'quantum-core'
    };
    
    setAlerts(prev => {
      const updated = [newAlert, ...prev];
      // Keep only maxAlerts
      if (updated.length > maxAlerts) {
        updated.pop();
      }
      return updated;
    });
    
    // Auto-acknowledge if enabled
    if (autoAcknowledge && newAlert.level !== 'critical') {
      setTimeout(() => {
        handleAcknowledge(newAlert.id);
      }, 5000);
    }
    
    // Show browser notification for critical alerts
    if (newAlert.level === 'critical' && Notification.permission === 'granted') {
      new Notification(`Quantum Alert: ${newAlert.title}`, {
        body: newAlert.message,
        icon: '/quantum-icon.png'
      });
    }
  }, [autoAcknowledge, maxAlerts]);
  
  // Filter alerts
  const filteredAlerts = alerts.filter(alert => {
    // Filter by level
    if (!filters.levels.includes(alert.level)) return false;
    
    // Filter by thread
    if (filters.threads.length > 0 && !filters.threads.includes(alert.thread)) return false;
    
    // Filter by acknowledged/resolved status
    if (!filters.acknowledged && alert.acknowledged) return false;
    if (!filters.resolved && alert.resolved) return false;
    
    // Filter by search
    if (filters.search && !alert.title.toLowerCase().includes(filters.search.toLowerCase()) &&
        !alert.message.toLowerCase().includes(filters.search.toLowerCase())) {
      return false;
    }
    
    return true;
  });
  
  // Sort alerts
  const sortedAlerts = [...filteredAlerts].sort((a, b) => {
    let comparison = 0;
    
    switch (sortBy) {
      case 'timestamp':
        comparison = b.timestamp - a.timestamp;
        break;
      case 'level':
        const levelOrder = { critical: 0, warning: 1, info: 2 };
        comparison = levelOrder[a.level] - levelOrder[b.level];
        break;
      case 'thread':
        comparison = a.thread.localeCompare(b.thread);
        break;
    }
    
    return sortOrder === 'asc' ? -comparison : comparison;
  });
  
  // Group alerts
  const groupedAlerts = useMemo(() => {
    if (groupedBy === 'none') {
      return { 'All Alerts': sortedAlerts };
    }
    
    const groups: Record<string, Alert[]> = {};
    
    sortedAlerts.forEach(alert => {
      let key = '';
      
      switch (groupedBy) {
        case 'level':
          key = alert.level.toUpperCase();
          break;
        case 'thread':
          key = alert.thread;
          break;
        case 'time':
          const hour = new Date(alert.timestamp).getHours();
          key = `${hour}:00-${hour + 1}:00`;
          break;
      }
      
      if (!groups[key]) {
        groups[key] = [];
      }
      groups[key].push(alert);
    });
    
    return groups;
  }, [sortedAlerts, groupedBy]);
  
  // Handle acknowledge
  const handleAcknowledge = (alertId: string) => {
    setAlerts(prev => prev.map(alert => 
      alert.id === alertId ? { ...alert, acknowledged: true } : alert
    ));
    onAcknowledge(alertId);
  };
  
  // Handle resolve
  const handleResolve = (alertId: string) => {
    setAlerts(prev => prev.map(alert => 
      alert.id === alertId ? { ...alert, resolved: true } : alert
    ));
    onResolve(alertId);
  };
  
  // Acknowledge all
  const acknowledgeAll = () => {
    const unacknowledged = alerts.filter(a => !a.acknowledged);
    unacknowledged.forEach(alert => {
      handleAcknowledge(alert.id);
    });
  };
  
  // Resolve all
  const resolveAll = () => {
    const unresolved = alerts.filter(a => !a.resolved);
    unresolved.forEach(alert => {
      handleResolve(alert.id);
    });
  };
  
  // Clear all alerts
  const clearAll = () => {
    setAlerts([]);
  };
  
  // Export alerts
  const exportAlerts = () => {
    const dataStr = JSON.stringify(alerts, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,' + encodeURIComponent(dataStr);
    const link = document.createElement('a');
    link.setAttribute('href', dataUri);
    link.setAttribute('download', `quantum-alerts-${Date.now()}.json`);
    link.click();
  };
  
  // Request browser notifications permission
  const requestNotificationPermission = () => {
    if (Notification.permission === 'default') {
      Notification.requestPermission();
    }
  };
  
  // Get alert statistics
  const getAlertStats = () => {
    const total = alerts.length;
    const critical = alerts.filter(a => a.level === 'critical').length;
    const warning = alerts.filter(a => a.level === 'warning').length;
    const info = alerts.filter(a => a.level === 'info').length;
    const acknowledged = alerts.filter(a => a.acknowledged).length;
    const resolved = alerts.filter(a => a.resolved).length;
    
    return { total, critical, warning, info, acknowledged, resolved };
  };
  
  const stats = getAlertStats();
  
  return (
    <div className="alert-system">
      {/* Header */}
      <div className="alert-header">
        <h3 className="alert-title">
          Quantum Alert System
          <span className="alert-count">{stats.total}</span>
        </h3>
        
        <div className="alert-stats">
          <div className="stat-item critical">
            <span className="stat-value">{stats.critical}</span>
            <span className="stat-label">Critical</span>
          </div>
          <div className="stat-item warning">
            <span className="stat-value">{stats.warning}</span>
            <span className="stat-label">Warning</span>
          </div>
          <div className="stat-item info">
            <span className="stat-value">{stats.info}</span>
            <span className="stat-label">Info</span>
          </div>
        </div>
      </div>
      
      {/* Controls */}
      <div className="alert-controls">
        <div className="filter-controls">
          <div className="level-filters">
            {alertLevels.map(level => (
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
          
          <div className="status-filters">
            <label className="status-filter">
              <input
                type="checkbox"
                checked={filters.acknowledged}
                onChange={(e) => setFilters(prev => ({ ...prev, acknowledged: e.target.checked }))}
              />
              Show Acknowledged
            </label>
            <label className="status-filter">
              <input
                type="checkbox"
                checked={filters.resolved}
                onChange={(e) => setFilters(prev => ({ ...prev, resolved: e.target.checked }))}
              />
              Show Resolved
            </label>
          </div>
          
          <div className="search-filter">
            <input
              type="text"
              placeholder="Search alerts..."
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
              <option value="level">Group by Level</option>
              <option value="thread">Group by Thread</option>
              <option value="time">Group by Time</option>
            </select>
          </div>
          
          <div className="bulk-actions">
            <button className="action-btn" onClick={acknowledgeAll}>
              Ack All
            </button>
            <button className="action-btn" onClick={resolveAll}>
              Resolve All
            </button>
            <button className="action-btn danger" onClick={clearAll}>
              Clear All
            </button>
          </div>
        </div>
      </div>
      
      {/* Alert Groups */}
      <div className="alert-groups">
        {Object.entries(groupedAlerts).map(([groupName, groupAlerts]) => (
          <div key={groupName} className="alert-group">
            <h4 className="group-title">
              {groupName} ({groupAlerts.length})
            </h4>
            
            <div className="alerts-list">
              {groupAlerts.map(alert => (
                <AlertCard
                  key={alert.id}
                  alert={alert}
                  onAcknowledge={handleAcknowledge}
                  onResolve={handleResolve}
                  onSelect={setSelectedAlert}
                  isSelected={selectedAlert?.id === alert.id}
                />
              ))}
            </div>
          </div>
        ))}
      </div>
      
      {/* Selected Alert Details */}
      {selectedAlert && (
        <div className="alert-details-panel">
          <div className="details-header">
            <h4>Alert Details</h4>
            <button 
              className="close-details"
              onClick={() => setSelectedAlert(null)}
            >
              ×
            </button>
          </div>
          
          <div className="details-content">
            <div className="detail-section">
              <h5>Information</h5>
              <div className="detail-grid">
                <div className="detail-item">
                  <span className="detail-label">ID:</span>
                  <span className="detail-value">{selectedAlert.id}</span>
                </div>
                <div className="detail-item">
                  <span className="detail-label">Level:</span>
                  <span className={`detail-value level-${selectedAlert.level}`}>
                    {selectedAlert.level.toUpperCase()}
                  </span>
                </div>
                <div className="detail-item">
                  <span className="detail-label">Thread:</span>
                  <span className="detail-value">{selectedAlert.thread}</span>
                </div>
                <div className="detail-item">
                  <span className="detail-label">Time:</span>
                  <span className="detail-value">
                    {new Date(selectedAlert.timestamp).toLocaleString()}
                  </span>
                </div>
                <div className="detail-item">
                  <span className="detail-label">Source:</span>
                  <span className="detail-value">{selectedAlert.source}</span>
                </div>
              </div>
            </div>
            
            <div className="detail-section">
              <h5>Message</h5>
              <div className="alert-message">{selectedAlert.message}</div>
            </div>
            
            {selectedAlert.data && Object.keys(selectedAlert.data).length > 0 && (
              <div className="detail-section">
                <h5>Data</h5>
                <pre className="alert-data">
                  {JSON.stringify(selectedAlert.data, null, 2)}
                </pre>
              </div>
            )}
            
            {selectedAlert.actions && selectedAlert.actions.length > 0 && (
              <div className="detail-section">
                <h5>Actions</h5>
                <div className="alert-actions">
                  {selectedAlert.actions.map((action, index) => (
                    <button
                      key={index}
                      className="action-btn"
                      onClick={() => {
                        // Execute action
                        console.log('Executing action:', action);
                      }}
                    >
                      {action.label}
                    </button>
                  ))}
                </div>
              </div>
            )}
            
            <div className="detail-section">
              <h5>Status</h5>
              <div className="status-controls">
                <div className="status-indicators">
                  <span className={`status ${selectedAlert.acknowledged ? 'acknowledged' : 'unacknowledged'}`}>
                    {selectedAlert.acknowledged ? '✓ Acknowledged' : '✗ Unacknowledged'}
                  </span>
                  <span className={`status ${selectedAlert.resolved ? 'resolved' : 'unresolved'}`}>
                    {selectedAlert.resolved ? '✓ Resolved' : '✗ Unresolved'}
                  </span>
                </div>
                
                <div className="status-actions">
                  {!selectedAlert.acknowledged && (
                    <button
                      className="action-btn primary"
                      onClick={() => handleAcknowledge(selectedAlert.id)}
                    >
                      Acknowledge
                    </button>
                  )}
                  {!selectedAlert.resolved && (
                    <button
                      className="action-btn success"
                      onClick={() => handleResolve(selectedAlert.id)}
                    >
                      Mark as Resolved
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
      
      {/* Footer */}
      <div className="alert-footer">
        <div className="footer-controls">
          <button
            className="action-btn"
            onClick={() => setShowConfig(!showConfig)}
          >
            {showConfig ? 'Hide Config' : 'Alert Configuration'}
          </button>
          
          <button
            className="action-btn"
            onClick={exportAlerts}
          >
            Export Alerts
          </button>
          
          <button
            className="action-btn"
            onClick={requestNotificationPermission}
          >
            Enable Notifications
          </button>
        </div>
        
        <div className="footer-info">
          <span className="info-item">
            Last Alert: {alerts.length > 0 
              ? new Date(alerts[0].timestamp).toLocaleTimeString() 
              : 'Never'
            }
          </span>
          <span className="info-item">
            Auto-acknowledge: {autoAcknowledge ? 'ON' : 'OFF'}
          </span>
          <span className="info-item">
            WebSocket: {wsRef.current?.isConnected() ? 'Connected' : 'Disconnected'}
          </span>
        </div>
      </div>
      
      {/* Alert Configuration Panel */}
      {showConfig && (
        <AlertConfiguration
          onClose={() => setShowConfig(false)}
          onSave={(config) => {
            // Save alert configuration
            console.log('Saving alert config:', config);
          }}
        />
      )}
    </div>
  );
};

// Alert Card Component
export const AlertCard: React.FC<{
  alert: Alert;
  onAcknowledge: (id: string) => void;
  onResolve: (id: string) => void;
  onSelect: (alert: Alert) => void;
  isSelected: boolean;
}> = ({ alert, onAcknowledge, onResolve, onSelect, isSelected }) => {
  const getLevelColor = (level: string): string => {
    const colors = {
      critical: '#ef4444',
      warning: '#f59e0b',
      info: '#3b82f6'
    };
    return colors[level] || '#6b7280';
  };
  
  const formatTime = (timestamp: number): string => {
    const now = Date.now();
    const diff = now - timestamp;
    
    if (diff < 60000) return 'Just now';
    if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`;
    if (diff < 86400000) return `${Math.floor(diff / 3600000)}h ago`;
    return `${Math.floor(diff / 86400000)}d ago`;
  };
  
  return (
    <div 
      className={`alert-card ${alert.level} ${isSelected ? 'selected' : ''} ${alert.acknowledged ? 'acknowledged' : ''}`}
      onClick={() => onSelect(alert)}
      style={{ borderLeftColor: getLevelColor(alert.level) }}
    >
      <div className="alert-card-header">
        <div className="alert-title-row">
          <h5 className="alert-title">{alert.title}</h5>
          <div className="alert-meta">
            <span className="alert-time">{formatTime(alert.timestamp)}</span>
            <span className="alert-thread">{alert.thread}</span>
          </div>
        </div>
        
        <div className="alert-actions">
          {!alert.acknowledged && (
            <button
              className="action-btn small"
              onClick={(e) => {
                e.stopPropagation();
                onAcknowledge(alert.id);
              }}
              title="Acknowledge"
            >
              ✓
            </button>
          )}
          {!alert.resolved && (
            <button
              className="action-btn small"
              onClick={(e) => {
                e.stopPropagation();
                onResolve(alert.id);
              }}
              title="Mark as Resolved"
            >
              ✓✓
            </button>
          )}
        </div>
      </div>
      
      <div className="alert-card-body">
        <p className="alert-message">{alert.message}</p>
        
        {alert.data && Object.keys(alert.data).length > 0 && (
          <div className="alert-data-preview">
            <span className="data-label">Data:</span>
            <code className="data-preview">
              {JSON.stringify(alert.data).substring(0, 100)}...
            </code>
          </div>
        )}
      </div>
      
      <div className="alert-card-footer">
        <div className="alert-status">
          <span className={`status-badge ${alert.acknowledged ? 'acknowledged' : 'pending'}`}>
            {alert.acknowledged ? 'ACKNOWLEDGED' : 'PENDING'}
          </span>
          <span className={`status-badge ${alert.resolved ? 'resolved' : 'active'}`}>
            {alert.resolved ? 'RESOLVED' : 'ACTIVE'}
          </span>
        </div>
        
        <div className="alert-source">
          <span className="source-label">Source:</span>
          <span className="source-value">{alert.source}</span>
        </div>
      </div>
    </div>
  );
};