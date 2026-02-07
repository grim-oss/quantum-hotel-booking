import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import { resolve } from 'path';
import { visualizer } from 'rollup-plugin-visualizer';
import wasm from 'vite-plugin-wasm';
import topLevelAwait from 'vite-plugin-top-level-await';
import { viteStaticCopy } from 'vite-plugin-static-copy';
import mkcert from 'vite-plugin-mkcert';

// Thread aliases - pointing to other threads in the monorepo
const threadAliases = {
  '@quantum-thread': resolve(__dirname, '../../quantum-core-thread/src'),
  '@ai-thread': resolve(__dirname, '../../ai-thread/src'),
  '@blockchain-thread': resolve(__dirname, '../../blockchain-thread/src'),
  '@spatial-iot-thread': resolve(__dirname, '../../spatial-iot-thread/src'),
  '@thread-orchestration': resolve(__dirname, '../../thread-orchestration/src'),
  '@shared': resolve(__dirname, '../../shared'),
};

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  
  return {
    root: __dirname,
    base: env.VITE_BASE_URL || '/',
    
    resolve: {
      alias: {
        ...threadAliases,
        '@': resolve(__dirname, './src'),
        '@components': resolve(__dirname, './src/components'),
        '@hooks': resolve(__dirname, './src/hooks'),
        '@lib': resolve(__dirname, './src/lib'),
        '@utils': resolve(__dirname, './src/utils'),
        '@stores': resolve(__dirname, './src/stores'),
        '@styles': resolve(__dirname, './src/styles'),
        '@pages': resolve(__dirname, './src/pages'),
      },
    },
    
    plugins: [
      react({
        babel: {
          plugins: [
            ['@babel/plugin-proposal-decorators', { legacy: true }],
            ['@babel/plugin-proposal-class-properties', { loose: true }],
          ],
        },
      }),
      wasm(),
      topLevelAwait(),
      mkcert(),
      viteStaticCopy({
        targets: [
          {
            src: '../../quantum-core-thread/dist/wasm/*.wasm',
            dest: 'wasm',
          },
          {
            src: './public/locales/*.json',
            dest: 'locales',
          },
        ],
      }),
      mode === 'analyze' && visualizer({
        filename: './dist/stats.html',
        gzipSize: true,
        brotliSize: true,
      }),
    ],
    
    optimizeDeps: {
      include: [
        'react',
        'react-dom',
        'react-router-dom',
        'zustand',
        '@tanstack/react-query',
        'three',
        '@react-three/fiber',
        '@react-three/drei',
        'ethers',
        'viem',
        'wagmi',
      ],
      exclude: ['@quantum-thread', '@ai-thread', '@blockchain-thread', '@spatial-iot-thread'],
    },
    
    build: {
      target: 'es2022',
      outDir: 'dist',
      sourcemap: mode !== 'production',
      minify: mode === 'production' ? 'terser' : false,
      terserOptions: {
        compress: {
          drop_console: mode === 'production',
          drop_debugger: mode === 'production',
        },
      },
      rollupOptions: {
        input: {
          main: resolve(__dirname, 'index.html'),
        },
        output: {
          manualChunks(id) {
            // Quantum thread splitting
            if (id.includes('quantum-core-thread')) {
              return 'quantum';
            }
            if (id.includes('ai-thread')) {
              return 'ai';
            }
            if (id.includes('blockchain-thread')) {
              return 'blockchain';
            }
            if (id.includes('spatial-iot-thread')) {
              return 'spatial';
            }
            if (id.includes('node_modules')) {
              if (id.includes('react') || id.includes('react-dom')) {
                return 'vendor-react';
              }
              if (id.includes('three')) {
                return 'vendor-three';
              }
              if (id.includes('ethers') || id.includes('viem')) {
                return 'vendor-web3';
              }
              return 'vendor';
            }
          },
          chunkFileNames: 'assets/[name]-[hash].js',
          entryFileNames: 'assets/[name]-[hash].js',
          assetFileNames: 'assets/[name]-[hash].[ext]',
        },
      },
      chunkSizeWarningLimit: 1000,
    },
    
    server: {
      port: 5173,
      host: true,
      https: true,
      fs: {
        strict: false,
        allow: ['..', '../../quantum-core-thread', '../../ai-thread'],
      },
      proxy: {
        '/api/quantum': {
          target: 'http://localhost:3001',
          changeOrigin: true,
        },
        '/api/ai': {
          target: 'http://localhost:3002',
          changeOrigin: true,
        },
        '/api/blockchain': {
          target: 'http://localhost:3003',
          changeOrigin: true,
        },
        '/api/spatial': {
          target: 'http://localhost:3004',
          changeOrigin: true,
        },
      },
    },
    
    preview: {
      port: 4173,
      host: true,
    },
    
    define: {
      __QUANTUM_ENV__: JSON.stringify(mode),
      __THREAD_VERSION__: JSON.stringify(env.VITE_THREAD_VERSION || '1.0.0'),
      __QUANTUM_API_URL__: JSON.stringify(env.VITE_QUANTUM_API_URL),
      __AI_API_URL__: JSON.stringify(env.VITE_AI_API_URL),
      __BLOCKCHAIN_RPC__: JSON.stringify(env.VITE_BLOCKCHAIN_RPC),
      __SPATIAL_WS__: JSON.stringify(env.VITE_SPATIAL_WS),
    },
    
    css: {
      modules: {
        localsConvention: 'camelCaseOnly',
      },
      preprocessorOptions: {
        scss: {
          additionalData: `@import "@styles/quantum-variables.scss";`,
        },
      },
    },
    
    worker: {
      format: 'es',
      plugins: () => [wasm(), topLevelAwait()],
    },
  };
});