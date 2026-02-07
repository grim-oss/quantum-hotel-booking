import React, { useEffect, useState, useRef } from 'react';
import { WebSocketClient } from '@quantum-hooks/websocket';
import { QuantumMetricsStream } from './QuantumMetricsStream';
import { MetricCard } from './MetricCard';

interface RealTimeMetric {
  id: string;
  name: string;
  value: number;
  unit: string;
  trend: 'up' | 'down' | 'stable';
  change: number;
  timestamp: number;
  color: string;
}

interface RealTimeMetricsProps {
  quantumMetrics: any;
  updateInterval?: number;
  maxHistory?: number;
  showCharts?: boolean;
}

export const RealTimeMetrics: React.FC<RealTimeMetricsProps> = ({
  quantumMetrics,
  updateInterval = 1000,
  maxHistory = 100,
  showCharts = true
}) => {
  const [metrics, setMetrics] = useState<RealTimeMetric[]>([]);
  const [history, setHistory] = useState<Record<string, number[]>>({});
  const [isConnected, setIsConnected] = useState<boolean>(false);
  const [connectionStatus, setConnectionStatus] = useState<'connecting' | 'connected' | 'disconnected'>('connecting');
  
  const wsRef = useRef<WebSocketClient | null>(null);
  const animationRef = useRef<number | null>(null);
  
  // Initialize WebSocket connection
  useEffect(() => {
    const wsClient = new WebSocketClient({
      url: 'wss://quantum-metrics.example.com/ws',
      protocols: ['quantum-metrics-v1'],
      autoReconnect: true,
      maxReconnectAttempts: 10,
      reconnectDelay: 1000
    });
    
    wsRef.current = wsClient;
    
    wsClient.onOpen = () => {
      setIsConnected(true);
      setConnectionStatus('connected');
      console.log('Real-time metrics connected');
    };
    
    wsClient.onMessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        processMetricUpdate(data);
      } catch (error) {
        console.error('Failed to parse metric update:', error);
      }
    };
    
    wsClient.onClose = () => {
      setIsConnected(false);
      setConnectionStatus('disconnected');
      console.log('Real-time metrics disconnected');
    };
    
    wsClient.onError = (error) => {
      console.error('WebSocket error:', error);
      setConnectionStatus('disconnected');
    };
    
    wsClient.connect();
    
    return () => {
      if (wsRef.current) {
        wsRef.current.disconnect();
      }
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, []);
  
  // Process metric updates
  const processMetricUpdate = (update: any) => {
    setMetrics(prevMetrics => {
      const updatedMetrics = [...prevMetrics];
      
      update.metrics.forEach((metricUpdate: any) => {
        const existingIndex = updatedMetrics.findIndex(m => m.id === metricUpdate.id);
        
        const newMetric: RealTimeMetric = {
          id: metricUpdate.id,
          name: metricUpdate.name || metricUpdate.id,
          value: metricUpdate.value,
          unit: metricUpdate.unit || '',
          trend: calculateTrend(metricUpdate.value, metricUpdate.previousValue),
          change: metricUpdate.value - (metricUpdate.previousValue || metricUpdate.value),
          timestamp: metricUpdate.timestamp || Date.now(),
          color: getMetricColor(metricUpdate.id, metricUpdate.value)
        };
        
        if (existingIndex >= 0) {
          updatedMetrics[existingIndex] = newMetric;
        } else {
          updatedMetrics.push(newMetric);
        }
        
        // Update history
        setHistory(prev => {
          const metricHistory = prev[metricUpdate.id] || [];
          const updatedHistory = [...metricHistory, metricUpdate.value];
          
          // Keep only maxHistory items
          if (updatedHistory.length > maxHistory) {
            updatedHistory.shift();
          }
          
          return {
            ...prev,
            [metricUpdate.id]: updatedHistory
          };
        });
      });
      
      return updatedMetrics;
    });
  };
  
  // Calculate trend direction
  const calculateTrend = (current: number, previous?: number): 'up' | 'down' | 'stable' => {
    if (previous === undefined || previous === null) return 'stable';
    
    const threshold = 0.001; // Small threshold to avoid noise
    
    if (current > previous + threshold) return 'up';
    if (current < previous - threshold) return 'down';
    return 'stable';
  };
  
  // Get color based on metric value
  const getMetricColor = (id: string, value: number): string => {
    // Define thresholds for different metrics
    const thresholds: Record<string, { low: number; medium: number; high: number }> = {
      'cpu.usage': { low: 50, medium: 80, high: 90 },
      'memory.usage': { low: 60, medium: 85, high: 95 },
      'network.latency': { low: 50, medium: 100, high: 200 },
      'quantum.coherence': { low: 1000, medium: 500, high: 100 },
      'entanglement.rate': { low: 10, medium: 50, high: 100 }
    };
    
    const threshold = thresholds[id] || { low: 50, medium: 80, high: 90 };
    
    if (value >= threshold.high) return '#ef4444'; // Red
    if (value >= threshold.medium) return '#f59e0b'; // Yellow
    if (value >= threshold.low) return '#3b82f6'; // Blue
    return '#10b981'; // Green
  };
  
  // Handle manual refresh
  const handleRefresh = () => {
    if (wsRef.current && isConnected) {
      wsRef.current.send(JSON.stringify({ type: 'request_update' }));
    }
  };
  
  // Toggle auto-update
  const [autoUpdate, setAutoUpdate] = useState<boolean>(true);
  
  // Render connection status
  const renderConnectionStatus = () => {
    const statusColors = {
      connecting: '#f59e0b',
      connected: '#10b981',
      disconnected: '#ef4444'
    };
    
    return (
      <div className="connection-status">
        <div 
          className="status-indicator"
          style={{ backgroundColor: statusColors[connectionStatus] }}
        ></div>
        <span className="status-text">
          {connectionStatus.toUpperCase()}
        </span>
        {!isConnected && (
          <button 
            className="reconnect-btn"
            onClick={() => wsRef.current?.connect()}
          >
            Reconnect
          </button>
        )}
      </div>
    );
  };
  
  // Group metrics by category
  const groupedMetrics = metrics.reduce((groups, metric) => {
    const category = metric.id.split('.')[0] || 'other';
    if (!groups[category]) {
      groups[category] = [];
    }
    groups[category].push(metric);
    return groups;
  }, {} as Record<string, RealTimeMetric[]>);
  
  return (
    <div className="real-time-metrics">
      {/* Header */}
      <div className="metrics-header">
        <h3 className="metrics-title">
          Real-Time Metrics
          <span className="metrics-count">({metrics.length})</span>
        </h3>
        
        <div className="metrics-controls">
          {renderConnectionStatus()}
          
          <div className="auto-update-toggle">
            <label>
              <input
                type="checkbox"
                checked={autoUpdate}
                onChange={(e) => setAutoUpdate(e.target.checked)}
              />
              Auto Update
            </label>
          </div>
          
          <button 
            className="refresh-btn"
            onClick={handleRefresh}
            disabled={!isConnected}
          >
            ↻ Refresh
          </button>
          
          <div className="update-info">
            <span className="update-rate">
              {updateInterval}ms
            </span>
            <span className="history-size">
              {maxHistory} history
            </span>
          </div>
        </div>
      </div>
      
      {/* Metrics Grid */}
      <div className="metrics-grid-container">
        {Object.entries(groupedMetrics).map(([category, categoryMetrics]) => (
          <div key={category} className="metric-category">
            <h4 className="category-title">
              {category.toUpperCase()}
            </h4>
            
            <div className="category-metrics">
              {categoryMetrics.map(metric => (
                <MetricCard
                  key={metric.id}
                  metric={metric}
                  history={history[metric.id] || []}
                  showChart={showCharts}
                  maxHistory={maxHistory}
                />
              ))}
            </div>
          </div>
        ))}
      </div>
      
      {/* Quantum Metrics Stream Visualization */}
      {showCharts && (
        <div className="stream-visualization">
          <QuantumMetricsStream
            metrics={metrics}
            history={history}
            updateInterval={updateInterval}
            maxHistory={maxHistory}
            showAnimations={true}
          />
        </div>
      )}
      
      {/* Footer Stats */}
      <div className="metrics-footer">
        <div className="stats-summary">
          <div className="stat-item">
            <span className="stat-label">Total Metrics:</span>
            <span className="stat-value">{metrics.length}</span>
          </div>
          <div className="stat-item">
            <span className="stat-label">Last Update:</span>
            <span className="stat-value">
              {metrics.length > 0 
                ? new Date(Math.max(...metrics.map(m => m.timestamp))).toLocaleTimeString()
                : 'Never'
              }
            </span>
          </div>
          <div className="stat-item">
            <span className="stat-label">Active Categories:</span>
            <span className="stat-value">{Object.keys(groupedMetrics).length}</span>
          </div>
          <div className="stat-item">
            <span className="stat-label">WebSocket:</span>
            <span className="stat-value">
              {isConnected ? 'Connected' : 'Disconnected'}
            </span>
          </div>
        </div>
        
        <div className="data-actions">
          <button 
            className="action-btn"
            onClick={() => {
              const dataStr = JSON.stringify({ metrics, history }, null, 2);
              const dataUri = 'data:application/json;charset=utf-8,' + encodeURIComponent(dataStr);
              const link = document.createElement('a');
              link.setAttribute('href', dataUri);
              link.setAttribute('download', `quantum-metrics-${Date.now()}.json`);
              link.click();
            }}
          >
            Export Data
          </button>
          
          <button 
            className="action-btn"
            onClick={() => setHistory({})}
          >
            Clear History
          </button>
        </div>
      </div>
    </div>
  );
};

