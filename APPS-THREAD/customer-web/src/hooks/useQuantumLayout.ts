// APPS-THREAD/customer-web/src/hooks/useQuantumLayout.ts
import { useState, useEffect, useCallback } from 'react';
import { useLocation } from 'react-router-dom';
import { QuantumEntanglement } from '@quantum-core-thread';

export const useQuantumLayout = () => {
  const [collapsed, setCollapsed] = useState(false);
  const [activeThread, setActiveThread] = useState('quantum');
  const [entanglementLevel, setEntanglementLevel] = useState(0);
  const [layoutVibration, setLayoutVibration] = useState(0);
  const location = useLocation();
  
  // Detect active thread based on route
  useEffect(() => {
    const path = location.pathname;
    if (path.includes('/ai')) setActiveThread('ai');
    else if (path.includes('/blockchain') || path.includes('/nft')) setActiveThread('blockchain');
    else if (path.includes('/ar') || path.includes('/vr') || path.includes('/spatial')) setActiveThread('spatial');
    else if (path.includes('/iot')) setActiveThread('iot');
    else setActiveThread('quantum');
  }, [location]);
  
  // Monitor thread entanglement
  useEffect(() => {
    const quantum = new QuantumEntanglement('layout-monitor');
    
    const threads = ['ai', 'blockchain', 'spatial', 'iot'];
    let totalEntanglement = 0;
    
    threads.forEach((thread) => {
      quantum.connect(thread, (state) => {
        totalEntanglement += state;
        setEntanglementLevel(totalEntanglement);
      });
    });
    
    // Layout vibration for quantum effects
    const vibrationInterval = setInterval(() => {
      setLayoutVibration(Math.random() * 2 - 1); // -1 to 1
    }, 100);
    
    return () => {
      quantum.disconnect();
      clearInterval(vibrationInterval);
    };
  }, []);
  
  const toggleCollapse = useCallback(() => {
    setCollapsed(!collapsed);
  }, [collapsed]);
  
  const getThreadColor = useCallback((thread: string) => {
    const colors: Record<string, string> = {
      quantum: 'from-quantum-blue to-quantum-purple',
      ai: 'from-quantum-green to-quantum-teal',
      blockchain: 'from-quantum-purple to-quantum-pink',
      spatial: 'from-quantum-orange to-quantum-yellow',
      iot: 'from-quantum-cyan to-quantum-blue',
    };
    return colors[thread] || colors.quantum;
  }, []);
  
  const getThreadIcon = useCallback((thread: string) => {
    const icons: Record<string, string> = {
      quantum: '⚛️',
      ai: '🤖',
      blockchain: '⛓️',
      spatial: '👓',
      iot: '🔌',
    };
    return icons[thread] || '⚛️';
  }, []);
  
  const collapseAllThreads = useCallback(() => {
    // Simulate quantum collapse
    setEntanglementLevel(0);
    
    // Trigger vibration
    setLayoutVibration(5);
    setTimeout(() => setLayoutVibration(0), 500);
  }, []);
  
  return {
    collapsed,
    toggleCollapse,
    activeThread,
    entanglementLevel,
    layoutVibration,
    getThreadColor,
    getThreadIcon,
    collapseAllThreads,
  };
};

export const useQuantumResponsive = () => {
  const [isMobile, setIsMobile] = useState(false);
  const [isTablet, setIsTablet] = useState(false);
  const [isDesktop, setIsDesktop] = useState(true);
  
  useEffect(() => {
    const checkScreenSize = () => {
      const width = window.innerWidth;
      setIsMobile(width < 768);
      setIsTablet(width >= 768 && width < 1024);
      setIsDesktop(width >= 1024);
    };
    
    checkScreenSize();
    window.addEventListener('resize', checkScreenSize);
    
    return () => window.removeEventListener('resize', checkScreenSize);
  }, []);
  
  const getLayoutVariant = useCallback(() => {
    if (isMobile) return 'mobile';
    if (isTablet) return 'tablet';
    return 'desktop';
  }, [isMobile, isTablet]);
  
  const getGridColumns = useCallback((defaultColumns: number) => {
    if (isMobile) return 1;
    if (isTablet) return Math.min(2, defaultColumns);
    return defaultColumns;
  }, [isMobile, isTablet]);
  
  return {
    isMobile,
    isTablet,
    isDesktop,
    getLayoutVariant,
    getGridColumns,
  };
};

export const useQuantumScroll = () => {
  const [scrollY, setScrollY] = useState(0);
  const [scrollDirection, setScrollDirection] = useState<'up' | 'down'>('up');
  const [scrollProgress, setScrollProgress] = useState(0);
  
  useEffect(() => {
    let lastScrollY = window.scrollY;
    
    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      const scrollHeight = document.documentElement.scrollHeight - window.innerHeight;
      const progress = (currentScrollY / scrollHeight) * 100;
      
      setScrollY(currentScrollY);
      setScrollDirection(currentScrollY > lastScrollY ? 'down' : 'up');
      setScrollProgress(progress);
      lastScrollY = currentScrollY;
    };
    
    window.addEventListener('scroll', handleScroll, { passive: true });
    
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);
  
  const scrollToTop = useCallback(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);
  
  const scrollToElement = useCallback((elementId: string) => {
    const element = document.getElementById(elementId);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  }, []);
  
  return {
    scrollY,
    scrollDirection,
    scrollProgress,
    scrollToTop,
    scrollToElement,
  };
};