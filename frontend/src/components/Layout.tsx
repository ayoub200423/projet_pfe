import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, ArrowUpCircle, ArrowDownCircle, PieChart, Target,
  BarChart2, TrendingUp, Sparkles, User, Settings, LogOut, Menu, X, Flame, Star
} from 'lucide-react';
import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import NotificationBell from './NotificationBell';
import BrandLogo from './BrandLogo';

const navItems = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/income', icon: ArrowUpCircle, label: 'Income' },
  { to: '/expenses', icon: ArrowDownCircle, label: 'Expenses' },
  { to: '/budgets', icon: PieChart, label: 'Budgets' },
  { to: '/goals', icon: Target, label: 'Goals' },
  { to: '/insights', icon: BarChart2, label: 'Insights' },
  { to: '/investments', icon: TrendingUp, label: 'Investments' },
  { to: '/ai-assistant', icon: Sparkles, label: 'AI Assistant' },
  { to: '/profile', icon: User, label: 'Profile' },
  { to: '/settings', icon: Settings, label: 'Settings' },
];

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <div className="app-layout">
      <aside className={`sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div className="sidebar-brand">
          <BrandLogo size={24} className="brand-icon" />
          <span className="brand-text">FinWise</span>
          <button className="btn-icon mobile-close" onClick={() => setSidebarOpen(false)}>
            <X size={20} />
          </button>
        </div>

        <nav className="sidebar-nav">
          {navItems.map(({ to, icon: Icon, label }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
              onClick={() => setSidebarOpen(false)}
            >
              <Icon size={20} />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-footer">
          <div className="gamification-mini">
            <span><Flame size={14} /> {user?.streak ?? 0} day streak</span>
            <span><Star size={14} /> {user?.xp ?? 0} XP</span>
          </div>
          <button className="nav-link logout-btn" onClick={handleLogout}>
            <LogOut size={20} />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      <div className="main-area">
        <header className="top-bar">
          <button className="btn-icon menu-btn" onClick={() => setSidebarOpen(true)}>
            <Menu size={22} />
          </button>
          <h1 className="page-greeting">Hi, {user?.name?.split(' ')[0]}!</h1>
          <NotificationBell />
        </header>
        <main className="page-content">
          <Outlet />
        </main>
      </div>

      {sidebarOpen && <div className="sidebar-overlay" onClick={() => setSidebarOpen(false)} />}
    </div>
  );
}
