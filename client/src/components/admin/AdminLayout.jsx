import { useEffect, useState } from 'react';
import { Link, NavLink, Navigate, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  Activity,
  Bell,
  BookOpen,
  ClipboardList,
  ExternalLink,
  GraduationCap,
  Home,
  Images,
  Info,
  LayoutDashboard,
  LogOut,
  Mail,
  Menu,
  Settings,
  ShieldCheck,
  Trophy,
  Users,
  X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';
import { api } from '../../lib/api.js';
import { Avatar, PageLoader, cx } from '../ui.jsx';
import Logo from '../Logo.jsx';

const navGroups = [
  {
    label: 'Overview',
    items: [{ to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true }],
  },
  {
    label: 'Admissions',
    items: [
      { to: '/admin/applications', label: 'Applications', icon: ClipboardList, badge: 'pending' },
      { to: '/admin/students', label: 'Students', icon: Users },
      { to: '/admin/leaderboard', label: 'Leaderboard', icon: Trophy },
    ],
  },
  {
    label: 'Website content',
    items: [
      { to: '/admin/home', label: 'Home page', icon: Home },
      { to: '/admin/courses', label: 'Courses', icon: BookOpen },
      { to: '/admin/faculty', label: 'Faculty', icon: GraduationCap },
      { to: '/admin/gallery', label: 'Gallery', icon: Images },
      { to: '/admin/about', label: 'About us', icon: Info },
    ],
  },
  {
    label: 'Communication',
    items: [
      { to: '/admin/messages', label: 'Messages', icon: Mail, badge: 'messages' },
      { to: '/admin/notifications', label: 'Notifications', icon: Bell },
    ],
  },
  {
    label: 'System',
    items: [
      { to: '/admin/users', label: 'Users & roles', icon: ShieldCheck },
      { to: '/admin/settings', label: 'Settings', icon: Settings },
      { to: '/admin/activity', label: 'Activity log', icon: Activity },
    ],
  },
];

export function AdminHeader({ title, description, actions }) {
  return (
    <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="text-xl font-extrabold text-ink sm:text-2xl">{title}</h1>
        {description && <p className="mt-1 max-w-2xl text-sm text-slate-500">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}

export default function AdminLayout() {
  const { user, loading, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const [counts, setCounts] = useState({ pending: 0, messages: 0 });
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    if (!user || user.role !== 'admin') return;
    api.get('/admin/stats').then((data) => setCounts({ pending: data.totals.pendingApplications, messages: data.totals.unreadMessages })).catch(() => {});
  }, [user, location.pathname]);

  useEffect(() => {
    setOpen(false);
  }, [location.pathname]);

  if (loading) return <PageLoader label="Checking admin session…" />;
  if (!user || user.role !== 'admin') return <Navigate to="/admin/login" replace />;

  const handleLogout = async () => {
    await logout();
    navigate('/admin/login', { replace: true });
  };

  const Sidebar = (
    <div className="flex h-full flex-col bg-brand-950 text-brand-100">
      <div className="flex items-center justify-between px-4 py-5">
        <Logo light />
        <button type="button" onClick={() => setOpen(false)} className="text-brand-200 lg:hidden" aria-label="Close admin menu">
          <X className="h-5 w-5" />
        </button>
      </div>
      <div className="mx-3 mb-3 flex items-center gap-2.5 rounded-xl bg-white/5 px-3 py-2.5 ring-1 ring-white/10">
        <Avatar name={user.name} photo={user.photo} size="xs" />
        <div className="min-w-0">
          <p className="truncate text-xs font-bold text-white">{user.name}</p>
          <p className="truncate text-[10px] text-brand-300">{user.title || 'Administrator'}</p>
        </div>
      </div>
      <nav className="flex-1 space-y-4 overflow-y-auto px-3 pb-4" aria-label="Admin navigation">
        {navGroups.map((group) => (
          <div key={group.label}>
            <p className="px-3 pb-1.5 text-[10px] font-bold uppercase tracking-[0.14em] text-brand-400">{group.label}</p>
            <ul className="space-y-0.5">
              {group.items.map((item) => {
                const Icon = item.icon;
                const badgeValue = item.badge === 'pending' ? counts.pending : item.badge === 'messages' ? counts.messages : 0;
                return (
                  <li key={item.to}>
                    <NavLink
                      to={item.to}
                      end={item.end}
                      className={({ isActive }) =>
                        cx(
                          'flex min-h-[40px] items-center gap-2.5 rounded-lg px-3 text-[13px] font-medium transition',
                          isActive ? 'bg-white/10 text-white shadow-inner ring-1 ring-white/10' : 'text-brand-200/85 hover:bg-white/5 hover:text-white'
                        )
                      }
                    >
                      <Icon className="h-4 w-4 shrink-0" />
                      <span className="flex-1">{item.label}</span>
                      {badgeValue > 0 && <span className="rounded-full bg-accent-400 px-1.5 py-0.5 text-[10px] font-bold text-brand-950">{badgeValue}</span>}
                    </NavLink>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>
      <div className="border-t border-white/10 p-3">
        <Link to="/" className="flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-brand-200 hover:bg-white/5 hover:text-white">
          <ExternalLink className="h-3.5 w-3.5" /> View public site
        </Link>
        <button type="button" onClick={handleLogout} className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-red-300 hover:bg-red-500/10">
          <LogOut className="h-3.5 w-3.5" /> Log out
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-100">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 lg:block">{Sidebar}</aside>

      {open && (
        <div className="fixed inset-0 z-[80] lg:hidden" role="dialog" aria-modal="true" aria-label="Admin menu">
          <button type="button" className="absolute inset-0 bg-brand-950/60 backdrop-blur-sm" onClick={() => setOpen(false)} aria-label="Close menu" />
          <div className="absolute inset-y-0 left-0 w-72 max-w-[85%] animate-fadeIn">{Sidebar}</div>
        </div>
      )}

      <div className="lg:pl-64">
        <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
          <div className="flex h-16 items-center justify-between gap-3 px-4 sm:px-6">
            <div className="flex min-w-0 items-center gap-3">
              <button type="button" onClick={() => setOpen(true)} className="btn-icon lg:hidden" aria-label="Open admin menu">
                <Menu className="h-5 w-5" />
              </button>
              <div className="min-w-0">
                <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-slate-400">Admin panel</p>
                <p className="truncate text-sm font-bold text-ink">{user.name}</p>
              </div>
            </div>
            <div className="flex items-center gap-1.5">
              <Link to="/admin/messages" className="btn-icon relative" aria-label={`Messages${counts.messages ? `, ${counts.messages} unread` : ''}`}>
                <Mail className="h-5 w-5" />
                {counts.messages > 0 && <span className="absolute right-1.5 top-1.5 grid h-4 min-w-[16px] place-items-center rounded-full bg-red-500 px-1 text-[9px] font-bold text-white">{counts.messages}</span>}
              </Link>
              <Link to="/" className="btn btn-outline btn-sm hidden sm:inline-flex">
                <ExternalLink className="h-3.5 w-3.5" /> View site
              </Link>
              <button type="button" onClick={handleLogout} className="btn-icon" aria-label="Log out">
                <LogOut className="h-5 w-5" />
              </button>
            </div>
          </div>
        </header>

        <main className="p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
