import { useEffect, useId } from 'react';
import { AlertCircle, CheckCircle2, Inbox, Loader2, Star, X } from 'lucide-react';
import { initials } from '../lib/format.js';

export const cx = (...classes) => classes.filter(Boolean).join(' ');

export function Spinner({ className = 'h-5 w-5' }) {
  return <Loader2 className={cx('animate-spin', className)} aria-hidden="true" />;
}

export function PageLoader({ label = 'Loading…' }) {
  return (
    <div className="flex min-h-[40vh] flex-col items-center justify-center gap-3 text-slate-500">
      <Spinner className="h-7 w-7 text-brand-700" />
      <p className="text-sm font-medium">{label}</p>
      <span className="sr-only" role="status">Loading</span>
    </div>
  );
}

const avatarSizes = {
  xs: 'h-8 w-8 text-[11px]',
  sm: 'h-10 w-10 text-xs',
  md: 'h-12 w-12 text-sm',
  lg: 'h-16 w-16 text-lg',
  xl: 'h-24 w-24 text-2xl',
  xxl: 'h-28 w-28 text-3xl',
};

const gradients = [
  'from-brand-700 to-brand-900',
  'from-teal-600 to-emerald-800',
  'from-amber-500 to-orange-700',
  'from-rose-500 to-pink-700',
  'from-indigo-500 to-violet-700',
  'from-cyan-600 to-sky-800',
];

export function Avatar({ name = '', photo = '', size = 'md', className = '', ring = false }) {
  const gradient = gradients[(name.charCodeAt(0) || 0) % gradients.length];
  if (photo) {
    return (
      <img
        src={photo}
        alt={name ? `Photo of ${name}` : 'Profile photo'}
        loading="lazy"
        className={cx('shrink-0 rounded-full object-cover', avatarSizes[size], ring && 'ring-4 ring-white', className)}
      />
    );
  }
  return (
    <span
      aria-hidden="true"
      className={cx('inline-grid shrink-0 place-items-center rounded-full bg-gradient-to-br font-bold text-white', gradient, avatarSizes[size], ring && 'ring-4 ring-white', className)}
    >
      {initials(name) || 'N'}
    </span>
  );
}

export function Stars({ rating = 0, count, className = '' }) {
  const rounded = Math.round(Number(rating) || 0);
  return (
    <span className={cx('inline-flex items-center gap-1', className)} aria-label={`Rated ${rating} out of 5`}>
      <span className="flex text-accent-500" aria-hidden="true">
        {[1, 2, 3, 4, 5].map((i) => (
          <Star key={i} className={cx('h-3.5 w-3.5', i <= rounded ? 'fill-current' : 'text-slate-300')} />
        ))}
      </span>
      <span className="text-xs font-semibold text-slate-600">{Number(rating).toFixed(1)}</span>
      {count !== undefined && <span className="text-xs text-slate-400">({count})</span>}
    </span>
  );
}

const badgeTones = {
  neutral: 'bg-slate-100 text-slate-700',
  brand: 'bg-brand-50 text-brand-900',
  success: 'bg-emerald-50 text-emerald-700',
  warning: 'bg-amber-50 text-amber-700',
  danger: 'bg-red-50 text-red-700',
  accent: 'bg-accent-100 text-accent-700',
  purple: 'bg-violet-50 text-violet-700',
};

export function Badge({ children, tone = 'brand', className = '' }) {
  return <span className={cx('badge', badgeTones[tone] || badgeTones.brand, className)}>{children}</span>;
}

export function SectionHeading({ eyebrow, title, text, align = 'left', light = false, className = '', children }) {
  return (
    <div className={cx('max-w-2xl', align === 'center' && 'mx-auto text-center', className)}>
      {eyebrow && <p className={cx('eyebrow', light && 'text-accent-300')}>{eyebrow}</p>}
      <h2 className={cx('mt-3 text-2xl font-bold leading-tight sm:text-3xl lg:text-[2.1rem]', light && 'text-white')}>{title}</h2>
      {text && <p className={cx('mt-3 text-[15px] leading-relaxed', light ? 'text-brand-100' : 'text-slate-600')}>{text}</p>}
      {children}
    </div>
  );
}

