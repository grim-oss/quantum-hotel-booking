// APPS-THREAD/customer-web/src/components/layout/index.ts
export { QuantumLayout, QuantumErrorBoundary } from './Layout';
export { Navbar } from './Navbar';
export { DashboardLayout } from './DashboardLayout';
export { MobileLayout } from './MobileLayout';
export { PageLayout, SectionLayout, GridLayout } from './PageLayout';

// Export hooks
export { 
  useQuantumLayout,
  useQuantumResponsive,
  useQuantumScroll,
} from '../../hooks/useQuantumLayout';

// Export types
export type { QuantumLayoutProps } from './Layout';
export type { NavbarProps } from './Navbar';
export type { DashboardLayoutProps } from './DashboardLayout';
export type { MobileLayoutProps } from './MobileLayout';
export type { PageLayoutProps, SectionLayoutProps, GridLayoutProps } from './PageLayout';

// Layout Constants
export const LAYOUT_CONSTANTS = {
  SIDEBAR_WIDTH: {
    EXPANDED: 256, // 16rem
    COLLAPSED: 80, // 5rem
  },
  NAVBAR_HEIGHT: 64, // 4rem
  MOBILE_BREAKPOINT: 768,
  TABLET_BREAKPOINT: 1024,
  DESKTOP_BREAKPOINT: 1280,
  
  // Animation durations
  TRANSITION_DURATION: {
    FAST: 150,
    NORMAL: 300,
    SLOW: 500,
  },
  
  // Quantum effects
  QUANTUM_EFFECTS: {
    PARTICLE_COUNT: 50,
    GLOW_INTENSITY: 0.3,
    VIBRATION_INTENSITY: 1,
  },
  
  // Thread configurations
  THREADS: {
    QUANTUM: { color: '#3b82f6', icon: '⚛️' },
    AI: { color: '#10b981', icon: '🤖' },
    BLOCKCHAIN: { color: '#8b5cf6', icon: '⛓️' },
    SPATIAL: { color: '#f59e0b', icon: '👓' },
    IOT: { color: '#06b6d4', icon: '🔌' },
  },
};