import { useState } from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard, FileText, Search, PenTool, Mic,
  BarChart2, ClipboardList, Settings, LogOut, Menu, X, Brain,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const NAV = [
  { to: '/',           icon: LayoutDashboard, label: 'Dashboard'    },
  { to: '/analyzer',   icon: FileText,        label: 'Resume Analyzer' },
  { to: '/jobs',       icon: Search,          label: 'Job Matcher'  },
  { to: '/builder',    icon: PenTool,         label: 'Resume Builder' },
  { to: '/interview',  icon: Mic,             label: 'Interview Coach' },
  { to: '/analytics',  icon: BarChart2,       label: 'Analytics'    },
  { to: '/applications', icon: ClipboardList, label: 'Applications' },
  { to: '/settings',   icon: Settings,        label: 'Settings'     },
];

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = () => { logout(); navigate('/auth'); };

  const SidebarContent = ({ mobile = false }) => (
    <div className="flex flex-col h-full">
      {/* Logo */}
      <div className={`flex items-center gap-3 px-5 py-6 ${collapsed && !mobile ? 'justify-center px-3' : ''}`}>
        <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-brand-500 to-teal-400 flex items-center justify-center text-lg flex-shrink-0 shadow-[0_0_20px_rgba(124,77,255,0.4)]">
          <Brain size={18} className="text-white" />
        </div>
        {(!collapsed || mobile) && (
          <div>
            <span className="font-display font-bold text-lg bg-gradient-to-r from-brand-300 to-teal-400 bg-clip-text text-transparent">
              OmIntelligence
            </span>
            <p className="text-[10px] text-white/30 -mt-0.5">AI Career Platform</p>
          </div>
        )}
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 space-y-0.5 overflow-y-auto">
        {NAV.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            onClick={() => mobile && setMobileOpen(false)}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 group
               ${isActive
                 ? 'bg-brand-500/20 text-brand-300 border border-brand-500/25 shadow-[0_0_15px_rgba(124,77,255,0.1)]'
                 : 'text-white/45 hover:text-white/80 hover:bg-white/[0.05]'}`
            }
          >
            <Icon size={17} className="flex-shrink-0" />
            {(!collapsed || mobile) && <span>{label}</span>}
          </NavLink>
        ))}
      </nav>

      {/* User */}
      <div className={`p-3 border-t border-white/[0.06] ${collapsed && !mobile ? 'flex flex-col items-center gap-2' : ''}`}>
        {(!collapsed || mobile) && (
          <div className="flex items-center gap-3 px-3 py-2 mb-1 rounded-xl bg-surface-600/50">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-brand-500 to-teal-400 flex items-center justify-center text-xs font-bold text-white flex-shrink-0">
              {user?.name?.[0]?.toUpperCase() || 'U'}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-semibold text-white/80 truncate">{user?.name}</p>
              <p className="text-[10px] text-white/35 truncate">{user?.email}</p>
            </div>
          </div>
        )}
        <button onClick={handleLogout} className="btn-ghost w-full justify-center text-red-400/70 hover:text-red-400 hover:bg-red-500/10">
          <LogOut size={15} />
          {(!collapsed || mobile) && <span>Sign Out</span>}
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex h-screen overflow-hidden relative z-10">
      {/* Desktop Sidebar */}
      <aside
        className={`hidden md:flex flex-col flex-shrink-0 bg-surface-800/80 backdrop-blur-xl border-r border-white/[0.06] transition-all duration-300 ${collapsed ? 'w-16' : 'w-60'}`}
      >
        <button
          onClick={() => setCollapsed(c => !c)}
          className="absolute top-5 -right-3 z-50 w-6 h-6 rounded-full bg-surface-600 border border-white/10 flex items-center justify-center text-white/50 hover:text-white transition-colors hidden md:flex"
        >
          {collapsed ? <Menu size={12} /> : <X size={12} />}
        </button>
        <SidebarContent />
      </aside>

      {/* Mobile Overlay */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/60 z-40 md:hidden"
              onClick={() => setMobileOpen(false)}
            />
            <motion.aside
              initial={{ x: -280 }} animate={{ x: 0 }} exit={{ x: -280 }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="fixed left-0 top-0 bottom-0 w-72 bg-surface-800 border-r border-white/[0.06] z-50 md:hidden"
            >
              <SidebarContent mobile />
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Main */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Mobile topbar */}
        <header className="md:hidden flex items-center justify-between px-4 py-3 bg-surface-800/80 backdrop-blur border-b border-white/[0.06]">
          <button onClick={() => setMobileOpen(true)} className="btn-ghost p-2">
            <Menu size={20} />
          </button>
          <span className="font-display font-bold text-base bg-gradient-to-r from-brand-300 to-teal-400 bg-clip-text text-transparent">
            OmIntelligence
          </span>
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-brand-500 to-teal-400 flex items-center justify-center text-xs font-bold text-white">
            {user?.name?.[0]?.toUpperCase() || 'U'}
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-y-auto p-6 md:p-8">
          <motion.div
            key={window.location.pathname}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25 }}
          >
            <Outlet />
          </motion.div>
        </main>
      </div>
    </div>
  );
}
