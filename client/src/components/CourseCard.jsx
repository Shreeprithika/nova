import { Link } from 'react-router-dom';
import { ArrowRight, Clock, MapPin, Users } from 'lucide-react';
import { Badge, Stars, cx } from './ui.jsx';
import { money } from '../lib/format.js';

const modeTone = { Online: 'brand', Offline: 'purple', Hybrid: 'accent' };

export default function CourseCard({ course, className = '' }) {
  const seats = course.seatsAvailable ?? Math.max(0, (course.seats || 0) - (course.seatsFilled || 0));
  const almostFull = seats > 0 && seats <= 8;
  return (
    <article className={cx('card group flex h-full flex-col overflow-hidden transition duration-300 hover:-translate-y-1 hover:shadow-card', className)}>
      <Link to={`/courses/${course.slug}`} className="relative block aspect-[16/10] overflow-hidden bg-brand-900" aria-label={`View ${course.title}`}>
        <img
          src={course.image}
          alt={`Students learning in ${course.title}`}
          loading="lazy"
          width="640"
          height="400"
          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-brand-950/80 via-brand-950/10 to-transparent" aria-hidden="true" />
        <div className="absolute inset-x-3 top-3 flex items-start justify-between gap-2">
          <span className="rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide text-brand-900 backdrop-blur">
            {course.category}
          </span>
          <Badge tone={modeTone[course.mode] || 'brand'} className="bg-white/95">{course.mode}</Badge>
        </div>
        <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between gap-2 text-white">
          <span className="inline-flex items-center gap-1 rounded-full bg-brand-950/55 px-2.5 py-1 text-[11px] font-medium backdrop-blur">
            <Clock className="h-3 w-3" /> {course.duration}
          </span>
          <Stars rating={course.rating} className="rounded-full bg-brand-950/55 px-2 py-1 backdrop-blur [&_span]:text-white" />
        </div>
      </Link>

      <div className="flex flex-1 flex-col p-4 sm:p-5">
        <h3 className="text-base font-bold leading-snug text-ink sm:text-[17px]">
          <Link to={`/courses/${course.slug}`} className="hover:text-brand-700">{course.title}</Link>
        </h3>
        <p className="mt-1.5 line-clamp-2 text-[13px] leading-relaxed text-slate-500">{course.summary}</p>

        <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-slate-500">
          <span className="inline-flex items-center gap-1"><MapPin className="h-3.5 w-3.5 text-slate-400" /> {course.mode}</span>
          <span className="inline-flex min-w-0 items-center gap-1"><Users className="h-3.5 w-3.5 shrink-0 text-slate-400" /> <span className="truncate">{course.instructor}</span></span>
        </div>

        <div className="mt-auto flex items-end justify-between gap-3 pt-4">
          <div>
            <p className="font-display text-lg font-extrabold text-ink">{money(course.fees)}</p>
            <p className={cx('text-[11px] font-semibold', almostFull ? 'text-orange-600' : 'text-emerald-600')}>
              {seats > 0 ? `${seats} seats left` : 'Applications closed'}
            </p>
          </div>
          <Link to={`/courses/${course.slug}`} className="btn btn-outline btn-sm group/btn">
            Details
            <ArrowRight className="h-3.5 w-3.5 transition group-hover/btn:translate-x-0.5" />
          </Link>
        </div>
      </div>
    </article>
  );
}
