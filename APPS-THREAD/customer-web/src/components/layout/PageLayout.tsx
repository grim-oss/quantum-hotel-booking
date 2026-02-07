// APPS-THREAD/customer-web/src/components/layout/PageLayout.tsx
import React, { ReactNode } from 'react';
import { motion } from 'framer-motion';
import { QuantumSpinner } from '../ui/LoadingSpinner';

interface PageLayoutProps {
  title: string;
  subtitle?: string;
  children: ReactNode;
  actions?: ReactNode;
  loading?: boolean;
  error?: string | null;
  onRetry?: () => void;
  quantumEffects?: boolean;
  className?: string;
}

export const PageLayout: React.FC<PageLayoutProps> = ({
  title,
  subtitle,
  children,
  actions,
  loading = false,
  error = null,
  onRetry,
  quantumEffects = true,
  className = '',
}) => {
  return (
    <div className={`relative ${className}`}>
      {/* Quantum background effects */}
      {quantumEffects && (
        <div className="absolute inset-0 -z-10">
          <div className="absolute inset-0 bg-gradient-to-br from-gray-950/50 via-gray-900/30 to-gray-950/50" />
          <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-quantum-blue/30 to-transparent" />
        </div>
      )}
      
      {/* Header */}
      <motion.header
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-white mb-2">{title}</h1>
            {subtitle && (
              <p className="text-white/60">{subtitle}</p>
            )}
          </div>
          
          {actions && (
            <div className="flex items-center space-x-3">
              {actions}
            </div>
          )}
        </div>
      </motion.header>
      
      {/* Error State */}
      {error && (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="mb-6 p-6 rounded-2xl bg-gradient-to-br from-red-900/20 to-red-950/20 backdrop-blur-sm border border-red-500/20"
        >
          <div className="flex items-start justify-between">
            <div>
              <h3 className="text-lg font-semibold text-white mb-1">Quantum Error</h3>
              <p className="text-white/70 mb-4">{error}</p>
              {onRetry && (
                <button
                  onClick={onRetry}
                  className="px-4 py-2 rounded-lg bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 transition-all duration-300 text-white font-medium"
                >
                  Retry Quantum Operation
                </button>
              )}
            </div>
          </div>
        </motion.div>
      )}
      
      {/* Loading State */}
      {loading ? (
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="text-center">
            <QuantumSpinner
              size="lg"
              color="rainbow"
              text="Initializing quantum state..."
              quantumEffect={true}
              superposition={true}
            />
          </div>
        </div>
      ) : (
        /* Content */
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
        >
          {children}
        </motion.div>
      )}
      
      {/* Quantum Footer Note */}
      {quantumEffects && (
        <div className="mt-12 pt-6 border-t border-white/10">
          <div className="flex items-center justify-between text-sm text-white/40">
            <div className="flex items-center space-x-2">
              <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
              <span>Quantum System Online</span>
            </div>
            <span>Powered by EVIA Quantum Core v1.0</span>
          </div>
        </div>
      )}
    </div>
  );
};

// Section Layout Component
interface SectionLayoutProps {
  title?: string;
  subtitle?: string;
  children: ReactNode;
  actions?: ReactNode;
  className?: string;
}

export const SectionLayout: React.FC<SectionLayoutProps> = ({
  title,
  subtitle,
  children,
  actions,
  className = '',
}) => {
  return (
    <div className={`mb-8 ${className}`}>
      {(title || actions) && (
        <div className="flex items-center justify-between mb-6">
          {title && (
            <div>
              <h2 className="text-xl font-semibold text-white mb-1">{title}</h2>
              {subtitle && (
                <p className="text-white/60 text-sm">{subtitle}</p>
              )}
            </div>
          )}
          
          {actions && (
            <div className="flex items-center space-x-2">
              {actions}
            </div>
          )}
        </div>
      )}
      
      <div className="bg-gradient-to-br from-white/5 to-white/10 backdrop-blur-sm rounded-2xl border border-white/10 p-6">
        {children}
      </div>
    </div>
  );
};

// Grid Layout Component
interface GridLayoutProps {
  children: ReactNode;
  columns?: 1 | 2 | 3 | 4;
  gap?: 'sm' | 'md' | 'lg';
  className?: string;
}

export const GridLayout: React.FC<GridLayoutProps> = ({
  children,
  columns = 3,
  gap = 'md',
  className = '',
}) => {
  const gridColumns = {
    1: 'grid-cols-1',
    2: 'grid-cols-1 sm:grid-cols-2',
    3: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3',
    4: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4',
  };
  
  const gaps = {
    sm: 'gap-4',
    md: 'gap-6',
    lg: 'gap-8',
  };
  
  return (
    <div className={`grid ${gridColumns[columns]} ${gaps[gap]} ${className}`}>
      {children}
    </div>
  );
};