// APPS-THREAD/customer-web/src/hooks/useEventEmitter.ts
import { useRef, useCallback } from 'react';

type EventHandler = (...args: any[]) => void;
type EventMap = Map<string, Set<EventHandler>>;

export const useEventEmitter = () => {
  const eventsRef = useRef<EventMap>(new Map());
  
  const on = useCallback((event: string, handler: EventHandler) => {
    if (!eventsRef.current.has(event)) {
      eventsRef.current.set(event, new Set());
    }
    eventsRef.current.get(event)!.add(handler);
  }, []);
  
  const off = useCallback((event: string, handler: EventHandler) => {
    if (eventsRef.current.has(event)) {
      eventsRef.current.get(event)!.delete(handler);
      
      // Clean up empty event sets
      if (eventsRef.current.get(event)!.size === 0) {
        eventsRef.current.delete(event);
      }
    }
  }, []);
  
  const emit = useCallback((event: string, ...args: any[]) => {
    if (eventsRef.current.has(event)) {
      const handlers = eventsRef.current.get(event)!;
      handlers.forEach(handler => {
        try {
          handler(...args);
        } catch (error) {
          console.error(`Error in event handler for "${event}":`, error);
        }
      });
    }
  }, []);
  
  const once = useCallback((event: string, handler: EventHandler) => {
    const onceHandler = (...args: any[]) => {
      handler(...args);
      off(event, onceHandler);
    };
    on(event, onceHandler);
  }, [on, off]);
  
  const removeAll = useCallback((event?: string) => {
    if (event) {
      eventsRef.current.delete(event);
    } else {
      eventsRef.current.clear();
    }
  }, []);
  
  const listenerCount = useCallback((event: string): number => {
    return eventsRef.current.get(event)?.size || 0;
  }, []);
  
  const eventNames = useCallback((): string[] => {
    return Array.from(eventsRef.current.keys());
  }, []);
  
  return {
    on,
    off,
    emit,
    once,
    removeAll,
    listenerCount,
    eventNames
  };
};