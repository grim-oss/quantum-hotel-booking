// SHARED/utils/error-handler.ts
/**
 * QUANTUM ERROR HANDLER - Unified Error Handling Across Threads
 */

import { QuantumErrorHandler, QuantumError } from './quantum-helpers';
import { ThreadLogger } from './logger';

export class UnifiedErrorHandler {
  private static instance: UnifiedErrorHandler;
  private logger: ThreadLogger;
  private recoveryStrategies = new Map<string, RecoveryStrategy>();
  private errorMetrics = new Map<string, ErrorMetric>();
  
  private constructor() {
    this.logger = new ThreadLogger('error-handler', '|0⟩');
    this.initializeRecoveryStrategies();
    this.startMetricsCollection();
  }
  
  static getInstance(): UnifiedErrorHandler {
    if (!UnifiedErrorHandler.instance) {
      UnifiedErrorHandler.instance = new UnifiedErrorHandler();
    }
    return UnifiedErrorHandler.instance;
  }
  
  /**
   * Handle any error with quantum recovery
   */
  async handleError(
    error: Error | QuantumError,
    context: ErrorContext = {}
  ): Promise<ErrorResult> {
    const quantumError = this.ensureQuantumError(error, context);
    const errorId = this.generateErrorId();
    
    // Record error metric
    this.recordErrorMetric(quantumError);
    
    // Log error
    this.logger.error(quantumError.message, quantumError, {
      errorId,
      ...context,
      quantumState: quantumError.quantumState,
      entanglementBreak: quantumError.entanglementBreak,
    });
    
    // Attempt auto-recovery
    const recoveryAttempted = await this.attemptAutoRecovery(quantumError, context);
    
    // Notify monitoring
    await this.notifyMonitoring(quantumError, context, errorId);
    
    // Return result
    return {
      errorId,
      name: quantumError.name,
      message: quantumError.message,
      recovered: recoveryAttempted,
      quantumState: quantumError.quantumState,
      timestamp: new Date().toISOString(),
      recoverySteps: quantumError.recoverySteps,
      context,
    };
  }
  
  /**
   * Handle async operations with error boundary
   */
  async withErrorBoundary<T>(
    operation: string,
    callback: () => Promise<T>,
    context?: ErrorContext
  ): Promise<{ result?: T; error?: ErrorResult }> {
    try {
      const result = await QuantumErrorHandler.handleQuantumError(
        operation,
        callback,
        3, // maxRetries
        true // entanglementRecovery
      );
      
      return { result };
    } catch (error) {
      const errorResult = await this.handleError(error as Error, {
        operation,
        ...context,
      });
      
      return { error: errorResult };
    }
  }
  
  /**
   * Create error boundary for React components
   */
  createErrorBoundary(
    componentName: string,
    fallback?: React.ReactNode
  ): any {
    return QuantumErrorHandler.withQuantumErrorBoundary(
      (props: any) => {
        // This would be a React component
        return fallback || (
          <div className="quantum-error-boundary">
            <h3>Component Error: {componentName}</h3>
            <p>Quantum state collapsed. Attempting recovery...</p>
          </div>
        );
      }
    );
  }
  
  /**
   * Register custom recovery strategy
   */
  registerRecoveryStrategy(
    errorPattern: string,
    strategy: RecoveryStrategy
  ): void {
    this.recoveryStrategies.set(errorPattern, strategy);
    this.logger.info(`Recovery strategy registered: ${errorPattern}`, {
      strategy: strategy.name,
      priority: strategy.priority,
    });
  }
  
  /**
   * Get error metrics
   */
  getErrorMetrics(timeframe: 'hour' | 'day' | 'week' = 'day'): ErrorMetrics {
    const now = Date.now();
    let timeWindow = 24 * 60 * 60 * 1000; // day
    
    switch (timeframe) {
      case 'hour': timeWindow = 60 * 60 * 1000; break;
      case 'week': timeWindow = 7 * 24 * 60 * 60 * 1000; break;
    }
    
    const cutoff = now - timeWindow;
    const recentErrors: ErrorMetric[] = [];
    
    for (const metric of this.errorMetrics.values()) {
      if (metric.timestamp >= cutoff) {
        recentErrors.push(metric);
      }
    }
    
    // Group by error type
    const byType = new Map<string, number>();
    const byThread = new Map<string, number>();
    let total = 0;
    
    for (const error of recentErrors) {
      total++;
      
      // Count by type
      const typeCount = byType.get(error.type) || 0;
      byType.set(error.type, typeCount + 1);
      
      // Count by thread
      const threadCount = byThread.get(error.thread) || 0;
      byThread.set(error.thread, threadCount + 1);
    }
    
    // Calculate recovery rate
    const recoveredCount = recentErrors.filter(e => e.recovered).length;
    const recoveryRate = total > 0 ? recoveredCount / total : 1;
    
    return {
      timeframe,
      total,
      recoveryRate,
      byType: Object.fromEntries(byType),
      byThread: Object.fromEntries(byThread),
      recentErrors: recentErrors.slice(-10), // Last 10 errors
      timestamp: new Date().toISOString(),
    };
  }
  
  /**
   * Clear error metrics
   */
  clearMetrics(): void {
    this.errorMetrics.clear();
    this.logger.info('Error metrics cleared');
  }
  
