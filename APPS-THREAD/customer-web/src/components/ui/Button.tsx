// APPS-THREAD/customer-web/src/components/ui/Button.tsx
import React, { forwardRef, useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { QuantumEntanglement } from '@quantum-core-thread';
import { useQuantumState } from '../../hooks/useQuantum';

interface QuantumButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'quantum' | 'entangled' | 'superposition' | 'collapse';
  size?: 'qubit' | 'quantum' | 'entangled';
  loading?: boolean;
  loadingText?: string;
  quantumEffect?: boolean;
  entanglementId?: string;
  probability?: number;
  superposition?: boolean;
}

export const QuantumButton = forwardRef<HTMLButtonElement, QuantumButtonProps>(
  ({
    children,
    variant = 'quantum',
    size = 'quantum',
    loading = false,
    loadingText = 'Collapsing wavefunction...',
    quantumEffect = true,
    entanglementId,
    probability = 1.0,
    superposition = false,
    className = '',
    onClick,
    disabled,
    ...props
  }, ref) => {
    const [isCollapsing, setIsCollapsing] = useState(false);
    const [entangledState, setEntangledState] = useState<number>(0);
    const buttonRef = useRef<HTMLButtonElement>(null);
    const { observe, collapse } = useQuantumState();
    
    // Quantum entanglement effect
    useEffect(() => {
      if (entanglementId && quantumEffect) {
        const quantum = new QuantumEntanglement(entanglementId);
        quantum.onStateChange((state) => {
          setEntangledState(state);
          if (state === 1 && buttonRef.current) {
            // Trigger quantum effect
            buttonRef.current.classList.add('quantum-collapse');
            setTimeout(() => {
              buttonRef.current?.classList.remove('quantum-collapse');
            }, 500);
          }
        });
        
        return () => quantum.disconnect();
      }
    }, [entanglementId, quantumEffect]);
    
    const handleClick = async (e: React.MouseEvent<HTMLButtonElement>) => {
      if (loading || disabled) return;
      
      if (quantumEffect) {
        setIsCollapsing(true);
        
        // Quantum wavefunction collapse animation
        if (buttonRef.current) {
          buttonRef.current.classList.add('wavefunction-collapse');
          
          // Generate quantum particles
          for (let i = 0; i < 20; i++) {
            createQuantumParticle(buttonRef.current);
          }
        }
        
        // Simulate quantum measurement delay
        await new Promise(resolve => setTimeout(resolve, 300));
        
        setIsCollapsing(false);
      }
      
      if (onClick) onClick(e);
    };
    
    const createQuantumParticle = (element: HTMLElement) => {
      const particle = document.createElement('div');
      particle.className = 'quantum-particle';
      
      const rect = element.getBoundingClientRect();
      const x = rect.left + Math.random() * rect.width;
      const y = rect.top + Math.random() * rect.height;
      
      particle.style.left = `${x}px`;
      particle.style.top = `${y}px`;
      
      // Random quantum properties
      const hue = Math.random() * 360;
      const size = Math.random() * 6 + 2;
      const velocity = {
        x: (Math.random() - 0.5) * 20,
        y: (Math.random() - 0.5) * 20
      };
      
      particle.style.width = `${size}px`;
      particle.style.height = `${size}px`;
      particle.style.background = `hsl(${hue}, 100%, 70%)`;
      particle.style.boxShadow = `0 0 20px hsl(${hue}, 100%, 50%)`;
      
      document.body.appendChild(particle);
      
      // Animate particle
      let opacity = 1;
      const animate = () => {
        opacity -= 0.02;
        particle.style.opacity = opacity.toString();
        particle.style.transform = `translate(${velocity.x}px, ${velocity.y}px) scale(${opacity})`;
        
        if (opacity > 0) {
          requestAnimationFrame(animate);
        } else {
          particle.remove();
        }
      };
      
      animate();
    };
    
    const variants = {
      quantum: 'bg-gradient-to-r from-quantum-blue to-quantum-purple hover:from-quantum-purple hover:to-quantum-pink',
      entangled: 'bg-gradient-to-r from-quantum-green to-quantum-teal hover:from-quantum-teal hover:to-quantum-cyan',
      superposition: 'bg-gradient-to-r from-quantum-orange to-quantum-yellow hover:from-quantum-yellow hover:to-quantum-red',
      collapse: 'bg-gradient-to-r from-quantum-red to-quantum-pink hover:from-quantum-pink hover:to-quantum-purple'
    };
    
    const sizes = {
      qubit: 'px-4 py-2 text-sm',
      quantum: 'px-6 py-3 text-base',
      entangled: 'px-8 py-4 text-lg'
    };
    
    const baseClasses = `
      relative overflow-hidden
      rounded-lg font-semibold
      transition-all duration-300
      focus:outline-none focus:ring-4
      active:transform active:scale-95
      disabled:opacity-50 disabled:cursor-not-allowed
      group
    `;
    
    const quantumClasses = `
      before:absolute before:inset-0
      before:bg-gradient-to-r before:from-transparent before:via-white/20 before:to-transparent
      before:translate-x-[-100%] hover:before:translate-x-[100%]
      before:transition-transform before:duration-1000
      after:absolute after:inset-0
      after:bg-gradient-to-r after:from-quantum-sparkle after:via-transparent after:to-quantum-sparkle
      after:opacity-0 hover:after:opacity-100
      after:transition-opacity after:duration-500
    `;
    
    return (
      <motion.button
        ref={(node) => {
          if (typeof ref === 'function') ref(node);
          else if (ref) ref.current = node;
          buttonRef.current = node;
        }}
        className={`
          ${baseClasses}
          ${variants[variant]}
          ${sizes[size]}
          ${quantumEffect ? quantumClasses : ''}
          ${className}
        `}
        onClick={handleClick}
        disabled={disabled || loading}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        style={{
          '--quantum-probability': probability,
          '--entangled-state': entangledState,
        } as React.CSSProperties}
        {...props}
      >
        <AnimatePresence mode="wait">
          {loading ? (
            <motion.div
              key="loading"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex items-center justify-center space-x-2"
            >
              <div className="flex space-x-1">
                {[0, 1, 2].map((i) => (
                  <motion.div
                    key={i}
                    className="w-2 h-2 bg-white rounded-full"
                    animate={{
                      y: ["0%", "-50%", "0%"],
                      scale: [1, 1.5, 1],
                    }}
                    transition={{
                      duration: 0.6,
                      repeat: Infinity,
                      delay: i * 0.2,
                    }}
                  />
                ))}
              </div>
              <span className="text-sm">{loadingText}</span>
            </motion.div>
          ) : (
            <motion.span
              key="content"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="relative z-10 text-white"
            >
              {children}
            </motion.span>
          )}
        </AnimatePresence>
        
        {/* Quantum glow effect */}
        {quantumEffect && (
          <div className="absolute inset-0 -z-10">
            <div className="absolute inset-0 bg-gradient-to-r from-white/10 via-transparent to-white/10 blur-xl opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
            <div className="absolute inset-0 bg-gradient-to-r from-quantum-sparkle/20 via-transparent to-quantum-sparkle/20 blur-2xl opacity-0 group-hover:opacity-50 transition-opacity duration-700" />
          </div>
        )}
        
        {/* Superposition indicator */}
        {superposition && (
          <div className="absolute -top-2 -right-2 w-4 h-4">
            <div className="absolute inset-0 bg-gradient-to-r from-quantum-orange to-quantum-yellow rounded-full animate-ping" />
            <div className="absolute inset-0.5 bg-gradient-to-r from-quantum-orange to-quantum-yellow rounded-full" />
          </div>
        )}
      </motion.button>
    );
  }
);