// Metric Card Component
export const MetricCard: React.FC<{
  metric: RealTimeMetric;
  history: number[];
  showChart?: boolean;
  maxHistory?: number;
}> = ({ metric, history, showChart = true, maxHistory = 100 }) => {
  const [expanded, setExpanded] = useState<boolean>(false);
  
  // Calculate statistics
  const stats = {
    min: history.length > 0 ? Math.min(...history) : metric.value,
    max: history.length > 0 ? Math.max(...history) : metric.value,
    avg: history.length > 0 ? history.reduce((a, b) => a + b, 0) / history.length : metric.value,
    std: history.length > 1 
      ? Math.sqrt(
          history.reduce((sq, n) => sq + Math.pow(n - stats.avg, 2), 0) / (history.length - 1)
        )
      : 0
  };
  
  // Format value with unit
  const formatValue = (value: number): string => {
    if (metric.unit === '%') return `${value.toFixed(1)}%`;
    if (metric.unit === 'ms') return `${value.toFixed(2)}ms`;
    if (metric.unit === 'MB') return `${(value / 1024).toFixed(2)} GB`;
    if (metric.unit === 'qubits') return Math.round(value).toLocaleString();
    return value.toLocaleString();
  };
  
  // Get trend icon
  const getTrendIcon = (trend: string): string => {
    switch (trend) {
      case 'up': return '↑';
      case 'down': return '↓';
      default: return '→';
    }
  };
  
  // Render mini chart
  const renderMiniChart = () => {
    if (history.length < 2) return null;
    
    const maxValue = Math.max(...history);
    const minValue = Math.min(...history);
    const range = maxValue - minValue || 1;
    
    return (
      <div className="mini-chart">
        <svg width="100%" height="40">
          <polyline
            fill="none"
            stroke={metric.color}
            strokeWidth="2"
            points={history.map((value, index) => 
              `${(index / (history.length - 1)) * 100},${40 - ((value - minValue) / range) * 40}`
            ).join(' ')}
          />
        </svg>
      </div>
    );
  };
  
  return (
    <div 
      className={`metric-card ${expanded ? 'expanded' : ''}`}
      style={{ borderLeftColor: metric.color }}
      onClick={() => setExpanded(!expanded)}
    >
      <div className="metric-card-header">
        <div className="metric-name">{metric.name}</div>
        <div className="metric-trend">
          <span className={`trend-icon trend-${metric.trend}`}>
            {getTrendIcon(metric.trend)}
          </span>
          <span className="trend-change">
            {metric.change >= 0 ? '+' : ''}{formatValue(metric.change)}
          </span>
        </div>
      </div>
      
      <div className="metric-card-body">
        <div className="metric-value-display">
          <span className="value">{formatValue(metric.value)}</span>
          <span className="unit">{metric.unit}</span>
        </div>
        
        {showChart && renderMiniChart()}
        
        {expanded && (
          <div className="metric-details">
            <div className="detail-grid">
              <div className="detail-item">
                <span className="detail-label">Min:</span>
                <span className="detail-value">{formatValue(stats.min)}</span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Max:</span>
                <span className="detail-value">{formatValue(stats.max)}</span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Avg:</span>
                <span className="detail-value">{formatValue(stats.avg)}</span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Std Dev:</span>
                <span className="detail-value">{stats.std.toFixed(2)}</span>
              </div>
            </div>
            
            <div className="history-stats">
              <div className="history-length">
                History: {history.length} samples
              </div>
              <div className="update-time">
                Updated: {new Date(metric.timestamp).toLocaleTimeString()}
              </div>
            </div>
          </div>
        )}
      </div>
      
      <div className="metric-card-footer">
        <div className="metric-id">{metric.id}</div>
        <div className="metric-actions">
          <button 
            className="action-btn"
            onClick={(e) => {
              e.stopPropagation();
              // Custom action for this metric
            }}
          >
            ⚙
          </button>
        </div>
      </div>
    </div>
  );
};

