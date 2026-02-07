// APPS-THREAD/customer-web/src/hooks/useDeviceMotion.ts
import { useState, useEffect } from 'react';

interface DeviceMotion {
  acceleration: { x: number | null; y: number | null; z: number | null };
  accelerationIncludingGravity: { x: number | null; y: number | null; z: number | null };
  rotationRate: { alpha: number | null; beta: number | null; gamma: number | null };
  interval: number;
}

interface DeviceOrientation {
  alpha: number | null;
  beta: number | null;
  gamma: number | null;
}

export const useDeviceMotion = () => {
  const [motion, setMotion] = useState<DeviceMotion | null>(null);
  const [orientation, setOrientation] = useState<DeviceOrientation | null>(null);
  const [isSupported, setIsSupported] = useState(false);
  const [permissionGranted, setPermissionGranted] = useState(false);
  
  useEffect(() => {
    // Check if DeviceMotion and DeviceOrientation are supported
    const motionSupported = 'DeviceMotionEvent' in window;
    const orientationSupported = 'DeviceOrientationEvent' in window;
    
    setIsSupported(motionSupported && orientationSupported);
    
    if (!motionSupported || !orientationSupported) {
      console.warn('Device motion/orientation not supported');
      return;
    }
    
    // Request permission if needed (iOS 13+)
    if (typeof (DeviceMotionEvent as any).requestPermission === 'function') {
      (DeviceMotionEvent as any).requestPermission()
        .then((permissionState: string) => {
          if (permissionState === 'granted') {
            setPermissionGranted(true);
            startListening();
          }
        })
        .catch(console.error);
    } else {
      setPermissionGranted(true);
      startListening();
    }
    
    function startListening() {
      const handleMotion = (event: DeviceMotionEvent) => {
        setMotion({
          acceleration: {
            x: event.acceleration?.x || null,
            y: event.acceleration?.y || null,
            z: event.acceleration?.z || null
          },
          accelerationIncludingGravity: {
            x: event.accelerationIncludingGravity?.x || null,
            y: event.accelerationIncludingGravity?.y || null,
            z: event.accelerationIncludingGravity?.z || null
          },
          rotationRate: {
            alpha: event.rotationRate?.alpha || null,
            beta: event.rotationRate?.beta || null,
            gamma: event.rotationRate?.gamma || null
          },
          interval: event.interval || 0
        });
      };
      
      const handleOrientation = (event: DeviceOrientationEvent) => {
        setOrientation({
          alpha: event.alpha,
          beta: event.beta,
          gamma: event.gamma
        });
      };
      
      window.addEventListener('devicemotion', handleMotion);
      window.addEventListener('deviceorientation', handleOrientation);
      
      return () => {
        window.removeEventListener('devicemotion', handleMotion);
        window.removeEventListener('deviceorientation', handleOrientation);
      };
    }
    
    const cleanup = startListening();
    
    return cleanup;
  }, []);
  
  return {
    motion,
    orientation,
    isSupported,
    permissionGranted,
    
    // Derived values
    isMoving: motion ? 
      Math.sqrt(
        (motion.acceleration.x || 0) ** 2 +
        (motion.acceleration.y || 0) ** 2 +
        (motion.acceleration.z || 0) ** 2
      ) > 0.1 : false,
    
    isRotating: orientation ?
      Math.abs(orientation.alpha || 0) > 1 ||
      Math.abs(orientation.beta || 0) > 1 ||
      Math.abs(orientation.gamma || 0) > 1 : false,
    
    // Utility methods
    getMotionVector: () => {
      if (!motion) return { x: 0, y: 0, z: 0 };
      return {
        x: motion.acceleration.x || 0,
        y: motion.acceleration.y || 0,
        z: motion.acceleration.z || 0
      };
    },
    
    getOrientationVector: () => {
      if (!orientation) return { alpha: 0, beta: 0, gamma: 0 };
      return {
        alpha: orientation.alpha || 0,
        beta: orientation.beta || 0,
        gamma: orientation.gamma || 0
      };
    }
  };
};