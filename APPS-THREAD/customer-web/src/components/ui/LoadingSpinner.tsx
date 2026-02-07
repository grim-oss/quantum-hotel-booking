// APPS-THREAD/customer-web/src/components/ui/LoadingSpinner.tsx
import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';

interface QuantumSpinnerProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  color?: 'blue' | 'purple' | 'green' | 'rainbow';
  text?: string;
  quantumEffect?: boolean;
  superposition?: boolean;
  className?: string;
}

export const QuantumSpinner: React.FC<QuantumSpinnerProps> = ({
  size = 'md',
  color = 'rainbow',
  text,
  quantumEffect = true,
  superposition = false,
  className = '',
}) => {
  const [qubitStates, setQubitStates] = useState<number[]>([0, 0, 0]);
  const [entanglement, setEntanglement] = useState(0);
  
  useEffect(() => {
    if (quantumEffect) {
      // Simulate quantum state changes
      const interval = setInterval(() => {
        setQubitStates(prev => [
          Math.sin(Date.now() / 1000) > 0 ? 1 : 0,
          Math.cos(Date.now() / 800) > 0 ? 1 : 0,
          Math.sin(Date.now() / 600) > 0 ? 1 : 0,
        ]);
        
        setEntanglement(Date.now() % 100 / 100);
      }, 100);
      
      return () => clearInterval(interval);
    }
  }, [quantumEffect]);
  
  const sizes = {
    sm: { container: 'w-8 h-8', qubit: 'w-2 h-2' },
    md: { container: 'w-16 h-16', qubit: 'w-3 h-3' },
    lg: { container: 'w-24 h-24', qubit: 'w-4 h-4' },
    xl: { container: 'w-32 h-32', qubit: 'w-6 h-6' },
  };
  
  const colors = {
    blue: 'from-quantum-blue to-quantum-cyan',
    purple: 'from-quantum-purple to-quantum-pink',
    green: 'from-quantum-green to-quantum-teal',
    rainbow: 'from-quantum-blue via-quantum-purple to-quantum-pink',
  };
  
  const getQubitColor = (state: number, index: number) => {
    if (color === 'rainbow') {
      const hue = (index * 120 + entanglement * 360) % 360;
      return `hsl(${hue}, 100%, 70%)`;
    }
    
    return state === 0 ? '#3b82f6' : '#8b5cf6';
  };
  
  return (
    <div className={`flex flex-col items-center justify-center ${className}`}>
      <div className="relative">
        {/* Main spinner */}
        <motion.div
          className={`relative ${sizes[size].container}`}
          animate={{ rotate: 360 }}
          transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
        >
          {/* Orbital rings */}
          <div className="absolute inset-0">
            <div className="absolute inset-0 border-2 border-white/10 rounded-full" />
            <motion.div
              className="absolute inset-0 border-2 border-transparent rounded-full"
              style={{
                borderImage: `linear-gradient(45deg, ${qubitStates[0] ? '#8b5cf6' : '#3b82f6'}, ${qubitStates[1] ? '#ec4899' : '#06b6d4'}) 1`,
              }}
              animate={{ rotate: -720 }}
              transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
            />
          </div>
          
          {/* Qubits */}
          {[0, 1, 2].map((index) => (
            <motion.div
              key={index}
              className={`absolute ${sizes[size].qubit} rounded-full`}
              style={{
                background: getQubitColor(qubitStates[index], index),
                boxShadow: `0 0 20px ${getQubitColor(qubitStates[index], index)}`,
                left: '50%',
                top: '50%',
                x: `calc(cos(${index * (Math.PI * 2 / 3) + entanglement * Math.PI}) * 40% - 50%)`,
                y: `calc(sin(${index * (Math.PI * 2 / 3) + entanglement * Math.PI}) * 40% - 50%)`,
              }}
              animate={{
                scale: [1, 1.5, 1],
                opacity: [0.5, 1, 0.5],
              }}
              transition={{
                duration: 1,
                repeat: Infinity,
                delay: index * 0.2,
              }}
            >
              {/* Qubit state indicator */}
              <div className="absolute -top-1 -right-1 w-2 h-2">
                <div className={`w-full h-full rounded-full ${qubitStates[index] ? 'bg-green-400' : 'bg-blue-400'}`} />
              </div>
            </motion.div>
          ))}
          
          {/* Center entanglement */}
          <div className="absolute inset-0 flex items-center justify-center">
            <motion.div
              className="w-4 h-4 rounded-full bg-gradient-to-r from-quantum-blue to-quantum-purple"
              animate={{
                scale: [1, 1.2, 1],
                rotate: 360,
              }}
              transition={{
                duration: 2,
                repeat: Infinity,
                ease: "linear",
              }}
            >
              {/* Entanglement lines */}
              {[0, 1, 2].map((index) => (
                <div
                  key={index}
                  className="absolute top-1/2 left-1/2 w-px h-10 bg-gradient-to-b from-transparent via-white to-transparent"
                  style={{
                    transform: `translate(-50%, -50%) rotate(${index * 120}deg)`,
                    transformOrigin: 'center top',
                  }}
                />
              ))}
            </motion.div>
          </div>
        </motion.div>
        
        {/* Superposition wave */}
        {superposition && (
          <motion.div
            className="absolute -inset-4 rounded-full border-2 border-quantum-sparkle/30"
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1.2, opacity: [0, 0.5, 0] }}
            transition={{ duration: 2, repeat: Infinity }}
          />
        )}
        
        {/* Quantum glow */}
        {quantumEffect && (
          <div className="absolute -inset-8 -z-10">
            <div className="absolute inset-0 bg-gradient-to-r from-quantum-blue/20 via-quantum-purple/20 to-quantum-pink/20 blur-2xl rounded-full" />
          </div>
        )}
      </div>
      
      {/* Loading text */}
      {text && (
        <motion.div
          className="mt-4 text-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
        >
          <p className="text-white/80 font-medium">{text}</p>
          <div className="mt-2 w-32 h-1 bg-white/10 rounded-full overflow-hidden">
            <motion.div
              className="h-full bg-gradient-to-r from-quantum-blue to-quantum-purple rounded-full"
              initial={{ width: "0%" }}
              animate={{ width: "100%" }}
              transition={{ duration: 2, repeat: Infinity }}
            />
          </div>
        </motion.div>
      )}
      
      {/* Quantum state display */}
      {quantumEffect && (
        <div className="mt-6">
          <div className="flex items-center justify-center space-x-4">
            <span className="text-sm text-white/60">Qubit States:</span>
            <div className="flex space-x-2">
              {qubitStates.map((state, index) => (
                <div
                  key={index}
                  className={`w-4 h-4 rounded-full flex items-center justify-center ${
                    state ? 'bg-green-500' : 'bg-blue-500'
                  }`}
                >
                  <span className="text-xs font-bold text-white">
                    {state ? '1' : '0'}
                  </span>
                </div>
              ))}
            </div>
            <span className="text-sm text-white/60">
              Entanglement: {Math.round(entanglement * 100)}%
            </span>
          </div>
        </div>
      )}
    </div>
  );
};