import React, { useState, useEffect } from 'react';
import { QuantumThreadManager } from '@quantum-hooks/threads';
import { ThreadVisualization } from './ThreadVisualization';

interface ThreadControl {
  id: string;
  name: string;
  type: 'quantum' | 'ai' | 'blockchain' | 'spatial' | 'app';
  status: 'running' | 'paused' | 'stopped' | 'error' | 'initializing';
  cpuUsage: number;
  memoryUsage: number;
  quantumBits?: number;
  priority: 'high' | 'medium' | 'low';
  dependencies: string[];
  config: any;
}

interface ThreadControlPanelProps {
  threads: Record<string, any>;
  selectedThread: string;
  onThreadSelect: (threadId: string) => void;
  onThreadControl: (threadId: string, action: string, params?: any) => void;
  showVisualization?: boolean;
}

export const ThreadControlPanel: React.FC<ThreadControlPanelProps> = ({
  threads,
  selectedThread,
  onThreadSelect,
  onThreadControl,
  showVisualization = true
}) => {
  const [threadControls, setThreadControls] = useState<Record<string, ThreadControl>>({});
  const [selectedAction, setSelectedAction] = useState<string>('');
  const [actionParams, setActionParams] = useState<Record<string, any>>({});
  const [batchMode, setBatchMode] = useState<boolean>(false);
  const [selectedThreads, setSelectedThreads] = useState<Set<string>>(new Set());
  const [showConfigEditor, setShowConfigEditor] = useState<boolean>(false);
  const [configEditorValue, setConfigEditorValue] = useState<string>('');
  
  const threadManager = new QuantumThreadManager();
  
  // Initialize thread controls from thread metrics
  useEffect(() => {
    const controls: Record<string, ThreadControl> = {};
    
    Object.entries(threads).forEach(([id, thread]) => {
      controls[id] = {
        id,
        name: thread.name,
        type: getThreadType(id),
        status: mapStatus(thread.status),
        cpuUsage: thread.cpuUsage,
        memoryUsage: thread.memoryUsage,
        quantumBits: thread.quantumBits,
        priority: calculatePriority(thread),
        dependencies: getDependencies(id),
        config: getThreadConfig(id)
      };
    });
    
    setThreadControls(controls);
  }, [threads]);
  
  const getThreadType = (id: string): ThreadControl['type'] => {
    if (id.includes('quantum')) return 'quantum';
    if (id.includes('ai')) return 'ai';
    if (id.includes('blockchain')) return 'blockchain';
    if (id.includes('spatial')) return 'spatial';
    return 'app';
  };
  
  const mapStatus = (status: string): ThreadControl['status'] => {
    const mapping: Record<string, ThreadControl['status']> = {
      'active': 'running',
      'idle': 'running',
      'entangled': 'running',
      'paused': 'paused',
      'error': 'error'
    };
    return mapping[status] || 'stopped';
  };
  
  const calculatePriority = (thread: any): ThreadControl['priority'] => {
    if (thread.cpuUsage > 80 || thread.errors?.length > 0) return 'high';
    if (thread.cpuUsage > 50) return 'medium';
    return 'low';
  };
  
  const getDependencies = (threadId: string): string[] => {
    const dependencies: Record<string, string[]> = {
      'quantum': [],
      'ai': ['quantum'],
      'blockchain': ['quantum', 'ai'],
      'spatial': ['quantum', 'ai'],
      'app': ['quantum', 'ai', 'blockchain', 'spatial']
    };
    
    const type = getThreadType(threadId);
    return dependencies[type] || [];
  };
  
  const getThreadConfig = (threadId: string): any => {
    // This would fetch actual config from the thread manager
    return {
      quantumBits: 2048,
      entanglementLimit: 100,
      coherenceTime: 1000,
      autoRecover: true,
      monitoringEnabled: true
    };
  };
  
  // Handle thread selection
  const handleThreadSelect = (threadId: string) => {
    if (batchMode) {
      const newSelected = new Set(selectedThreads);
      if (newSelected.has(threadId)) {
        newSelected.delete(threadId);
      } else {
        newSelected.add(threadId);
      }
      setSelectedThreads(newSelected);
    } else {
      onThreadSelect(threadId);
    }
  };
  
  // Handle thread action
  const handleThreadAction = (action: string, params?: any) => {
    if (batchMode && selectedThreads.size > 0) {
      // Apply action to all selected threads
      selectedThreads.forEach(threadId => {
        onThreadControl(threadId, action, params);
      });
    } else {
      // Apply action to selected thread
      onThreadControl(selectedThread, action, params);
    }
    
    setSelectedAction('');
    setActionParams({});
  };
  
  // Get available actions for a thread
  const getAvailableActions = (thread: ThreadControl): string[] => {
    const baseActions = ['start', 'stop', 'pause', 'resume', 'restart'];
    const quantumActions = ['entangle', 'measure', 'superposition'];
    const adminActions = ['config', 'debug', 'profile', 'dump_state'];
    
    let actions = [...baseActions];
    
    if (thread.type === 'quantum') {
      actions = [...actions, ...quantumActions];
    }
    
    if (thread.priority === 'high') {
      actions = [...actions, ...adminActions];
    }
    
    // Remove inappropriate actions based on current status
    if (thread.status === 'running') {
      actions = actions.filter(a => a !== 'start' && a !== 'resume');
    }
    if (thread.status === 'paused') {
      actions = actions.filter(a => a !== 'pause');
    }
    if (thread.status === 'stopped') {
      actions = actions.filter(a => a !== 'stop' && a !== 'pause' && a !== 'resume');
    }
    
    return actions;
  };
  
  // Render thread card
  const renderThreadCard = (thread: ThreadControl) => {
    const isSelected = batchMode 
      ? selectedThreads.has(thread.id)
      : selectedThread === thread.id;
    
    const statusColor = getStatusColor(thread.status);
    const priorityColor = getPriorityColor(thread.priority);
    
    return (
      <div 
        key={thread.id}
        className={`thread-card ${isSelected ? 'selected' : ''}`}
        onClick={() => handleThreadSelect(thread.id)}
      >
        <div className="thread-card-header">
          <div className="thread-info">
            <h4 className="thread-name">{thread.name}</h4>
            <span className="thread-type">{thread.type}</span>
          </div>
          
          <div className="thread-status">
            <span 
              className="status-dot"
              style={{ backgroundColor: statusColor }}
              title={thread.status}
            ></span>
            <span className="priority-badge" style={{ backgroundColor: priorityColor }}>
              {thread.priority}
            </span>
          </div>
        </div>
        
        <div className="thread-card-body">
          <div className="thread-metrics">
            <div className="metric">
              <span className="metric-label">CPU:</span>
              <span className="metric-value">{thread.cpuUsage}%</span>
              <div className="metric-bar">
                <div 
                  className="bar-fill"
                  style={{ 
                    width: `${thread.cpuUsage}%`,
                    backgroundColor: thread.cpuUsage > 80 ? '#ef4444' : '#3b82f6'
                  }}
                ></div>
              </div>
            </div>
            
            <div className="metric">
              <span className="metric-label">Memory:</span>
              <span className="metric-value">{thread.memoryUsage} MB</span>
              <div className="metric-bar">
                <div 
                  className="bar-fill"
                  style={{ 
                    width: `${Math.min(thread.memoryUsage / 100, 1) * 100}%`,
                    backgroundColor: thread.memoryUsage > 80 ? '#ef4444' : '#10b981'
                  }}
                ></div>
              </div>
            </div>
            
            {thread.quantumBits !== undefined && (
              <div className="metric">
                <span className="metric-label">Qubits:</span>
                <span className="metric-value">{thread.quantumBits}</span>
                <div className="quantum-indicator">
                  <span className="quantum-pulse"></span>
                </div>
              </div>
            )}
          </div>
          
          {thread.dependencies.length > 0 && (
            <div className="thread-dependencies">
              <span className="deps-label">Depends on:</span>
              <div className="deps-list">
                {thread.dependencies.map(dep => (
                  <span key={dep} className="dep-tag">
                    {dep}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
        
        <div className="thread-card-footer">
          <div className="thread-actions">
            {getAvailableActions(thread).slice(0, 3).map(action => (
              <button
                key={action}
                className="action-btn small"
                onClick={(e) => {
                  e.stopPropagation();
                  handleThreadAction(action);
                }}
                title={action}
              >
                {getActionIcon(action)}
              </button>
            ))}
            
            {getAvailableActions(thread).length > 3 && (
              <button
                className="action-btn small more"
                onClick={(e) => {
                  e.stopPropagation();
                  setSelectedAction('more');
                  // Show more actions menu
                }}
                title="More actions"
              >
                ⋮
              </button>
            )}
          </div>
        </div>
      </div>
    );
  };
  
  const getStatusColor = (status: ThreadControl['status']): string => {
    const colors = {
      'running': '#10b981',
      'paused': '#f59e0b',
      'stopped': '#6b7280',
      'error': '#ef4444',
      'initializing': '#3b82f6'
    };
    return colors[status];
  };
  
  const getPriorityColor = (priority: ThreadControl['priority']): string => {
    const colors = {
      'high': '#ef4444',
      'medium': '#f59e0b',
      'low': '#10b981'
    };
    return colors[priority];
  };
  
  const getActionIcon = (action: string): string => {
    const icons: Record<string, string> = {
      'start': '▶',
      'stop': '⏹',
      'pause': '⏸',
      'resume': '▶',
      'restart': '↻',
      'entangle': '⚛',
      'measure': '📏',
      'superposition': '∞',
      'config': '⚙',
      'debug': '🐛',
      'profile': '📊',
      'dump_state': '💾'
    };
    return icons[action] || '?';
  };
  
  // Render action parameters form
  const renderActionParams = () => {
    if (!selectedAction) return null;
    
    const paramConfigs: Record<string, any> = {
      'entangle': {
        targetThread: {
          type: 'select',
          options: Object.keys(threadControls).filter(id => id !== selectedThread),
          required: true
        },
        entanglementType: {
          type: 'select',
          options: ['bell', 'ghz', 'cluster'],
          default: 'bell'
        },
        strength: {
          type: 'range',
          min: 0.1,
          max: 1,
          step: 0.1,
          default: 0.8
        }
      },
      'config': {
        config: {
          type: 'json',
          default: JSON.stringify(threadControls[selectedThread]?.config, null, 2)
        }
      }
    };
    
    const config = paramConfigs[selectedAction];
    if (!config) return null;
    
    return (
      <div className="action-params">
        <h4>Parameters for {selectedAction}</h4>
        <form onSubmit={(e) => {
          e.preventDefault();
          handleThreadAction(selectedAction, actionParams);
        }}>
          {Object.entries(config).map(([key, param]) => (
            <div key={key} className="param-field">
              <label>{key}:</label>
              {renderParamInput(key, param)}
            </div>
          ))}
          <div className="param-actions">
            <button type="submit" className="action-btn primary">
              Execute
            </button>
            <button 
              type="button" 
              className="action-btn"
              onClick={() => setSelectedAction('')}
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    );
  };
  
  const renderParamInput = (key: string, param: any) => {
    const value = actionParams[key] !== undefined ? actionParams[key] : param.default;
    
    switch (param.type) {
      case 'select':
        return (
          <select
            value={value}
            onChange={(e) => setActionParams(prev => ({ ...prev, [key]: e.target.value }))}
          >
            {param.options.map((opt: string) => (
              <option key={opt} value={opt}>{opt}</option>
            ))}
          </select>
        );
      
      case 'range':
        return (
          <div className="range-input">
            <input
              type="range"
              min={param.min}
              max={param.max}
              step={param.step}
              value={value}
              onChange={(e) => setActionParams(prev => ({ ...prev, [key]: parseFloat(e.target.value) }))}
            />
            <span className="range-value">{value}</span>
          </div>
        );
      
      case 'json':
        return (
          <textarea
            value={value}
            onChange={(e) => setActionParams(prev => ({ ...prev, [key]: e.target.value }))}
            rows={10}
            spellCheck={false}
          />
        );
      
      default:
        return (
          <input
            type="text"
            value={value}
            onChange={(e) => setActionParams(prev => ({ ...prev, [key]: e.target.value }))}
          />
        );
    }
  };
  
  // Bulk actions
  const bulkActions = [
    { id: 'start_all', label: 'Start All', icon: '▶' },
    { id: 'stop_all', label: 'Stop All', icon: '⏹' },
    { id: 'restart_all', label: 'Restart All', icon: '↻' },
    { id: 'pause_all', label: 'Pause All', icon: '⏸' },
    { id: 'entangle_selected', label: 'Entangle Selected', icon: '⚛' },
    { id: 'create_group', label: 'Create Group', icon: '📁' }
  ];
  
  const handleBulkAction = (actionId: string) => {
    switch (actionId) {
      case 'start_all':
        Object.keys(threadControls).forEach(id => {
          if (threadControls[id].status !== 'running') {
            onThreadControl(id, 'start');
          }
        });
        break;
      
      case 'stop_all':
        Object.keys(threadControls).forEach(id => {
          if (threadControls[id].status === 'running') {
            onThreadControl(id, 'stop');
          }
        });
        break;
      
      case 'entangle_selected':
        if (selectedThreads.size >= 2) {
          const threadsArray = Array.from(selectedThreads);
          // Create entanglement between all selected threads
          threadsArray.forEach((threadId, index) => {
            if (index < threadsArray.length - 1) {
              onThreadControl(threadId, 'entangle', { targetThread: threadsArray[index + 1] });
            }
          });
        }
        break;
    }
  };
  
  return (
    <div className="thread-control-panel">
      {/* Header */}
      <div className="panel-header">
        <h3 className="panel-title">
          Thread Control Panel
          <span className="thread-count">({Object.keys(threadControls).length})</span>
        </h3>
        
        <div className="panel-controls">
          <div className="mode-toggle">
            <label className="toggle-switch">
              <input
                type="checkbox"
                checked={batchMode}
                onChange={(e) => {
                  setBatchMode(e.target.checked);
                  if (!e.target.checked) {
                    setSelectedThreads(new Set());
                  }
                }}
              />
              <span className="toggle-slider"></span>
              <span className="toggle-label">
                {batchMode ? 'Batch Mode' : 'Single Mode'}
              </span>
            </label>
          </div>
          
          {batchMode && (
            <div className="batch-info">
              <span className="selected-count">
                {selectedThreads.size} selected
              </span>
              <button
                className="action-btn small"
                onClick={() => setSelectedThreads(new Set())}
              >
                Clear
              </button>
            </div>
          )}
        </div>
      </div>
      
      {/* Bulk Actions */}
      <div className="bulk-actions-panel">
        <div className="bulk-actions-list">
          {bulkActions.map(action => (
            <button
              key={action.id}
              className="bulk-action-btn"
              onClick={() => handleBulkAction(action.id)}
              disabled={action.id.includes('selected') && selectedThreads.size < 2}
              title={action.label}
            >
              <span className="action-icon">{action.icon}</span>
              <span className="action-label">{action.label}</span>
            </button>
          ))}
        </div>
      </div>
      
      {/* Thread Visualization */}
      {showVisualization && (
        <div className="thread-visualization-section">
          <ThreadVisualization
            threads={threadControls}
            selectedThreads={batchMode ? selectedThreads : new Set([selectedThread])}
            onThreadSelect={handleThreadSelect}
            showDependencies={true}
            showMetrics={true}
          />
        </div>
      )}
      
      {/* Thread Grid */}
      <div className="thread-grid">
        {Object.values(threadControls).map(thread => renderThreadCard(thread))}
      </div>
      
      {/* Action Parameters Panel */}
      {selectedAction && renderActionParams()}
      
      {/* Thread Configuration Editor */}
      {showConfigEditor && (
        <div className="config-editor-modal">
          <div className="modal-header">
            <h4>Edit Thread Configuration</h4>
            <button 
              className="close-modal"
              onClick={() => setShowConfigEditor(false)}
            >
              ×
            </button>
          </div>
          <div className="modal-content">
            <textarea
              value={configEditorValue}
              onChange={(e) => setConfigEditorValue(e.target.value)}
              className="config-editor"
              spellCheck={false}
            />
            <div className="modal-actions">
              <button
                className="action-btn primary"
                onClick={() => {
                  try {
                    const config = JSON.parse(configEditorValue);
                    onThreadControl(selectedThread, 'update_config', config);
                    setShowConfigEditor(false);
                  } catch (error) {
                    alert('Invalid JSON configuration');
                  }
                }}
              >
                Save Configuration
              </button>
              <button
                className="action-btn"
                onClick={() => setShowConfigEditor(false)}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
      
      {/* Footer */}
      <div className="panel-footer">
        <div className="footer-stats">
          <div className="stat-item">
            <span className="stat-label">Running:</span>
            <span className="stat-value">
              {Object.values(threadControls).filter(t => t.status === 'running').length}
            </span>
          </div>
          <div className="stat-item">
            <span className="stat-label">Total CPU:</span>
            <span className="stat-value">
              {Object.values(threadControls).reduce((sum, t) => sum + t.cpuUsage, 0)}%
            </span>
          </div>
          <div className="stat-item">
            <span className="stat-label">Total Memory:</span>
            <span className="stat-value">
              {Object.values(threadControls).reduce((sum, t) => sum + t.memoryUsage, 0)} MB
            </span>
          </div>
          <div className="stat-item">
            <span className="stat-label">Total Qubits:</span>
            <span className="stat-value">
              {Object.values(threadControls).reduce((sum, t) => sum + (t.quantumBits || 0), 0)}
            </span>
          </div>
        </div>
        
        <div className="footer-actions">
          <button
            className="action-btn"
            onClick={() => {
              const config = threadControls[selectedThread]?.config;
              if (config) {
                setConfigEditorValue(JSON.stringify(config, null, 2));
                setShowConfigEditor(true);
              }
            }}
            disabled={!selectedThread}
          >
            Edit Config
          </button>
          
          <button
            className="action-btn"
            onClick={() => {
              const allConfigs = Object.fromEntries(
                Object.entries(threadControls).map(([id, thread]) => [id, thread.config])
              );
              const dataStr = JSON.stringify(allConfigs, null, 2);
              const dataUri = 'data:application/json;charset=utf-8,' + encodeURIComponent(dataStr);
              const link = document.createElement('a');
              link.setAttribute('href', dataUri);
              link.setAttribute('download', `thread-configs-${Date.now()}.json`);
              link.click();
            }}
          >
            Export All Configs
          </button>
        </div>
      </div>
    </div>
  );
};

// Thread Visualization Component
export const ThreadVisualization: React.FC<{
  threads: Record<string, ThreadControl>;
  selectedThreads: Set<string>;
  onThreadSelect: (threadId: string) => void;
  showDependencies: boolean;
  showMetrics: boolean;
}> = ({ threads, selectedThreads, onThreadSelect, showDependencies, showMetrics }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [layout, setLayout] = useState<'force' | 'radial' | 'hierarchical'>('force');
  const [showLabels, setShowLabels] = useState<boolean>(true);
  
  useEffect(() => {
    if (!canvasRef.current) return;
    
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    
    // Set canvas dimensions
    canvas.width = canvas.offsetWidth;
    canvas.height = canvas.offsetHeight;
    
    const width = canvas.width;
    const height = canvas.height;
    
    // Clear canvas
    ctx.clearRect(0, 0, width, height);
    
    // Calculate node positions based on layout
    const nodes = Object.values(threads).map((thread, index) => {
      let x, y;
      
      switch (layout) {
        case 'radial':
          const angle = (index / Object.keys(threads).length) * Math.PI * 2;
          const radius = Math.min(width, height) * 0.4;
          x = width / 2 + Math.cos(angle) * radius;
          y = height / 2 + Math.sin(angle) * radius;
          break;
        
        case 'hierarchical':
          const cols = Math.ceil(Math.sqrt(Object.keys(threads).length));
          const rows = Math.ceil(Object.keys(threads).length / cols);
          const cellWidth = width / cols;
          const cellHeight = height / rows;
          x = (index % cols) * cellWidth + cellWidth / 2;
          y = Math.floor(index / cols) * cellHeight + cellHeight / 2;
          break;
        
        case 'force':
        default:
          // Simple force-directed layout
          x = width / 2 + Math.cos(index * 0.5) * (width * 0.4);
          y = height / 2 + Math.sin(index * 0.5) * (height * 0.4);
          break;
      }
      
      return {
        ...thread,
        x,
        y,
        radius: 20 + (thread.cpuUsage / 10)
      };
    });
    
    // Draw dependency edges
    if (showDependencies) {
      nodes.forEach(node => {
        node.dependencies.forEach(depId => {
          const depNode = nodes.find(n => n.id === depId);
          if (depNode) {
            drawEdge(ctx, node, depNode);
          }
        });
      });
    }
    
    // Draw nodes
    nodes.forEach(node => {
      drawNode(ctx, node, selectedThreads.has(node.id));
    });
    
    // Draw labels
    if (showLabels) {
      nodes.forEach(node => {
        drawLabel(ctx, node);
      });
    }
    
  }, [threads, selectedThreads, layout, showDependencies, showLabels]);
  
  const drawNode = (ctx: CanvasRenderingContext2D, node: any, isSelected: boolean) => {
    const gradient = ctx.createRadialGradient(
      node.x, node.y, 0,
      node.x, node.y, node.radius
    );
    
    // Node color based on type and status
    const colors = {
      quantum: '#8b5cf6',
      ai: '#10b981',
      blockchain: '#f59e0b',
      spatial: '#3b82f6',
      app: '#6b7280'
    };
    
    const baseColor = colors[node.type] || '#6b7280';
    const statusAlpha = node.status === 'running' ? 1 : 0.5;
    
    gradient.addColorStop(0, `${baseColor}${statusAlpha ? 'ff' : '80'}`);
    gradient.addColorStop(1, `${baseColor}${statusAlpha ? '40' : '20'}`);
    
    // Draw node
    ctx.beginPath();
    ctx.arc(node.x, node.y, node.radius, 0, Math.PI * 2);
    ctx.fillStyle = gradient;
    ctx.fill();
    
    // Draw border
    ctx.strokeStyle = isSelected ? '#ffffff' : '#cccccc';
    ctx.lineWidth = isSelected ? 3 : 1;
    ctx.stroke();
    
    // Draw CPU usage indicator
    if (showMetrics) {
      ctx.beginPath();
      ctx.arc(node.x, node.y, node.radius * 0.7, 0, (node.cpuUsage / 100) * Math.PI * 2);
      ctx.strokeStyle = node.cpuUsage > 80 ? '#ef4444' : '#10b981';
      ctx.lineWidth = 3;
      ctx.stroke();
    }
    
    // Draw quantum indicator for quantum threads
    if (node.type === 'quantum' && node.quantumBits) {
      ctx.beginPath();
      ctx.arc(node.x, node.y, 4, 0, Math.PI * 2);
      ctx.fillStyle = '#ffffff';
      ctx.fill();
      
      // Quantum pulse effect
      const time = Date.now() / 1000;
      const pulseRadius = 4 + Math.sin(time * 2) * 2;
      
      ctx.beginPath();
      ctx.arc(node.x, node.y, pulseRadius, 0, Math.PI * 2);
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1;
      ctx.stroke();
    }
  };
  
  const drawEdge = (ctx: CanvasRenderingContext2D, from: any, to: any) => {
    ctx.beginPath();
    ctx.moveTo(from.x, from.y);
    ctx.lineTo(to.x, to.y);
    ctx.strokeStyle = 'rgba(139, 92, 246, 0.3)';
    ctx.lineWidth = 2;
    ctx.stroke();
    
    // Draw arrow head
    const angle = Math.atan2(to.y - from.y, to.x - from.x);
    const arrowLength = 10;
    
    ctx.beginPath();
    ctx.moveTo(to.x, to.y);
    ctx.lineTo(
      to.x - arrowLength * Math.cos(angle - Math.PI / 6),
      to.y - arrowLength * Math.sin(angle - Math.PI / 6)
    );
    ctx.lineTo(
      to.x - arrowLength * Math.cos(angle + Math.PI / 6),
      to.y - arrowLength * Math.sin(angle + Math.PI / 6)
    );
    ctx.closePath();
    ctx.fillStyle = 'rgba(139, 92, 246, 0.5)';
    ctx.fill();
  };
  
  const drawLabel = (ctx: CanvasRenderingContext2D, node: any) => {
    ctx.fillStyle = '#ffffff';
    ctx.font = '12px monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    
    // Draw thread name
    ctx.fillText(node.name, node.x, node.y + node.radius + 15);
    
    // Draw metrics if enabled
    if (showMetrics) {
      ctx.font = '10px monospace';
      ctx.fillText(`${node.cpuUsage}% CPU`, node.x, node.y + node.radius + 30);
    }
  };
  
  return (
    <div className="thread-visualization">
      <div className="visualization-controls">
        <select
          value={layout}
          onChange={(e) => setLayout(e.target.value as any)}
          className="layout-select"
        >
          <option value="force">Force Layout</option>
          <option value="radial">Radial Layout</option>
          <option value="hierarchical">Hierarchical Layout</option>
        </select>
        
        <label className="toggle-label">
          <input
            type="checkbox"
            checked={showDependencies}
            onChange={(e) => setShowDependencies(e.target.checked)}
          />
          Show Dependencies
        </label>
        
        <label className="toggle-label">
          <input
            type="checkbox"
            checked={showLabels}
            onChange={(e) => setShowLabels(e.target.checked)}
          />
          Show Labels
        </label>
        
        <label className="toggle-label">
          <input
            type="checkbox"
            checked={showMetrics}
            onChange={(e) => setShowMetrics(e.target.checked)}
          />
          Show Metrics
        </label>
      </div>
      
      <canvas
        ref={canvasRef}
        className="thread-canvas"
        onClick={(e) => {
          const canvas = canvasRef.current;
          if (!canvas) return;
          
          const rect = canvas.getBoundingClientRect();
          const x = e.clientX - rect.left;
          const y = e.clientY - rect.top;
          
          // Find clicked node
          const nodes = Object.values(threads).map((thread, index) => {
            // This is simplified - in production, you'd track actual node positions
            let nodeX, nodeY;
            
            switch (layout) {
              case 'radial':
                const angle = (index / Object.keys(threads).length) * Math.PI * 2;
                const radius = Math.min(canvas.width, canvas.height) * 0.4;
                nodeX = canvas.width / 2 + Math.cos(angle) * radius;
                nodeY = canvas.height / 2 + Math.sin(angle) * radius;
                break;
              
              default:
                nodeX = canvas.width / 2 + Math.cos(index * 0.5) * (canvas.width * 0.4);
                nodeY = canvas.height / 2 + Math.sin(index * 0.5) * (canvas.height * 0.4);
                break;
            }
            
            return {
              ...thread,
              x: nodeX,
              y: nodeY,
              radius: 20 + (thread.cpuUsage / 10)
            };
          });
          
          const clickedNode = nodes.find(node => {
            const distance = Math.sqrt((x - node.x) ** 2 + (y - node.y) ** 2);
            return distance <= node.radius;
          });
          
          if (clickedNode) {
            onThreadSelect(clickedNode.id);
          }
        }}
        style={{
          width: '100%',
          height: '300px',
          backgroundColor: '#0f172a',
          borderRadius: '8px',
          cursor: 'pointer'
        }}
      />
      
      <div className="visualization-legend">
        <div className="legend-item">
          <div className="legend-color quantum"></div>
          <span>Quantum Thread</span>
        </div>
        <div className="legend-item">
          <div className="legend-color ai"></div>
          <span>AI Thread</span>
        </div>
        <div className="legend-item">
          <div className="legend-color blockchain"></div>
          <span>Blockchain Thread</span>
        </div>
        <div className="legend-item">
          <div className="legend-color spatial"></div>
          <span>Spatial Thread</span>
        </div>
        <div className="legend-item">
          <div className="legend-link dependency"></div>
          <span>Dependency</span>
        </div>
      </div>
    </div>
  );
};