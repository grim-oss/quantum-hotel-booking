// APPS-THREAD/customer-web/src/hooks/useWebSocket.ts
import { useState, useEffect, useCallback, useRef } from 'react';

interface WebSocketOptions {
  url: string;
  protocols?: string | string[];
  reconnectAttempts?: number;
  reconnectInterval?: number;
  onOpen?: (event: Event) => void;
  onClose?: (event: CloseEvent) => void;
  onError?: (event: Event) => void;
  onMessage?: (event: MessageEvent) => void;
}

export const useWebSocket = (options: WebSocketOptions) => {
  const [status, setStatus] = useState<'connecting' | 'open' | 'closing' | 'closed' | 'error'>('connecting');
  const [lastMessage, setLastMessage] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);
  const [reconnectCount, setReconnectCount] = useState(0);
  
  const wsRef = useRef<WebSocket | null>(null);
  const reconnectTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  
  const connect = useCallback(async (): Promise<WebSocket> => {
    return new Promise((resolve, reject) => {
      try {
        // Close existing connection
        if (wsRef.current) {
          wsRef.current.close();
        }
        
        setStatus('connecting');
        setError(null);
        
        const ws = new WebSocket(options.url, options.protocols);
        
        ws.onopen = (event) => {
          console.log('🔗 WebSocket connected:', options.url);
          setStatus('open');
          setReconnectCount(0);
          
          if (options.onOpen) {
            options.onOpen(event);
          }
          
          resolve(ws);
        };
        
        ws.onclose = (event) => {
          console.log('🔌 WebSocket closed:', event.code, event.reason);
          setStatus('closed');
          
          if (options.onClose) {
            options.onClose(event);
          }
          
          // Attempt reconnect if not clean close
          if (event.code !== 1000 && reconnectCount < (options.reconnectAttempts || 5)) {
            attemptReconnect();
          }
        };
        
        ws.onerror = (event) => {
          console.error('💥 WebSocket error:', event);
          setStatus('error');
          setError('WebSocket connection failed');
          
          if (options.onError) {
            options.onError(event);
          }
        };
        
        ws.onmessage = (event) => {
          try {
            const data = JSON.parse(event.data);
            setLastMessage(data);
            
            if (options.onMessage) {
              options.onMessage(event);
            }
          } catch (error) {
            console.error('Failed to parse WebSocket message:', error);
          }
        };
        
        wsRef.current = ws;
      } catch (error) {
        console.error('Failed to create WebSocket:', error);
        reject(error);
      }
    });
  }, [options, reconnectCount]);
  
  const attemptReconnect = useCallback(() => {
    if (reconnectTimeoutRef.current) {
      clearTimeout(reconnectTimeoutRef.current);
    }
    
    const nextCount = reconnectCount + 1;
    setReconnectCount(nextCount);
    
    const delay = (options.reconnectInterval || 3000) * Math.min(nextCount, 5);
    
    console.log(`🔄 Attempting reconnect ${nextCount}/${options.reconnectAttempts || 5} in ${delay}ms`);
    
    reconnectTimeoutRef.current = setTimeout(() => {
      connect();
    }, delay);
  }, [options.reconnectInterval, options.reconnectAttempts, reconnectCount, connect]);
  
  const send = useCallback((data: any) => {
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      const message = typeof data === 'string' ? data : JSON.stringify(data);
      wsRef.current.send(message);
      return true;
    }
    
    console.warn('WebSocket not connected, cannot send message');
    return false;
  }, []);
  
  const close = useCallback((code?: number, reason?: string) => {
    if (wsRef.current) {
      wsRef.current.close(code || 1000, reason);
      wsRef.current = null;
    }
    
    if (reconnectTimeoutRef.current) {
      clearTimeout(reconnectTimeoutRef.current);
      reconnectTimeoutRef.current = null;
    }
    
    setStatus('closed');
  }, []);
  
  // Auto-connect on mount
  useEffect(() => {
    connect();
    
    // Cleanup on unmount
    return () => {
      close();
    };
  }, []);
  
  return {
    connect,
    send,
    close,
    status,
    lastMessage,
    error,
    reconnectCount,
    isConnected: status === 'open'
  };
};