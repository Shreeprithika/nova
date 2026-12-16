import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, BookOpen, CalendarDays, Image as ImageIcon, Loader2, Search, Users, X } from 'lucide-react';
import { api } from '../lib/api.js';

const groups = [
  { key: 'courses', label: 'Courses', icon: BookOpen },
  { key: 'faculty', label: 'Faculty', icon: Users },
  { key: 'gallery', label: 'Gallery', icon: ImageIcon },
  { key: 'announcements', label: 'Announcements', icon: CalendarDays },
];

function Suggestion({ item, group, onPick }) {
  return (
    <Link
      to={item.href}
      onClick={onPick}
      className="flex items-center gap-3 rounded-xl px-2.5 py-2 transition hover:bg-brand-50 focus:bg-brand-50"
    >
      {item.image ? (
        <img src={item.image} alt="" className="h-10 w-10 shrink-0 rounded-lg object-cover" loading="lazy" />
      ) : (
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-brand-50 text-brand-700">
          {group.icon ? <group.icon className="h-4 w-4" /> : <Search className="h-4 w-4" />}
        </span>
      )}
      <span className="min-w-0">
        <span className="block truncate text-sm font-semibold text-ink">{item.title}</span>
        <span className="block truncate text-xs text-slate-500">{item.subtitle}</span>
      </span>
    </Link>
  );
}

export function SearchPanel({ onPick, autoFocus = true, initialQuery = '', compact = false }) {
  const [query, setQuery] = useState(initialQuery);
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);
  const inputRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (autoFocus) inputRef.current?.focus();
  }, [autoFocus]);

  useEffect(() => {
    const text = query.trim();
    if (text.length < 2) {
      setResults(null);
      setLoading(false);
      return undefined;
    }
    setLoading(true);
    const timer = setTimeout(async () => {
      try {
        const data = await api.get(`/search?q=${encodeURIComponent(text)}`);
        setResults(data);
      } catch {
        setResults(null);
      } finally {
        setLoading(false);
      }
    }, 240);
    return () => clearTimeout(timer);
  }, [query]);

  const submit = (e) => {
    e.preventDefault();
    const text = query.trim();
    if (!text) return;
    onPick?.();
    navigate(`/search?q=${encodeURIComponent(text)}`);
  };

  return (
    <div className={compact ? '' : 'w-full'}>
      <form onSubmit={submit} role="search" className="relative">
        <label htmlFor="site-search" className="sr-only">Search courses, faculty, gallery and announcements</label>
        <Search className="pointer-events-none absolute left-4 top-1/2 h-4.5 w-4.5 -translate-y-1/2 text-slate-400" style={{ width: 18, height: 18 }} />
        <input
          id="site-search"
          ref={inputRef}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search courses, faculty, events…"
          className="input pl-11 pr-24"
          autoComplete="off"
          type="search"
        />
        <div className="absolute right-2 top-1/2 flex -translate-y-1/2 items-center gap-1">
          {loading && <Loader2 className="h-4 w-4 animate-spin text-slate-400" aria-hidden="true" />}
          <button type="submit" className="btn btn-primary btn-sm">Search</button>
        </div>
      </form>

      {query.trim().length >= 2 && (
        <div className="mt-3 max-h-[55vh] overflow-y-auto rounded-2xl border border-slate-200 bg-white p-2 text-left shadow-soft">
          {!results && !loading && <p className="px-3 py-6 text-center text-sm text-slate-500">Type at least two characters.</p>}
          {results && results.total === 0 && (
            <p className="px-3 py-6 text-center text-sm text-slate-500">
              No matches for “{results.query}”. Try a shorter word.
            </p>
          )}
          {results &&
            groups.map((group) => {
              const items = results[group.key] || [];
              if (!items.length) return null;
              return (
                <div key={group.key} className="py-1">
                  <p className="px-3 pb-1 pt-2 text-[10px] font-bold uppercase tracking-[0.16em] text-slate-400">{group.label}</p>
                  {items.slice(0, 4).map((item) => (
                    <Suggestion key={`${group.key}-${item.id}`} item={item} group={group} onPick={onPick} />
                  ))}
                </div>
              );
            })}
          {results && results.total > 0 && (
            <Link
              to={`/search?q=${encodeURIComponent(query.trim())}`}
              onClick={onPick}
              className="mt-1 flex items-center justify-between rounded-xl bg-brand-50 px-3 py-2.5 text-sm font-semibold text-brand-900 hover:bg-brand-100"
            >
              See all {results.total} results
              <ArrowRight className="h-4 w-4" />
            </Link>
          )}
        </div>
      )}
    </div>
  );
}

export function SearchModal({ open, onClose }) {
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [open, onClose]);

  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[90] bg-brand-950/60 p-4 backdrop-blur-sm sm:p-8" role="dialog" aria-modal="true" aria-label="Search the site">
      <button type="button" className="absolute inset-0 h-full w-full cursor-default" onClick={onClose} aria-label="Close search" tabIndex={-1} />
      <div className="relative mx-auto mt-6 w-full max-w-2xl rounded-2xl bg-white p-4 shadow-card animate-fadeUp sm:mt-16 sm:p-6">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-base font-bold">Smart search</h2>
          <button type="button" onClick={onClose} className="btn-icon" aria-label="Close search">
            <X className="h-5 w-5" />
          </button>
        </div>
        <SearchPanel onPick={onClose} />
      </div>
    </div>
  );
}
