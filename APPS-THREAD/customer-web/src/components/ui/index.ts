// APPS-THREAD/customer-web/src/components/ui/index.ts
export { QuantumButton, QuantumButtonGroup } from './Button';
export { QuantumCard, QuantumCardGrid } from './Card';
export { QuantumInput, QuantumForm } from './Input';
export { QuantumModal, QuantumModalManager } from './Modal';
export { QuantumSpinner } from './LoadingSpinner';

// Re-export hooks
export { 
  useQuantumState,
  useQuantumEntanglement,
  useQuantumAnimation,
  useQuantumDrag,
  useQuantumResize,
} from '../../hooks/useQuantumUI';

// Type exports
export type { QuantumButtonProps } from './Button';
export type { QuantumCardProps } from './Card';
export type { QuantumInputProps } from './Input';
export type { QuantumModalProps } from './Modal';
export type { QuantumSpinnerProps } from './LoadingSpinner';

// Quantum UI Constants
export const QUANTUM_CONSTANTS = {
  ANIMATION_DURATION: {
    FAST: 150,
    NORMAL: 300,
    SLOW: 500,
  },
  COLORS: {
    BLUE: '#3b82f6',
    PURPLE: '#8b5cf6',
    PINK: '#ec4899',
    GREEN: '#10b981',
    TEAL: '#06b6d4',
    ORANGE: '#f59e0b',
    RED: '#ef4444',
    SPARKLE: '#06f7ff',
  },
  GRADIENTS: {
    QUANTUM: 'linear-gradient(135deg, #3b82f6, #8b5cf6, #ec4899)',
    ENTANGLED: 'linear-gradient(135deg, #10b981, #06b6d4, #0ea5e9)',
    SUPERPOSITION: 'linear-gradient(135deg, #f59e0b, #fbbf24, #ef4444)',
  },
  SHADOWS: {
    SM: '0 1px 2px 0 rgba(0, 0, 0, 0.05)',
    MD: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
    LG: '0 10px 15px -3px rgba(0, 0, 0, 0.1)',
    XL: '0 20px 25px -5px rgba(0, 0, 0, 0.1)',
    QUANTUM: '0 0 20px rgba(59, 130, 246, 0.5)',
    ENTANGLED: '0 0 20px rgba(16, 185, 129, 0.5)',
    SUPERPOSITION: '0 0 20px rgba(245, 158, 11, 0.5)',
  },
  BREAKPOINTS: {
    SM: 640,
    MD: 768,
    LG: 1024,
    XL: 1280,
    XXL: 1536,
  },
  Z_INDEX: {
    BASE: 0,
    OVERLAY: 10,
    MODAL: 50,
    TOOLTIP: 100,
    NOTIFICATION: 1000,
  },
};

// Quantum UI Utility Functions
export const quantumUtils = {
  // Generate random quantum state
  randomState: (): '0' | '1' | '+' | '-' => {
    const states: Array<'0' | '1' | '+' | '-'> = ['0', '1', '+', '-'];
    return states[Math.floor(Math.random() * states.length)];
  },
  
  // Calculate probability amplitude
  probabilityAmplitude: (state: '0' | '1' | '+' | '-', measurement: '0' | '1'): number => {
    const probabilities = {
      '0': { '0': 1, '1': 0 },
      '1': { '0': 0, '1': 1 },
      '+': { '0': 0.5, '1': 0.5 },
      '-': { '0': 0.5, '1': 0.5 },
    };
    return probabilities[state][measurement];
  },
  
  // Create entangled pair
  createEntangledPair: (): [string, string] => {
    const id1 = `entangled-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    const id2 = `entangled-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    return [id1, id2];
  },
  
  // Debounce with quantum uncertainty
  quantumDebounce: <T extends (...args: any[]) => any>(
    func: T,
    delay: number,
    uncertainty: number = 0.1
  ): ((...args: Parameters<T>) => void) => {
    let timeoutId: NodeJS.Timeout;
    
    return (...args: Parameters<T>) => {
      clearTimeout(timeoutId);
      
      // Add quantum uncertainty to delay
      const actualDelay = delay * (1 + (Math.random() - 0.5) * uncertainty * 2);
      
      timeoutId = setTimeout(() => {
        func(...args);
      }, actualDelay);
    };
  },
  
  // Throttle with quantum probability
  quantumThrottle: <T extends (...args: any[]) => any>(
    func: T,
    limit: number,
    probability: number = 0.8
  ): ((...args: Parameters<T>) => void) => {
    let inThrottle: boolean;
    
    return (...args: Parameters<T>) => {
      if (!inThrottle || Math.random() > probability) {
        func(...args);
        inThrottle = true;
        setTimeout(() => (inThrottle = false), limit);
      }
    };
  },
  
  // Generate quantum color based on state
  getQuantumColor: (state: '0' | '1' | '+' | '-', opacity: number = 1): string => {
    const colors = {
      '0': `rgba(59, 130, 246, ${opacity})`,
      '1': `rgba(139, 92, 246, ${opacity})`,
      '+': `rgba(16, 185, 129, ${opacity})`,
      '-': `rgba(245, 158, 11, ${opacity})`,
    };
    return colors[state];
  },
};