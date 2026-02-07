// APPS-THREAD/customer-web/src/components/ui/Card.tsx
import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { QuantumSuperposition } from '@quantum-core-thread';

interface QuantumCardProps {
  children: React.ReactNode;
  title?: string;
  subtitle?: string;
  superposition?: boolean;
  collapsed?: boolean;
  probability?: number;
  entangledWith?: string[];
  className?: string;
  onClick?: () => void;
  onCollapse?: () => void;
  onSuperposition?: (state: number) => void;
}

export const QuantumCard: React.FC<QuantumCardProps> = ({
  children,
  title,
  subtitle,
  superposition = false,
  collapsed = false,
  probability = 0.5,
  entangledWith = [],
  className = '',
  onClick,
  onCollapse,
  onSuperposition,
}) => {
  const [isSuperposed, setIsSuperposed] = useState(superposition);
  const [isCollapsed, setIsCollapsed] = useState(collapsed);
  const [cardState, setCardState] = useState<'0' | '1' | '+' | '-'>('+');
  const [quantumNoise, setQuantumNoise] = useState(0);
  const cardRef = useRef<HTMLDivElement>(null);
  
  useEffect(() => {
    if (!superposition) return;
    
    const superpositionManager = new QuantumSuperposition({
      states: ['0', '1', '+', '-'],
      weights: [probability, 1 - probability, 0.5, 0.5],
    });
    
    const unsubscribe = superpositionManager.onStateChange((state) => {
      setCardState(state as any);
      onSuperposition?.(state === '0' ? 0 : 1);
    });
    
    // Quantum noise simulation
    const noiseInterval = setInterval(() => {
      setQuantumNoise(Math.random());
    }, 100);
    
    return () => {
      unsubscribe();
      clearInterval(noiseInterval);
    };
  }, [superposition, probability, onSuperposition]);
  
  const handleCollapse = () => {
    setIsCollapsed(!isCollapsed);
    onCollapse?.();
    
    // Quantum collapse effect
    if (cardRef.current) {
      cardRef.current.classList.add('quantum-collapse');
      setTimeout(() => {
        cardRef.current?.classList.remove('quantum-collapse');
      }, 500);
    }
  };
  
  const handleToggleSuperposition = () => {
    setIsSuperposed(!isSuperposed);
  };
  
  const getStateColor = () => {
    switch (cardState) {
      case '0': return 'from-quantum-blue/20 to-quantum-cyan/20';
      case '1': return 'from-quantum-purple/20 to-quantum-pink/20';
      case '+': return 'from-quantum-green/20 to-quantum-teal/20';
      case '-': return 'from-quantum-orange/20 to-quantum-yellow/20';
      default: return 'from-gray-800/20 to-gray-900/20';
    }
  };
  
  const getStateGlow = () => {
    switch (cardState) {
      case '0': return 'shadow-lg shadow-quantum-blue/30';
      case '1': return 'shadow-lg shadow-quantum-purple/30';
      case '+': return 'shadow-lg shadow-quantum-green/30';
      case '-': return 'shadow-lg shadow-quantum-orange/30';
      default: return 'shadow-lg shadow-gray-500/30';
    }
  };
  
  return (
    <motion.div
      ref={cardRef}
      className={`
        relative rounded-2xl overflow-hidden
        backdrop-blur-lg border border-white/10
        ${getStateGlow()}
        transition-all duration-500
        hover:scale-[1.02] hover:shadow-2xl
        ${className}
      `}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ scale: 1.02 }}
      onClick={onClick}
      style={{
        background: `
          linear-gradient(135deg, ${getStateColor()}),
          radial-gradient(circle at 20% 80%, rgba(99, 102, 241, 0.1) 0%, transparent 50%),
          radial-gradient(circle at 80% 20%, rgba(139, 92, 246, 0.1) 0%, transparent 50%)
        `,
        transform: `translateX(${(quantumNoise - 0.5) * 2}px) translateY(${(quantumNoise - 0.5) * 1}px)`,
      }}
    >
      {/* Quantum noise overlay */}
      {isSuperposed && (
        <div className="absolute inset-0 overflow-hidden">
          <div 
            className="absolute inset-0 opacity-10"
            style={{
              backgroundImage: `radial-gradient(circle at ${quantumNoise * 100}% ${(1 - quantumNoise) * 100}%, white 0%, transparent 100px)`,
            }}
          />
        </div>
      )}
      
      {/* Entanglement connectors */}
      {entangledWith.length > 0 && (
        <div className="absolute -top-2 -left-2 flex space-x-1">
          {entangledWith.map((id, idx) => (
            <div
              key={id}
              className="w-2 h-2 rounded-full bg-gradient-to-r from-quantum-green to-quantum-teal animate-pulse"
              style={{ animationDelay: `${idx * 100}ms` }}
            />
          ))}
        </div>
      )}
      
      {/* Card header */}
      {(title || subtitle) && (
        <div className="p-6 border-b border-white/10">
          <div className="flex items-center justify-between">
            <div>
              {title && (
                <h3 className="text-xl font-bold text-white mb-1">
                  {title}
                  {isSuperposed && (
                    <span className="ml-2 text-sm font-normal text-quantum-sparkle">
                      (Superposed)
                    </span>
                  )}
                </h3>
              )}
              {subtitle && (
                <p className="text-sm text-white/70">{subtitle}</p>
              )}
            </div>
            
            {/* Quantum controls */}
            <div className="flex items-center space-x-2">
              {superposition && (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleToggleSuperposition();
                  }}
                  className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 
                           flex items-center justify-center transition-colors"
                  title={isSuperposed ? "Collapse" : "Superpose"}
                >
                  {isSuperposed ? "↓" : "↑"}
                </button>
              )}
              
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  handleCollapse();
                }}
                className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 
                         flex items-center justify-center transition-colors"
                title={isCollapsed ? "Expand" : "Collapse"}
              >
                {isCollapsed ? "→" : "←"}
              </button>
            </div>
          </div>
          
          {/* Quantum state indicator */}
          {isSuperposed && (
            <div className="mt-4">
              <div className="flex items-center justify-between text-sm">
                <span className="text-white/60">Quantum State: {cardState}</span>
                <div className="flex items-center space-x-2">
                  <div className="w-24 h-2 bg-gray-700 rounded-full overflow-hidden">
                    <motion.div
                      className="h-full bg-gradient-to-r from-quantum-blue to-quantum-purple rounded-full"
                      initial={{ width: "0%" }}
                      animate={{ width: `${probability * 100}%` }}
                      transition={{ duration: 1 }}
                    />
                  </div>
                  <span className="text-quantum-sparkle">
                    {Math.round(probability * 100)}%
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
      
      {/* Card content with collapse animation */}
      <AnimatePresence>
        {!isCollapsed && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3 }}
          >
            <div className="p-6">
              {children}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      
      {/* Quantum edge glow */}
      <div className="absolute inset-0 -z-10">
        <div className="absolute inset-0 bg-gradient-to-r from-quantum-blue/0 via-quantum-purple/10 to-quantum-pink/0 blur-3xl opacity-50" />
        <div className="absolute inset-0 bg-gradient-to-b from-quantum-green/0 via-quantum-teal/10 to-quantum-cyan/0 blur-3xl opacity-30" />
      </div>
    </motion.div>
  );
};

