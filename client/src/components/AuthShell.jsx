import { Link } from 'react-router-dom';
import { BadgeCheck, GraduationCap, ShieldCheck } from 'lucide-react';
import Logo from './Logo.jsx';

export default function AuthShell({ title, subtitle, children, footer, eyebrow = 'Student portal' }) {
  return (
    <div className="grid min-h-[calc(100vh-68px)] lg:grid-cols-2">
      <div className="relative hidden overflow-hidden bg-brand-950 lg:block">
        <img src="/img/library.jpg" alt="" className="absolute inset-0 h-full w-full object-cover opacity-35" />
        <div className="absolute inset-0 bg-gradient-to-br from-brand-950 via-brand-950/85 to-brand-900/40" />
        <div className="relative flex h-full flex-col justify-between p-10">
          <Logo light />
          <div>
            <p className="eyebrow text-accent-300">Nova Institute</p>
            <h2 className="mt-3 max-w-sm font-display text-3xl font-extrabold leading-tight text-white">
              One account for applications, progress and certificates.
            </h2>
            <ul className="mt-7 space-y-3 text-sm text-brand-100/85">
              {[
                'Track your application status in real time',
                'See marks, attendance and progress',
                'Download certificates and notifications',
              ].map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <BadgeCheck className="mt-0.5 h-4 w-4 shrink-0 text-accent-400" />
                  {item}
                </li>
              ))}
            </ul>
          </div>
          <div className="rounded-2xl border border-white/15 bg-white/[0.06] p-4 backdrop-blur">
            <p className="text-xs leading-relaxed text-brand-100/80">
              “The dashboard showed me exactly what to fix before my capstone review. No guesswork.”
            </p>
            <p className="mt-2 text-[11px] font-semibold text-accent-300">Sofia Martinez · Data Science</p>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-center bg-slate-50 px-4 py-10 sm:px-8">
        <div className="w-full max-w-md">
          <div className="mb-6 flex items-center justify-between lg:hidden">
            <Logo />
            <Link to="/" className="text-xs font-semibold text-brand-800">Back to site</Link>
          </div>

          <div className="card p-6 sm:p-8">
            <p className="eyebrow flex items-center gap-1.5">
              {eyebrow === 'Admin access' ? <ShieldCheck className="h-3.5 w-3.5" /> : <GraduationCap className="h-3.5 w-3.5" />}
              {eyebrow}
            </p>
            <h1 className="mt-2 text-2xl font-extrabold">{title}</h1>
            {subtitle && <p className="mt-1.5 text-sm text-slate-500">{subtitle}</p>}
            <div className="mt-6">{children}</div>
          </div>
          {footer && <div className="mt-5 text-center text-sm text-slate-600">{footer}</div>}
          <p className="mt-6 text-center text-[11px] text-slate-400">
            Protected by encrypted passwords and secure session tokens.
          </p>
        </div>
      </div>
    </div>
  );
}
