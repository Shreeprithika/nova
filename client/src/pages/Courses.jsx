import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ChevronDown, Filter, Search, SlidersHorizontal, X } from 'lucide-react';
import { api, qs } from '../lib/api.js';
import CourseCard from '../components/CourseCard.jsx';
import { EmptyState, PageLoader, Select, cx } from '../components/ui.jsx';
import { money } from '../lib/format.js';

const durations = [
  { key: 'All', label: 'Any duration', weeks: null },
  { key: 'short', label: 'Up to 16 weeks', weeks: [0, 16] },
  { key: 'mid', label: '17 – 24 weeks', weeks: [17, 24] },
  { key: 'long', label: '25 weeks or more', weeks: [25, 999] },
];

const sorts = [
  { key: 'popular', label: 'Most popular' },
  { key: 'newest', label: 'Newest first' },
  { key: 'fees-low', label: 'Fees: low to high' },
  { key: 'fees-high', label: 'Fees: high to low' },
  { key: 'rating', label: 'Highest rated' },
];

export default function Courses() {
  const [params, setParams] = useSearchParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [searchText, setSearchText] = useState(params.get('q') || '');

  const category = params.get('category') || 'All';
  const mode = params.get('mode') || 'All';
  const duration = params.get('duration') || 'All';
  const sort = params.get('sort') || 'popular';
  const maxFee = Number(params.get('maxFee') || 8000);
  const minFee = Number(params.get('minFee') || 0);

  const update = (patch) => {
    const next = new URLSearchParams(params);
    Object.entries(patch).forEach(([key, value]) => {
      if (!value || value === 'All' || value === 'undefined') next.delete(key);
      else next.set(key, value);
    });
    setParams(next, { replace: true });
  };

  useEffect(() => {
    setLoading(true);
    api
      .get(`/courses${qs({ category, mode, sort, minFee: minFee || undefined, maxFee: maxFee < 8000 ? maxFee : undefined, q: params.get('q') || undefined })}`)
      .then(setData)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [category, mode, sort, minFee, maxFee, params]);

  const filtered = useMemo(() => {
    if (!data) return [];
    const range = durations.find((d) => d.key === duration)?.weeks;
    if (!range) return data.courses;
    return data.courses.filter((c) => c.durationWeeks >= range[0] && c.durationWeeks <= range[1]);
  }, [data, duration]);

  const submitSearch = (e) => {
    e.preventDefault();
    update({ q: searchText.trim() || undefined });
  };

  const clearAll = () => {
    setParams(new URLSearchParams(), { replace: true });
    setSearchText('');
  };

  const activeCount = [category !== 'All', mode !== 'All', duration !== 'All', maxFee < 8000, Boolean(params.get('q'))].filter(Boolean).length;

  if (error) {
    return <div className="container-x py-20 text-center"><h1 className="text-xl font-bold">Courses could not load</h1><p className="mt-2 text-sm text-slate-500">{error}</p></div>;
  }

  const FilterPanel = (
    <div className="space-y-6">
      <div>
        <h3 className="text-xs font-bold uppercase tracking-wide text-slate-500">Category</h3>
        <div className="mt-2.5 space-y-1">
          <button type="button" onClick={() => update({ category: 'All' })} className={cx('flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm', category === 'All' ? 'bg-brand-50 font-semibold text-brand-900' : 'text-slate-600 hover:bg-slate-50')}>
            All categories <span className="text-xs text-slate-400">{data?.courses.length || 0}</span>
          </button>
          {(data?.categories || []).map((cat) => (
            <button key={cat} type="button" onClick={() => update({ category: cat })} className={cx('flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm', category === cat ? 'bg-brand-50 font-semibold text-brand-900' : 'text-slate-600 hover:bg-slate-50')}>
              {cat}
            </button>
          ))}
        </div>
      </div>

      <div>
        <h3 className="text-xs font-bold uppercase tracking-wide text-slate-500">Study mode</h3>
        <div className="mt-2.5 flex flex-wrap gap-2">
          {['All', 'Online', 'Offline', 'Hybrid'].map((item) => (
            <button key={item} type="button" onClick={() => update({ mode: item })} className={cx('chip', mode === item && 'chip-active')}>
              {item}
            </button>
          ))}
        </div>
      </div>

      <div>
        <h3 className="text-xs font-bold uppercase tracking-wide text-slate-500">Duration</h3>
        <div className="mt-2.5 space-y-1">
          {durations.map((item) => (
            <label key={item.key} className="flex cursor-pointer items-center gap-2.5 rounded-lg px-1 py-1.5 text-sm text-slate-600 hover:text-ink">
              <input type="radio" name="duration" checked={duration === item.key} onChange={() => update({ duration: item.key })} className="h-4 w-4 accent-brand-800" />
              {item.label}
            </label>
          ))}
        </div>
      </div>

      <div>
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-bold uppercase tracking-wide text-slate-500">Fees</h3>
          <span className="text-xs font-semibold text-brand-900">{money(minFee)} – {maxFee >= 8000 ? 'Any' : money(maxFee)}</span>
        </div>
        <label className="mt-3 block text-xs text-slate-500">
          Minimum: {money(minFee)}
          <input type="range" min="0" max="8000" step="200" value={minFee} onChange={(e) => update({ minFee: Number(e.target.value) || undefined })} className="mt-1 w-full accent-brand-800" aria-label="Minimum fee" />
        </label>
        <label className="mt-2 block text-xs text-slate-500">
          Maximum: {maxFee >= 8000 ? 'Any' : money(maxFee)}
          <input type="range" min="2000" max="8000" step="200" value={maxFee} onChange={(e) => update({ maxFee: Number(e.target.value) })} className="mt-1 w-full accent-brand-800" aria-label="Maximum fee" />
        </label>
      </div>

      <button type="button" onClick={clearAll} className="btn btn-outline w-full btn-sm">Clear all filters</button>
    </div>
  );

  return (
    <>
      <section className="border-b border-slate-200 bg-white">
        <div className="container-x py-10 sm:py-14">
          <p className="eyebrow">Programme catalogue</p>
          <h1 className="mt-3 text-3xl font-extrabold sm:text-4xl">Courses available for 2026–27</h1>
          <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-slate-600">
            {data ? `${data.total} programmes` : 'Programmes'} in technology, design and business. All courses include studio projects, mentor reviews and career support.
          </p>

          <form onSubmit={submitSearch} className="mt-6 flex max-w-xl gap-2" role="search">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <label htmlFor="course-search" className="sr-only">Search courses</label>
              <input id="course-search" value={searchText} onChange={(e) => setSearchText(e.target.value)} placeholder="Search by course, topic or instructor" className="input pl-10" />
            </div>
            <button type="submit" className="btn btn-primary">Search</button>
          </form>
        </div>
      </section>

      <section className="section pt-8">
        <div className="container-x grid gap-8 lg:grid-cols-[260px_1fr]">
          <aside className="hidden lg:block">
            <div className="sticky top-24 card p-5">
              <h2 className="mb-4 flex items-center gap-2 font-display text-base font-bold"><SlidersHorizontal className="h-4 w-4 text-brand-700" /> Filters</h2>
              {FilterPanel}
            </div>
          </aside>

          <div>
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm text-slate-500">
                Showing <span className="font-bold text-ink">{filtered.length}</span> {filtered.length === 1 ? 'course' : 'courses'}
                {params.get('q') && <> for “<span className="font-semibold text-ink">{params.get('q')}</span>”</>}
              </p>
              <div className="flex items-center gap-2">
                <button type="button" onClick={() => setFiltersOpen(true)} className="btn btn-outline btn-sm lg:hidden">
                  <Filter className="h-3.5 w-3.5" /> Filters {activeCount > 0 && <span className="rounded-full bg-brand-900 px-1.5 text-[10px] text-white">{activeCount}</span>}
                </button>
                <div className="flex items-center gap-1.5">
                  <label htmlFor="sort" className="text-xs font-medium text-slate-500">Sort</label>
                  <select id="sort" value={sort} onChange={(e) => update({ sort: e.target.value })} className="input min-h-[38px] w-auto py-1.5 text-xs">
                    {sorts.map((s) => <option key={s.key} value={s.key}>{s.label}</option>)}
                  </select>
                </div>
              </div>
            </div>

            {loading && !data ? (
              <PageLoader label="Loading courses…" />
            ) : filtered.length === 0 ? (
              <EmptyState
                title="No courses match these filters"
                text="Try a wider fee range, a different mode or clear the filters."
                icon={Search}
                action={<button type="button" onClick={clearAll} className="btn btn-primary btn-sm">Clear filters</button>}
              />
            ) : (
              <div className={cx('grid gap-5 sm:grid-cols-2 xl:grid-cols-3', loading && 'opacity-60 transition')}>
                {filtered.map((course) => <CourseCard key={course.id} course={course} />)}
              </div>
            )}

            <div className="mt-10 rounded-2xl border border-brand-100 bg-brand-50 p-5 sm:flex sm:items-center sm:justify-between sm:gap-4">
              <div>
                <h3 className="text-base font-bold text-brand-950">Not sure which course fits?</h3>
                <p className="mt-1 text-sm text-slate-600">Talk to an admissions adviser. We reply within two working days.</p>
              </div>
              <Link to="/contact" className="btn btn-primary mt-4 shrink-0 sm:mt-0">Ask a question</Link>
            </div>
          </div>
        </div>
      </section>

      {filtersOpen && (
        <div className="fixed inset-0 z-[75] lg:hidden" role="dialog" aria-modal="true" aria-label="Course filters">
          <button type="button" className="absolute inset-0 bg-brand-950/60" onClick={() => setFiltersOpen(false)} aria-label="Close filters" />
          <div className="absolute inset-x-0 bottom-0 max-h-[88vh] overflow-y-auto rounded-t-2xl bg-white p-5 animate-fadeUp">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="flex items-center gap-2 text-base font-bold"><Filter className="h-4 w-4" /> Filters</h2>
              <button type="button" onClick={() => setFiltersOpen(false)} className="btn-icon" aria-label="Close filters"><X className="h-5 w-5" /></button>
            </div>
            {FilterPanel}
            <button type="button" onClick={() => setFiltersOpen(false)} className="btn btn-primary mt-5 w-full">
              Show {filtered.length} courses <ChevronDown className="h-4 w-4 rotate-180" />
            </button>
          </div>
        </div>
      )}
    </>
  );
}
