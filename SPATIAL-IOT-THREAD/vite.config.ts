import react from '@vitejs/plugin-react';
import { resolve } from 'path';
import { defineConfig } from 'vite';
import quantum from 'vite-plugin-quantum';
import topLevelAwait from 'vite-plugin-top-level-await';
import wasm from 'vite-plugin-wasm';

export default defineConfig({
  plugins: [
    react({
      jsxImportSource: 'react',
      babel: {
        plugins: [
          ['@babel/plugin-transform-runtime', { regenerator: true }]
        ]
      }
    }),
    wasm(),
    topLevelAwait(),
    quantum({
      thread: 'spatial-iot',
      entanglement: true,
      superposition: 3,
      coherence: 5000
    })
  ],

  resolve: {
    alias: {
      '@spatial': resolve(__dirname, 'src'),
      '@quantum-core': resolve(__dirname, '../../quantum-core-thread/src'),
      '@ai-thread': resolve(__dirname, '../../ai-thread/src'),
      '@blockchain-thread': resolve(__dirname, '../../blockchain-thread/src'),
      '@shared': resolve(__dirname, '../../shared')
    }
  },

  optimizeDeps: {
    exclude: [
      'quantum-circuit',
      'quantum-entanglement',
      'three',
      'webxr',
      'mqtt'
    ],
    include: [
      'react',
      'react-dom',
      'react/jsx-runtime'
    ]
  },

  build: {
    target: 'es2022',
    minify: 'terser',
    sourcemap: true,
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'src/spatial-iot-thread.ts'),
        ar: resolve(__dirname, 'src/ar-vr/index.ts'),
        iot: resolve(__dirname, 'src/iot-devices/index.ts'),
        physics: resolve(__dirname, 'src/spatial-physics/index.ts')
      },
      output: {
        format: 'es',
        dir: 'dist',
        entryFileNames: '[name].js',
        chunkFileNames: 'chunks/[name]-[hash].js',
        assetFileNames: 'assets/[name]-[hash][extname]',
        manualChunks: {
          quantum: [
            'quantum-circuit',
            'quantum-entanglement',
            'quantum-superposition'
          ],
          three: ['three', '@react-three/fiber', '@react-three/drei'],
          iot: ['mqtt', 'ws', 'serialport'],
          physics: ['cannon-es', 'rapier', 'gl-matrix']
        }
      },
      treeshake: {
        preset: 'smallest',
        moduleSideEffects: true
      }
    },
    chunkSizeWarningLimit: 1000,
    reportCompressedSize: false
  },

  server: {
    port: 5173,
    host: true,
    fs: {
      strict: false,
      allow: ['..', '../../shared']
    },
    headers: {
      'Cross-Origin-Opener-Policy': 'same-origin',
      'Cross-Origin-Embedder-Policy': 'require-corp'
    }
  },

  worker: {
    format: 'es',
    plugins: () => [wasm(), topLevelAwait()]
  },

  // Quantum-specific optimizations
  quantum: {
    maxQubits: 4096,
    entanglementPool: 256,
    superpositionDepth: 3,
    teleportation: true,
    coherenceCheck: true
  },

  // Spatial-specific settings
  spatial: {
    ar: {
      supported: true,
      requiredFeatures: ['hit-test', 'anchors', 'dom-overlay']
    },
    vr: {
      supported: true,
      requiredFeatures: ['hand-tracking', 'stage']
    },
    iot: {
      maxDevices: 1000,
      protocols: ['mqtt', 'ws', 'bluetooth']
    }
  }
});