import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowRight, BookOpen, CalendarDays, Image as ImageIcon, Search, Users } from 'lucide-react';
import { api } from '../lib/api.js';
import { SearchPanel } from '../components/SearchBar.jsx';
import { EmptyState, PageLoader, SectionHeading } from '../components/ui.jsx';

const sections = [
  { key: 'courses', label: 'Courses', icon: BookOpen, to: (item) => `/courses/${item.slug}` },
  { key: 'faculty', label: 'Faculty', icon: Users, to: (item) => `/faculty?profile=${item.id}` },
  { key: 'gallery', label: 'Gallery', icon: ImageIcon, to: (item) => `/gallery?item=${item.id}` },
  { key: 'announcements', label: 'Announcements', icon: CalendarDays, to: () => '/#announcements' },
];

export default function SearchResults() {
  const [params] = useSearchParams();
  const query = params.get('q') || '';
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/search').then(() => {}).catch(() => {});
    if (!query) return;
    api.get(`/search?q=${encodeURIComponent(query)}`).then(setData).catch((err) => setError(err.message));
  }, [query]);

  return (
    <>
      <section className="border-b border-slate-200 bg-white">
        <div className="container-x py-10 sm:py-12">
          <p className="eyebrow">Smart search</p>
          <h1 className="mt-2 text-2xl font-extrabold sm:text-3xl">{query ? <>Results for “{query}”</> : 'Search the site'}</h1>
          <p className="mt-2 text-sm text-slate-500">Search courses, faculty, gallery and announcements. Small spelling mistakes are okay.</p>
          <div className="mt-5 max-w-2xl">
            <SearchPanel compact initialQuery={query} />
          </div>
        </div>
      </section>

      <section className="section pt-8">
        <div className="container-x">
          {error && <EmptyState title="Search failed" text={error} icon={Search} />}
          {!query && <EmptyState title="Start with a course, name or event" text="For example: “data science”, “Arjun”, or “convocation”." icon={Search} />}
          {query && !data && !error && <PageLoader label="Searching…" />}
          {data && data.total === 0 && (
            <EmptyState title={`No results for “${query}”`} text="Check the spelling or try a shorter word. You can also browse all courses." icon={Search} action={<Link to="/courses" className="btn btn-primary btn-sm">Browse courses</Link>} />
          )}
          {data && data.total > 0 && (
            <div className="space-y-10">
              {sections.map((section) => {
                const items = data[section.key] || [];
                if (!items.length) return null;
                const Icon = section.icon;
                return (
                  <div key={section.key}>
                    <div className="mb-4 flex items-center justify-between gap-3 border-b border-slate-200 pb-3">
                      <SectionHeading eyebrow={`${items.length} result${items.length === 1 ? '' : 's'}`} title={section.label} className="max-w-none" />
                      <Icon className="h-5 w-5 text-brand-300" aria-hidden="true" />
                    </div>
                    <ul className="grid gap-3 sm:grid-cols-2">
                      {items.map((item) => (
                        <li key={`${section.key}-${item.id}`}>
                          <Link to={section.to(item)} className="card flex items-center gap-4 p-3 transition hover:border-brand-300 hover:shadow-soft">
                            {item.image ? (
                              <img src={item.image} alt="" loading="lazy" className="h-16 w-16 shrink-0 rounded-xl object-cover" />
                            ) : (
                              <span className="grid h-16 w-16 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-700"><Icon className="h-6 w-6" /></span>
                            )}
                            <span className="min-w-0 flex-1">
                              <span className="block truncate font-semibold text-ink">{item.title}</span>
                              <span className="mt-0.5 block truncate text-xs text-slate-500">{item.subtitle}</span>
                            </span>
                            <ArrowRight className="h-4 w-4 shrink-0 text-slate-400" />
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
