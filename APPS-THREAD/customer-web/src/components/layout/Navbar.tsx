// APPS-THREAD/customer-web/src/components/layout/Navbar.tsx
import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate, useLocation } from 'react-router-dom';
import { QuantumEntanglement } from '@quantum-core-thread';
import { useQuantumLocalization } from '../../hooks/useQuantumLocalization';
import { QuantumSpinner } from '../ui/LoadingSpinner';

interface NavbarProps {
  onCollapse?: () => void;
  collapsed?: boolean;
  quantumState?: number;
  entanglementLevel?: number;
}

export const Navbar: React.FC<NavbarProps> = ({
  onCollapse,
  collapsed = false,
  quantumState = 0,
  entanglementLevel = 0,
}) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { t, changeLanguage, currentLang } = useQuantumLocalization();
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [notificationCount, setNotificationCount] = useState(3);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [activeThread, setActiveThread] = useState('quantum');
  const [quantumPulse, setQuantumPulse] = useState(0);
  const navbarRef = useRef<HTMLElement>(null);
  
  // Quantum pulse effect
  useEffect(() => {
    const interval = setInterval(() => {
      setQuantumPulse((pulse) => (pulse + 0.1) % 1);
    }, 50);
    
    return () => clearInterval(interval);
  }, []);
  
  // Thread entanglement monitoring
  useEffect(() => {
    const quantum = new QuantumEntanglement('navbar');
    
    const threads = ['ai', 'blockchain', 'spatial', 'iot'];
    threads.forEach((thread) => {
      quantum.connect(thread, (state) => {
        if (state === 1 && location.pathname.includes(thread)) {
          setActiveThread(thread);
        }
      });
    });
    
    return () => quantum.disconnect();
  }, [location.pathname]);
  
  const navItems = [
    { path: '/', label: t('hotel.booking'), icon: '🏨', thread: 'quantum' },
    { path: '/ai-assistant', label: t('ai.assistant'), icon: '🤖', thread: 'ai' },
    { path: '/nft-gallery', label: t('nft.collectible'), icon: '🖼️', thread: 'blockchain' },
    { path: '/ar-view', label: t('spatial.ar'), icon: '👓', thread: 'spatial' },
    { path: '/iot-control', label: 'IoT', icon: '🔌', thread: 'iot' },
    { path: '/quantum-search', label: t('quantum.quantumSearch'), icon: '🔍', thread: 'quantum' },
  ];
  
  const userMenuItems = [
    { label: 'Quantum Profile', action: () => navigate('/profile') },
    { label: 'NFT Collection', action: () => navigate('/nft-collection') },
    { label: 'Booking History', action: () => navigate('/bookings') },
    { label: 'Quantum Settings', action: () => navigate('/settings') },
    { label: 'Logout', action: () => navigate('/logout') },
  ];
  
  const languages = [
    { code: 'en', label: '🌐 English', emoji: '🇺🇸' },
    { code: 'am', label: '🇪🇹 አማርኛ', emoji: '🇪🇹' },
    { code: 'ti', label: '🇪🇷 ትግርኛ', emoji: '🇪🇷' },
    { code: 'om', label: '🇪🇹 Afaan Oromoo', emoji: '🇪🇹' },
    { code: 'so', label: '🇸🇴 Soomaali', emoji: '🇸🇴' },
  ];
  
  const handleQuantumSearch = () => {
    if (searchQuery.trim()) {
      // Trigger quantum search with superposition
      navigate(`/quantum-search?q=${encodeURIComponent(searchQuery)}`);
      setIsSearchOpen(false);
      setSearchQuery('');
    }
  };
  
  const createQuantumNotification = () => {
    const notification = document.createElement('div');
    notification.className = 'quantum-notification';
    
    const messages = [
      'Quantum state updated',
      'AI assistant ready',
      'NFT minted successfully',
      'Spatial view activated',
      'IoT device connected',
    ];
    
    const randomMessage = messages[Math.floor(Math.random() * messages.length)];
    notification.innerHTML = `
      <div class="quantum-notification-content">
        <div class="w-2 h-2 rounded-full bg-quantum-blue mr-2"></div>
        <span>${randomMessage}</span>
      </div>
    `;
    
    document.body.appendChild(notification);
    
    // Animate notification
    setTimeout(() => notification.remove(), 3000);
  };
  
  return (
    <motion.nav
      ref={navbarRef}
      initial={{ y: -20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      className={`sticky top-0 z-50 border-b border-white/10 bg-gradient-to-r from-gray-900/95 to-gray-950/95 backdrop-blur-xl ${collapsed ? 'pl-20' : ''}`}
    >
      <div className="px-6 py-4">
        <div className="flex items-center justify-between">
          {/* Logo & Brand */}
          <div className="flex items-center space-x-4">
            <button
              onClick={onCollapse}
              className="p-2 rounded-lg hover:bg-white/5 transition-colors duration-200"
              title={collapsed ? 'Expand' : 'Collapse'}
            >
              <div className="w-6 h-6 flex items-center justify-center">
                {collapsed ? (
                  <div className="text-white">→</div>
                ) : (
                  <div className="text-white">←</div>
                )}
              </div>
            </button>
            
            <div 
              className="flex items-center space-x-3 cursor-pointer"
              onClick={() => navigate('/')}
            >
              <div className="relative">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-r from-quantum-blue to-quantum-purple flex items-center justify-center">
                  <span className="text-xl font-bold text-white">Q</span>
                </div>
                <div className="absolute -top-1 -right-1 w-4 h-4">
                  <div className="absolute inset-0 bg-quantum-green rounded-full animate-ping" />
                  <div className="absolute inset-0.5 bg-quantum-green rounded-full" />
                </div>
              </div>
              
              <div>
                <h1 className="text-xl font-bold bg-gradient-to-r from-quantum-blue via-quantum-purple to-quantum-pink bg-clip-text text-transparent">
                  EVIA Quantum
                </h1>
                <p className="text-xs text-white/60">
                  Hotel Booking {quantumState ? '|1⟩' : '|0⟩'}
                </p>
              </div>
            </div>
            
            {/* Thread Status Indicators */}
            <div className="hidden md:flex items-center space-x-2 ml-6">
              {['ai', 'blockchain', 'spatial', 'iot'].map((thread) => (
                <div
                  key={thread}
                  className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all duration-300 ${
                    activeThread === thread
                      ? 'bg-gradient-to-r from-quantum-blue/20 to-quantum-purple/20 border border-quantum-blue/30'
                      : 'bg-white/5 hover:bg-white/10'
                  }`}
                >
                  <div className="flex items-center space-x-2">
                    <div 
                      className={`w-2 h-2 rounded-full animate-pulse ${
                        activeThread === thread ? 'bg-quantum-blue' : 'bg-white/40'
                      }`}
                    />
                    <span className="text-white/80 capitalize">{thread}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
          
          {/* Center: Search & Navigation */}
          <div className="flex-1 max-w-2xl mx-8">
            {/* Quantum Search Bar */}
            <div className="relative">
              <div className="flex items-center">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleQuantumSearch()}
                  placeholder={`${t('common.search')} with quantum algorithms...`}
                  className="w-full px-4 py-3 pl-12 rounded-xl bg-white/5 backdrop-blur-sm border border-white/10 text-white placeholder-white/40 focus:outline-none focus:ring-2 focus:ring-quantum-blue/50 transition-all duration-300"
                />
                <div className="absolute left-4 top-1/2 transform -translate-y-1/2">
                  <div className="w-5 h-5 text-white/60">
                    <QuantumSpinner size="sm" color="blue" quantumEffect={searchQuery.length > 0} />
                  </div>
                </div>
                <button
                  onClick={handleQuantumSearch}
                  className="absolute right-2 top-1/2 transform -translate-y-1/2 px-4 py-1.5 rounded-lg bg-gradient-to-r from-quantum-blue to-quantum-purple hover:from-quantum-purple hover:to-quantum-pink transition-all duration-300 text-white text-sm font-medium"
                >
                  {t('quantum.quantumSearch')}
                </button>
              </div>
              
              {/* Search Suggestions */}
              {isSearchOpen && searchQuery && (
                <div className="absolute top-full left-0 right-0 mt-2 rounded-xl bg-gray-900/95 backdrop-blur-xl border border-white/10 shadow-2xl overflow-hidden">
                  <div className="p-4">
                    <div className="flex items-center justify-between mb-3">
                      <h4 className="text-sm font-semibold text-white">Quantum Suggestions</h4>
                      <span className="text-xs text-quantum-blue">Powered by Grover's Algorithm</span>
                    </div>
                    
                    {['Luxury Suite', 'Quantum Hotel', 'AI Assistant', 'NFT Experience'].map((suggestion) => (
                      <div
                        key={suggestion}
                        className="px-3 py-2 rounded-lg hover:bg-white/5 cursor-pointer transition-colors duration-200"
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-white/90">{suggestion}</span>
                          <span className="text-xs text-white/40">94% match</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
          
          {/* Right: User Controls */}
          <div className="flex items-center space-x-4">
            {/* Language Selector */}
            <div className="relative">
              <button
                onClick={() => {
                  const currentIndex = languages.findIndex(lang => lang.code === currentLang);
                  const nextIndex = (currentIndex + 1) % languages.length;
                  changeLanguage(languages[nextIndex].code as any);
                }}
                className="p-2 rounded-lg hover:bg-white/5 transition-colors duration-200 group"
                title="Change Language"
              >
                <div className="flex items-center space-x-2">
                  <span className="text-xl">
                    {languages.find(lang => lang.code === currentLang)?.emoji}
                  </span>
                  <span className="text-sm text-white/70 group-hover:text-white">
                    {currentLang.toUpperCase()}
                  </span>
                </div>
              </button>
              
              {/* Language Dropdown */}
              <AnimatePresence>
                {false && ( // Set to true to show dropdown
                  <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className="absolute top-full right-0 mt-2 w-48 rounded-xl bg-gray-900/95 backdrop-blur-xl border border-white/10 shadow-2xl overflow-hidden"
                  >
                    {languages.map((lang) => (
                      <button
                        key={lang.code}
                        onClick={() => changeLanguage(lang.code as any)}
                        className={`w-full px-4 py-3 text-left hover:bg-white/5 transition-colors duration-200 ${
                          currentLang === lang.code ? 'bg-quantum-blue/10' : ''
                        }`}
                      >
                        <div className="flex items-center space-x-3">
                          <span className="text-lg">{lang.emoji}</span>
                          <span className="text-white">{lang.label}</span>
                        </div>
                      </button>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
            
            {/* Notifications */}
            <div className="relative">
              <button
                onClick={() => {
                  setNotificationCount(0);
                  createQuantumNotification();
                }}
                className="p-2 rounded-lg hover:bg-white/5 transition-colors duration-200 relative"
              >
                <div className="w-6 h-6 text-white/80">
                  🔔
                </div>
                {notificationCount > 0 && (
                  <div className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-gradient-to-r from-red-500 to-red-600 flex items-center justify-center">
                    <span className="text-xs font-bold text-white">{notificationCount}</span>
                  </div>
                )}
              </button>
            </div>
            
            {/* Quantum State Toggle */}
            <div className="hidden md:block">
              <div className="px-3 py-1.5 rounded-full bg-gradient-to-r from-quantum-blue/10 to-quantum-purple/10 border border-quantum-blue/20">
                <div className="flex items-center space-x-2">
                  <div className={`w-2 h-2 rounded-full ${quantumState ? 'bg-green-500' : 'bg-blue-500'}`} />
                  <span className="text-xs text-white/80">
                    {quantumState ? '|1⟩' : '|0⟩'}
                  </span>
                  <div className="text-xs text-white/60">
                    {entanglementLevel}%
                  </div>
                </div>
              </div>
            </div>
            
            {/* User Menu */}
            <div className="relative">
              <button
                onClick={() => setUserMenuOpen(!userMenuOpen)}
                className="flex items-center space-x-3 p-2 rounded-xl hover:bg-white/5 transition-all duration-300 group"
              >
                <div className="relative">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-r from-quantum-blue to-quantum-purple flex items-center justify-center">
                    <span className="text-white font-semibold">U</span>
                  </div>
                  <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-gradient-to-r from-green-500 to-teal-500 rounded-full border-2 border-gray-900" />
                </div>
                
                <div className="hidden md:block text-left">
                  <div className="text-sm font-medium text-white">Quantum User</div>
                  <div className="text-xs text-white/60">Platinum Member</div>
                </div>
                
                <div className={`transform transition-transform duration-300 ${userMenuOpen ? 'rotate-180' : ''}`}>
                  <div className="w-5 h-5 text-white/60">▼</div>
                </div>
              </button>
              
              {/* User Menu Dropdown */}
              <AnimatePresence>
                {userMenuOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: -10, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -10, scale: 0.95 }}
                    className="absolute top-full right-0 mt-2 w-64 rounded-xl bg-gray-900/95 backdrop-blur-xl border border-white/10 shadow-2xl overflow-hidden z-50"
                    onClick={(e) => e.stopPropagation()}
                  >
                    {/* User Info */}
                    <div className="p-4 border-b border-white/10">
                      <div className="flex items-center space-x-3">
                        <div className="w-12 h-12 rounded-full bg-gradient-to-r from-quantum-blue to-quantum-purple flex items-center justify-center">
                          <span className="text-white font-semibold text-lg">U</span>
                        </div>
                        <div>
                          <h3 className="font-semibold text-white">Quantum User</h3>
                          <p className="text-sm text-white/60">user@evia-quantum.com</p>
                        </div>
                      </div>
                      <div className="mt-4">
                        <div className="flex items-center justify-between text-sm">
                          <span className="text-white/70">Quantum Rank</span>
                          <span className="text-quantum-sparkle font-semibold">Platinum</span>
                        </div>
                        <div className="h-1 bg-white/10 rounded-full overflow-hidden mt-1">
                          <div className="h-full bg-gradient-to-r from-quantum-blue to-quantum-purple" style={{ width: '85%' }} />
                        </div>
                      </div>
                    </div>
                    
                    {/* Menu Items */}
                    <div className="p-2">
                      {userMenuItems.map((item) => (
                        <button
                          key={item.label}
                          onClick={() => {
                            item.action();
                            setUserMenuOpen(false);
                          }}
                          className="w-full px-4 py-3 rounded-lg text-left hover:bg-white/5 transition-colors duration-200 flex items-center justify-between"
                        >
                          <span className="text-white/90">{item.label}</span>
                          <span className="text-white/40">→</span>
                        </button>
                      ))}
                    </div>
                    
                    {/* Quantum Status */}
                    <div className="p-4 border-t border-white/10">
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-white/70">Quantum Connection</span>
                        <div className="flex items-center space-x-2">
                          <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                          <span className="text-green-400">Secure</span>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
        
        {/* Bottom Navigation */}
        <div className="mt-4">
          <div className="flex items-center justify-between">
            <div className="flex space-x-1 overflow-x-auto">
              {navItems.map((item) => {
                const isActive = location.pathname === item.path;
                return (
                  <button
                    key={item.path}
                    onClick={() => navigate(item.path)}
                    className={`px-4 py-2.5 rounded-xl transition-all duration-300 whitespace-nowrap ${
                      isActive
                        ? 'bg-gradient-to-r from-quantum-blue/20 to-quantum-purple/20 border border-quantum-blue/30 text-white'
                        : 'text-white/70 hover:text-white hover:bg-white/5'
                    }`}
                  >
                    <div className="flex items-center space-x-2">
                      <span className="text-lg">{item.icon}</span>
                      <span className="font-medium">{item.label}</span>
                      {isActive && (
                        <div className="w-2 h-2 rounded-full bg-quantum-blue animate-pulse" />
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
            
            {/* Quantum Metrics */}
            <div className="hidden lg:flex items-center space-x-6">
              <div className="flex items-center space-x-2">
                <div className="text-sm text-white/60">Coherence:</div>
                <div className="w-24 h-1 bg-white/10 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-gradient-to-r from-green-500 to-teal-500 rounded-full transition-all duration-1000"
                    style={{ width: `${85 + Math.sin(Date.now() / 1000) * 10}%` }}
                  />
                </div>
              </div>
              
              <div className="flex items-center space-x-2">
                <div className="text-sm text-white/60">Entanglement:</div>
                <div className="w-24 h-1 bg-white/10 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-gradient-to-r from-blue-500 to-purple-500 rounded-full transition-all duration-1000"
                    style={{ width: `${entanglementLevel}%` }}
                  />
                </div>
              </div>
              
              <div className="text-xs text-white/40">
                v1.0.0 • Quantum Entanglement
              </div>
            </div>
          </div>
        </div>
      </div>
      
      {/* Quantum Pulse Effect */}
      <div 
        className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-quantum-blue to-transparent"
        style={{
          transform: `translateX(${quantumPulse * 100 - 50}%)`,
          opacity: quantumPulse,
        }}
      />
      
      {/* Quantum Notification Container */}
      <div className="fixed top-20 right-4 z-[100]" id="quantum-notifications" />
    </motion.nav>
  );
};

// Quantum Notification CSS
const QuantumNotificationCSS = `
  .quantum-notification {
    position: fixed;
    top: 20px;
    right: 20px;
    padding: 12px 16px;
    background: rgba(30, 41, 59, 0.95);
    backdrop-filter: blur(10px);
    border: 1px solid rgba(99, 102, 241, 0.3);
    border-radius: 12px;
    color: white;
    font-size: 14px;
    z-index: 9999;
    animation: quantum-notification-slide 0.3s ease-out;
    box-shadow: 0 10px 25px rgba(0, 0, 0, 0.3);
  }
  
  .quantum-notification-content {
    display: flex;
    align-items: center;
  }
  
  @keyframes quantum-notification-slide {
    from {
      transform: translateX(100%);
      opacity: 0;
    }
    to {
      transform: translateX(0);
      opacity: 1;
    }
  }
`;

// Inject notification CSS
if (typeof document !== 'undefined') {
  const style = document.createElement('style');
  style.textContent = QuantumNotificationCSS;
  document.head.appendChild(style);
}