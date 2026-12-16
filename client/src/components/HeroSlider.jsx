import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';
import { cx } from './ui.jsx';

export default function HeroSlider({ slides = [] }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  const go = useCallback(
    (delta) => {
      if (!slides.length) return;
      setIndex((current) => (current + delta + slides.length) % slides.length);
    },
    [slides.length]
  );

  useEffect(() => {
    if (paused || slides.length < 2) return undefined;
    const timer = setInterval(() => go(1), 6500);
    return () => clearInterval(timer);
  }, [go, paused, slides.length]);

  if (!slides.length) {
    return <div className="h-[60vh] w-full animate-pulse bg-brand-900" />;
  }

  return (
    <section
      className="relative isolate min-h-[560px] overflow-hidden bg-brand-950 sm:min-h-[600px] lg:min-h-[640px]"
      aria-roledescription="carousel"
      aria-label="Institute highlights"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      {slides.map((slide, i) => (
        <div
          key={slide.id}
          className={cx('absolute inset-0 transition-opacity duration-[900ms]', i === index ? 'opacity-100' : 'opacity-0')}
          aria-hidden={i !== index}
        >
          <img
            src={slide.image}
            alt=""
            loading={i === 0 ? 'eager' : 'lazy'}
            fetchpriority={i === 0 ? 'high' : 'low'}
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-brand-950 via-brand-950/85 to-brand-950/30" aria-hidden="true" />
          <div className="absolute inset-0 bg-grid opacity-40" aria-hidden="true" />
        </div>
      ))}

      <div className="container-x relative flex min-h-[560px] flex-col justify-center py-16 sm:min-h-[600px] lg:min-h-[640px]">
        <div key={index} className="max-w-2xl animate-fadeUp">
          <p className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-[0.16em] text-accent-300 backdrop-blur">
            <span className="h-1.5 w-1.5 rounded-full bg-accent-400" aria-hidden="true" />
            {slides[index].eyebrow}
          </p>
          <h1 className="mt-5 font-display text-[2.15rem] font-extrabold leading-[1.08] tracking-tight text-white sm:text-5xl lg:text-6xl">
            {slides[index].title}
          </h1>
          <p className="mt-5 max-w-xl text-[15px] leading-relaxed text-brand-100/85 sm:text-base">{slides[index].tagline}</p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link to={slides[index].primaryLink || '/courses'} className="btn btn-accent w-full sm:w-auto">
              {slides[index].primaryLabel || 'Explore Courses'}
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link to={slides[index].secondaryLink || '/apply'} className="btn btn-light w-full sm:w-auto">
              {slides[index].secondaryLabel || 'Apply Now'}
            </Link>
          </div>

          <dl className="mt-10 hidden max-w-lg grid-cols-3 gap-4 border-t border-white/15 pt-6 sm:grid">
            {[
              ['4,200+', 'Students'],
              ['96%', 'Placement rate'],
              ['1:18', 'Faculty ratio'],
            ].map(([value, label]) => (
              <div key={label}>
                <dt className="text-[11px] uppercase tracking-wider text-brand-200/70">{label}</dt>
                <dd className="mt-1 font-display text-xl font-bold text-white">{value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>

      <div className="absolute inset-x-0 bottom-0 z-10">
        <div className="container-x flex items-center justify-between pb-5">
          <div className="flex items-center gap-2" role="tablist" aria-label="Choose slide">
            {slides.map((slide, i) => (
              <button
                key={slide.id}
                type="button"
                role="tab"
                aria-selected={i === index}
                aria-label={`Slide ${i + 1}: ${slide.title}`}
                onClick={() => setIndex(i)}
                className={cx(
                  'h-1.5 rounded-full transition-all',
                  i === index ? 'w-9 bg-accent-400' : 'w-4 bg-white/40 hover:bg-white/70'
                )}
              />
            ))}
            <button
              type="button"
              onClick={() => setPaused((p) => !p)}
              className="ml-1 hidden h-7 w-7 place-items-center rounded-full text-white/60 transition hover:bg-white/10 hover:text-white sm:grid"
              aria-label={paused ? 'Play slideshow' : 'Pause slideshow'}
            >
              {paused ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
            </button>
            <span className="ml-1 text-[11px] font-medium tabular-nums text-white/60">
              {String(index + 1).padStart(2, '0')} / {String(slides.length).padStart(2, '0')}
            </span>
          </div>
          <div className="flex gap-2">
            <button type="button" onClick={() => go(-1)} className="grid h-10 w-10 place-items-center rounded-full border border-white/25 text-white transition hover:bg-white hover:text-brand-950" aria-label="Previous slide">
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button type="button" onClick={() => go(1)} className="grid h-10 w-10 place-items-center rounded-full border border-white/25 text-white transition hover:bg-white hover:text-brand-950" aria-label="Next slide">
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
