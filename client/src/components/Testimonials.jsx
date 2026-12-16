import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Quote, Star } from 'lucide-react';
import { Avatar, cx } from './ui.jsx';

export default function Testimonials({ items = [] }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused || items.length < 2) return undefined;
    const timer = setInterval(() => setIndex((i) => (i + 1) % items.length), 7000);
    return () => clearInterval(timer);
  }, [items.length, paused]);

  if (!items.length) return null;
  const item = items[index];

  return (
    <div className="relative" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
      <div className="card relative overflow-hidden bg-white p-6 sm:p-10">
        <Quote className="absolute -right-2 -top-2 h-24 w-24 text-brand-50" aria-hidden="true" />
        <div key={item.id} className="relative animate-fadeIn">
          <div className="flex gap-1 text-accent-500" aria-label={`${item.rating} out of 5 stars`}>
            {Array.from({ length: 5 }).map((_, i) => (
              <Star key={i} className={cx('h-4 w-4', i < item.rating ? 'fill-current' : 'text-slate-200')} aria-hidden="true" />
            ))}
          </div>
          <blockquote className="mt-5 font-display text-lg font-semibold leading-relaxed text-ink sm:text-xl lg:text-2xl">
            “{item.quote}”
          </blockquote>
          <div className="mt-6 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <Avatar name={item.name} photo={item.avatar} size="md" />
              <div>
                <p className="text-sm font-bold text-ink">{item.name}</p>
                <p className="text-xs text-slate-500">{item.role}</p>
              </div>
            </div>
            <div className="flex gap-2">
              <button type="button" onClick={() => setIndex((i) => (i - 1 + items.length) % items.length)} className="grid h-9 w-9 place-items-center rounded-full border border-slate-200 text-slate-500 transition hover:border-brand-300 hover:text-brand-900" aria-label="Previous testimonial">
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button type="button" onClick={() => setIndex((i) => (i + 1) % items.length)} className="grid h-9 w-9 place-items-center rounded-full border border-slate-200 text-slate-500 transition hover:border-brand-300 hover:text-brand-900" aria-label="Next testimonial">
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
      <div className="mt-4 flex justify-center gap-1.5">
        {items.map((t, i) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setIndex(i)}
            aria-label={`Testimonial ${i + 1}`}
            aria-current={i === index}
            className={cx('h-1.5 rounded-full transition-all', i === index ? 'w-7 bg-brand-800' : 'w-2 bg-slate-300 hover:bg-slate-400')}
          />
        ))}
      </div>
    </div>
  );
}
