import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { BookOpen, Mail, Search, UserRound } from 'lucide-react';
import { api } from '../lib/api.js';
import { Avatar, Badge, EmptyState, Modal, PageLoader, cx } from '../components/ui.jsx';

export default function Faculty() {
  const [params, setParams] = useSearchParams();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [department, setDepartment] = useState('All');
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState(null);
  const [courses, setCourses] = useState([]);

  useEffect(() => {
    api.get('/faculty').then(setData).catch((err) => setError(err.message));
  }, []);

  useEffect(() => {
    const id = params.get('profile');
    if (!id || !data) return;
    const member = data.faculty.find((f) => f.id === id);
    if (member) openProfile(member);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data]);

  const openProfile = (member) => {
    setSelected(member);
    setCourses([]);
    setParams((current) => {
      const next = new URLSearchParams(current);
      next.set('profile', member.id);
      return next;
    }, { replace: true });
    api.get(`/faculty/${member.id}`).then((res) => setCourses(res.courses)).catch(() => {});
  };

  const closeProfile = () => {
    setSelected(null);
    setParams((current) => {
      const next = new URLSearchParams(current);
      next.delete('profile');
      return next;
    }, { replace: true });
  };

  if (error) return <div className="container-x py-20 text-center"><h1 className="text-xl font-bold">Faculty page unavailable</h1><p className="mt-2 text-sm text-slate-500">{error}</p></div>;
  if (!data) return <PageLoader label="Loading faculty…" />;

  const list = data.faculty.filter((member) => {
    const matchesDept = department === 'All' || member.department === department;
    const matchesSearch = !search.trim() || `${member.name} ${member.designation} ${member.subjects.join(' ')}`.toLowerCase().includes(search.toLowerCase());
    return matchesDept && matchesSearch;
  });

  return (
    <>
      <section className="border-b border-slate-200 bg-white">
        <div className="container-x py-10 sm:py-14">
          <p className="eyebrow">Our people</p>
          <h1 className="mt-3 text-3xl font-extrabold sm:text-4xl">Faculty and mentors</h1>
          <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-slate-600">
            Professors, researchers and working practitioners. Every programme also brings in guest mentors from industry.
          </p>

          <div className="mt-7 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-wrap gap-2">
              {['All', ...data.departments].map((dept) => (
                <button key={dept} type="button" onClick={() => setDepartment(dept)} className={cx('chip', department === dept && 'chip-active')}>
                  {dept}
                </button>
              ))}
            </div>
            <div className="relative w-full lg:w-72">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <label htmlFor="faculty-search" className="sr-only">Search faculty</label>
              <input id="faculty-search" value={search} onChange={(e) => setSearch(e.target.value)} className="input pl-10" placeholder="Search by name or subject" type="search" />
            </div>
          </div>
        </div>
      </section>

      <section className="section pt-10">
        <div className="container-x">
          {list.length === 0 ? (
            <EmptyState icon={UserRound} title="No faculty match your search" text="Try a different department or clear the search." action={<button type="button" className="btn btn-primary btn-sm" onClick={() => { setSearch(''); setDepartment('All'); }}>Clear filters</button>} />
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {list.map((member) => (
                <article key={member.id} className="card group flex flex-col overflow-hidden transition hover:-translate-y-1 hover:shadow-card">
                  <button type="button" onClick={() => openProfile(member)} className="relative block aspect-[4/3] w-full overflow-hidden bg-brand-100 text-left" aria-label={`View profile of ${member.name}`}>
                    {member.photo ? (
                      <img src={member.photo} alt={`Portrait of ${member.name}`} loading="lazy" className="h-full w-full object-cover object-top transition duration-500 group-hover:scale-105" />
                    ) : (
                      <span className="grid h-full w-full place-items-center bg-gradient-to-br from-brand-100 to-brand-200 text-4xl font-bold text-brand-700">
                        {member.name.split(' ').map((p) => p[0]).slice(0, 2).join('')}
                      </span>
                    )}
                    <span className="absolute left-3 top-3"><Badge tone="brand" className="bg-white/95">{member.department}</Badge></span>
                  </button>
                  <div className="flex flex-1 flex-col p-4">
                    <h2 className="text-base font-bold leading-snug">{member.name}</h2>
                    <p className="mt-0.5 text-xs font-medium text-brand-800">{member.designation}</p>
                    <p className="mt-2 text-xs text-slate-500">{member.qualification}</p>
                    <div className="mt-2 flex flex-wrap gap-1">
                      {member.subjects.slice(0, 2).map((subject) => <Badge key={subject} tone="neutral" className="text-[10px]">{subject}</Badge>)}
                    </div>
                    <div className="mt-auto flex items-center justify-between pt-4">
                      <span className="text-xs text-slate-500">{member.experience}</span>
                      <button type="button" onClick={() => openProfile(member)} className="text-xs font-bold text-brand-800 hover:underline">View profile</button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      <Modal open={Boolean(selected)} onClose={closeProfile} title="Faculty profile" size="md">
        {selected && (
          <div>
            <div className="flex flex-col gap-4 sm:flex-row">
              <Avatar name={selected.name} photo={selected.photo} size="xxl" className="rounded-2xl" />
              <div>
                <h3 className="text-xl font-bold">{selected.name}</h3>
                <p className="text-sm font-medium text-brand-800">{selected.designation}</p>
                <p className="mt-1 text-xs text-slate-500">{selected.department} · {selected.experience} of experience</p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {selected.subjects.map((s) => <Badge key={s} tone="accent">{s}</Badge>)}
                </div>
              </div>
            </div>

            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <div className="rounded-xl bg-slate-50 p-4">
                <p className="text-[10px] font-bold uppercase tracking-wide text-slate-500">Qualification</p>
                <p className="mt-1 text-sm text-slate-700">{selected.qualification}</p>
              </div>
              <div className="rounded-xl bg-slate-50 p-4">
                <p className="text-[10px] font-bold uppercase tracking-wide text-slate-500">Contact</p>
                <a href={`mailto:${selected.email}`} className="mt-1 inline-flex items-center gap-1.5 text-sm font-medium text-brand-800 hover:underline">
                  <Mail className="h-3.5 w-3.5" /> {selected.email}
                </a>
              </div>
            </div>

            <div className="mt-4">
              <h4 className="text-sm font-bold">About</h4>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{selected.bio}</p>
            </div>

            <div className="mt-4">
              <h4 className="flex items-center gap-1.5 text-sm font-bold"><BookOpen className="h-4 w-4 text-brand-700" /> Teaches</h4>
              {courses.length ? (
                <ul className="mt-2 space-y-1.5">
                  {courses.map((c) => (
                    <li key={c.id} className="rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-700">{c.title}</li>
                  ))}
                </ul>
              ) : (
                <p className="mt-1 text-sm text-slate-500">Loading courses…</p>
              )}
            </div>
          </div>
        )}
      </Modal>
    </>
  );
}
