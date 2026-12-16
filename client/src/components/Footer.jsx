import { Link } from 'react-router-dom';
import { ArrowUpRight, Clock, Facebook, Instagram, Linkedin, Mail, MapPin, Phone, Youtube } from 'lucide-react';
import Logo from './Logo.jsx';

const quickLinks = [
  { to: '/courses', label: 'Courses' },
  { to: '/apply', label: 'Apply for a course' },
  { to: '/leaderboard', label: 'Leaderboard' },
  { to: '/faculty', label: 'Faculty' },
  { to: '/gallery', label: 'Gallery' },
  { to: '/contact', label: 'Contact us' },
];

const resources = [
  { to: '/about', label: 'About Nova' },
  { to: '/search', label: 'Search the site' },
  { to: '/login', label: 'Student login' },
  { to: '/signup', label: 'Create an account' },
  { to: '/admin/login', label: 'Admin portal' },
];

export default function Footer({ settings }) {
  const socials = [
    { key: 'facebook', Icon: Facebook, label: 'Facebook' },
    { key: 'instagram', Icon: Instagram, label: 'Instagram' },
    { key: 'linkedin', Icon: Linkedin, label: 'LinkedIn' },
    { key: 'youtube', Icon: Youtube, label: 'YouTube' },
  ];

  return (
    <footer className="mt-auto bg-brand-950 text-brand-100">
      <div className="border-b border-white/10">
        <div className="container-x grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-4 lg:gap-8">
          <div>
            <Logo light />
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-brand-200/80">
              {settings?.tagline || 'Practical education for the work that comes next.'} Small cohorts, working teachers and real projects.
            </p>
            <div className="mt-5 flex gap-2">
              {socials.map(({ key, Icon, label }) => (
                <a
                  key={key}
                  href={settings?.social?.[key] || '#'}
                  target="_blank"
                  rel="noreferrer noopener"
                  aria-label={label}
                  className="grid h-10 w-10 place-items-center rounded-full bg-white/5 text-brand-100 ring-1 ring-white/10 transition hover:bg-accent-400 hover:text-brand-950"
                >
                  <Icon className="h-4 w-4" />
                </a>
              ))}
            </div>
          </div>

          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-white">Quick links</h3>
            <ul className="mt-4 space-y-2.5">
              {quickLinks.map((link) => (
                <li key={link.to}>
                  <Link to={link.to} className="text-sm text-brand-200/80 transition hover:text-white">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-white">Student resources</h3>
            <ul className="mt-4 space-y-2.5">
              {resources.map((link) => (
                <li key={link.to}>
                  <Link to={link.to} className="text-sm text-brand-200/80 transition hover:text-white">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-white">Visit or call us</h3>
            <ul className="mt-4 space-y-3 text-sm text-brand-200/80">
              <li className="flex gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-accent-400" />
                <span>{settings?.address || '1200 Maple Street, San Francisco, CA 94110'}</span>
              </li>
              <li>
                <a href={`tel:${(settings?.phone || '').replace(/\s/g, '')}`} className="flex gap-2.5 hover:text-white">
                  <Phone className="mt-0.5 h-4 w-4 shrink-0 text-accent-400" />
                  {settings?.phone || '+1 (415) 555-0100'}
                </a>
              </li>
              <li>
                <a href={`mailto:${settings?.email || 'hello@nova.edu'}`} className="flex gap-2.5 hover:text-white">
                  <Mail className="mt-0.5 h-4 w-4 shrink-0 text-accent-400" />
                  {settings?.email || 'hello@nova.edu'}
                </a>
              </li>
              <li className="flex gap-2.5">
                <Clock className="mt-0.5 h-4 w-4 shrink-0 text-accent-400" />
                <span>{settings?.hours || 'Mon – Fri: 8:30 AM – 6:00 PM'}</span>
              </li>
            </ul>
            <Link to="/contact" className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-accent-300 hover:text-accent-200">
              Book a campus visit <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </div>

      <div className="container-x flex flex-col items-center justify-between gap-3 py-5 text-xs text-brand-300/70 sm:flex-row">
        <p>© {new Date().getFullYear()} {settings?.siteName || 'Nova Institute of Technology'}. All rights reserved.</p>
        <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2">
          <span>{settings?.footerNote || 'A registered non-profit educational trust.'}</span>
          <Link to="/about" className="hover:text-white">Accreditation</Link>
          <Link to="/contact" className="hover:text-white">Privacy</Link>
        </div>
      </div>
    </footer>
  );
}