export function Progress({ value = 0, tone = 'brand', className = '', label }) {
  const pct = Math.max(0, Math.min(100, Number(value) || 0));
  const tones = {
    brand: 'bg-brand-600',
    accent: 'bg-accent-500',
    success: 'bg-emerald-500',
  };
  return (
    <div className={className}>
      {label && (
        <div className="mb-1.5 flex items-center justify-between text-xs font-medium text-slate-500">
          <span>{label}</span>
          <span className="font-semibold text-slate-700">{pct}%</span>
        </div>
      )}
      <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label={label || 'Progress'}>
        <div className={cx('h-full rounded-full transition-all duration-700', tones[tone])} style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

export function Field({ label, error, hint, required, children, className = '', htmlFor }) {
  return (
    <div className={className}>
      {label && (
        <label className="label" htmlFor={htmlFor}>
          {label}
          {required && <span className="ml-0.5 text-red-500">*</span>}
        </label>
      )}
      {children}
      {hint && !error && <p className="mt-1.5 text-xs text-slate-500">{hint}</p>}
      {error && (
        <p className="field-error" role="alert">
          <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          {error}
        </p>
      )}
    </div>
  );
}

export function TextInput({ label, error, hint, required, className, id, ...props }) {
  const generated = useId();
  const inputId = id || generated;
  return (
    <Field label={label} error={error} hint={hint} required={required} className={className} htmlFor={inputId}>
      <input id={inputId} className={cx('input', error && 'input-error')} aria-invalid={Boolean(error)} required={required} {...props} />
    </Field>
  );
}

export function TextArea({ label, error, hint, required, className, id, rows = 4, ...props }) {
  const generated = useId();
  const inputId = id || generated;
  return (
    <Field label={label} error={error} hint={hint} required={required} className={className} htmlFor={inputId}>
      <textarea id={inputId} rows={rows} className={cx('input', error && 'input-error')} aria-invalid={Boolean(error)} required={required} {...props} />
    </Field>
  );
}

export function Select({ label, error, hint, required, className, id, children, ...props }) {
  const generated = useId();
  const inputId = id || generated;
  return (
    <Field label={label} error={error} hint={hint} required={required} className={className} htmlFor={inputId}>
      <select id={inputId} className={cx('input', error && 'input-error')} aria-invalid={Boolean(error)} required={required} {...props}>
        {children}
      </select>
    </Field>
  );
}

export function Modal({ open, onClose, title, children, footer, size = 'md' }) {
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose?.();
    };
    document.addEventListener('keydown', onKey);
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = previous;
    };
  }, [open, onClose]);

  if (!open) return null;
  const sizes = { sm: 'max-w-md', md: 'max-w-2xl', lg: 'max-w-4xl' };
  return (
    <div className="fixed inset-0 z-[80] flex items-end justify-center overflow-y-auto bg-brand-950/60 p-0 backdrop-blur-sm sm:items-center sm:p-6" role="dialog" aria-modal="true" aria-label={title || 'Dialog'}>
      <button type="button" className="absolute inset-0 h-full w-full cursor-default" onClick={onClose} aria-label="Close dialog" tabIndex={-1} />
      <div className={cx('relative z-10 max-h-[92vh] w-full overflow-y-auto rounded-t-2xl bg-white shadow-card animate-fadeUp sm:rounded-2xl', sizes[size])}>
        <div className="sticky top-0 z-10 flex items-start justify-between gap-4 border-b border-slate-100 bg-white/95 px-5 py-4 backdrop-blur sm:px-6">
          <h3 className="text-lg font-bold">{title}</h3>
          <button type="button" onClick={onClose} className="btn-icon -mr-1" aria-label="Close">
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="px-5 py-5 sm:px-6">{children}</div>
        {footer && <div className="sticky bottom-0 flex flex-wrap justify-end gap-2 border-t border-slate-100 bg-white/95 px-5 py-4 backdrop-blur sm:px-6">{footer}</div>}
      </div>
    </div>
  );
}

export function Alert({ tone = 'info', children, className = '' }) {
  const tones = {
    info: 'border-brand-200 bg-brand-50 text-brand-900',
    success: 'border-emerald-200 bg-emerald-50 text-emerald-800',
    error: 'border-red-200 bg-red-50 text-red-700',
    warning: 'border-amber-200 bg-amber-50 text-amber-800',
  };
  return (
    <div className={cx('flex items-start gap-2 rounded-xl border px-4 py-3 text-sm', tones[tone], className)} role={tone === 'error' ? 'alert' : 'status'}>
      {tone === 'success' ? <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" /> : <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />}
      <div className="min-w-0">{children}</div>
    </div>
  );
}

export function EmptyState({ title = 'Nothing here yet', text, icon: Icon = Inbox, action }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white/60 px-6 py-12 text-center">
      <span className="grid h-12 w-12 place-items-center rounded-full bg-slate-100 text-slate-400">
        <Icon className="h-6 w-6" />
      </span>
      <h3 className="mt-3 text-base font-semibold text-ink">{title}</h3>
      {text && <p className="mt-1 max-w-sm text-sm text-slate-500">{text}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function StatCard({ label, value, icon: Icon, hint, tone = 'brand', className = '' }) {
  const tones = {
    brand: 'bg-brand-50 text-brand-700',
    accent: 'bg-accent-100 text-accent-700',
    success: 'bg-emerald-50 text-emerald-600',
    purple: 'bg-violet-50 text-violet-600',
    rose: 'bg-rose-50 text-rose-600',
  };
  return (
    <div className={cx('card p-5', className)}>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">{label}</p>
          <p className="mt-2 font-display text-2xl font-bold text-ink sm:text-3xl">{value}</p>
          {hint && <p className="mt-1 text-xs text-slate-500">{hint}</p>}
        </div>
        {Icon && (
          <span className={cx('grid h-11 w-11 shrink-0 place-items-center rounded-xl', tones[tone])}>
            <Icon className="h-5 w-5" />
          </span>
        )}
      </div>
    </div>
  );
}

export function Divider({ label }) {
  if (!label) return <hr className="my-6 border-slate-200" />;
  return (
    <div className="my-6 flex items-center gap-3">
      <span className="h-px flex-1 bg-slate-200" />
      <span className="text-xs font-semibold uppercase tracking-wide text-slate-400">{label}</span>
      <span className="h-px flex-1 bg-slate-200" />
    </div>
  );
}
