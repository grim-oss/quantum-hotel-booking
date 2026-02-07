// APPS-THREAD/customer-web/src/components/QuantumAssetLoader.tsx
import React, { useEffect, useState } from 'react';

interface QuantumAssets {
  wasmLoaded: boolean;
  iconsLoaded: boolean;
  localesLoaded: boolean;
  totalProgress: number;
}

export const QuantumAssetLoader: React.FC = () => {
  const [assets, setAssets] = useState<QuantumAssets>({
    wasmLoaded: false,
    iconsLoaded: false,
    localesLoaded: false,
    totalProgress: 0
  });

  useEffect(() => {
    const loadAssets = async () => {
      try {
        // Load WASM modules
        const wasmLoader = new Worker('/wasm/quantum-loader.js');
        wasmLoader.postMessage({ type: 'load' });
        
        wasmLoader.onmessage = (event) => {
          if (event.data.type === 'progress') {
            setAssets(prev => ({
              ...prev,
              wasmLoaded: event.data.loaded,
              totalProgress: Math.floor((prev.totalProgress + 33) / 2)
            }));
          }
        };

        // Preload icons
        const iconPromises = [
          '/favicon.ico',
          '/favicon.svg',
          '/icons/icon-192x192.png',
          '/icons/icon-512x512.png'
        ].map(src => {
          return new Promise((resolve) => {
            const img = new Image();
            img.src = src;
            img.onload = resolve;
            img.onerror = resolve;
          });
        });

        await Promise.all(iconPromises);
        setAssets(prev => ({
          ...prev,
          iconsLoaded: true,
          totalProgress: Math.floor((prev.totalProgress + 66) / 2)
        }));

        // Preload locales
        const localePromises = [
          '/locales/en.json',
          '/locales/am.json',
          '/locales/ti.json',
          '/locales/om.json',
          '/locales/so.json'
        ].map(async (src) => {
          try {
            await fetch(src);
            return true;
          } catch {
            return false;
          }
        });

        await Promise.all(localePromises);
        setAssets(prev => ({
          ...prev,
          localesLoaded: true,
          totalProgress: 100
        }));

      } catch (error) {
        console.error('Failed to load quantum assets:', error);
      }
    };

    loadAssets();
  }, []);

  if (assets.totalProgress < 100) {
    return (
      <div className="quantum-asset-loader">
        <div className="quantum-progress">
          <div 
            className="progress-bar" 
            style={{ width: `${assets.totalProgress}%` }}
          />
        </div>
        <div className="asset-status">
          <span className={assets.wasmLoaded ? 'loaded' : ''}>
            {assets.wasmLoaded ? '✅' : '🔄'} Quantum WASM
          </span>
          <span className={assets.iconsLoaded ? 'loaded' : ''}>
            {assets.iconsLoaded ? '✅' : '🔄'} Quantum Icons
          </span>
          <span className={assets.localesLoaded ? 'loaded' : ''}>
            {assets.localesLoaded ? '✅' : '🔄'} Multi-language
          </span>
        </div>
        <p>Loading quantum assets... {assets.totalProgress}%</p>
      </div>
    );
  }

  return null;
};