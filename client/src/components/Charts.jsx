import { cx } from './ui.jsx';

export function BarChart({ data = [], height = 200, formatLabel = (v) => v, formatValue = (v) => v, tone = 'brand' }) {
  const max = Math.max(1, ...data.map((d) => Number(d.value) || 0));
  const tones = {
    brand: 'from-brand-500 to-brand-800',
    accent: 'from-accent-300 to-accent-500',
    teal: 'from-teal-400 to-teal-700',
  };
  return (
    <div>
      <div className="flex items-end gap-2 sm:gap-3" style={{ height }}>
        {data.map((item) => {
          const pct = Math.max(3, (Number(item.value) / max) * 100);
          return (
            <div key={item.label} className="group flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-1.5">
              <span className="text-[11px] font-bold text-slate-500 opacity-100 transition group-hover:text-ink">{formatValue(item.value)}</span>
              <div className="relative flex w-full flex-1 items-end justify-center">
                <div
                  className={cx('w-full max-w-[46px] rounded-t-lg bg-gradient-to-t transition-all duration-500 group-hover:opacity-90', tones[tone])}
                  style={{ height: `${pct}%` }}
                  title={`${formatLabel(item.label)}: ${formatValue(item.value)}`}
                />
              </div>
              <span className="w-full truncate text-center text-[10px] font-medium text-slate-500">{formatLabel(item.label)}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function HorizontalBars({ data = [], formatValue = (v) => v, emptyText = 'No data yet.' }) {
  if (!data.length) return <p className="py-8 text-center text-sm text-slate-500">{emptyText}</p>;
  const max = Math.max(1, ...data.map((d) => Number(d.value) || 0));
  return (
    <ul className="space-y-3.5">
      {data.map((item, i) => (
        <li key={item.label}>
          <div className="mb-1.5 flex items-center justify-between gap-3 text-xs">
            <span className="truncate font-medium text-slate-700">{item.label}</span>
            <span className="shrink-0 font-bold text-slate-500">{formatValue(item.value)}</span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-slate-100">
            <div
              className={cx('h-full rounded-full', i % 3 === 0 ? 'bg-brand-700' : i % 3 === 1 ? 'bg-teal-500' : 'bg-accent-400')}
              style={{ width: `${Math.max(3, (Number(item.value) / max) * 100)}%` }}
            />
          </div>
        </li>
      ))}
    </ul>
  );
}

export function Donut({ segments = [], total, centerLabel = 'Total', size = 168 }) {
  const sum = total ?? segments.reduce((acc, s) => acc + (Number(s.value) || 0), 0);
  let cursor = 0;
  const stops = segments.map((segment) => {
    const start = cursor;
    const portion = sum ? ((Number(segment.value) || 0) / sum) * 100 : 0;
    cursor += portion;
    return `${segment.color} ${start}% ${cursor}%`;
  });
  return (
    <div className="flex flex-col items-center gap-4 sm:flex-row sm:gap-6">
      <div
        className="relative grid shrink-0 place-items-center rounded-full"
        style={{ width: size, height: size, background: sum ? `conic-gradient(${stops.join(',')})` : '#e2e8f0' }}
        role="img"
        aria-label={segments.map((s) => `${s.label}: ${s.value}`).join(', ')}
      >
        <div className="grid h-[72%] w-[72%] place-items-center rounded-full bg-white text-center">
          <div>
            <p className="font-display text-2xl font-extrabold text-ink">{sum}</p>
            <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">{centerLabel}</p>
          </div>
        </div>
      </div>
      <ul className="w-full space-y-2">
        {segments.map((segment) => (
          <li key={segment.label} className="flex items-center justify-between gap-2 text-sm">
            <span className="flex min-w-0 items-center gap-2 text-slate-600">
              <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: segment.color }} />
              <span className="truncate">{segment.label}</span>
            </span>
            <span className="font-bold text-ink">{segment.value}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
