import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BadgeCheck,
  BookOpen,
  Briefcase,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Compass,
  Eye,
  GraduationCap,
  Hammer,
  Megaphone,
  Target,
  Trophy,
  Users,
  UsersRound,
} from 'lucide-react';
import { api } from '../lib/api.js';
import HeroSlider from '../components/HeroSlider.jsx';
import Counter from '../components/Counter.jsx';
import Testimonials from '../components/Testimonials.jsx';
import CourseCard from '../components/CourseCard.jsx';
import { Avatar, Badge, PageLoader, SectionHeading, cx } from '../components/ui.jsx';
import { dateLong, number } from '../lib/format.js';

const icons = { Hammer, Users, UsersRound, Briefcase };
const medalStyles = ['from-amber-300 to-amber-500 text-amber-900', 'from-slate-200 to-slate-400 text-slate-700', 'from-orange-300 to-orange-500 text-orange-950'];

export default function Home() {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const stripRef = useRef(null);

  useEffect(() => {
    api.get('/home').then(setData).catch((err) => setError(err.message));
  }, []);

  if (error) {
    return (
      <div className="container-x py-20 text-center">
        <h1 className="text-2xl font-bold">We could not load the home page</h1>
        <p className="mt-2 text-sm text-slate-500">{error}</p>
        <button type="button" onClick={() => window.location.reload()} className="btn btn-primary mt-5">Try again</button>
      </div>
    );
  }
  if (!data) return <PageLoader label="Loading the campus page…" />;

  const scrollStrip = (direction) => {
    stripRef.current?.scrollBy({ left: direction * 360, behavior: 'smooth' });
  };

  return (
    <>
      <HeroSlider slides={data.slides} />

      {/* announcement ticker */}
      <div className="relative overflow-hidden border-y border-accent-500/30 bg-accent-400">
        <div className="container-x flex items-center gap-3 py-2.5">
          <span className="z-10 hidden shrink-0 items-center gap-1.5 rounded-full bg-brand-950 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-accent-300 sm:inline-flex">
            <Megaphone className="h-3.5 w-3.5" /> Latest
          </span>
          <div className="relative flex-1 overflow-hidden">
            <div className="flex w-max animate-ticker items-center gap-10 whitespace-nowrap hover:[animation-play-state:paused]">
              {[...data.announcements, ...data.announcements].map((item, i) => (
                <Link key={`${item.id}-${i}`} to="#announcements" className="inline-flex items-center gap-2 text-[13px] font-semibold text-brand-950 hover:underline">
                  <span className="h-1.5 w-1.5 rounded-full bg-brand-900" aria-hidden="true" />
                  {item.title}
                  <span className="text-[11px] font-medium text-brand-900/60">{dateLong(item.date)}</span>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* intro / mission */}
      <section className="section">
        <div className="container-x grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
          <div className="relative">
            <div className="overflow-hidden rounded-3xl">
              <img src="/img/hero-campus.jpg" alt="Students on the Nova Institute campus" className="aspect-[4/3] w-full object-cover" loading="lazy" />
            </div>
            <div className="absolute -bottom-6 -right-2 hidden w-44 overflow-hidden rounded-2xl border-4 border-white shadow-card sm:block lg:-right-6">
              <img src="/img/classroom.jpg" alt="A studio class in progress" className="aspect-square w-full object-cover" loading="lazy" />
            </div>
            <div className="absolute -left-3 top-6 hidden rounded-2xl bg-white/95 px-4 py-3 shadow-card backdrop-blur lg:block">
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Established</p>
              <p className="font-display text-2xl font-extrabold text-brand-900">2009</p>
            </div>
          </div>

          <div>
            <p className="eyebrow">{data.intro.eyebrow}</p>
            <h2 className="mt-3 text-2xl font-bold leading-tight sm:text-3xl lg:text-[2.4rem]">{data.intro.title}</h2>
            <p className="mt-4 text-[15px] leading-relaxed text-slate-600">{data.intro.welcome}</p>

            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              <div className="rounded-2xl border border-brand-100 bg-brand-50/70 p-4">
                <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-brand-800"><Target className="h-4 w-4" /> Our mission</p>
                <p className="mt-2 text-[13px] leading-relaxed text-slate-600">{data.intro.mission}</p>
              </div>
              <div className="rounded-2xl border border-accent-200 bg-accent-50 p-4">
                <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-accent-700"><Eye className="h-4 w-4" /> Our vision</p>
                <p className="mt-2 text-[13px] leading-relaxed text-slate-600">{data.intro.vision}</p>
              </div>
            </div>

            <ul className="mt-6 grid gap-2.5 sm:grid-cols-2">
              {data.intro.points.map((point) => (
                <li key={point} className="flex items-start gap-2 text-sm text-slate-700">
                  <BadgeCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                  {point}
                </li>
              ))}
            </ul>

            <div className="mt-7 flex flex-wrap gap-3">
              <Link to="/about" className="btn btn-primary">
                More about Nova <ArrowRight className="h-4 w-4" />
              </Link>
              <Link to="/faculty" className="btn btn-outline">Meet the faculty</Link>
            </div>
          </div>
        </div>
      </section>

      {/* highlights */}
      <section className="relative overflow-hidden bg-brand-950 py-14 text-white sm:py-16">
        <div className="absolute inset-0 bg-grid opacity-60" aria-hidden="true" />
        <div className="container-x relative">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <SectionHeading eyebrow="Nova in numbers" title="A campus that keeps growing" light />
            <p className="max-w-sm text-sm text-brand-200/80">Figures updated for the 2026–27 academic year. Placement data comes from our graduate survey.</p>
          </div>
          <dl className="mt-9 grid grid-cols-2 gap-4 lg:grid-cols-4">
            {data.intro.highlights.map((item) => (
              <div key={item.label} className="rounded-2xl border border-white/10 bg-white/[0.06] p-5 backdrop-blur sm:p-6">
                <dd className="font-display text-3xl font-extrabold text-white sm:text-4xl">
                  <Counter value={item.value} suffix={item.suffix} />
                </dd>
                <dt className="mt-2 text-xs font-medium uppercase tracking-wide text-brand-200/80 sm:text-[13px]">{item.label}</dt>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* featured courses */}
      <section className="section">
        <div className="container-x">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <SectionHeading
              eyebrow="Featured programmes"
              title="Courses built with industry"
              text="Every programme mixes studio work, mentor reviews and a final project you can show a hiring manager."
            />
            <div className="flex items-center gap-2">
              <button type="button" onClick={() => scrollStrip(-1)} className="btn-icon hidden border border-slate-200 bg-white sm:inline-flex" aria-label="Scroll courses left">
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button type="button" onClick={() => scrollStrip(1)} className="btn-icon hidden border border-slate-200 bg-white sm:inline-flex" aria-label="Scroll courses right">
                <ChevronRight className="h-5 w-5" />
              </button>
              <Link to="/courses" className="btn btn-outline btn-sm">All courses <ArrowRight className="h-3.5 w-3.5" /></Link>
            </div>
          </div>

          <div ref={stripRef} className="no-scrollbar mt-8 flex snap-x snap-mandatory gap-5 overflow-x-auto pb-2">
            {data.featuredCourses.map((course) => (
              <div key={course.id} className="w-[85%] shrink-0 snap-start sm:w-[330px] lg:w-[calc((100%-40px)/3)]">
                <CourseCard course={course} />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* why choose */}
      <section className="border-y border-slate-200 bg-white py-14 sm:py-20">
        <div className="container-x">
          <SectionHeading align="center" eyebrow="Why students choose Nova" title="Teaching that respects your time" text="No filler lectures. Every session moves your project forward." />
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {data.intro.whyChoose.map((item) => {
              const Icon = icons[item.icon] || GraduationCap;
              return (
                <div key={item.title} className="group rounded-2xl border border-slate-200 bg-slate-50/60 p-5 transition hover:-translate-y-1 hover:border-brand-200 hover:bg-white hover:shadow-soft">
                  <span className="grid h-11 w-11 place-items-center rounded-xl bg-brand-900 text-white transition group-hover:bg-accent-400 group-hover:text-brand-950">
                    <Icon className="h-5 w-5" />
                  </span>
                  <h3 className="mt-4 text-base font-bold">{item.title}</h3>
                  <p className="mt-1.5 text-[13px] leading-relaxed text-slate-600">{item.text}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* top students */}
      <section className="section">
        <div className="container-x">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <SectionHeading eyebrow="Top of the class" title="This term’s top students" text="Ranked by assessment scores across our current cohorts." />
            <Link to="/leaderboard" className="btn btn-outline btn-sm">Full leaderboard <Trophy className="h-3.5 w-3.5" /></Link>
          </div>
          <div className="mt-8 grid gap-4 sm:grid-cols-3">
            {data.topStudents.map((student, i) => (
              <Link
                key={student.id}
                to="/leaderboard"
                className="group relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-5 shadow-soft transition hover:-translate-y-1 hover:shadow-card"
              >
                <span className={cx('absolute right-4 top-4 grid h-9 w-9 place-items-center rounded-full bg-gradient-to-br font-display text-sm font-extrabold', medalStyles[i])}>
                  {i + 1}
                </span>
                <Avatar name={student.name} photo={student.photo} size="lg" />
                <h3 className="mt-3 text-base font-bold group-hover:text-brand-800">{student.name}</h3>
                <p className="mt-0.5 line-clamp-1 text-xs text-slate-500">{student.course}</p>
                <div className="mt-4 flex items-center justify-between border-t border-dashed border-slate-200 pt-3">
                  <span className="text-[11px] font-medium uppercase tracking-wide text-slate-400">Total score</span>
                  <span className="font-display text-xl font-extrabold text-brand-900">{student.total}</span>
                </div>
                <div className="mt-2 flex flex-wrap gap-1">
                  {student.badges.slice(0, 2).map((badge) => (
                    <Badge key={badge} tone="accent" className="text-[10px]">{badge}</Badge>
                  ))}
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* testimonials + CTA */}
      <section className="bg-slate-100/70 py-14 sm:py-20">
        <div className="container-x grid gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:items-center">
          <div>
            <SectionHeading eyebrow="Student voices" title="What learning here feels like" text="Real feedback from students and graduates of the 2026 cohorts." />
            <div className="mt-6 grid grid-cols-2 gap-3">
              <div className="rounded-2xl bg-white p-4 shadow-soft">
                <p className="font-display text-2xl font-extrabold text-brand-900">4.8<span className="text-base">/5</span></p>
                <p className="mt-1 text-xs text-slate-500">Average student rating</p>
              </div>
              <div className="rounded-2xl bg-white p-4 shadow-soft">
                <p className="font-display text-2xl font-extrabold text-brand-900">{number(140)}<span className="text-base">+</span></p>
                <p className="mt-1 text-xs text-slate-500">Hiring partners</p>
              </div>
            </div>
          </div>
          <Testimonials items={data.testimonials} />
        </div>
      </section>

      {/* announcements */}
      <section id="announcements" className="section scroll-mt-24">
        <div className="container-x grid gap-10 lg:grid-cols-[1fr_0.9fr]">
          <div>
            <SectionHeading eyebrow="Newsroom" title="Announcements and upcoming events" text="Everything you need to know about admissions, exams and campus life." />
            <ul className="mt-7 space-y-3">
              {data.announcements.map((item) => (
                <li key={item.id} className="card flex gap-4 p-4 transition hover:border-brand-200 sm:p-5">
                  <div className="grid h-14 w-14 shrink-0 place-items-center rounded-xl bg-brand-50 text-center text-brand-900">
                    <CalendarDays className="mb-0.5 h-4 w-4" aria-hidden="true" />
                    <span className="text-[10px] font-bold uppercase">{dateLong(item.date).split(' ').slice(0, 2).join(' ')}</span>
                  </div>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-sm font-bold text-ink sm:text-[15px]">{item.title}</h3>
                      <Badge tone={item.level === 'important' ? 'danger' : item.level === 'event' ? 'purple' : 'brand'} className="text-[10px]">
                        {item.level === 'important' ? 'Important' : item.level === 'event' ? 'Event' : 'Notice'}
                      </Badge>
                    </div>
                    <p className="mt-1 line-clamp-2 text-[13px] leading-relaxed text-slate-500">{item.body}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          <div className="relative overflow-hidden rounded-3xl bg-brand-900 p-7 text-white sm:p-9">
            <div className="absolute inset-0 bg-grid opacity-70" aria-hidden="true" />
            <div className="relative">
              <p className="eyebrow text-accent-300">Admissions 2027</p>
              <h2 className="mt-3 text-2xl font-bold text-white sm:text-3xl">Your next step starts with one application.</h2>
              <p className="mt-3 text-sm leading-relaxed text-brand-100/85">
                Create a free student account, choose your programme and upload your documents. Our admissions team replies within two working days.
              </p>
              <ol className="mt-6 space-y-3 text-sm">
                {['Create your student account', 'Complete the digital application', 'Track approval in your dashboard'].map((step, i) => (
                  <li key={step} className="flex items-center gap-3">
                    <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-accent-400 font-bold text-brand-950">{i + 1}</span>
                    {step}
                  </li>
                ))}
              </ol>
              <div className="mt-7 flex flex-col gap-2.5 sm:flex-row">
                <Link to="/apply" className="btn btn-accent">Apply now <ArrowRight className="h-4 w-4" /></Link>
                <Link to="/contact" className="btn btn-light">Talk to admissions</Link>
              </div>
              <p className="mt-5 flex items-center gap-1.5 text-[11px] text-brand-200/70">
                <BookOpen className="h-3.5 w-3.5" /> Applications close 20 December 2026 for the January intake.
              </p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
