import { useCallback, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Award,
  Bell,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  ClipboardList,
  Download,
  FileText,
  GraduationCap,
  Mail,
  Pencil,
  Save,
  Trophy,
  UserRound,
} from 'lucide-react';
import { api } from '../../lib/api.js';
import { Alert, Avatar, Badge, EmptyState, PageLoader, Progress, Select, StatCard, TextArea, TextInput, cx } from '../../components/ui.jsx';
import { dateLong, money, statusTone } from '../../lib/format.js';

const tabs = [
  { key: 'overview', label: 'Overview', icon: BookOpen },
  { key: 'courses', label: 'My courses', icon: GraduationCap },
  { key: 'applications', label: 'Applications', icon: ClipboardList },
  { key: 'academics', label: 'Marks & certificates', icon: Award },
  { key: 'profile', label: 'Profile', icon: UserRound },
];

export default function Dashboard() {
  const [params, setParams] = useSearchParams();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');
  const activeTab = params.get('tab') || 'overview';

  const load = useCallback(async () => {
    try {
      const res = await api.get('/student/dashboard');
      setData(res);
    } catch (err) {
      setError(err.message);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const markAllRead = async () => {
    await api.post('/student/notifications/read-all').catch(() => {});
    load();
  };

  if (error) return <div className="container-x py-20 text-center"><h1 className="text-xl font-bold">Dashboard could not load</h1><p className="mt-2 text-sm text-slate-500">{error}</p></div>;
  if (!data) return <PageLoader label="Loading your dashboard…" />;

  const { profile, enrolled, applications, notifications, marks, certificates, attendanceAverage, badges, rank, totalScore, topStudents, stats } = data;
  const latestApplication = applications[0];

  return (
    <>
      <section className="relative overflow-hidden bg-brand-950 pb-16 pt-10 text-white">
        <div className="absolute inset-0 bg-grid opacity-50" aria-hidden="true" />
        <div className="container-x relative">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-4">
              <Avatar name={profile.name} photo={profile.photo} size="xl" ring />
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-accent-300">Student dashboard</p>
                <h1 className="mt-1 text-2xl font-extrabold text-white sm:text-3xl">{profile.name}</h1>
                <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-brand-200/85">
                  <span className="inline-flex items-center gap-1.5"><GraduationCap className="h-3.5 w-3.5" /> {profile.registerNumber || 'Register number pending'}</span>
                  <span className="inline-flex items-center gap-1.5"><Mail className="h-3.5 w-3.5" /> {profile.email}</span>
                </div>
                <div className="mt-2 flex flex-wrap gap-1">
                  {badges.length ? badges.map((b) => <Badge key={b} tone="accent" className="text-[10px]">{b}</Badge>) : <span className="text-[11px] text-brand-300">No badges yet</span>}
                </div>
              </div>
            </div>
            <div className="flex flex-col gap-2 sm:flex-row">
              <Link to="/apply" className="btn btn-accent">Apply for a course</Link>
              <button type="button" onClick={() => setParams({ tab: 'profile' })} className="btn btn-light">
                <Pencil className="h-4 w-4" /> Edit profile
              </button>
            </div>
          </div>
        </div>
      </section>

      <div className="container-x relative z-10 -mt-9">
        {/* stat cards */}
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <StatCard label="Enrolled courses" value={stats.enrolled} icon={BookOpen} tone="brand" />
          <StatCard label="Average progress" value={`${stats.avgProgress}%`} icon={CheckCircle2} tone="success" />
          <StatCard label="Attendance" value={`${attendanceAverage}%`} icon={CalendarDays} tone="purple" />
          <StatCard label="Leaderboard rank" value={rank ? `#${rank}` : '—'} hint={`${totalScore} total points`} icon={Trophy} tone="accent" />
        </div>

        {/* tabs */}
        <div className="no-scrollbar mt-8 flex gap-1 overflow-x-auto border-b border-slate-200">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setParams({ tab: tab.key })}
                className={cx(
                  'inline-flex shrink-0 items-center gap-2 border-b-2 px-3.5 py-3 text-sm font-semibold transition',
                  activeTab === tab.key ? 'border-brand-800 text-brand-900' : 'border-transparent text-slate-500 hover:text-ink'
                )}
              >
                <Icon className="h-4 w-4" /> {tab.label}
              </button>
            );
          })}
        </div>

        <div key={activeTab} className="animate-fadeIn py-8">
          {notice && <Alert tone="success" className="mb-5">{notice}</Alert>}

          {activeTab === 'overview' && (
            <div className="grid gap-6 lg:grid-cols-[1.6fr_1fr]">
              <div className="space-y-6">
                <div className="card p-5">
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="text-base font-bold">Latest application</h2>
                    <button type="button" onClick={() => setParams({ tab: 'applications' })} className="text-xs font-semibold text-brand-800 hover:underline">View all</button>
                  </div>
                  {latestApplication ? (
                    <div className="mt-4">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <p className="text-sm font-bold text-ink">{latestApplication.course}</p>
                          <p className="text-xs text-slate-500">{latestApplication.applicationId} · applied {dateLong(latestApplication.createdAt)}</p>
                        </div>
                        <Badge tone={statusTone(latestApplication.status)}>{latestApplication.status}</Badge>
                      </div>
                      <div className="mt-4 flex items-center gap-2">
                        {['Submitted', 'Pending', latestApplication.status === 'Rejected' ? 'Rejected' : 'Approved'].map((step, i) => {
                          const done = i === 0 || (i === 1 && latestApplication.status !== 'Pending') || (i === 2 && latestApplication.status === 'Approved');
                          const rejected = latestApplication.status === 'Rejected' && i === 2;
                          return (
                            <div key={step} className="flex flex-1 items-center gap-2">
                              <div className={cx('flex flex-1 flex-col gap-1')}>
                                <div className={cx('h-1.5 rounded-full', rejected ? 'bg-red-400' : done ? 'bg-emerald-500' : 'bg-slate-200')} />
                                <span className={cx('text-[10px] font-semibold', done || rejected ? 'text-slate-700' : 'text-slate-400')}>{step}</span>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                      {latestApplication.remarks && <p className="mt-3 rounded-lg bg-slate-50 p-2.5 text-xs text-slate-600">Remark: {latestApplication.remarks}</p>}
                    </div>
                  ) : (
                    <div className="mt-4 rounded-xl border border-dashed border-slate-300 p-5 text-center">
                      <p className="text-sm text-slate-500">You have not applied for a course yet.</p>
                      <Link to="/apply" className="btn btn-primary btn-sm mt-3">Start an application</Link>
                    </div>
                  )}
                </div>

                <div className="card p-5">
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="text-base font-bold">Enrolled courses</h2>
                    <button type="button" onClick={() => setParams({ tab: 'courses' })} className="text-xs font-semibold text-brand-800 hover:underline">Details</button>
                  </div>
                  {enrolled.length === 0 ? (
                    <p className="mt-4 text-sm text-slate-500">No enrolled courses yet. Once an application is approved, your courses appear here.</p>
                  ) : (
                    <ul className="mt-4 space-y-4">
                      {enrolled.map((course) => (
                        <li key={course.courseId}>
                          <div className="flex items-center justify-between gap-3">
                            <div className="min-w-0">
                              <p className="truncate text-sm font-semibold text-ink">{course.title}</p>
                              <p className="text-xs text-slate-500">{course.instructor} · {course.mode}</p>
                            </div>
                            <Link to={`/courses/${course.slug}`} className="shrink-0 text-xs font-semibold text-brand-800 hover:underline">Open</Link>
                          </div>
                          <Progress value={course.progress} label="Course progress" className="mt-2" />
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                <div className="card p-5">
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="flex items-center gap-2 text-base font-bold"><Trophy className="h-4 w-4 text-accent-500" /> Top students</h2>
                    <Link to="/leaderboard" className="text-xs font-semibold text-brand-800 hover:underline">Full leaderboard</Link>
                  </div>
                  <ol className="mt-4 divide-y divide-slate-100">
                    {topStudents.map((student) => (
                      <li key={student.id} className={cx('flex items-center gap-3 py-2.5', student.id === profile.id && 'rounded-lg bg-brand-50 px-2')}>
                        <span className={cx('grid h-7 w-7 shrink-0 place-items-center rounded-full text-xs font-bold', student.rank === 1 ? 'bg-amber-400 text-amber-950' : student.rank === 2 ? 'bg-slate-200 text-slate-700' : student.rank === 3 ? 'bg-orange-300 text-orange-950' : 'bg-slate-100 text-slate-500')}>
                          {student.rank}
                        </span>
                        <Avatar name={student.name} photo={student.photo} size="xs" />
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-semibold text-ink">{student.name}{student.id === profile.id && <span className="ml-1 text-[10px] font-bold text-brand-700">(you)</span>}</p>
                          <p className="truncate text-[11px] text-slate-500">{student.course}</p>
                        </div>
                        <span className="text-sm font-bold text-brand-900">{student.total}</span>
                      </li>
                    ))}
                  </ol>
                </div>
              </div>

              <div className="space-y-6">
                <div className="card p-5">
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="flex items-center gap-2 text-base font-bold"><Bell className="h-4 w-4 text-brand-700" /> Notifications</h2>
                    {notifications.some((n) => !n.read) && (
                      <button type="button" onClick={markAllRead} className="text-[11px] font-semibold text-brand-800 hover:underline">Mark all read</button>
                    )}
                  </div>
                  {notifications.length === 0 ? (
                    <p className="mt-3 text-sm text-slate-500">No notifications yet.</p>
                  ) : (
                    <ul className="mt-3 space-y-2.5">
                      {notifications.slice(0, 6).map((note) => (
                        <li key={note.id} className={cx('rounded-xl border p-3', note.read ? 'border-slate-200 bg-white' : 'border-brand-100 bg-brand-50/60')}>
                          <div className="flex items-start justify-between gap-2">
                            <p className="text-[13px] font-bold text-ink">{note.title}</p>
                            {!note.read && <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-brand-600" aria-label="Unread" />}
                          </div>
                          <p className="mt-1 text-xs leading-relaxed text-slate-600">{note.body}</p>
                          <p className="mt-1.5 text-[10px] text-slate-400">{dateLong(note.createdAt)}</p>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                <div className="card overflow-hidden">
                  <div className="bg-brand-900 p-5 text-white">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-accent-300">Profile</p>
                    <p className="mt-1 text-base font-bold">{profile.name}</p>
                    <p className="text-xs text-brand-200">{profile.eduQualification || 'Qualification not set'}</p>
                  </div>
                  <dl className="space-y-2.5 p-5 text-sm">
                    <div className="flex justify-between gap-3"><dt className="text-slate-500">Register no.</dt><dd className="font-semibold text-ink">{profile.registerNumber}</dd></div>
                    <div className="flex justify-between gap-3"><dt className="text-slate-500">Phone</dt><dd className="font-semibold text-ink">{profile.phone || '—'}</dd></div>
                    <div className="flex justify-between gap-3"><dt className="text-slate-500">Certificates</dt><dd className="font-semibold text-ink">{certificates.length}</dd></div>
                    <div className="flex justify-between gap-3"><dt className="text-slate-500">Member since</dt><dd className="font-semibold text-ink">{dateLong(profile.createdAt)}</dd></div>
                  </dl>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'courses' && (
            <div>
              <div className="grid gap-5 sm:grid-cols-2">
                {enrolled.length === 0 && <div className="sm:col-span-2"><EmptyState icon={BookOpen} title="No enrolled courses" text="Apply for a course. When the admin approves your application, the course appears here." action={<Link to="/courses" className="btn btn-primary btn-sm">Browse courses</Link>} /></div>}
                {enrolled.map((course) => (
                  <div key={course.courseId} className="card overflow-hidden">
                    <img src={course.image} alt="" className="h-36 w-full object-cover" loading="lazy" />
                    <div className="p-5">
                      <div className="flex items-start justify-between gap-2">
                        <h2 className="text-base font-bold">{course.title}</h2>
                        <Badge tone="brand">{course.mode}</Badge>
                      </div>
                      <p className="mt-1 text-xs text-slate-500">{course.instructor} · {course.duration}</p>
                      <Progress value={course.progress} label="Progress" className="mt-4" />
                      <div className="mt-3 flex items-center justify-between">
                        <Progress value={course.attendance} tone="success" label="Attendance" className="flex-1" />
                      </div>
                      <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-3">
                        <span className="text-[11px] text-slate-500">Enrolled {dateLong(course.enrolledAt)}</span>
                        <Link to={`/courses/${course.slug}`} className="text-xs font-semibold text-brand-800 hover:underline">Course page</Link>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-6 rounded-2xl border border-brand-100 bg-brand-50 p-5 sm:flex sm:items-center sm:justify-between">
                <div>
                  <p className="text-sm font-bold text-brand-950">Want to add another programme?</p>
                  <p className="text-xs text-slate-600">You can hold applications for up to three courses at a time.</p>
                </div>
                <Link to="/apply" className="btn btn-primary btn-sm mt-3 sm:mt-0">Apply for another course</Link>
              </div>
            </div>
          )}

          {activeTab === 'applications' && (
            <div>
              {applications.length === 0 ? (
                <EmptyState icon={ClipboardList} title="No applications yet" text="Your applications and their status will show here." action={<Link to="/apply" className="btn btn-primary btn-sm">Apply now</Link>} />
              ) : (
                <div className="space-y-4">
                  {applications.map((app) => (
                    <div key={app.id} className="card p-5">
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">{app.applicationId}</p>
                          <h2 className="mt-1 text-base font-bold">{app.course}</h2>
                          <p className="mt-1 text-xs text-slate-500">{app.batch} · {app.mode} · applied {dateLong(app.createdAt)}</p>
                        </div>
                        <Badge tone={statusTone(app.status)}>{app.status}</Badge>
                      </div>
                      {app.remarks && <p className="mt-3 rounded-lg bg-slate-50 p-3 text-xs text-slate-600"><span className="font-semibold">Admin remark:</span> {app.remarks}</p>}
                      <div className="mt-4 flex flex-wrap items-center gap-3 text-xs text-slate-500">
                        {app.photo && <a href={app.photo} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 font-semibold text-brand-800 hover:underline"><FileText className="h-3.5 w-3.5" /> Photo</a>}
                        {app.document && <a href={app.document} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 font-semibold text-brand-800 hover:underline"><FileText className="h-3.5 w-3.5" /> Document</a>}
                        <span>Last update {dateLong(app.updatedAt)}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'academics' && (
            <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
              <div className="card overflow-hidden">
                <div className="border-b border-slate-100 px-5 py-4"><h2 className="text-base font-bold">Marks</h2></div>
                {marks.length === 0 ? (
                  <p className="p-5 text-sm text-slate-500">No marks published yet.</p>
                ) : (
                  <div className="table-responsive px-5 pb-5 sm:px-0 sm:pb-0">
                    <table className="table-base min-w-[520px] sm:min-w-full">
                      <thead><tr><th>Course</th><th>Assessment</th><th>Score</th><th>Date</th></tr></thead>
                      <tbody>
                        {marks.map((mark) => (
                          <tr key={mark.id}>
                            <td className="max-w-[180px] whitespace-normal text-xs font-medium">{mark.course}</td>
                            <td className="text-xs">{mark.exam}</td>
                            <td><span className="font-bold text-ink">{mark.score}</span><span className="text-xs text-slate-400"> / {mark.total}</span></td>
                            <td className="text-xs text-slate-500">{dateLong(`${mark.month}-01`)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
                <div className="border-t border-slate-100 px-5 py-4">
                  <h3 className="text-sm font-bold">Attendance by course</h3>
                  <div className="mt-3 space-y-3">
                    {enrolled.length === 0 && <p className="text-sm text-slate-500">No attendance records.</p>}
                    {enrolled.map((course) => (
                      <Progress key={course.courseId} value={course.attendance} label={course.title} tone={course.attendance < 75 ? 'accent' : 'success'} />
                    ))}
                  </div>
                </div>
              </div>

              <div className="card p-5">
                <h2 className="flex items-center gap-2 text-base font-bold"><Award className="h-4 w-4 text-accent-500" /> Certificates</h2>
                {certificates.length === 0 ? (
                  <p className="mt-3 text-sm text-slate-500">No certificates yet. They appear here when the registry issues them.</p>
                ) : (
                  <ul className="mt-3 space-y-3">
                    {certificates.map((cert) => (
                      <li key={cert.id} className="rounded-xl border border-slate-200 p-3.5">
                        <p className="text-sm font-semibold text-ink">{cert.course}</p>
                        <p className="mt-0.5 text-xs text-slate-500">{cert.grade} · {dateLong(cert.issuedAt)}</p>
                        <a href={`/api/student/certificates/${cert.id}?print=1`} target="_blank" rel="noreferrer" className="btn btn-outline btn-sm mt-2.5">
                          <Download className="h-3.5 w-3.5" /> Download certificate
                        </a>
                      </li>
                    ))}
                  </ul>
                )}
                <div className="mt-5 rounded-xl bg-slate-50 p-4 text-xs text-slate-600">
                  <p className="font-bold text-ink">Need a transcript?</p>
                  <p className="mt-1">Contact the registry at <a href="mailto:registry@nova.edu" className="font-semibold text-brand-800 hover:underline">registry@nova.edu</a>.</p>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'profile' && (
            <ProfileForm
              profile={profile}
              onSaved={async (message) => {
                setNotice(message);
                await load();
                setTimeout(() => setNotice(''), 4000);
              }}
              busy={busy}
              setBusy={setBusy}
            />
          )}
        </div>
      </div>
    </>
  );
}

function ProfileForm({ profile, onSaved, busy, setBusy }) {
  const [form, setForm] = useState({
    name: profile.name || '',
    phone: profile.phone || '',
    dob: profile.dob || '',
    gender: profile.gender || '',
    address: profile.address || '',
    eduQualification: profile.eduQualification || '',
    institution: profile.institution || '',
    bio: profile.bio || '',
  });
  const [error, setError] = useState('');

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const save = async (e) => {
    e.preventDefault();
    if (form.name.trim().length < 3) { setError('Name must be at least 3 characters.'); return; }
    setBusy(true);
    setError('');
    try {
      await api.put('/student/profile', form);
      await onSaved('Profile updated successfully.');
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={save} className="grid gap-6 lg:grid-cols-[1fr_320px]">
      <div className="card p-5 sm:p-6">
        <h2 className="text-base font-bold">Personal details</h2>
        <p className="mt-1 text-xs text-slate-500">This information is used to auto-fill your course applications.</p>
        {error && <Alert tone="error" className="mt-4">{error}</Alert>}
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <TextInput label="Full name" required value={form.name} onChange={set('name')} />
          <TextInput label="Email (read only)" value={profile.email} readOnly disabled hint="Contact the office to change your email." />
          <TextInput label="Phone" value={form.phone} onChange={set('phone')} type="tel" />
          <TextInput label="Date of birth" type="date" value={form.dob} onChange={set('dob')} />
          <Select label="Gender" value={form.gender} onChange={set('gender')}>
            <option value="">Select</option>
            <option>Female</option><option>Male</option><option>Other</option>
          </Select>
          <TextInput label="Highest qualification" value={form.eduQualification} onChange={set('eduQualification')} />
          <TextInput label="Institution" value={form.institution} onChange={set('institution')} className="sm:col-span-2" />
          <TextArea label="Address" value={form.address} onChange={set('address')} rows={3} className="sm:col-span-2" />
          <TextArea label="Short bio" value={form.bio} onChange={set('bio')} rows={3} className="sm:col-span-2" hint="Shown on your student profile in the dashboard." />
        </div>
        <div className="mt-5 flex justify-end">
          <button type="submit" disabled={busy} className="btn btn-primary"><Save className="h-4 w-4" /> {busy ? 'Saving…' : 'Save changes'}</button>
        </div>
      </div>

      <div className="space-y-4">
        <div className="card p-5 text-center">
          <Avatar name={profile.name} photo={profile.photo} size="xxl" className="mx-auto" />
          <p className="mt-3 text-sm font-bold">{profile.name}</p>
          <p className="text-xs text-slate-500">{profile.registerNumber}</p>
          <p className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-brand-50 px-3 py-1 text-[11px] font-semibold text-brand-800"><GraduationCap className="h-3.5 w-3.5" /> Student account</p>
        </div>
        <div className="card p-5 text-xs text-slate-600">
          <p className="font-bold text-ink">Account security</p>
          <p className="mt-1 leading-relaxed">Your password is stored as a bcrypt hash. Sessions expire after seven days.</p>
          <Link to="/forgot-password" className="mt-3 inline-flex font-semibold text-brand-800 hover:underline">Change password</Link>
        </div>
      </div>
    </form>
  );
}
