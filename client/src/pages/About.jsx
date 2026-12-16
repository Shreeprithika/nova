import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Award, BadgeCheck, Building2, Eye, Flag, GraduationCap, HeartHandshake, Lightbulb, Target } from 'lucide-react';
import { api } from '../lib/api.js';
import Counter from '../components/Counter.jsx';
import { PageLoader, SectionHeading } from '../components/ui.jsx';

export default function About() {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/about').then(setData).catch((err) => setError(err.message));
  }, []);

  if (error) return <div className="container-x py-20 text-center"><h1 className="text-xl font-bold">About page unavailable</h1><p className="mt-2 text-sm text-slate-500">{error}</p></div>;
  if (!data) return <PageLoader label="Loading our story…" />;

  const { about } = data;

  return (
    <>
      <section className="relative overflow-hidden bg-brand-950 py-14 text-white sm:py-20">
        <div className="absolute inset-0">
          <img src="/img/hero-campus.jpg" alt="" className="h-full w-full object-cover opacity-30" />
          <div className="absolute inset-0 bg-gradient-to-r from-brand-950 via-brand-950/90 to-brand-950/50" />
        </div>
        <div className="container-x relative grid gap-8 lg:grid-cols-[1.2fr_1fr] lg:items-center">
          <div>
            <p className="eyebrow text-accent-300">Since 2009</p>
            <h1 className="mt-3 text-3xl font-extrabold leading-tight text-white sm:text-4xl lg:text-5xl">We teach the work, not just the theory.</h1>
            <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-brand-100/85">
              Nova Institute of Technology is an independent institute in San Francisco. Seventeen years on, our promise is unchanged: small classes, working teachers and projects that matter.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link to="/courses" className="btn btn-accent">Explore courses</Link>
              <Link to="/contact" className="btn btn-light">Visit the campus</Link>
            </div>
          </div>
          <dl className="grid grid-cols-2 gap-3">
            {about.stats.map((stat) => (
              <div key={stat.label} className="rounded-2xl border border-white/10 bg-white/[0.07] p-5 backdrop-blur">
                <dd className="font-display text-2xl font-extrabold text-white sm:text-3xl"><Counter value={stat.value} suffix={stat.label.toLowerCase().includes('year') ? '' : '+'} /></dd>
                <dt className="mt-1 text-xs text-brand-200/80">{stat.label}</dt>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className="section">
        <div className="container-x grid gap-10 lg:grid-cols-[1fr_1.1fr] lg:items-start">
          <div>
            <p className="eyebrow">Our history</p>
            <h2 className="mt-3 text-2xl font-bold sm:text-3xl">From a weekend classroom to a degree-awarding institute</h2>
            <p className="mt-4 text-[15px] leading-relaxed text-slate-600">{about.history}</p>
            <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-5">
              <p className="flex items-center gap-2 text-sm font-bold text-ink"><Building2 className="h-4 w-4 text-brand-700" /> Campus at a glance</p>
              <dl className="mt-3 grid grid-cols-2 gap-3 text-sm">
                <div><dt className="text-xs text-slate-500">Founded</dt><dd className="font-semibold">2009</dd></div>
                <div><dt className="text-xs text-slate-500">Campus area</dt><dd className="font-semibold">4.2 acres</dd></div>
                <div><dt className="text-xs text-slate-500">Labs and studios</dt><dd className="font-semibold">14</dd></div>
                <div><dt className="text-xs text-slate-500">Library volumes</dt><dd className="font-semibold">38,000</dd></div>
              </dl>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-2xl bg-brand-900 p-6 text-white sm:col-span-2">
              <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-accent-300"><Target className="h-4 w-4" /> Mission</p>
              <p className="mt-3 text-[15px] leading-relaxed text-brand-50">{about.mission}</p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:col-span-2">
              <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-brand-800"><Eye className="h-4 w-4" /> Vision</p>
              <p className="mt-3 text-[15px] leading-relaxed text-slate-600">{about.vision}</p>
            </div>
            {about.values.map((value, i) => {
              const icons = [Flag, Lightbulb, HeartHandshake, BadgeCheck];
              const Icon = icons[i % icons.length];
              return (
                <div key={value.title} className="rounded-2xl border border-slate-200 bg-slate-50 p-5">
                  <Icon className="h-5 w-5 text-brand-700" />
                  <h3 className="mt-3 text-sm font-bold">{value.title}</h3>
                  <p className="mt-1 text-[13px] leading-relaxed text-slate-600">{value.text}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section className="border-y border-slate-200 bg-white py-14 sm:py-20">
        <div className="container-x">
          <SectionHeading align="center" eyebrow="Our journey" title="Seventeen years of steady work" />
          <ol className="relative mx-auto mt-10 max-w-3xl space-y-8 border-l-2 border-brand-100 pl-6 sm:pl-8">
            {about.timeline.map((item) => (
              <li key={item.year} className="relative">
                <span className="absolute -left-[35px] top-1 grid h-5 w-5 place-items-center rounded-full border-4 border-white bg-brand-800 sm:-left-[43px]" aria-hidden="true" />
                <p className="text-xs font-bold uppercase tracking-wide text-accent-600">{item.year}</p>
                <h3 className="mt-1 text-base font-bold">{item.title}</h3>
                <p className="mt-1 text-sm leading-relaxed text-slate-600">{item.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="section">
        <div className="container-x grid gap-10 lg:grid-cols-2">
          <div>
            <p className="eyebrow flex items-center gap-2"><Award className="h-4 w-4" /> Achievements</p>
            <h2 className="mt-3 text-2xl font-bold sm:text-3xl">What we are proud of</h2>
            <ul className="mt-5 space-y-3">
              {about.achievements.map((item) => (
                <li key={item} className="flex items-start gap-3 rounded-xl border border-slate-200 bg-white p-3.5 text-sm text-slate-700">
                  <BadgeCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                  {item}
                </li>
              ))}
            </ul>
          </div>
          <div>
            <p className="eyebrow flex items-center gap-2"><GraduationCap className="h-4 w-4" /> Recognition</p>
            <h2 className="mt-3 text-2xl font-bold sm:text-3xl">Accreditations</h2>
            <div className="mt-5 space-y-3">
              {about.accreditations.map((item) => (
                <div key={item.name} className="card p-4">
                  <div className="flex items-start gap-3">
                    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-brand-50 text-brand-800"><BadgeCheck className="h-5 w-5" /></span>
                    <div>
                      <h3 className="text-sm font-bold">{item.name}</h3>
                      <p className="mt-0.5 text-xs text-slate-500">{item.detail}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="container-x pb-14 sm:pb-20">
        <div className="rounded-3xl bg-brand-900 px-6 py-10 text-center text-white sm:px-10">
          <h2 className="text-2xl font-bold text-white sm:text-3xl">Come and see the studios for yourself</h2>
          <p className="mx-auto mt-2 max-w-xl text-sm text-brand-100/80">Campus visits run every Wednesday at 3:00 PM. Meet faculty, sit in a class and see student work.</p>
          <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
            <Link to="/contact" className="btn btn-accent">Book a campus visit</Link>
            <Link to="/courses" className="btn btn-light">Browse courses</Link>
          </div>
        </div>
      </section>
    </>
  );
}
