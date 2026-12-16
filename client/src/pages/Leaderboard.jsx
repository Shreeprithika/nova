import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Award, Crown, Medal, Search, Sparkles, Trophy } from 'lucide-react';
import { api, qs } from '../lib/api.js';
import { Avatar, Badge, EmptyState, PageLoader, cx } from '../components/ui.jsx';
import { monthLabel } from '../lib/format.js';

const podiumStyles = [
  { ring: 'ring-amber-300', bg: 'bg-gradient-to-br from-amber-300 to-amber-500', text: 'text-amber-900', label: 'Gold' },
  { ring: 'ring-slate-300', bg: 'bg-gradient-to-br from-slate-200 to-slate-400', text: 'text-slate-700', label: 'Silver' },
  { ring: 'ring-orange-300', bg: 'bg-gradient-to-br from-orange-300 to-orange-500', text: 'text-orange-950', label: 'Bronze' },
];

function PodiumCard({ student, place, className = '' }) {
  const style = podiumStyles[place] || podiumStyles[0];
  return (
    <div className={cx('card relative flex flex-col items-center overflow-hidden p-5 text-center', className)}>
      <span className={cx('absolute right-3 top-3 grid h-8 w-8 place-items-center rounded-full bg-gradient-to-br font-display text-sm font-extrabold', style.bg, style.text)}>
        {place + 1}
      </span>
      {place === 0 && <Crown className="mb-1 h-5 w-5 text-amber-500" aria-hidden="true" />}
      <Avatar name={student.name} photo={student.photo} size="xl" className={cx('ring-4', style.ring)} />
      <h3 className="mt-3 text-base font-bold">{student.name}</h3>
      <p className="mt-0.5 line-clamp-1 text-xs text-slate-500">{student.course}</p>
      <p className="mt-3 font-display text-2xl font-extrabold text-brand-900">{student.total}</p>
      <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">Total score</p>
      <div className="mt-3 flex flex-wrap justify-center gap-1">
        {student.badges.slice(0, 2).map((badge) => <Badge key={badge} tone="accent" className="text-[10px]">{badge}</Badge>)}
      </div>
    </div>
  );
}

