import { Link } from 'react-router-dom';
import { GraduationCap } from 'lucide-react';

export default function Logo({ light = false, compact = false, to = '/' }) {
  return (
    <Link to={to} className="group inline-flex items-center gap-2.5" aria-label="Nova Institute home">
      <span className="relative grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-brand-700 to-brand-950 text-white shadow-soft ring-1 ring-white/20">
        <GraduationCap className="h-5 w-5" aria-hidden="true" />
        <span className="absolute -right-1 -top-1 h-2.5 w-2.5 rounded-full bg-accent-400 ring-2 ring-white" aria-hidden="true" />
      </span>
      {!compact && (
        <span className="leading-none">
          <span className={`block font-display text-[17px] font-extrabold tracking-tight ${light ? 'text-white' : 'text-ink'}`}>
            Nova<span className="text-accent-500">.</span>
          </span>
          <span className={`mt-1 block text-[10px] font-semibold uppercase tracking-[0.16em] ${light ? 'text-brand-200' : 'text-slate-500'}`}>
            Institute of Technology
          </span>
        </span>
      )}
    </Link>
  );
}