QuantumButton.displayName = 'QuantumButton';

// Quantum Button Group with entanglement
export const QuantumButtonGroup: React.FC<{
  children: React.ReactNode;
  direction?: 'horizontal' | 'vertical';
  entangled?: boolean;
  className?: string;
}> = ({ children, direction = 'horizontal', entangled = true, className = '' }) => {
  const [activeIndex, setActiveIndex] = useState<number>(-1);
  
  const childrenArray = React.Children.toArray(children);
  
  return (
    <div
      className={`
        relative flex ${direction === 'horizontal' ? 'flex-row' : 'flex-col'}
        ${entangled ? 'space-x-0 space-y-0' : 'space-x-2 space-y-2'}
        ${className}
      `}
    >
      {React.Children.map(childrenArray, (child, index) => {
        if (React.isValidElement(child)) {
          return React.cloneElement(child as React.ReactElement, {
            onMouseEnter: () => entangled && setActiveIndex(index),
            onMouseLeave: () => entangled && setActiveIndex(-1),
            className: `
              ${child.props.className || ''}
              ${entangled && activeIndex === index ? 'z-10 scale-105' : ''}
              ${entangled && activeIndex !== -1 && activeIndex !== index ? 'opacity-70' : ''}
            `,
          });
        }
        return child;
      })}
      
      {/* Entanglement connection line */}
      {entangled && direction === 'horizontal' && (
        <motion.div
          className="absolute bottom-0 h-1 bg-gradient-to-r from-quantum-blue/50 to-quantum-purple/50 rounded-full -z-10"
          initial={{ width: '0%' }}
          animate={{ width: activeIndex !== -1 ? '100%' : '0%' }}
          transition={{ duration: 0.3 }}
        />
      )}
    </div>
  );
};