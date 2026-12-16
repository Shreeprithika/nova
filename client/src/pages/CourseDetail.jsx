import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CalendarClock,
  CheckCircle2,
  ChevronDown,
  Clock,
  GraduationCap,
  Mail,
  MapPin,
  Minus,
  Plus,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { api } from '../lib/api.js';
import { Badge, PageLoader, Progress, Stars, cx } from '../components/ui.jsx';
import CourseCard from '../components/CourseCard.jsx';
import { money } from '../lib/format.js';

function Accordion({ items, openFirst = false, renderTitle, renderBody }) {
  const [open, setOpen] = useState(openFirst ? [0] : []);
  const toggle = (i) => setOpen((current) => (current.includes(i) ? current.filter((x) => x !== i) : [...current, i]));
  return (
    <div className="divide-y divide-slate-200 overflow-hidden rounded-2xl border border-slate-200 bg-white">
      {items.map((item, i) => {
        const isOpen = open.includes(i);
        return (
          <div key={i}>
            <button type="button" onClick={() => toggle(i)} className="flex w-full items-center justify-between gap-3 px-4 py-4 text-left transition hover:bg-slate-50 sm:px-5" aria-expanded={isOpen}>
              {renderTitle(item, i, isOpen)}
              <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full border border-slate-200 text-slate-500">
                {isOpen ? <Minus className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
              </span>
            </button>
            {isOpen && <div className="animate-fadeIn px-4 pb-5 sm:px-5">{renderBody(item)}</div>}
          </div>
        );
      })}
    </div>
  );
}

export default function CourseDetail() {
  const { slug } = useParams();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    setData(null);
    window.scrollTo(0, 0);
    api.get(`/courses/${slug}`).then(setData).catch((err) => setError(err.message));
  }, [slug]);

  if (error) {
    return (
      <div className="container-x py-24 text-center">
        <h1 className="text-2xl font-bold">Course not found</h1>
        <p className="mt-2 text-sm text-slate-500">This course may have been unpublished or removed.</p>
        <Link to="/courses" className="btn btn-primary mt-6"><ArrowLeft className="h-4 w-4" /> Back to courses</Link>
      </div>
    );
  }
  if (!data) return <PageLoader label="Loading course details…" />;

  const { course, instructor, related } = data;
  const seats = course.seatsAvailable;
  const filled = Math.round(((course.seats - seats) / Math.max(1, course.seats)) * 100);
  const applicationOpen = seats > 0;

  return (
    <>
      <section className="border-b border-slate-200 bg-white">
        <div className="container-x py-6 sm:py-10">
          <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-xs text-slate-500">
            <Link to="/" className="hover:text-brand-800">Home</Link>
            <span aria-hidden="true">/</span>
            <Link to="/courses" className="hover:text-brand-800">Courses</Link>
            <span aria-hidden="true">/</span>
            <span className="truncate font-medium text-slate-700">{course.category}</span>
          </nav>

          <div className="mt-5 grid gap-8 lg:grid-cols-[1.35fr_1fr] lg:items-start">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <Badge tone="brand">{course.category}</Badge>
                <Badge tone="accent">{course.mode}</Badge>
                <Badge tone="neutral">{course.level}</Badge>
                {course.popular && <Badge tone="warning">Popular choice</Badge>}
              </div>
              <h1 className="mt-4 text-3xl font-extrabold leading-tight sm:text-4xl">{course.title}</h1>
              <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-slate-600">{course.summary}</p>

              <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-slate-600">
                <Stars rating={course.rating} count={course.reviews} />
                <span className="inline-flex items-center gap-1.5"><Clock className="h-4 w-4 text-brand-700" /> {course.duration}</span>
                <span className="inline-flex items-center gap-1.5"><Users className="h-4 w-4 text-brand-700" /> {course.seats} seats</span>
                <span className="inline-flex items-center gap-1.5"><GraduationCap className="h-4 w-4 text-brand-700" /> {course.instructor}</span>
              </div>
            </div>

            <div className="overflow-hidden rounded-2xl">
              <img src={course.image} alt={`${course.title} classroom`} className="aspect-[16/10] w-full object-cover" />
            </div>
          </div>
        </div>
      </section>

      <section className="py-10 sm:py-14">
        <div className="container-x grid gap-10 lg:grid-cols-[1fr_340px] lg:gap-12">
          <div className="min-w-0 space-y-10">
            <div>
              <h2 className="text-xl font-bold sm:text-2xl">What you will learn</h2>
              <p className="mt-3 text-[15px] leading-relaxed text-slate-600">{course.summary}</p>
              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                {course.syllabus.flatMap((m) => m.topics).slice(0, 8).map((topic) => (
                  <p key={topic} className="flex items-start gap-2 rounded-xl bg-white p-3 text-sm text-slate-700 ring-1 ring-slate-200">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                    {topic}
                  </p>
                ))}
              </div>
            </div>

            <div>
              <div className="mb-4 flex items-end justify-between gap-3">
                <div>
                  <h2 className="text-xl font-bold sm:text-2xl">Syllabus and modules</h2>
                  <p className="mt-1 text-sm text-slate-500">{course.syllabus.length} modules · {course.duration} total</p>
                </div>
                <BookOpen className="h-6 w-6 text-brand-200" aria-hidden="true" />
              </div>
              <Accordion
                items={course.syllabus}
                openFirst
                renderTitle={(module, i) => (
                  <span>
                    <span className="text-[11px] font-bold uppercase tracking-wide text-accent-600">Module {i + 1} · {module.weeks} weeks</span>
                    <span className="mt-0.5 block text-sm font-bold text-ink sm:text-base">{module.module}</span>
                  </span>
                )}
                renderBody={(module) => (
                  <ul className="grid gap-1.5 sm:grid-cols-2">
                    {module.topics.map((topic) => (
                      <li key={topic} className="flex items-start gap-2 text-sm text-slate-600">
                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-brand-400" aria-hidden="true" />
                        {topic}
                      </li>
                    ))}
                  </ul>
                )}
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="card p-5">
                <h3 className="flex items-center gap-2 text-base font-bold"><ShieldCheck className="h-4 w-4 text-brand-700" /> Eligibility</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{course.eligibility}</p>
              </div>
              <div className="card p-5">
                <h3 className="flex items-center gap-2 text-base font-bold"><CalendarClock className="h-4 w-4 text-brand-700" /> Schedule</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{course.schedule}</p>
                <p className="mt-3 flex items-center gap-1.5 text-xs text-slate-500"><MapPin className="h-3.5 w-3.5" /> {course.mode === 'Online' ? 'Live online classes' : course.mode === 'Offline' ? 'On campus, San Francisco' : 'Hybrid: campus + online'}</p>
              </div>
            </div>

            {instructor && (
              <div>
                <h2 className="mb-4 text-xl font-bold sm:text-2xl">Your faculty lead</h2>
                <div className="card flex flex-col gap-4 p-5 sm:flex-row sm:items-start sm:p-6">
                  {instructor.photo ? (
                    <img src={instructor.photo} alt={instructor.name} className="h-24 w-24 shrink-0 rounded-2xl object-cover" />
                  ) : (
                    <span className="grid h-24 w-24 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-brand-700 to-brand-950 font-display text-2xl font-bold text-white">
                      {instructor.name.split(' ').map((p) => p[0]).slice(0, 2).join('')}
                    </span>
                  )}
                  <div className="min-w-0">
                    <h3 className="text-lg font-bold">{instructor.name}</h3>
                    <p className="text-sm text-brand-800">{instructor.designation}</p>
                    <p className="mt-2 text-sm leading-relaxed text-slate-600">{instructor.bio}</p>
                    <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1.5 text-xs text-slate-500">
                      <span>{instructor.qualification}</span>
                      <span>{instructor.experience} experience</span>
                      <a href={`mailto:${instructor.email}`} className="inline-flex items-center gap-1 font-semibold text-brand-800 hover:underline"><Mail className="h-3.5 w-3.5" /> {instructor.email}</a>
                    </div>
                  </div>
                </div>
              </div>
            )}

            <div>
              <h2 className="mb-4 text-xl font-bold sm:text-2xl">Frequently asked questions</h2>
              <Accordion
                items={course.faqs}
                openFirst
                renderTitle={(faq) => <span className="text-sm font-bold text-ink sm:text-[15px]">{faq.q}</span>}
                renderBody={(faq) => <p className="text-sm leading-relaxed text-slate-600">{faq.a}</p>}
              />
            </div>
          </div>

          {/* sticky apply card */}
          <aside className="lg:sticky lg:top-24">
            <div className="card overflow-hidden">
              <div className="bg-brand-900 p-5 text-white">
                <p className="text-[11px] font-bold uppercase tracking-wider text-accent-300">Course fee</p>
                <p className="mt-1 font-display text-3xl font-extrabold">{money(course.fees)}</p>
                <p className="mt-1 text-xs text-brand-200">Instalments available · no hidden charges</p>
              </div>
              <div className="space-y-4 p-5">
                <div>
                  <div className="mb-1.5 flex items-center justify-between text-xs">
                    <span className="font-medium text-slate-600">Seats filled</span>
                    <span className="font-bold text-slate-800">{course.seats - seats} / {course.seats}</span>
                  </div>
                  <Progress value={filled} tone={filled > 85 ? 'accent' : 'brand'} />
                  <p className={cx('mt-1.5 text-xs font-semibold', seats <= 8 ? 'text-orange-600' : 'text-emerald-600')}>
                    {seats > 0 ? `${seats} seats available` : 'Applications are closed for this intake'}
                  </p>
                </div>

                <dl className="space-y-2.5 border-y border-slate-100 py-4 text-sm">
                  <div className="flex justify-between gap-3"><dt className="text-slate-500">Duration</dt><dd className="font-semibold text-ink">{course.duration}</dd></div>
                  <div className="flex justify-between gap-3"><dt className="text-slate-500">Mode</dt><dd className="font-semibold text-ink">{course.mode}</dd></div>
                  <div className="flex justify-between gap-3"><dt className="text-slate-500">Level</dt><dd className="text-right font-semibold text-ink">{course.level}</dd></div>
                  <div className="flex justify-between gap-3"><dt className="text-slate-500">Rating</dt><dd><Stars rating={course.rating} /></dd></div>
                </dl>

                {applicationOpen ? (
                  <Link to={`/apply?course=${course.id}`} className="btn btn-accent w-full">
                    Apply now <ArrowRight className="h-4 w-4" />
                  </Link>
                ) : (
                  <button type="button" disabled className="btn btn-outline w-full">Applications closed</button>
                )}
                <Link to="/contact" className="btn btn-outline w-full">Ask a question</Link>
                <p className="text-center text-[11px] leading-relaxed text-slate-500">
                  You need a student account to apply. <Link to="/login" className="font-semibold text-brand-800 hover:underline">Log in</Link> or <Link to="/signup" className="font-semibold text-brand-800 hover:underline">sign up</Link>.
                </p>
              </div>
            </div>
          </aside>
        </div>
      </section>

      {related.length > 0 && (
        <section className="border-t border-slate-200 bg-white py-12">
          <div className="container-x">
            <div className="flex items-end justify-between gap-4">
              <h2 className="text-xl font-bold sm:text-2xl">Related courses</h2>
              <Link to="/courses" className="text-sm font-semibold text-brand-800 hover:underline">View all</Link>
            </div>
            <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((item) => <CourseCard key={item.id} course={item} />)}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
