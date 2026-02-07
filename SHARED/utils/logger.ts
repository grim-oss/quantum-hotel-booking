// SHARED/utils/logger.ts
/**
 * QUANTUM-AWARE LOGGER - Thread-Specific Logging with Entanglement
 */

import { QuantumLogger, LogLevel, LogEntry, LogOptions } from './quantum-helpers';

export class ThreadLogger {
  private threadName: string;
  private quantumState: string;
  private context: Record<string, any>;
  
  constructor(
    threadName: string,
    quantumState: string = '|0⟩',
    context: Record<string, any> = {}
  ) {
    this.threadName = threadName;
    this.quantumState = quantumState;
    this.context = context;
  }
  
  /**
   * Thread-specific debug logging
   */
  debug(message: string, data?: any, options?: Partial<LogOptions>): void {
    QuantumLogger.log('debug', message, this.enrichData(data), {
      thread: this.threadName,
      quantumState: this.quantumState,
      ...options,
    });
  }
  
  /**
   * Thread-specific info logging
   */
  info(message: string, data?: any, options?: Partial<LogOptions>): void {
    QuantumLogger.log('info', message, this.enrichData(data), {
      thread: this.threadName,
      quantumState: this.quantumState,
      ...options,
    });
  }
  
  /**
   * Thread-specific warning logging
   */
  warn(message: string, data?: any, options?: Partial<LogOptions>): void {
    QuantumLogger.log('warn', message, this.enrichData(data), {
      thread: this.threadName,
      quantumState: '|1⟩', // Warning state
      ...options,
    });
  }
  
  /**
   * Thread-specific error logging
   */
  error(message: string, error?: Error, data?: any, options?: Partial<LogOptions>): void {
    QuantumLogger.log('error', message, this.enrichData({
      error: error ? {
        name: error.name,
        message: error.message,
        stack: error.stack,
      } : undefined,
      ...data,
    }), {
      thread: this.threadName,
      quantumState: '|-⟩', // Error state
      ...options,
    });
  }
  
  /**
   * Quantum-specific logging
   */
  quantum(message: string, data?: any, options?: Partial<LogOptions>): void {
    QuantumLogger.log('quantum', message, this.enrichData(data), {
      thread: this.threadName,
      quantumState: this.quantumState,
      ...options,
    });
  }
  
  /**
   * Performance logging
   */
  performance(operation: string, duration: number, metrics?: any): void {
    QuantumLogger.performance(`${this.threadName}:${operation}`, duration, {
      ...metrics,
      thread: this.threadName,
    });
  }
  
  /**
   * Create child logger with additional context
   */
  createChild(subThread: string, additionalContext?: Record<string, any>): ThreadLogger {
    return new ThreadLogger(
      `${this.threadName}:${subThread}`,
      this.quantumState,
      { ...this.context, ...additionalContext }
    );
  }
  
  /**
   * Update quantum state
   */
  setQuantumState(state: string): void {
    this.quantumState = state;
  }
  
  /**
   * Add context
   */
  addContext(key: string, value: any): void {
    this.context[key] = value;
  }
  
  /**
   * Remove context
   */
  removeContext(key: string): void {
    delete this.context[key];
  }
  
  /**
   * Get thread logs
   */
  getLogs(filter?: any): LogEntry[] {
    return QuantumLogger.getLogs({
      thread: this.threadName,
      ...filter,
    });
  }
  
  private enrichData(data?: any): any {
    return {
      ...this.context,
      ...data,
      _thread: this.threadName,
      _quantumState: this.quantumState,
      _timestamp: new Date().toISOString(),
    };
  }
}

// Pre-configured thread loggers
export const QuantumThreadLogger = new ThreadLogger('quantum-core', '|Φ⁺⟩');
export const AIThreadLogger = new ThreadLogger('ai-thread', '|+⟩');
export const BlockchainThreadLogger = new ThreadLogger('blockchain-thread', '|Ψ⁺⟩');
export const SpatialIoTThreadLogger = new ThreadLogger('spatial-iot-thread', '|0⟩');
export const AppsThreadLogger = new ThreadLogger('apps-thread', '|-⟩');
export const OrchestrationThreadLogger = new ThreadLogger('orchestration', '|Φ⁺⟩');

// Default export
export default ThreadLogger;