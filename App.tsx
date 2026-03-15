
import React, { useState, useEffect, useRef } from 'react';
import { HashRouter as Router, Routes, Route, NavLink, Navigate, useNavigate } from 'react-router-dom';
import { Icons } from './src/components/Icons';
import { supabase } from './services/supabaseClient';
import { AuthProvider, useAuth } from './services/auth';
import StudentDashboard from './pages/StudentDashboard';
import CurriculumHub from './pages/CurriculumHub';
import LiveStudio from './pages/LiveStudio';
import PortfolioEngine from './pages/PortfolioEngine';
import CareerServices from './pages/CareerServices';
import ScholarshipPortal from './pages/ScholarshipPortal';
import KnowledgeBase from './pages/KnowledgeBase';
import KnowledgeVideo from './pages/KnowledgeVideo';
import Pricing from './pages/Pricing';
import Checkout from './pages/Checkout';
import CheckoutSuccess from './pages/CheckoutSuccess';
import ProfileSettings from './pages/ProfileSettings';
import ElenaAssistant from './src/components/ElenaAssistant';
import Logo from './src/components/Logo';
import Footer from './src/components/Footer';
import ThemeToggle from './src/components/ThemeToggle';
import { ThemeProvider, useTheme } from './src/context/ThemeContext';
import Landing from './Landing';
import AuthCallback from './AuthCallback';
import ModuleView from './pages/ModuleView';

const SidebarLink = ({ to, label, icon: Icon, onClick }: { to: string; label: string; icon: React.FC; onClick?: () => void }) => (
  <NavLink
    to={to}
    onClick={onClick}
    className={({ isActive }) =>
      `flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 group ${
        isActive 
          ? 'bg-[#3EC6FF] text-black font-bold shadow-[0_0_20px_rgba(62,198,255,0.3)]' 
          : 'text-zinc-500 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-200 dark:hover:bg-zinc-900'
      }`
    }
  >
    <Icon />
    <span className="text-xs font-mono uppercase tracking-widest">{label}</span>
  </NavLink>
);

const HeaderUser = () => {
  const { user, profile, signOut } = useAuth();
  const [isMenuOpen, setMenuOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setMenuOpen(false);
      }
    };
    if (isMenuOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isMenuOpen]);

  const handleSignOut = async () => {
    setMenuOpen(false);
    await signOut();
    navigate('/');
  };

  if (!user) return null;

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  const displayName = profile?.full_name || user?.email || 'User';
  const initials = getInitials(profile?.full_name || user?.email?.split('@')[0] || 'U');

  return (
    <div className="relative" ref={dropdownRef}>
      <button 
        onClick={() => setMenuOpen(!isMenuOpen)}
        className="flex items-center gap-4 group bg-zinc-100 dark:bg-zinc-900/30 hover:bg-zinc-200 dark:hover:bg-zinc-800/40 p-1 pl-4 rounded-full border border-zinc-200 dark:border-zinc-800/50 transition-all backdrop-blur-sm"
        aria-haspopup="true"
        aria-expanded={isMenuOpen}
      >
        <div className="flex items-center gap-3">
          <div className="w-7 h-7 rounded-full bg-zinc-200 dark:bg-zinc-800/50 border border-zinc-300 dark:border-zinc-700/50 flex items-center justify-center text-[9px] font-bold text-zinc-500 uppercase tracking-tighter">
            {initials}
          </div>
          <span className="text-xs font-medium text-zinc-600 dark:text-zinc-300 hidden sm:block">{displayName}</span>
        </div>
        
        <div className="relative">
          {profile?.avatar_url ? (
            <img 
              src={profile.avatar_url} 
              className="w-9 h-9 rounded-full object-cover border-2 border-zinc-200 dark:border-zinc-800 group-hover:border-[#3EC6FF] transition-all shadow-xl" 
              alt={displayName} 
            />
          ) : (
            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-zinc-100 to-zinc-200 dark:from-zinc-800 dark:to-zinc-900 border-2 border-zinc-200 dark:border-zinc-800 group-hover:border-[#3EC6FF] flex items-center justify-center text-xs font-bold text-zinc-400 dark:text-zinc-500 transition-all">
              {initials[0]}
            </div>
          )}
          <div className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-green-500 border-2 border-white dark:border-black rounded-full shadow-[0_0_8px_rgba(34,197,94,0.5)]"></div>
        </div>
      </button>

      {isMenuOpen && (
        <div className="absolute right-0 mt-3 w-72 bg-white dark:bg-zinc-950/90 backdrop-blur-2xl border border-zinc-200 dark:border-zinc-800 rounded-[2rem] shadow-[0_20px_50px_rgba(0,0,0,0.1)] dark:shadow-[0_20px_50px_rgba(0,0,0,0.5)] p-2 z-[100] animate-in fade-in slide-in-from-top-2 duration-200">
          <div className="px-5 py-6 mb-2 bg-zinc-50 dark:bg-zinc-900/30 rounded-[1.5rem] border border-zinc-100 dark:border-zinc-800/50">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse"></div>
              <span className="text-[9px] font-mono text-zinc-500 uppercase tracking-widest">Active Session</span>
            </div>
            <p className="text-sm font-bold text-zinc-900 dark:text-white truncate mb-0.5 transition-colors">{profile?.full_name || 'Anonymous User'}</p>
            <p className="text-[10px] font-mono text-zinc-500 truncate">{user?.email}</p>
          </div>

          <nav className="space-y-1 px-1">
            <NavLink 
              to="/profile" 
              onClick={() => setMenuOpen(false)} 
              className="flex items-center justify-between px-5 py-3.5 text-xs font-medium text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-zinc-900 rounded-2xl transition-all group/item"
            >
              <div className="flex items-center gap-3">
                <svg className="w-4 h-4 text-zinc-400 dark:text-zinc-600 group-hover/item:text-[#3EC6FF] transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
                <span>Profile Settings</span>
              </div>
              <svg className="w-3 h-3 opacity-0 group-hover/item:opacity-100 transition-all -translate-x-2 group-hover/item:translate-x-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </NavLink>
            
            <div className="h-px bg-zinc-100 dark:bg-zinc-900/50 my-2 mx-4"></div>

            <button 
              onClick={handleSignOut}
              className="w-full flex items-center gap-3 px-5 py-3.5 text-xs font-medium text-red-500/80 hover:text-red-400 hover:bg-red-500/10 rounded-2xl transition-all"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
              </svg>
              Terminate Session
            </button>
          </nav>
        </div>
      )}
    </div>
  );
};