// Quantum Metrics Stream Visualization
export const QuantumMetricsStream: React.FC<{
  metrics: RealTimeMetric[];
  history: Record<string, number[]>;
  updateInterval: number;
  maxHistory: number;
  showAnimations: boolean;
}> = ({ metrics, history, updateInterval, maxHistory, showAnimations }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationRef = useRef<number | null>(null);
  
  useEffect(() => {
    if (!canvasRef.current || !showAnimations) return;
    
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    
    // Set canvas dimensions
    canvas.width = canvas.offsetWidth;
    canvas.height = canvas.offsetHeight;
    
    const width = canvas.width;
    const height = canvas.height;
    
    // Animation loop
    const animate = () => {
      ctx.clearRect(0, 0, width, height);
      
      // Draw quantum field background
      drawQuantumField(ctx, width, height);
      
      // Draw metric streams
      metrics.forEach((metric, index) => {
        const x = (index / metrics.length) * width;
        const y = height / 2;
        
        // Draw metric stream
        drawMetricStream(ctx, metric, history[metric.id] || [], x, y);
        
        // Draw metric particle
        drawMetricParticle(ctx, metric, x, y);
      });
      
      // Draw entanglement connections
      drawEntanglementConnections(ctx, metrics, width, height);
      
      animationRef.current = requestAnimationFrame(animate);
    };
    
    animationRef.current = requestAnimationFrame(animate);
    
    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [metrics, history, showAnimations]);
  
  const drawQuantumField = (ctx: CanvasRenderingContext2D, width: number, height: number) => {
    // Create gradient background
    const gradient = ctx.createLinearGradient(0, 0, width, height);
    gradient.addColorStop(0, 'rgba(59, 130, 246, 0.1)');
    gradient.addColorStop(0.5, 'rgba(139, 92, 246, 0.05)');
    gradient.addColorStop(1, 'rgba(16, 185, 129, 0.1)');
    
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, width, height);
    
    // Draw quantum grid
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.05)';
    ctx.lineWidth = 0.5;
    
    // Vertical lines
    for (let x = 0; x < width; x += 50) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
      ctx.stroke();
    }
    
    // Horizontal lines
    for (let y = 0; y < height; y += 50) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    }
  };
  
  const drawMetricStream = (
    ctx: CanvasRenderingContext2D, 
    metric: RealTimeMetric, 
    history: number[], 
    x: number, 
    y: number
  ) => {
    if (history.length < 2) return;
    
    const time = Date.now() / 1000;
    const amplitude = 20;
    
    ctx.beginPath();
    ctx.strokeStyle = metric.color;
    ctx.lineWidth = 2;
    ctx.lineCap = 'round';
    
    // Create wave pattern
    for (let i = 0; i < 100; i++) {
      const waveX = x + i * 2;
      const waveY = y + Math.sin(time + i * 0.1) * amplitude * (metric.value / 100);
      
      if (i === 0) {
        ctx.moveTo(waveX, waveY);
      } else {
        ctx.lineTo(waveX, waveY);
      }
    }
    
    ctx.stroke();
  };
  
  const drawMetricParticle = (
    ctx: CanvasRenderingContext2D, 
    metric: RealTimeMetric, 
    x: number, 
    y: number
  ) => {
    const time = Date.now() / 1000;
    const radius = 5 + metric.value / 20;
    
    // Create glow effect
    const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius * 2);
    gradient.addColorStop(0, metric.color);
    gradient.addColorStop(1, 'transparent');
    
    ctx.beginPath();
    ctx.arc(x, y, radius * 2, 0, Math.PI * 2);
    ctx.fillStyle = gradient;
    ctx.fill();
    
    // Draw particle core
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fillStyle = metric.color;
    ctx.fill();
    
    // Draw particle trail
    ctx.beginPath();
    ctx.moveTo(x - radius * 3, y);
    ctx.lineTo(x - radius, y);
    ctx.strokeStyle = metric.color;
    ctx.lineWidth = 1;
    ctx.stroke();
  };
  
  const drawEntanglementConnections = (
    ctx: CanvasRenderingContext2D, 
    metrics: RealTimeMetric[], 
    width: number, 
    height: number
  ) => {
    // Draw connections between related metrics
    metrics.forEach((metricA, i) => {
      metrics.forEach((metricB, j) => {
        if (i >= j) return;
        
        // Check if metrics are related (same category or high correlation)
        const categoryA = metricA.id.split('.')[0];
        const categoryB = metricB.id.split('.')[0];
        
        if (categoryA === categoryB) {
          const x1 = (i / metrics.length) * width;
          const y1 = height / 2;
          const x2 = (j / metrics.length) * width;
          const y2 = height / 2;
          
          // Draw entanglement line
          ctx.beginPath();
          ctx.moveTo(x1, y1);
          ctx.lineTo(x2, y2);
          ctx.strokeStyle = `rgba(139, 92, 246, ${0.2 + Math.abs(metricA.value - metricB.value) / 100})`;
          ctx.lineWidth = 1;
          ctx.stroke();
          
          // Draw entanglement particles
          const time = Date.now() / 1000;
          const particleCount = 3;
          
          for (let p = 0; p < particleCount; p++) {
            const t = (time * 0.5 + p / particleCount) % 1;
            const px = x1 + (x2 - x1) * t;
            const py = y1 + (y2 - y1) * t + Math.sin(time + p) * 5;
            
            ctx.beginPath();
            ctx.arc(px, py, 2, 0, Math.PI * 2);
            ctx.fillStyle = '#8b5cf6';
            ctx.fill();
          }
        }
      });
    });
  };
  
  return (
    <div className="quantum-metrics-stream">
      <canvas
        ref={canvasRef}
        className="stream-canvas"
        style={{
          width: '100%',
          height: '200px',
          background: 'transparent'
        }}
      />
    </div>
  );
};