  private ensureQuantumError(error: Error, context: ErrorContext): QuantumError {
    if ((error as QuantumError).quantumState !== undefined) {
      return error as QuantumError;
    }
    
    return QuantumErrorHandler.createQuantumError(
      error.message,
      'UNIFIED_ERROR',
      {
        originalError: error,
        recoverySteps: this.getDefaultRecoverySteps(context),
      }
    );
  }
  
  private async attemptAutoRecovery(
    error: QuantumError,
    context: ErrorContext
  ): Promise<boolean> {
    // Check for registered recovery strategies
    for (const [pattern, strategy] of this.recoveryStrategies.entries()) {
      if (this.matchesPattern(error, pattern)) {
        try {
          await strategy.recover(error, context);
          this.logger.info(`Auto-recovery successful using ${strategy.name}`, {
            error: error.message,
            pattern,
          });
          return true;
        } catch (recoveryError) {
          this.logger.error(`Auto-recovery failed for ${strategy.name}`, recoveryError, {
            originalError: error.message,
            pattern,
          });
        }
      }
    }
    
    // Try default quantum recovery
    return await QuantumErrorHandler.attemptAutoRecovery(error);
  }
  
  private async notifyMonitoring(
    error: QuantumError,
    context: ErrorContext,
    errorId: string
  ): Promise<void> {
    // In production, this would send to monitoring service
    const monitoringData = {
      errorId,
      name: error.name,
      message: error.message,
      stack: error.stack,
      quantumState: error.quantumState,
      entanglementBreak: error.entanglementBreak,
      context,
      timestamp: new Date().toISOString(),
    };
    
    // Send to quantum monitoring
    this.logger.quantum('Error sent to monitoring', monitoringData);
  }
  
  private recordErrorMetric(error: QuantumError): void {
    const metric: ErrorMetric = {
      id: this.generateErrorId(),
      type: error.name,
      message: error.message,
      thread: 'unknown', // Would be set by context
      quantumState: error.quantumState || '|0⟩',
      timestamp: Date.now(),
      recovered: false, // Will be updated if recovery succeeds
    };
    
    this.errorMetrics.set(metric.id, metric);
    
    // Keep only last 1000 metrics
    if (this.errorMetrics.size > 1000) {
      const oldestKey = Array.from(this.errorMetrics.keys())[0];
      this.errorMetrics.delete(oldestKey);
    }
  }
  
  private generateErrorId(): string {
    return `err_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }
  
  private matchesPattern(error: QuantumError, pattern: string): boolean {
    // Simple pattern matching
    if (pattern === '*') return true;
    if (pattern.includes('*')) {
      const regex = new RegExp(pattern.replace('*', '.*'));
      return regex.test(error.name) || regex.test(error.message);
    }
    return error.name.includes(pattern) || error.message.includes(pattern);
  }
  
  private getDefaultRecoverySteps(context: ErrorContext): string[] {
    const steps = [
      'Check quantum coherence',
      'Verify thread connections',
      'Reset to known good state',
      'Retry operation',
    ];
    
    if (context.operation) {
      steps.unshift(`Review operation: ${context.operation}`);
    }
    
    return steps;
  }
  
  private initializeRecoveryStrategies(): void {
    // Quantum entanglement recovery
    this.registerRecoveryStrategy('*entanglement*', {
      name: 'quantum-entanglement-recovery',
      priority: 1,
      recover: async (error, context) => {
        this.logger.info('Attempting entanglement recovery', context);
        await new Promise(resolve => setTimeout(resolve, 100));
        error.entanglementBreak = false;
        error.quantumState = '|0⟩';
      },
    });
    
    // Database connection recovery
    this.registerRecoveryStrategy('*database*', {
      name: 'database-reconnection',
      priority: 2,
      recover: async (error, context) => {
        this.logger.info('Attempting database reconnection', context);
        await new Promise(resolve => setTimeout(resolve, 500));
        // Simulate reconnection
      },
    });
    
    // Network recovery
    this.registerRecoveryStrategy('*network*', {
      name: 'network-recovery',
      priority: 3,
      recover: async (error, context) => {
        this.logger.info('Attempting network recovery', context);
        await new Promise(resolve => setTimeout(resolve, 1000));
        // Simulate network recovery
      },
    });
  }
  
  private startMetricsCollection(): void {
    // Collect metrics every minute
    setInterval(() => {
      const metrics = this.getErrorMetrics('hour');
      this.logger.quantum('Error metrics snapshot', metrics);
    }, 60000);
  }
}

export interface ErrorContext {
  operation?: string;
  thread?: string;
  component?: string;
  userId?: string;
  [key: string]: any;
}

export interface ErrorResult {
  errorId: string;
  name: string;
  message: string;
  recovered: boolean;
  quantumState?: string;
  timestamp: string;
  recoverySteps?: string[];
  context?: ErrorContext;
}

export interface RecoveryStrategy {
  name: string;
  priority: number;
  recover: (error: QuantumError, context: ErrorContext) => Promise<void>;
}

export interface ErrorMetric {
  id: string;
  type: string;
  message: string;
  thread: string;
  quantumState: string;
  timestamp: number;
  recovered: boolean;
}

export interface ErrorMetrics {
  timeframe: string;
  total: number;
  recoveryRate: number;
  byType: Record<string, number>;
  byThread: Record<string, number>;
  recentErrors: ErrorMetric[];
  timestamp: string;
}

// Export singleton
export default UnifiedErrorHandler.getInstance();