const AppContent: React.FC = () => {
  const { user, profile, loading } = useAuth();
  const { theme } = useTheme();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const navigate = useNavigate();

  if (loading) {
    return (
      <div className={`h-screen w-screen flex flex-col items-center justify-center gap-6 transition-colors duration-300 ${
        theme === 'dark' ? 'bg-black' : 'bg-[#faf9f6]'
      }`}>
        <div className="w-12 h-12 border-2 border-zinc-200 dark:border-zinc-800 border-t-[#3EC6FF] rounded-full animate-spin shadow-[0_0_15px_rgba(62,198,255,0.2)]"></div>
        <div className="flex flex-col items-center gap-2">
          <span className="text-[10px] font-mono text-[#3EC6FF] uppercase tracking-[0.4em] animate-pulse">Initializing System</span>
          <span className="text-[8px] font-mono text-[#3EC6FF] uppercase tracking-widest transition-colors">TWOTHIRD.INK // CORE_V2.6</span>
        </div>
      </div>
    );
  }

  const isAuthPage = window.location.hash === '#/' || window.location.hash === '' || window.location.hash.startsWith('#/auth/callback');
  const levelProgress = profile ? (profile.xp % 5000) / 5000 * 100 : 0;

  if (isAuthPage && !user) {
    return (
      <div className={`h-screen w-screen overflow-y-auto transition-colors duration-300 ${
        theme === 'dark' ? 'bg-black' : 'bg-[#faf9f6]'
      }`}>
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/auth/callback" element={<AuthCallback />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>
    );
  }

  return (
    <div className={`flex h-screen overflow-hidden selection:bg-black dark:selection:bg-white selection:text-white dark:selection:text-black relative transition-colors duration-300 ${
      theme === 'dark' ? 'bg-black text-zinc-100' : 'bg-[#faf9f6] text-[#1c1917]'
    }`}>
      {/* Mobile Sidebar Overlay */}
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 lg:hidden"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      <aside className={`
        fixed inset-y-0 left-0 w-64 border-r border-zinc-200 dark:border-zinc-900 flex flex-col bg-[#f5f2ed] dark:bg-zinc-950 z-[60] transition-all duration-300 ease-in-out
        lg:relative lg:translate-x-0
        ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
        <div className="p-8 mb-4 relative">
          <button 
            onClick={() => setIsSidebarOpen(false)}
            className="absolute top-8 right-4 text-zinc-500 hover:text-white lg:hidden"
          >
            <Icons.X />
          </button>
          <div className="flex items-center gap-2 mb-6">
             <div className={`w-2 h-2 rounded-full ${user ? 'bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.6)]' : 'bg-zinc-700'}`}></div>
             <span className="font-mono text-[10px] text-zinc-500 tracking-[0.3em]">SYSTEM HEALTH</span>
          </div>
          <Logo 
            size="sm" 
            className="cursor-pointer" 
            onClick={() => {
              navigate('/');
              setIsSidebarOpen(false);
            }} 
          />
        </div>

        <nav className="flex-1 px-4 space-y-1">
          <SidebarLink to="/dashboard" label="Console" icon={Icons.Dashboard} onClick={() => setIsSidebarOpen(false)} />
          <SidebarLink to="/curriculum" label="Accelerator" icon={Icons.Curriculum} onClick={() => setIsSidebarOpen(false)} />
          <SidebarLink to="/knowledge" label="Knowledge Base" icon={Icons.Knowledge} onClick={() => setIsSidebarOpen(false)} />
          <SidebarLink to="/scholarship" label="Scholarship" icon={Icons.Scholarship} onClick={() => setIsSidebarOpen(false)} />
          <SidebarLink to="/membership" label="Membership" icon={Icons.Membership} onClick={() => setIsSidebarOpen(false)} />
          <SidebarLink to="/studio" label="AI Studio" icon={Icons.Studio} onClick={() => setIsSidebarOpen(false)} />
          <SidebarLink to="/portfolio" label="Portfolios" icon={Icons.Portfolio} onClick={() => setIsSidebarOpen(false)} />
          <SidebarLink to="/career" label="Career Lab" icon={Icons.Career} onClick={() => setIsSidebarOpen(false)} />
        </nav>

        <div className="p-6 border-t border-zinc-200 dark:border-zinc-900 transition-colors">
          <div className="bg-zinc-100 dark:bg-zinc-900 p-4 rounded-xl transition-colors">
             <div className="flex justify-between items-center mb-2">
               <span className="text-[10px] font-mono text-zinc-500 uppercase tracking-tighter">Level {profile?.level || 1}</span>
               <span className="text-[10px] font-mono text-zinc-900 dark:text-white transition-colors">{profile?.xp || 0} XP</span>
             </div>
             <div className="h-1 bg-zinc-200 dark:bg-zinc-800 rounded-full overflow-hidden transition-colors">
               <div 
                 className="h-full bg-[#3EC6FF] transition-all duration-1000 shadow-[0_0_10px_rgba(62,198,255,0.4)]" 
                 style={{ width: `${levelProgress}%` }}
               ></div>
             </div>
          </div>
        </div>
      </aside>

      <main className="flex-1 flex flex-col overflow-hidden w-full">
        <header className="h-20 border-b border-zinc-200 dark:border-zinc-900 flex items-center justify-between px-4 sm:px-10 bg-[#faf9f6]/80 dark:bg-black/50 backdrop-blur-3xl z-40 transition-colors duration-300">
          <div className="flex items-center gap-4 sm:gap-10">
            <button 
              onClick={() => setIsSidebarOpen(true)}
              className="p-2 text-zinc-500 hover:text-white lg:hidden"
            >
              <Icons.Menu />
            </button>
            <div className="flex items-center gap-2 text-zinc-900 dark:text-white transition-colors">
              <span className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest truncate max-w-[150px] sm:max-w-none">
                {user ? `Authenticated Cluster: ${user.id.slice(0, 12)}` : 'TWOTHIRD.INK // 2026_GEN_ACCEL'}
              </span>
            </div>
            {user && (
              <div className="hidden md:flex items-center gap-4">
                <div className="w-px h-4 bg-zinc-200 dark:bg-zinc-800 transition-colors"></div>
                <div className="flex items-center gap-2">
                  <span className="text-[9px] font-mono text-zinc-400 dark:text-zinc-600 uppercase tracking-widest transition-colors">Uptime:</span>
                  <span className="text-[10px] font-mono text-zinc-900 dark:text-white transition-colors">🔥 {profile?.streak || 0}d</span>
                </div>
              </div>
            )}
          </div>
          <div className="flex items-center gap-6">
             <div className="mr-8">
               <ThemeToggle />
             </div>
             {user && profile?.scholarship_status === 'approved' && (
               <div className="text-[8px] font-mono bg-green-500/10 text-green-500 border border-green-500/30 px-3 py-1 rounded-full font-bold uppercase tracking-widest">
                  FUNDED PILOT
               </div>
             )}
             <HeaderUser />
          </div>
        </header>

        <div className="flex-1 overflow-y-auto relative bg-[#faf9f6] dark:bg-[radial-gradient(circle_at_50%_50%,_#111_0%,_#000_100%)] transition-colors duration-300">
            <Routes>
               <Route path="/" element={user ? <Navigate to="/dashboard" replace /> : <Landing />} />
               <Route path="/auth/callback" element={<AuthCallback />} />
               <Route path="/dashboard" element={<StudentDashboard />} />
              <Route path="/curriculum" element={<CurriculumHub />} />
              <Route path="/knowledge" element={<KnowledgeBase />} />
              <Route path="/knowledge/video/:id" element={<KnowledgeVideo />} />
              <Route path="/modules/:moduleId" element={<ModuleView />} />
              <Route path="/scholarship" element={<ScholarshipPortal />} />
              <Route path="/membership" element={<Pricing />} />
              <Route path="/checkout" element={<Checkout />} />
              <Route path="/checkout/success" element={<CheckoutSuccess />} />
              <Route path="/studio" element={<LiveStudio />} />
              <Route path="/portfolio" element={<PortfolioEngine />} />
              <Route path="/career" element={<CareerServices />} />
              <Route path="/profile" element={<ProfileSettings />} />
           </Routes>
           <Footer />
        </div>
        
        <ElenaAssistant userId={user?.id} userProfile={profile} />
      </main>
    </div>
  );
};

const App: React.FC = () => {
  return (
    <Router>
      <ThemeProvider>
        <AuthProvider>
          <AppContent />
        </AuthProvider>
      </ThemeProvider>
    </Router>
  );
};

export default App;