export default function Leaderboard() {
  const [params, setParams] = useSearchParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState(params.get('q') || '');

  const courseId = params.get('courseId') || 'All';
  const period = params.get('period') || 'All';

  const update = (patch) => {
    const next = new URLSearchParams(params);
    Object.entries(patch).forEach(([key, value]) => {
      if (!value || value === 'All') next.delete(key);
      else next.set(key, value);
    });
    setParams(next, { replace: true });
  };

  useEffect(() => {
    setLoading(true);
    api
      .get(`/leaderboard${qs({ courseId, period })}`)
      .then(setData)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [courseId, period]);

  const rows = useMemo(() => {
    if (!data) return [];
    const needle = search.trim().toLowerCase();
    if (!needle) return data.leaderboard;
    return data.leaderboard.filter((row) => row.name.toLowerCase().includes(needle) || row.registerNumber.toLowerCase().includes(needle));
  }, [data, search]);

  if (error) return <div className="container-x py-20 text-center"><h1 className="text-xl font-bold">Leaderboard unavailable</h1><p className="mt-2 text-sm text-slate-500">{error}</p></div>;

  return (
    <>
      <section className="relative overflow-hidden bg-brand-950 py-12 text-white sm:py-16">
        <div className="absolute inset-0 bg-grid opacity-50" aria-hidden="true" />
        <div className="container-x relative">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="eyebrow text-accent-300">Merit board</p>
              <h1 className="mt-3 text-3xl font-extrabold text-white sm:text-4xl">Top students this term</h1>
              <p className="mt-3 max-w-xl text-sm leading-relaxed text-brand-200/80">
                Ranked by total assessment scores. Scores are updated by faculty after each studio review.
              </p>
            </div>
            <div className="flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-xs">
              <Sparkles className="h-4 w-4 text-accent-400" />
              <span>Last recalculated {data ? new Date(data.updatedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : '—'}</span>
            </div>
          </div>
        </div>
      </section>

      <section className="py-10 sm:py-14">
        <div className="container-x">
          <div className="card mb-8 flex flex-col gap-4 p-4 sm:p-5 lg:flex-row lg:items-end">
            <div className="flex-1">
              <label className="label" htmlFor="lb-search">Find a student</label>
              <div className="relative">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input id="lb-search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by name or register number" className="input pl-10" type="search" />
              </div>
            </div>
            <div className="grid flex-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="label" htmlFor="lb-course">Course</label>
                <select id="lb-course" value={courseId} onChange={(e) => update({ courseId: e.target.value })} className="input">
                  <option value="All">All courses</option>
                  {(data?.filters?.courses || []).map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}
                </select>
              </div>
              <div>
                <label className="label" htmlFor="lb-period">Month / semester</label>
                <select id="lb-period" value={period} onChange={(e) => update({ period: e.target.value })} className="input">
                  <option value="All">All periods</option>
                  {(data?.periods || []).map((p) => <option key={p} value={p}>{monthLabel(p)}</option>)}
                </select>
              </div>
            </div>
          </div>

          {loading && !data ? (
            <PageLoader label="Calculating ranks…" />
          ) : rows.length === 0 ? (
            <EmptyState icon={Trophy} title="No students match these filters" text="Try another course, period or name." />
          ) : (
            <>
              <div className="mb-8 grid gap-4 sm:grid-cols-3">
                {[1, 0, 2].map((rankIndex) => {
                  const student = data.leaderboard[rankIndex];
                  if (!student) return null;
                  return <PodiumCard key={student.id} student={student} place={rankIndex} className={rankIndex === 0 ? 'sm:-mt-3 sm:shadow-card' : ''} />;
                })}
              </div>

              <div className="card overflow-hidden">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 px-4 py-3.5 sm:px-5">
                  <h2 className="flex items-center gap-2 text-sm font-bold"><Medal className="h-4 w-4 text-accent-500" /> Full ranking</h2>
                  <p className="text-xs text-slate-500">{rows.length} students</p>
                </div>

                {/* desktop table */}
                <div className="hidden md:block">
                  <table className="table-base">
                    <thead>
                      <tr>
                        <th scope="col" className="w-20">Rank</th>
                        <th scope="col">Student</th>
                        <th scope="col">Course</th>
                        <th scope="col">Score</th>
                        <th scope="col">Badges</th>
                      </tr>
                    </thead>
                    <tbody>
                      {rows.map((row) => (
                        <tr key={row.id} className={cx(row.rank <= 3 && 'bg-amber-50/40')}>
                          <td>
                            <span className={cx('inline-grid h-8 w-8 place-items-center rounded-full text-xs font-extrabold', row.rank === 1 ? 'bg-amber-400 text-amber-950' : row.rank === 2 ? 'bg-slate-200 text-slate-700' : row.rank === 3 ? 'bg-orange-300 text-orange-950' : 'bg-slate-100 text-slate-600')}>
                              {row.rank}
                            </span>
                          </td>
                          <td>
                            <div className="flex items-center gap-3">
                              <Avatar name={row.name} photo={row.photo} size="sm" />
                              <div>
                                <p className="font-semibold text-ink">{row.name}</p>
                                <p className="text-xs text-slate-400">{row.registerNumber}</p>
                              </div>
                            </div>
                          </td>
                          <td className="max-w-[280px] whitespace-normal text-sm text-slate-600">{row.course}</td>
                          <td><span className="font-display text-lg font-extrabold text-brand-900">{row.total}</span></td>
                          <td>
                            <div className="flex flex-wrap gap-1">
                              {row.badges.length ? row.badges.map((b) => <Badge key={b} tone="accent" className="text-[10px]">{b}</Badge>) : <span className="text-xs text-slate-400">—</span>}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* mobile cards */}
                <ul className="divide-y divide-slate-100 md:hidden">
                  {rows.map((row) => (
                    <li key={row.id} className={cx('flex items-center gap-3 p-4', row.rank <= 3 && 'bg-amber-50/40')}>
                      <span className={cx('grid h-9 w-9 shrink-0 place-items-center rounded-full text-sm font-extrabold', row.rank === 1 ? 'bg-amber-400 text-amber-950' : row.rank === 2 ? 'bg-slate-200 text-slate-700' : row.rank === 3 ? 'bg-orange-300 text-orange-950' : 'bg-slate-100 text-slate-600')}>
                        {row.rank}
                      </span>
                      <Avatar name={row.name} photo={row.photo} size="sm" />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold text-ink">{row.name}</p>
                        <p className="truncate text-xs text-slate-500">{row.course}</p>
                        <div className="mt-1 flex flex-wrap gap-1">
                          {row.badges.slice(0, 2).map((b) => <Badge key={b} tone="accent" className="text-[9px]">{b}</Badge>)}
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-display text-lg font-extrabold text-brand-900">{row.total}</p>
                        <p className="text-[9px] uppercase tracking-wide text-slate-400">score</p>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>

              <p className="mt-6 flex items-start gap-2 text-xs text-slate-500">
                <Award className="mt-0.5 h-4 w-4 shrink-0 text-accent-500" />
                Rankings use assessment scores only. Ties are ordered alphabetically. <Link to="/dashboard" className="link-underline">Students can see their own rank</Link> in the dashboard.
              </p>
            </>
          )}
        </div>
      </section>
    </>
  );
}
