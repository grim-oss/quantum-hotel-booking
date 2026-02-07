// APPS-THREAD/customer-web/src/hooks/usePermission.ts
import { useState, useCallback } from 'react';

type PermissionName = 
  | 'camera'
  | 'microphone'
  | 'geolocation'
  | 'notifications'
  | 'accelerometer'
  | 'gyroscope'
  | 'magnetometer'
  | 'clipboard-read'
  | 'clipboard-write';

export const usePermission = (permissions: PermissionName[]) => {
  const [status, setStatus] = useState<Record<PermissionName, PermissionState>>(
    permissions.reduce((acc, perm) => ({ ...acc, [perm]: 'prompt' as PermissionState }), {} as any)
  );
  
  const request = useCallback(async (): Promise<boolean> => {
    try {
      const results = await Promise.all(
        permissions.map(async (permission) => {
          try {
            // Handle different permission APIs
            if (permission === 'geolocation') {
              return new Promise<PermissionState>((resolve) => {
                navigator.permissions?.query({ name: 'geolocation' })
                  .then(result => resolve(result.state))
                  .catch(() => resolve('prompt'));
              });
            } else if (permission === 'camera' || permission === 'microphone') {
              const stream = await navigator.mediaDevices.getUserMedia({
                [permission]: true
              });
              stream.getTracks().forEach(track => track.stop());
              return 'granted';
            } else if (permission === 'notifications') {
              const result = await Notification.requestPermission();
              return result as PermissionState;
            } else {
              // For other permissions, try the generic API
              const result = await navigator.permissions?.query({ 
                name: permission as PermissionName 
              } as any);
              return result?.state || 'prompt';
            }
          } catch (error) {
            console.error(`Permission request failed for ${permission}:`, error);
            return 'denied';
          }
        })
      );
      
      // Update status
      const newStatus = permissions.reduce((acc, perm, index) => ({
        ...acc,
        [perm]: results[index]
      }), {} as any);
      
      setStatus(newStatus);
      
      // Return true if all permissions are granted
      return results.every(result => result === 'granted');
      
    } catch (error) {
      console.error('Permission request failed:', error);
      return false;
    }
  }, [permissions]);
  
  const check = useCallback(async (): Promise<boolean> => {
    try {
      const results = await Promise.all(
        permissions.map(async (permission) => {
          try {
            if (permission === 'geolocation') {
              const result = await navigator.permissions?.query({ name: 'geolocation' });
              return result?.state || 'prompt';
            } else {
              const result = await navigator.permissions?.query({ 
                name: permission as PermissionName 
              } as any);
              return result?.state || 'prompt';
            }
          } catch (error) {
            return 'prompt';
          }
        })
      );
      
      // Update status
      const newStatus = permissions.reduce((acc, perm, index) => ({
        ...acc,
        [perm]: results[index]
      }), {} as any);
      
      setStatus(newStatus);
      
      return results.every(result => result === 'granted');
    } catch (error) {
      console.error('Permission check failed:', error);
      return false;
    }
  }, [permissions]);
  
  return {
    request,
    check,
    status,
    granted: Object.values(status).every(s => s === 'granted'),
    denied: Object.values(status).some(s => s === 'denied')
  };
};