import React, { useEffect, useRef, useState } from 'react';
import * as d3 from 'd3';
import { ForceGraph2D } from 'react-force-graph';
import { QuantumStateSimulator } from '@quantum-hooks/simulation';

interface EntanglementNode {
  id: string;
  name: string;
  type: 'thread' | 'qubit' | 'device' | 'contract';
  state: string;
  amplitude: number;
  phase: number;
  entanglementCount: number;
  color: string;
  size: number;
}

interface EntanglementLink {
  source: string;
  target: string;
  type: 'bell' | 'ghz' | 'cluster' | 'quantum';
  strength: number;
  latency: number;
  color: string;
  width: number;
}

interface EntanglementGraph {
  nodes: EntanglementNode[];
  links: EntanglementLink[];
}

interface EntanglementVizProps {
  graph: EntanglementGraph;
  selectedNode?: string;
  onNodeClick?: (nodeId: string) => void;
  showPhysics?: boolean;
  showAnimations?: boolean;
  width?: number;
  height?: number;
}

export const EntanglementViz: React.FC<EntanglementVizProps> = ({
  graph,
  selectedNode,
  onNodeClick,
  showPhysics = true,
  showAnimations = true,
  width = 800,
  height = 600
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [graphData, setGraphData] = useState<EntanglementGraph>(graph);
  const [hoveredNode, setHoveredNode] = useState<string | null>(null);
  const [simulationRunning, setSimulationRunning] = useState<boolean>(showPhysics);
  const [physicsConfig, setPhysicsConfig] = useState({
    gravity: -100,
    charge: -500,
    linkDistance: 100,
    linkStrength: 0.5
  });
  
  // Initialize quantum state simulator
  const quantumSimulator = new QuantumStateSimulator();
  
  // Update graph data when props change
  useEffect(() => {
    setGraphData(enhanceGraphData(graph));
  }, [graph]);
  
  // Enhance graph data with quantum properties
  const enhanceGraphData = (graph: EntanglementGraph): EntanglementGraph => {
    const enhancedNodes = graph.nodes.map(node => ({
      ...node,
      size: calculateNodeSize(node),
      color: calculateNodeColor(node),
      fx: Math.random() * width,
      fy: Math.random() * height
    }));
    
    const enhancedLinks = graph.links.map(link => ({
      ...link,
      width: calculateLinkWidth(link),
      color: calculateLinkColor(link)
    }));
    
    return { nodes: enhancedNodes, links: enhancedLinks };
  };
  
  const calculateNodeSize = (node: EntanglementNode): number => {
    const baseSize = 20;
    const entanglementBonus = node.entanglementCount * 5;
    const amplitudeBonus = node.amplitude * 10;
    return baseSize + entanglementBonus + amplitudeBonus;
  };
  
  const calculateNodeColor = (node: EntanglementNode): string => {
    const colors = {
      thread: '#6366f1', // Indigo
      qubit: '#10b981',  // Emerald
      device: '#f59e0b', // Amber
      contract: '#8b5cf6' // Violet
    };
    
    let baseColor = colors[node.type] || '#6b7280';
    
    // Adjust brightness based on quantum state
    if (node.state === 'entangled') {
      return quantumSimulator.getEntangledColor(baseColor, node.amplitude);
    } else if (node.state === 'superposition') {
      return quantumSimulator.getSuperpositionColor(baseColor, node.phase);
    }
    
    return baseColor;
  };
  
  const calculateLinkWidth = (link: EntanglementLink): number => {
    return link.strength * 5;
  };
  
  const calculateLinkColor = (link: EntanglementLink): string => {
    const colors = {
      bell: '#ef4444',    // Red
      ghz: '#3b82f6',     // Blue
      cluster: '#10b981', // Green
      quantum: '#8b5cf6'  // Violet
    };
    
    const baseColor = colors[link.type] || '#6b7280';
    
    // Add quantum effects for entangled links
    if (link.strength > 0.8) {
      return quantumSimulator.getQuantumLinkColor(baseColor, link.latency);
    }
    
    return baseColor;
  };
  
  // Handle node click
  const handleNodeClick = (node: any) => {
    if (onNodeClick) {
      onNodeClick(node.id);
    }
  };
  
  // Handle physics toggling
  const togglePhysics = () => {
    setSimulationRunning(!simulationRunning);
  };
  
  // Reset graph layout
  const resetLayout = () => {
    const enhanced = enhanceGraphData(graph);
    setGraphData(enhanced);
  };
  
  // Export graph data
  const exportGraph = () => {
    const dataStr = JSON.stringify(graphData, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,' + encodeURIComponent(dataStr);
    
    const exportFileDefaultName = `quantum-entanglement-${Date.now()}.json`;
    
    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportFileDefaultName);
    linkElement.click();
  };
  
  return (
    <div className="entanglement-viz-container" ref={containerRef}>
      {/* Visualization Controls */}
      <div className="viz-controls">
        <button 
          className={`physics-toggle ${simulationRunning ? 'active' : ''}`}
          onClick={togglePhysics}
        >
          {simulationRunning ? 'Pause Physics' : 'Start Physics'}
        </button>
        <button className="reset-layout" onClick={resetLayout}>
          Reset Layout
        </button>
        <button className="export-graph" onClick={exportGraph}>
          Export Graph
        </button>
        
        <div className="physics-config">
          <label>
            Gravity:
            <input
              type="range"
              min="-500"
              max="0"
              value={physicsConfig.gravity}
              onChange={(e) => setPhysicsConfig(prev => ({ ...prev, gravity: Number(e.target.value) }))}
            />
          </label>
          <label>
            Charge:
            <input
              type="range"
              min="-1000"
              max="-100"
              value={physicsConfig.charge}
              onChange={(e) => setPhysicsConfig(prev => ({ ...prev, charge: Number(e.target.value) }))}
            />
          </label>
        </div>
      </div>
      
      {/* Force Graph Visualization */}
      <div className="graph-container">
        <ForceGraph2D
          graphData={graphData}
          nodeLabel="name"
          nodeColor={(node: any) => node.color}
          nodeRelSize={node => node.size}
          linkColor={(link: any) => link.color}
          linkWidth={(link: any) => link.width}
          linkDirectionalParticles={2}
          linkDirectionalParticleSpeed={0.01}
          linkDirectionalParticleWidth={(link: any) => link.width / 2}
          onNodeClick={handleNodeClick}
          onNodeHover={(node: any) => setHoveredNode(node ? node.id : null)}
          cooldownTicks={simulationRunning ? undefined : 0}
          d3AlphaDecay={simulationRunning ? 0.0228 : 0}
          d3VelocityDecay={0.4}
          d3Force={simulationRunning ? 'charge' : undefined}
          width={width}
          height={height}
        />
        
        {/* Quantum Effects Overlay */}
        {showAnimations && (
          <div className="quantum-effects">
            {graphData.nodes.map(node => (
              node.state === 'superposition' && (
                <div
                  key={`effect-${node.id}`}
                  className="superposition-ring"
                  style={{
                    left: `${node.x}px`,
                    top: `${node.y}px`,
                    width: `${node.size * 3}px`,
                    height: `${node.size * 3}px`,
                    borderColor: node.color
                  }}
                />
              )
            ))}
            
            {graphData.links.map(link => (
              link.type === 'bell' && (
                <div
                  key={`entanglement-${link.source}-${link.target}`}
                  className="bell-pair-glow"
                  style={{
                    stroke: link.color,
                    opacity: link.strength
                  }}
                />
              )
            ))}
          </div>
        )}
      </div>
      
      {/* Node Info Panel */}
      {hoveredNode && (
        <div className="node-info-panel">
          {graphData.nodes
            .filter(node => node.id === hoveredNode)
            .map(node => (
              <div key={node.id} className="node-details">
                <h3>{node.name}</h3>
                <div className="node-properties">
                  <div className="property">
                    <span className="label">Type:</span>
                    <span className="value">{node.type}</span>
                  </div>
                  <div className="property">
                    <span className="label">State:</span>
                    <span className={`value state-${node.state}`}>
                      {node.state.toUpperCase()}
                    </span>
                  </div>
                  <div className="property">
                    <span className="label">Amplitude:</span>
                    <span className="value">{node.amplitude.toFixed(3)}</span>
                  </div>
                  <div className="property">
                    <span className="label">Phase:</span>
                    <span className="value">{node.phase.toFixed(2)}π</span>
                  </div>
                  <div className="property">
                    <span className="label">Entanglements:</span>
                    <span className="value">{node.entanglementCount}</span>
                  </div>
                </div>
                
                <div className="connected-nodes">
                  <h4>Connected To:</h4>
                  {graphData.links
                    .filter(link => link.source === node.id || link.target === node.id)
                    .map(link => {
                      const connectedNodeId = link.source === node.id ? link.target : link.source;
                      const connectedNode = graphData.nodes.find(n => n.id === connectedNodeId);
                      return (
                        <div key={`connection-${connectedNodeId}`} className="connected-node">
                          <span className="node-name">{connectedNode?.name}</span>
                          <span className="link-type">{link.type}</span>
                          <span className="link-strength">{link.strength.toFixed(2)}</span>
                        </div>
                      );
                    })}
                </div>
              </div>
            ))}
        </div>
      )}
      
      {/* Legend */}
      <div className="viz-legend">
        <div className="legend-title">Legend</div>
        <div className="legend-items">
          <div className="legend-item">
            <div className="legend-color thread"></div>
            <span>Thread</span>
          </div>
          <div className="legend-item">
            <div className="legend-color qubit"></div>
            <span>Qubit</span>
          </div>
          <div className="legend-item">
            <div className="legend-color device"></div>
            <span>Device</span>
          </div>
          <div className="legend-item">
            <div className="legend-color contract"></div>
            <span>Contract</span>
          </div>
          <div className="legend-item">
            <div className="legend-link bell"></div>
            <span>Bell Pair</span>
          </div>
          <div className="legend-item">
            <div className="legend-link ghz"></div>
            <span>GHZ State</span>
          </div>
          <div className="legend-item">
            <div className="legend-link quantum"></div>
            <span>Quantum Link</span>
          </div>
        </div>
        
        <div className="quantum-state-legend">
          <div className="legend-item">
            <div className="state-indicator entangled"></div>
            <span>Entangled</span>
          </div>
          <div className="legend-item">
            <div className="state-indicator superposition"></div>
            <span>Superposition</span>
          </div>
          <div className="legend-item">
            <div className="state-indicator measured"></div>
            <span>Measured</span>
          </div>
        </div>
      </div>
    </div>
  );
};

// Helper components for quantum visualization
export const QuantumViz: React.FC<{
  title: string;
  entanglementGraph: EntanglementGraph;
  selectedNode?: string;
  onNodeClick?: (nodeId: string) => void;
  showPhysics?: boolean;
  showAnimations?: boolean;
}> = (props) => {
  return (
    <div className="quantum-viz-wrapper">
      <h2 className="viz-title">{props.title}</h2>
      <EntanglementViz {...props} />
    </div>
  );
};

export const QuantumMetrics: React.FC<{
  title: string;
  metrics: Array<{ label: string; value: number; unit: string }>;
  type: 'quantum' | 'performance' | 'ai' | 'blockchain';
}> = ({ title, metrics, type }) => {
  const getValueColor = (value: number, label: string): string => {
    if (label.includes('Usage') || label.includes('Rate')) {
      if (value > 80) return '#ef4444';
      if (value > 60) return '#f59e0b';
      return '#10b981';
    }
    return '#6b7280';
  };
  
  return (
    <div className={`quantum-metrics ${type}`}>
      <h3 className="metrics-title">{title}</h3>
      <div className="metrics-grid">
        {metrics.map((metric, index) => (
          <div key={index} className="metric-card">
            <div className="metric-label">{metric.label}</div>
            <div 
              className="metric-value"
              style={{ color: getValueColor(metric.value, metric.label) }}
            >
              {metric.value.toLocaleString()}
              <span className="metric-unit">{metric.unit}</span>
            </div>
            <div className="metric-bar">
              <div 
                className="bar-fill"
                style={{ 
                  width: `${Math.min(metric.value, 100)}%`,
                  backgroundColor: getValueColor(metric.value, metric.label)
                }}
              ></div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};