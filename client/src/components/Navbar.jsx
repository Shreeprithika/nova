import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  ChevronDown,
  ClipboardList,
  Clock,
  LayoutDashboard,
  LogOut,
  Mail,
  Menu,
  Phone,
  Search,
  ShieldCheck,
  Sparkles,
  UserRound,
  X,
} from 'lucide-react';
import Logo from './Logo.jsx';
import { SearchModal, SearchPanel } from './SearchBar.jsx';
import { Avatar } from './ui.jsx';
import { useAuth } from '../context/AuthContext.jsx';

const links = [
  { to: '/', label: 'Home', end: true },
  { to: '/courses', label: 'Courses' },
  { to: '/dashboard', label: 'Student Dashboard', student: true },
  { to: '/leaderboard', label: 'Leaderboard' },
  { to: '/apply', label: 'Apply for Course' },
  { to: '/about', label: 'About Us' },
  { to: '/faculty', label: 'Faculty' },
  { to: '/gallery', label: 'Gallery' },
  { to: '/contact', label: 'Contact Us' },
];

const desktopLinks = links.filter((l) => !l.student);

export default function Navbar({ settings }) {
  const { user, logout } = useAuth();
  const [scrolled, setScrolled] = useState(false);
  const [drawer, setDrawer] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const profileRef = useRef(null);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setDrawer(false);
    setProfileOpen(false);
    setSearchOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    document.body.style.overflow = drawer ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [drawer]);

  useEffect(() => {
    const onClick = (e) => {
      if (profileRef.current && !profileRef.current.contains(e.target)) setProfileOpen(false);
    };
    document.addEventListener('mousedown', onClick);
    return () => document.removeEventListener('mousedown', onClick);
  }, []);

  const handleLogout = async () => {
    await logout();
    setProfileOpen(false);
    setDrawer(false);
    navigate('/');
  };

  const navClass = ({ isActive }) =>
    `rounded-lg px-2.5 py-2 text-[13px] font-semibold transition ${
      isActive ? 'bg-brand-50 text-brand-900' : 'text-slate-600 hover:bg-slate-100 hover:text-ink'
    }`;

  return (
    <>
      <div className="hidden bg-brand-950 text-brand-100 md:block">
        <div className="container-x flex h-9 items-center justify-between text-[11.5px]">
          <div className="flex items-center gap-5">
            <a href={`tel:${(settings?.phone || '').replace(/\s/g, '')}`} className="inline-flex items-center gap-1.5 hover:text-white">
              <Phone className="h-3.5 w-3.5" aria-hidden="true" /> {settings?.phone || '+1 (415) 555-0100'}
            </a>
            <a href={`mailto:${settings?.email || 'hello@nova.edu'}`} className="inline-flex items-center gap-1.5 hover:text-white">
              <Mail className="h-3.5 w-3.5" aria-hidden="true" /> {settings?.email || 'hello@nova.edu'}
            </a>
          </div>
          <div className="flex items-center gap-5">
            <span className="inline-flex items-center gap-1.5 text-accent-300">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" /> Admissions open for January 2027
            </span>
            <Link to="/admin/login" className="inline-flex items-center gap-1.5 hover:text-white">
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" /> Admin portal
            </Link>
          </div>
        </div>
      </div>

      <header className={`sticky top-0 z-50 border-b bg-white/95 backdrop-blur transition ${scrolled ? 'border-slate-200 shadow-soft' : 'border-transparent'}`}>
        <div className="container-x flex h-[68px] items-center justify-between gap-3">
          <Logo />

          <nav className="hidden items-center gap-0.5 xl:flex" aria-label="Main navigation">
            {desktopLinks.slice(0, 7).map((link) => (
              <NavLink key={link.to} to={link.to} end={link.end} className={navClass}>
                {link.label.replace(' Us', '').replace('Student Dashboard', 'Dashboard')}
              </NavLink>
            ))}
            {user?.role === 'student' && (
              <NavLink to="/dashboard" className={navClass}>
                Dashboard
              </NavLink>
            )}
            <NavLink to="/contact" className={navClass}>Contact</NavLink>
          </nav>

          <div className="flex items-center gap-1.5">
            <button type="button" onClick={() => setSearchOpen(true)} className="btn-icon" aria-label="Open smart search">
              <Search className="h-5 w-5" />
            </button>

            {user ? (
              <div className="relative ml-1" ref={profileRef}>
                <button
                  type="button"
                  onClick={() => setProfileOpen((v) => !v)}
                  className="flex items-center gap-2 rounded-full border border-slate-200 bg-white py-1 pl-1 pr-2.5 transition hover:border-brand-300 hover:shadow-sm"
                  aria-expanded={profileOpen}
                  aria-haspopup="menu"
                >
                  <Avatar name={user.name} photo={user.photo} size="xs" />
                  <span className="hidden max-w-[110px] truncate text-xs font-semibold text-ink sm:block">{user.name.split(' ')[0]}</span>
                  <ChevronDown className={`h-3.5 w-3.5 text-slate-400 transition ${profileOpen ? 'rotate-180' : ''}`} />
                </button>
                {profileOpen && (
                  <div className="absolute right-0 mt-2 w-60 overflow-hidden rounded-2xl border border-slate-200 bg-white p-1.5 shadow-card animate-fadeIn" role="menu">
                    <div className="border-b border-slate-100 px-3 py-2.5">
                      <p className="truncate text-sm font-semibold text-ink">{user.name}</p>
                      <p className="truncate text-xs text-slate-500">{user.email}</p>
                      <p className="mt-1 text-[10px] font-bold uppercase tracking-wide text-accent-600">
                        {user.role === 'admin' ? 'Administrator' : user.registerNumber || 'Student'}
                      </p>
                    </div>
                    <Link to={user.role === 'admin' ? '/admin' : '/dashboard'} className="flex items-center gap-2 rounded-xl px-3 py-2.5 text-sm hover:bg-slate-50" role="menuitem">
                      {user.role === 'admin' ? <ShieldCheck className="h-4 w-4 text-slate-400" /> : <LayoutDashboard className="h-4 w-4 text-slate-400" />}
                      {user.role === 'admin' ? 'Admin panel' : 'My dashboard'}
                    </Link>
                    {user.role === 'student' && (
                      <>
                        <Link to="/apply" className="flex items-center gap-2 rounded-xl px-3 py-2.5 text-sm hover:bg-slate-50" role="menuitem">
                          <ClipboardList className="h-4 w-4 text-slate-400" /> Apply for a course
                        </Link>
                        <Link to="/dashboard?tab=profile" className="flex items-center gap-2 rounded-xl px-3 py-2.5 text-sm hover:bg-slate-50" role="menuitem">
                          <UserRound className="h-4 w-4 text-slate-400" /> My profile
                        </Link>
                      </>
                    )}
                    <button type="button" onClick={handleLogout} className="flex w-full items-center gap-2 rounded-xl px-3 py-2.5 text-left text-sm text-red-600 hover:bg-red-50" role="menuitem">
                      <LogOut className="h-4 w-4" /> Log out
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="hidden items-center gap-2 sm:flex">
                <Link to="/login" className="btn btn-ghost btn-sm">Login</Link>
                <Link to="/signup" className="btn btn-primary btn-sm">Sign up</Link>
              </div>
            )}

            <button type="button" onClick={() => setDrawer(true)} className="btn-icon xl:hidden" aria-label="Open menu" aria-expanded={drawer}>
              <Menu className="h-6 w-6" />
            </button>
          </div>
        </div>
      </header>

      {drawer && (
        <div className="fixed inset-0 z-[70] xl:hidden" role="dialog" aria-modal="true" aria-label="Site menu">
          <button type="button" className="absolute inset-0 bg-brand-950/60 backdrop-blur-sm" onClick={() => setDrawer(false)} aria-label="Close menu" />
          <div className="absolute inset-y-0 right-0 flex w-[88%] max-w-sm flex-col bg-white shadow-card animate-fadeIn">
            <div className="flex items-center justify-between border-b border-slate-100 px-4 py-4">
              <Logo />
              <button type="button" onClick={() => setDrawer(false)} className="btn-icon" aria-label="Close menu">
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto px-4 py-4">
              {user && (
                <div className="mb-4 flex items-center gap-3 rounded-2xl bg-brand-50 p-3">
                  <Avatar name={user.name} photo={user.photo} size="md" />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-ink">{user.name}</p>
                    <p className="truncate text-xs text-slate-500">{user.registerNumber || user.email}</p>
                  </div>
                </div>
              )}
              <div className="mb-4">
                <SearchPanel onPick={() => setDrawer(false)} autoFocus={false} />
              </div>
              <nav className="flex flex-col gap-0.5" aria-label="Mobile navigation">
                {links
                  .filter((l) => !l.student || user?.role === 'student' || user?.role === 'admin')
                  .map((link) => (
                    <NavLink
                      key={link.to}
                      to={link.to}
                      end={link.end}
                      className={({ isActive }) =>
                        `flex min-h-[46px] items-center justify-between rounded-xl px-3 text-sm font-semibold ${
                          isActive ? 'bg-brand-900 text-white' : 'text-slate-700 hover:bg-slate-100'
                        }`
                      }
                    >
                      {link.label}
                      <ChevronDown className="h-4 w-4 -rotate-90 opacity-40" aria-hidden="true" />
                    </NavLink>
                  ))}
                {user?.role === 'admin' && (
                  <NavLink to="/admin" className="flex min-h-[46px] items-center gap-2 rounded-xl px-3 text-sm font-semibold text-brand-900 hover:bg-brand-50">
                    <ShieldCheck className="h-4 w-4" /> Admin panel
                  </NavLink>
                )}
              </nav>
              <div className="mt-5 border-t border-slate-100 pt-4">
                {user ? (
                  <button type="button" onClick={handleLogout} className="btn btn-outline w-full text-red-600">
                    <LogOut className="h-4 w-4" /> Log out
                  </button>
                ) : (
                  <div className="grid grid-cols-2 gap-2">
                    <Link to="/login" className="btn btn-outline">Login</Link>
                    <Link to="/signup" className="btn btn-primary">Sign up</Link>
                  </div>
                )}
              </div>
              <div className="mt-6 space-y-2 text-xs text-slate-500">
                <p className="flex items-center gap-2"><Phone className="h-3.5 w-3.5" /> {settings?.phone}</p>
                <p className="flex items-center gap-2"><Mail className="h-3.5 w-3.5" /> {settings?.email}</p>
                <p className="flex items-start gap-2"><Clock className="mt-0.5 h-3.5 w-3.5 shrink-0" /> {settings?.hours}</p>
                <Link to="/admin/login" className="inline-flex items-center gap-1.5 pt-2 font-semibold text-brand-900">
                  <ShieldCheck className="h-3.5 w-3.5" /> Admin login
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}

      <SearchModal open={searchOpen} onClose={() => setSearchOpen(false)} />
    </>
  );
}
