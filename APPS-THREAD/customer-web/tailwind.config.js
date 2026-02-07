/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        quantum: {
          50: '#f0f9ff',
          100: '#e0f2fe',
          200: '#bae6fd',
          300: '#7dd3fc',
          400: '#38bdf8',
          500: '#0ea5e9',
          600: '#0284c7',
          700: '#0369a1',
          800: '#075985',
          900: '#0c4a6e',
          electric: '#00f3ff',
          entangled: '#9333ea',
          superposition: '#f59e0b',
          collapse: '#ef4444',
        },
        ai: {
          primary: '#10b981',
          secondary: '#8b5cf6',
        },
        blockchain: {
          primary: '#f97316',
          secondary: '#f59e0b',
        },
        spatial: {
          primary: '#3b82f6',
          secondary: '#6366f1',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
        quantum: ['JetBrains Mono', 'monospace'],
      },
      animation: {
        'quantum-spin': 'quantum-spin 2s linear infinite',
        'entanglement': 'entanglement 3s ease-in-out infinite',
        'superposition': 'superposition 4s ease-in-out infinite',
        'quantum-float': 'quantum-float 6s ease-in-out infinite',
        'pulse-quantum': 'pulse-quantum 2s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'wave-particle': 'wave-particle 5s linear infinite',
      },
      keyframes: {
        'quantum-spin': {
          '0%, 100%': { transform: 'rotate(0deg)' },
          '50%': { transform: 'rotate(180deg)' },
        },
        'entanglement': {
          '0%, 100%': { opacity: 0.5, transform: 'scale(1)' },
          '50%': { opacity: 1, transform: 'scale(1.05)' },
        },
        'superposition': {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-20px)' },
        },
        'quantum-float': {
          '0%, 100%': { transform: 'translate(0, 0) rotate(0deg)' },
          '25%': { transform: 'translate(10px, -10px) rotate(90deg)' },
          '50%': { transform: 'translate(0, -20px) rotate(180deg)' },
          '75%': { transform: 'translate(-10px, -10px) rotate(270deg)' },
        },
        'pulse-quantum': {
          '0%, 100%': { opacity: 1 },
          '50%': { opacity: 0.5 },
        },
        'wave-particle': {
          '0%': { transform: 'translateX(-100%)' },
          '100%': { transform: 'translateX(100%)' },
        },
      },
      backdropBlur: {
        quantum: '20px',
      },
      backgroundImage: {
        'quantum-gradient': 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        'entangled-gradient': 'radial-gradient(circle at 50% 50%, rgba(147, 51, 234, 0.1), transparent 70%)',
        'superposition-gradient': 'conic-gradient(from 0deg, #0ea5e9, #9333ea, #f59e0b, #0ea5e9)',
      },
      boxShadow: {
        'quantum': '0 0 30px rgba(14, 165, 233, 0.3)',
        'quantum-lg': '0 0 50px rgba(147, 51, 234, 0.5)',
        'quantum-inner': 'inset 0 0 20px rgba(14, 165, 233, 0.2)',
      },
    },
  },
  plugins: [
    require('@tailwindcss/forms'),
    require('@tailwindcss/typography'),
    require('@tailwindcss/aspect-ratio'),
    function({ addUtilities }) {
      const newUtilities = {
        '.quantum-text-gradient': {
          background: 'linear-gradient(90deg, #00f3ff 0%, #9333ea 50%, #f59e0b 100%)',
          '-webkit-background-clip': 'text',
          '-webkit-text-fill-color': 'transparent',
          'background-clip': 'text',
        },
        '.quantum-border-gradient': {
          border: '2px solid transparent',
          background: 'linear-gradient(white, white) padding-box, linear-gradient(90deg, #00f3ff, #9333ea) border-box',
        },
        '.quantum-blur': {
          backdropFilter: 'blur(20px)',
        },
        '.quantum-glass': {
          background: 'rgba(255, 255, 255, 0.05)',
          backdropFilter: 'blur(10px)',
          border: '1px solid rgba(255, 255, 255, 0.1)',
        },
      };
      addUtilities(newUtilities);
    },
  ],
};