// Quantum Card Grid with entanglement
export const QuantumCardGrid: React.FC<{
  children: React.ReactNode;
  columns?: 1 | 2 | 3 | 4;
  gap?: 'sm' | 'md' | 'lg';
  entangled?: boolean;
  className?: string;
}> = ({ children, columns = 3, gap = 'md', entangled = true, className = '' }) => {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  
  const gridColumns = {
    1: 'grid-cols-1',
    2: 'grid-cols-1 md:grid-cols-2',
    3: 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3',
    4: 'grid-cols-1 md:grid-cols-2 lg:grid-cols-4',
  };
  
  const gaps = {
    sm: 'gap-4',
    md: 'gap-6',
    lg: 'gap-8',
  };
  
  const childrenArray = React.Children.toArray(children);
  
  return (
    <div className={`relative ${className}`}>
      <div className={`grid ${gridColumns[columns]} ${gaps[gap]}`}>
        {childrenArray.map((child, index) => (
          <div
            key={index}
            className="relative"
            onMouseEnter={() => entangled && setHoveredIndex(index)}
            onMouseLeave={() => entangled && setHoveredIndex(null)}
          >
            {React.isValidElement(child) &&
              React.cloneElement(child as React.ReactElement, {
                style: {
                  ...child.props.style,
                  transform: entangled && hoveredIndex === index ? 'scale(1.05)' : 'scale(1)',
                  zIndex: entangled && hoveredIndex === index ? 10 : 1,
                },
              })}
            
            {/* Entanglement connections */}
            {entangled && hoveredIndex !== null && hoveredIndex !== index && (
              <div className="absolute inset-0">
                <motion.div
                  className="absolute top-1/2 left-1/2 w-0.5 bg-gradient-to-r from-quantum-blue to-quantum-purple rounded-full"
                  initial={{
                    width: '0%',
                    height: '2px',
                    rotate: Math.atan2(
                      (hoveredIndex % columns) - (index % columns),
                      Math.floor(hoveredIndex / columns) - Math.floor(index / columns)
                    ) * (180 / Math.PI),
                  }}
                  animate={{
                    width: '100%',
                  }}
                  transition={{ duration: 0.3 }}
                />
              </div>
            )}
          </div>
        ))}
      </div>
      
      {/* Global quantum field */}
      {entangled && (
        <div className="absolute inset-0 -z-10 pointer-events-none">
          <div className="absolute inset-0 bg-gradient-radial from-quantum-blue/5 via-transparent to-transparent" />
        </div>
      )}
    </div>
  );
};