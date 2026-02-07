// APPS-THREAD/customer-web/src/components/layout/MobileLayout.tsx
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate, useLocation } from 'react-router-dom';
import { useQuantumLocalization } from '../../hooks/useQuantumLocalization';
import { QuantumSpinner } from '../ui/LoadingSpinner';

interface MobileLayoutProps {
  children: React.ReactNode;
  showBottomNav?: boolean;
  showFloatingAction?: boolean;
}

export const MobileLayout: React.FC<MobileLayoutProps> = ({
  children,
  showBottomNav = true,
  showFloatingAction = true,
}) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { t } = useQuantumLocalization();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('home');
  const [quantumPulse, setQuantumPulse] = useState(0);
  
  useEffect(() => {
    // Update active tab based on route
    const pathToTab: Record<string, string> = {
      '/': 'home',
      '/ai-assistant': 'ai',
      '/nft-gallery': 'nft',
      '/ar-view': 'ar',
      '/quantum-search': 'search',
    };
    
    setActiveTab(pathToTab[location.pathname] || 'home');
  }, [location.pathname]);
  
  useEffect(() => {
    // Quantum pulse animation
    const interval = setInterval(() => {
      setQuantumPulse((pulse) => (pulse + 0.05) % 1);
    }, 50);
    
    return () => clearInterval(interval);
  }, []);
  
  const navItems = [
    { id: 'home', label: t('hotel.booking'), icon: '🏨', path: '/' },
    { id: 'ai', label: t('ai.assistant'), icon: '🤖', path: '/ai-assistant' },
    { id: 'nft', label: 'NFT', icon: '🖼️', path: '/nft-gallery' },
    { id: 'ar', label: 'AR', icon: '👓', path: '/ar-view' },
    { id: 'search', label: t('common.search'), icon: '🔍', path: '/quantum-search' },
  ];
  
  const menuItems = [
    { label: 'Quantum Profile', icon: '👤', action: () => navigate('/profile') },
    { label: 'Settings', icon: '⚙️', action: () => navigate('/settings') },
    { label: 'Help', icon: '❓', action: () => navigate('/help') },
    { label: 'Logout', icon: '🚪', action: () => navigate('/logout') },
  ];
  
  return (
    <div className="relative min-h-screen bg-gradient-to-b from-gray-950 to-gray-900 overflow-hidden">
      {/* Mobile Header */}
      <header className="sticky top-0 z-50 px-4 py-3 bg-gradient-to-r from-gray-900/95 to-gray-950/95 backdrop-blur-xl border-b border-white/10">
        <div className="flex items-center justify-between">
          {/* Logo */}
          <div 
            className="flex items-center space-x-2"
            onClick={() => navigate('/')}
          >
            <div className="w-10 h-10 rounded-xl bg-gradient-to-r from-quantum-blue to-quantum-purple flex items-center justify-center">
              <span className="text-lg font-bold text-white">Q</span>
            </div>
            <div>
              <h1 className="text-lg font-bold text-white">EVIA</h1>
              <p className="text-xs text-white/60">Quantum</p>
            </div>
          </div>
          
          {/* Right Controls */}
          <div className="flex items-center space-x-3">
            <button
              onClick={() => navigate('/notifications')}
              className="relative p-2"
            >
              <div className="w-6 h-6 text-white/80">🔔</div>
              <div className="absolute -top-1 -right-1 w-3 h-3 rounded-full bg-red-500" />
            </button>
            
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="p-2"
            >
              <div className="w-6 h-6 flex flex-col justify-center space-y-1">
                <div className={`h-0.5 bg-white transition-all duration-300 ${isMenuOpen ? 'w-6 rotate-45 translate-y-1.5' : 'w-6'}`} />
                <div className={`h-0.5 bg-white transition-all duration-300 ${isMenuOpen ? 'opacity-0' : 'w-6'}`} />
                <div className={`h-0.5 bg-white transition-all duration-300 ${isMenuOpen ? 'w-6 -rotate-45 -translate-y-1.5' : 'w-6'}`} />
              </div>
            </button>
          </div>
        </div>
        
        {/* Quantum Pulse */}
        <div 
          className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-quantum-blue to-transparent"
          style={{
            transform: `translateX(${quantumPulse * 100 - 50}%)`,
            opacity: quantumPulse,
          }}
        />
      </header>
      
      {/* Mobile Menu */}
      <AnimatePresence>
        {isMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="fixed inset-x-0 top-16 z-40 px-4"
          >
            <div className="rounded-2xl bg-gray-900/95 backdrop-blur-xl border border-white/10 shadow-2xl overflow-hidden">
              {menuItems.map((item) => (
                <button
                  key={item.label}
                  onClick={() => {
                    item.action();
                    setIsMenuOpen(false);
                  }}
                  className="w-full px-4 py-4 flex items-center justify-between hover:bg-white/5 transition-colors duration-200 border-b border-white/10 last:border-b-0"
                >
                  <div className="flex items-center space-x-3">
                    <span className="text-xl">{item.icon}</span>
                    <span className="text-white">{item.label}</span>
                  </div>
                  <span className="text-white/40">→</span>
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      
      {/* Main Content */}
      <main className="pb-20">
        <div className="p-4">
          {children}
        </div>
      </main>
      
      {/* Bottom Navigation */}
      {showBottomNav && (
        <nav className="fixed bottom-0 left-0 right-0 z-40 px-2 py-3 bg-gradient-to-t from-gray-900/95 to-gray-950/95 backdrop-blur-xl border-t border-white/10">
          <div className="flex items-center justify-around">
            {navItems.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    setActiveTab(item.id);
                    navigate(item.path);
                  }}
                  className="flex flex-col items-center space-y-1 p-2"
                >
                  <div className={`relative text-2xl transition-all duration-300 ${isActive ? 'scale-110' : 'scale-100'}`}>
                    {item.icon}
                    {isActive && (
                      <div className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-quantum-blue animate-ping" />
                    )}
                  </div>
                  <span className={`text-xs transition-all duration-300 ${isActive ? 'text-white font-medium' : 'text-white/60'}`}>
                    {item.label}
                  </span>
                  
                  {/* Active indicator */}
                  {isActive && (
                    <div className="absolute -top-1 w-12 h-1 rounded-full bg-gradient-to-r from-quantum-blue to-quantum-purple" />
                  )}
                </button>
              );
            })}
          </div>
        </nav>
      )}
      
      {/* Floating Action Button */}
      {showFloatingAction && (
        <button
          onClick={() => navigate('/quantum-search')}
          className="fixed bottom-24 right-4 z-30 w-14 h-14 rounded-full bg-gradient-to-r from-quantum-blue to-quantum-purple shadow-2xl flex items-center justify-center"
          style={{
            boxShadow: `0 0 30px rgba(99, 102, 241, 0.5)`,
          }}
        >
          <span className="text-2xl text-white">🔍</span>
        </button>
      )}
      
      {/* Quantum Overlay Effects */}
      <div className="fixed inset-0 pointer-events-none -z-10">
        <div className="absolute top-1/4 left-1/4 w-48 h-48 bg-quantum-blue/5 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 right-1/4 w-48 h-48 bg-quantum-purple/5 rounded-full blur-3xl" />
      </div>
    </div>
  );
};