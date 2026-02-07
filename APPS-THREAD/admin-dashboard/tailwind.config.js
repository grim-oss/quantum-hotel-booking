/** @type {import('tailwindcss').Config} */
export default {
  content: [
    './index.html',
    './src/**/*.{js,ts,jsx,tsx}',
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        quantum: {
          primary: '#00ff9d',
          secondary: '#00d4ff',
          accent: '#ff00c3',
          bg: '#0f0f23',
          card: '#1a1a2e',
          border: '#2a2a3e',
          glow: 'rgba(0, 255, 157, 0.1)',
          danger: '#ff4757',
          warning: '#ffa502',
          success: '#2ed573',
          info: '#1e90ff',
        },
      },
      fontFamily: {
        mono: ['JetBrains Mono', 'monospace'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      animation: {
        'quantum-pulse': 'pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite',
      },
    },
  },
  plugins: [],
}