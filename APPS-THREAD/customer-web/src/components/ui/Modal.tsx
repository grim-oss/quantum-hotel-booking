// APPS-THREAD/customer-web/src/components/ui/Modal.tsx
import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { createPortal } from 'react-dom';
import { QuantumWavefunction } from '@quantum-core-thread';

interface QuantumModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  children: React.ReactNode;
  size?: 'sm' | 'md' | 'lg' | 'xl' | 'full';
  closeOnOverlayClick?: boolean;
  showCloseButton?: boolean;
  quantumEffects?: boolean;
  superposition?: boolean;
  className?: string;
}

export const QuantumModal: React.FC<QuantumModalProps> = ({
  isOpen,
  onClose,
  title,
  children,
  size = 'md',
  closeOnOverlayClick = true,
  showCloseButton = true,
  quantumEffects = true,
  superposition = false,
  className = '',
}) => {
  const [isAnimating, setIsAnimating] = useState(false);
  const [wavefunction, setWavefunction] = useState<number[]>([]);
  const modalRef = useRef<HTMLDivElement>(null);
  const wavefunctionRef = useRef<QuantumWavefunction | null>(null);
  
  useEffect(() => {
    if (isOpen && quantumEffects) {
      wavefunctionRef.current = new QuantumWavefunction({
        width: window.innerWidth,
        height: window.innerHeight,
        resolution: 50,
      });
      
      const unsubscribe = wavefunctionRef.current.onUpdate((wave) => {
        setWavefunction(wave);
      });
      
      return () => unsubscribe();
    }
  }, [isOpen, quantumEffects]);
  
  const sizes = {
    sm: 'max-w-md',
    md: 'max-w-lg',
    lg: 'max-w-2xl',
    xl: 'max-w-4xl',
    full: 'max-w-full mx-4',
  };
  
  const handleOverlayClick = (e: React.MouseEvent) => {
    if (closeOnOverlayClick && e.target === e.currentTarget) {
      handleClose();
    }
  };
  
  const handleClose = () => {
    if (isAnimating) return;
    
    setIsAnimating(true);
    
    if (quantumEffects && modalRef.current) {
      // Quantum collapse animation
      modalRef.current.classList.add('quantum-collapse');
      
      // Generate collapse particles
      for (let i = 0; i < 50; i++) {
        createCollapseParticle(modalRef.current);
      }
    }
    
    setTimeout(() => {
      onClose();
      setIsAnimating(false);
    }, 500);
  };
  
  const createCollapseParticle = (element: HTMLElement) => {
    const particle = document.createElement('div');
    particle.className = 'quantum-collapse-particle';
    
    const rect = element.getBoundingClientRect();
    const x = rect.left + Math.random() * rect.width;
    const y = rect.top + Math.random() * rect.height;
    
    particle.style.left = `${x}px`;
    particle.style.top = `${y}px`;
    
    const size = Math.random() * 8 + 4;
    const hue = Math.random() * 360;
    
    particle.style.width = `${size}px`;
    particle.style.height = `${size}px`;
    particle.style.background = `hsl(${hue}, 100%, 70%)`;
    particle.style.boxShadow = `0 0 30px hsl(${hue}, 100%, 50%)`;
    
    document.body.appendChild(particle);
    
    // Particle animation
    const angle = Math.random() * Math.PI * 2;
    const speed = Math.random() * 10 + 5;
    const velocity = {
      x: Math.cos(angle) * speed,
      y: Math.sin(angle) * speed,
    };
    
    let opacity = 1;
    let life = 1;
    
    const animate = () => {
      life -= 0.02;
      opacity = life;
      
      particle.style.opacity = opacity.toString();
      particle.style.transform = `
        translate(${velocity.x}px, ${velocity.y}px)
        scale(${life})
        rotate(${life * 360}deg)
      `;
      
      velocity.y += 0.2; // Gravity
      
      if (life > 0) {
        requestAnimationFrame(animate);
      } else {
        particle.remove();
      }
    };
    
    animate();
  };
  
  if (!isOpen) return null;
  
  return createPortal(
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Overlay */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50"
            onClick={handleOverlayClick}
          >
            {/* Quantum wavefunction visualization */}
            {quantumEffects && (
              <div className="absolute inset-0 overflow-hidden">
                <svg className="w-full h-full">
                  {wavefunction.map((amplitude, index) => {
                    const x = (index % 50) * (window.innerWidth / 50);
                    const y = Math.floor(index / 50) * (window.innerHeight / 50);
                    const radius = Math.abs(amplitude) * 20;
                    
                    return (
                      <circle
                        key={index}
                        cx={x}
                        cy={y}
                        r={radius}
                        fill={`rgba(99, 102, 241, ${Math.abs(amplitude) * 0.3})`}
                      />
                    );
                  })}
                </svg>
              </div>
            )}
          </motion.div>
          
          {/* Modal */}
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              ref={modalRef}
              initial={{ opacity: 0, scale: 0.8, rotateX: 15 }}
              animate={{ opacity: 1, scale: 1, rotateX: 0 }}
              exit={{ opacity: 0, scale: 0.8, rotateX: -15 }}
              transition={{
                type: "spring",
                damping: 25,
                stiffness: 200,
              }}
              className={`
                relative ${sizes[size]} w-full
                rounded-2xl overflow-hidden
                bg-gradient-to-br from-gray-900/90 to-gray-950/90
                backdrop-blur-xl border border-white/10
                shadow-2xl shadow-quantum-blue/20
                ${className}
              `}
            >
              {/* Superposition effect */}
              {superposition && (
                <div className="absolute inset-0 overflow-hidden">
                  <div className="absolute inset-0 bg-gradient-to-br from-quantum-blue/10 via-transparent to-quantum-purple/10" />
                  <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(255,255,255,0.1)_0%,transparent_50%)]" />
                </div>
              )}
              
              {/* Header */}
              <div className="relative p-6 border-b border-white/10">
                <div className="flex items-center justify-between">
                  {title && (
                    <h2 className="text-2xl font-bold text-white">
                      {title}
                      {superposition && (
                        <span className="ml-2 text-sm font-normal text-quantum-sparkle">
                          (Quantum Superposition)
                        </span>
                      )}
                    </h2>
                  )}
                  
                  {showCloseButton && (
                    <motion.button
                      onClick={handleClose}
                      className="w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 
                               flex items-center justify-center transition-colors"
                      whileHover={{ rotate: 90 }}
                      whileTap={{ scale: 0.9 }}
                    >
                      <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </motion.button>
                  )}
                </div>
                
                {/* Quantum state indicator */}
                {quantumEffects && (
                  <div className="mt-4 flex items-center space-x-4">
                    <div className="flex-1 h-1 bg-white/10 rounded-full overflow-hidden">
                      <motion.div
                        className="h-full bg-gradient-to-r from-quantum-blue via-quantum-purple to-quantum-pink rounded-full"
                        initial={{ width: "0%" }}
                        animate={{ width: "100%" }}
                        transition={{ duration: 2, repeat: Infinity }}
                      />
                    </div>
                    <span className="text-sm text-quantum-sparkle">
                      Quantum State Active
                    </span>
                  </div>
                )}
              </div>
              
              {/* Content */}
              <div className="relative p-6 max-h-[70vh] overflow-y-auto">
                {children}
              </div>
              
              {/* Quantum glow effects */}
              <div className="absolute inset-0 -z-10 pointer-events-none">
                <div className="absolute -top-20 -left-20 w-40 h-40 bg-quantum-blue/20 rounded-full blur-3xl" />
                <div className="absolute -bottom-20 -right-20 w-40 h-40 bg-quantum-purple/20 rounded-full blur-3xl" />
              </div>
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>,
    document.body
  );
};

// Quantum Modal Manager for multiple modals
export const QuantumModalManager: React.FC<{
  children: React.ReactNode;
  maxModals?: number;
}> = ({ children, maxModals = 3 }) => {
  const [modals, setModals] = useState<Array<{ id: string; component: React.ReactNode }>>([]);
  
  const openModal = (modal: React.ReactNode) => {
    const id = `modal-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    
    setModals(prev => {
      const newModals = [...prev, { id, component: modal }];
      // Keep only the last N modals
      return newModals.slice(-maxModals);
    });
    
    return id;
  };
  
  const closeModal = (id: string) => {
    setModals(prev => prev.filter(modal => modal.id !== id));
  };
  
  const closeAllModals = () => {
    setModals([]);
  };
  
  return (
    <>
      {children}
      <div className="fixed inset-0 z-50 pointer-events-none">
        {modals.map((modal) => (
          <div key={modal.id} className="pointer-events-auto">
            {modal.component}
          </div>
        ))}
      </div>
    </>
  );
};