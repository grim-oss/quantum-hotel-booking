// APPS-THREAD/customer-web/src/components/ui/Input.tsx
import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { QuantumValidator, QuantumPattern } from '@quantum-core-thread';

interface QuantumInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  success?: string;
  loading?: boolean;
  quantumPattern?: QuantumPattern;
  validateOn?: 'change' | 'blur' | 'submit';
  onQuantumValidate?: (valid: boolean, state: '0' | '1' | '+' | '-') => void;
  waveEffect?: boolean;
  superposition?: boolean;
}

export const QuantumInput: React.FC<QuantumInputProps> = ({
  label,
  error,
  success,
  loading = false,
  quantumPattern,
  validateOn = 'blur',
  onQuantumValidate,
  waveEffect = true,
  superposition = false,
  className = '',
  value,
  onChange,
  onBlur,
  ...props
}) => {
  const [isValid, setIsValid] = useState<boolean | null>(null);
  const [isFocused, setIsFocused] = useState(false);
  const [wavePhase, setWavePhase] = useState(0);
  const [quantumState, setQuantumState] = useState<'0' | '1' | '+' | '-'>('+');
  const inputRef = useRef<HTMLInputElement>(null);
  const validatorRef = useRef<QuantumValidator | null>(null);
  
  useEffect(() => {
    if (quantumPattern) {
      validatorRef.current = new QuantumValidator(quantumPattern);
    }
    
    // Wave animation
    if (waveEffect) {
      const interval = setInterval(() => {
        setWavePhase((phase) => (phase + 0.1) % (Math.PI * 2));
      }, 50);
      return () => clearInterval(interval);
    }
  }, [quantumPattern, waveEffect]);
  
  const validateValue = async (value: string) => {
    if (!validatorRef.current) return true;
    
    try {
      const result = await validatorRef.current.validate(value);
      setIsValid(result.valid);
      setQuantumState(result.quantumState);
      onQuantumValidate?.(result.valid, result.quantumState);
      return result.valid;
    } catch {
      setIsValid(false);
      return false;
    }
  };
  
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (onChange) onChange(e);
    
    if (validateOn === 'change') {
      validateValue(e.target.value);
    }
  };
  
  const handleBlur = (e: React.FocusEvent<HTMLInputElement>) => {
    setIsFocused(false);
    if (onBlur) onBlur(e);
    
    if (validateOn === 'blur') {
      validateValue(e.target.value);
    }
  };
  
  const getBorderColor = () => {
    if (error) return 'border-red-500';
    if (success) return 'border-green-500';
    if (isValid === true) return 'border-quantum-green';
    if (isValid === false) return 'border-quantum-red';
    if (isFocused) return 'border-quantum-blue';
    return 'border-white/20';
  };
  
  const getGlowColor = () => {
    if (error) return 'shadow-red-500/30';
    if (success) return 'shadow-green-500/30';
    if (isValid === true) return 'shadow-quantum-green/30';
    if (isValid === false) return 'shadow-quantum-red/30';
    if (isFocused) return 'shadow-quantum-blue/30';
    return 'shadow-transparent';
  };
  
  const getQuantumIndicator = () => {
    switch (quantumState) {
      case '0': return 'bg-gradient-to-r from-quantum-blue to-quantum-cyan';
      case '1': return 'bg-gradient-to-r from-quantum-purple to-quantum-pink';
      case '+': return 'bg-gradient-to-r from-quantum-green to-quantum-teal';
      case '-': return 'bg-gradient-to-r from-quantum-orange to-quantum-yellow';
      default: return 'bg-gray-500';
    }
  };
  
  // Calculate wave points
  const calculateWavePoints = (width: number, height: number) => {
    const points = [];
    const amplitude = height * 0.1;
    const frequency = 0.05;
    
    for (let x = 0; x <= width; x += 2) {
      const y = height / 2 + Math.sin(x * frequency + wavePhase) * amplitude;
      points.push(`${x},${y}`);
    }
    
    return points.join(' ');
  };
  
  return (
    <div className={`relative ${className}`}>
      {label && (
        <label className="block text-sm font-medium text-white/80 mb-2">
          {label}
          {superposition && (
            <span className="ml-2 text-xs text-quantum-sparkle">(Quantum)</span>
          )}
        </label>
      )}
      
      <div className="relative">
        <motion.input
          ref={inputRef}
          value={value}
          onChange={handleChange}
          onFocus={() => setIsFocused(true)}
          onBlur={handleBlur}
          className={`
            w-full px-4 py-3 rounded-xl
            bg-white/5 backdrop-blur-sm
            border-2 ${getBorderColor()}
            ${getGlowColor()} shadow-lg
            text-white placeholder-white/40
            focus:outline-none focus:ring-2 focus:ring-quantum-blue/50
            transition-all duration-300
            ${props.disabled ? 'opacity-50 cursor-not-allowed' : ''}
          `}
          whileFocus={{ scale: 1.01 }}
          {...props}
        />
        
        {/* Quantum state indicator */}
        <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
          <AnimatePresence mode="wait">
            {loading ? (
              <motion.div
                key="loading"
                initial={{ opacity: 0, scale: 0 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0 }}
                className="flex space-x-1"
              >
                {[0, 1, 2].map((i) => (
                  <motion.div
                    key={i}
                    className="w-2 h-2 rounded-full bg-quantum-blue"
                    animate={{
                      y: ["0%", "-50%", "0%"],
                    }}
                    transition={{
                      duration: 0.6,
                      repeat: Infinity,
                      delay: i * 0.2,
                    }}
                  />
                ))}
              </motion.div>
            ) : isValid !== null ? (
              <motion.div
                key="indicator"
                initial={{ opacity: 0, scale: 0 }}
                animate={{ opacity: 1, scale: 1 }}
                className={`w-4 h-4 rounded-full ${getQuantumIndicator()} ${isValid ? 'animate-pulse' : 'animate-shake'}`}
              />
            ) : null}
          </AnimatePresence>
        </div>
        
        {/* Wave effect */}
        {waveEffect && isFocused && (
          <div className="absolute inset-0 overflow-hidden rounded-xl pointer-events-none">
            <svg className="w-full h-full">
              <path
                d={`M0,${inputRef.current?.offsetHeight || 50 / 2} Q${wavePhase * 10},${
                  (inputRef.current?.offsetHeight || 50) * 0.7
                } ${(inputRef.current?.offsetWidth || 200) / 2},${
                  (inputRef.current?.offsetHeight || 50) / 2
                } T${inputRef.current?.offsetWidth || 200},${
                  (inputRef.current?.offsetHeight || 50) / 2
                }`}
                stroke="url(#quantumWaveGradient)"
                strokeWidth="2"
                fill="none"
              />
              <defs>
                <linearGradient id="quantumWaveGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="rgba(99, 102, 241, 0.5)" />
                  <stop offset="50%" stopColor="rgba(139, 92, 246, 0.5)" />
                  <stop offset="100%" stopColor="rgba(236, 72, 153, 0.5)" />
                </linearGradient>
              </defs>
            </svg>
          </div>
        )}
        
        {/* Superposition overlay */}
        {superposition && (
          <div className="absolute inset-0 rounded-xl pointer-events-none">
            <div className="absolute inset-0 bg-gradient-to-r from-quantum-blue/5 via-transparent to-quantum-purple/5" />
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_1px_1px,rgba(255,255,255,0.1)_1px,transparent_1px)] bg-[length:10px_10px]" />
          </div>
        )}
      </div>
      
      {/* Messages */}
      <AnimatePresence>
        {(error || success) && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden"
          >
            <p
              className={`mt-2 text-sm ${error ? 'text-red-400' : 'text-green-400'}`}
            >
              {error || success}
            </p>
          </motion.div>
        )}
      </AnimatePresence>
      
      {/* Quantum probability indicator */}
      {superposition && (
        <div className="mt-2">
          <div className="flex items-center text-xs text-white/60">
            <span>Quantum Certainty:</span>
            <div className="ml-2 flex-1 h-1 bg-white/10 rounded-full overflow-hidden">
              <motion.div
                className={`h-full ${getQuantumIndicator()} rounded-full`}
                initial={{ width: "0%" }}
                animate={{ width: `${isValid === null ? 50 : isValid ? 100 : 0}%` }}
                transition={{ duration: 0.5 }}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// Quantum Form with entanglement
export const QuantumForm: React.FC<{
  children: React.ReactNode;
  onSubmit?: (data: any) => void;
  entangled?: boolean;
  className?: string;
}> = ({ children, onSubmit, entangled = true, className = '' }) => {
  const [formState, setFormState] = useState<'idle' | 'validating' | 'submitting'>('idle');
  const [quantumField, setQuantumField] = useState<number[][]>([]);
  
  useEffect(() => {
    if (entangled) {
      // Generate quantum field for visual effect
      const field = Array(10).fill(null).map((_, y) =>
        Array(10).fill(null).map((_, x) => Math.sin(x * y * 0.5) * 0.5 + 0.5)
      );
      setQuantumField(field);
    }
  }, [entangled]);
  
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormState('submitting');
    
    // Simulate quantum validation
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    if (onSubmit) {
      onSubmit(new FormData(e.target as HTMLFormElement));
    }
    
    setFormState('idle');
  };
  
  return (
    <form
      onSubmit={handleSubmit}
      className={`relative overflow-hidden rounded-2xl p-8 ${className}`}
    >
      {/* Quantum field background */}
      {entangled && (
        <div className="absolute inset-0 -z-10">
          <div className="absolute inset-0 bg-gradient-to-br from-quantum-blue/10 via-quantum-purple/10 to-quantum-pink/10" />
          {quantumField.map((row, y) =>
            row.map((intensity, x) => (
              <div
                key={`${x}-${y}`}
                className="absolute w-4 h-4 rounded-full"
                style={{
                  left: `${(x / 10) * 100}%`,
                  top: `${(y / 10) * 100}%`,
                  background: `radial-gradient(circle, rgba(99, 102, 241, ${intensity}) 0%, transparent 70%)`,
                }}
              />
            ))
          )}
        </div>
      )}
      
      {/* Form content */}
      <div className="space-y-6">
        {children}
      </div>
      
      {/* Entanglement connections */}
      {entangled && (
        <div className="absolute inset-0 -z-10 pointer-events-none">
          <svg className="w-full h-full">
            <defs>
              <linearGradient id="entanglementGradient">
                <stop offset="0%" stopColor="#8b5cf6" stopOpacity="0.3" />
                <stop offset="100%" stopColor="#ec4899" stopOpacity="0.3" />
              </linearGradient>
            </defs>
            {/* Generate random connection lines */}
            {Array.from({ length: 5 }).map((_, i) => (
              <path
                key={i}
                d={`M${Math.random() * 100}%,${Math.random() * 100}% Q${
                  Math.random() * 100
                }%,${Math.random() * 100}% ${Math.random() * 100}%,${
                  Math.random() * 100
                }%`}
                stroke="url(#entanglementGradient)"
                strokeWidth="1"
                fill="none"
                strokeDasharray="5,5"
              >
                <animate
                  attributeName="stroke-dashoffset"
                  from="0"
                  to="10"
                  dur="2s"
                  repeatCount="indefinite"
                />
              </path>
            ))}
          </svg>
        </div>
      )}
    </form>
  );
};