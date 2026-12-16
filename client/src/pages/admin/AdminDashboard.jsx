import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen, CalendarDays, ClipboardList, Mail, TrendingUp, Users } from 'lucide-react';
import { api } from '../../lib/api.js';
import { AdminHeader } from '../../components/admin/AdminLayout.jsx';
import { BarChart, Donut, HorizontalBars } from '../../components/Charts.jsx';
import { Avatar, Badge, PageLoader, StatCard } from '../../components/ui.jsx';
import { dateTime, monthLabel, statusTone } from '../../lib/format.js';

export default function AdminDashboard() {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/admin/stats').then(setData).catch((err) => setError(err.message));
  }, []);

  if (error) return <div className="card p-8 text-center"><h1 className="text-lg font-bold">Dashboard could not load</h1><p className="mt-2 text-sm text-slate-500">{error}</p></div>;
  if (!data) return <PageLoader label="Loading dashboard…" />;

  const { totals, enrollmentsByMonth, enrollmentsByCourse, recentApplications, recentMessages, activities } = data;
  const pending = totals.pendingApplications;
  const rejected = Math.max(0, totals.applications - totals.approvedApplications - pending);

  return (
    <div>
      <AdminHeader
        title="Dashboard overview"
        description="A live view of admissions, students and site activity."
        actions={<span className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-500"><CalendarDays className="h-3.5 w-3.5" /> {new Date().toLocaleDateString('en-US', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })}</span>}
      />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard label="Total students" value={totals.students} icon={Users} hint={`${totals.activeStudents} active`} />
        <StatCard label="Courses" value={totals.courses} icon={BookOpen} hint={`${totals.publishedCourses} published`} tone="purple" />
        <StatCard label="Pending applications" value={pending} icon={ClipboardList} hint={`${totals.applications} total`} tone="accent" />
        <StatCard label="Unread messages" value={totals.unreadMessages} icon={Mail} hint={`${totals.messages} total`} tone="rose" />
      </div>

      <div className="mt-6 grid gap-5 xl:grid-cols-3">
        <div className="card p-5 xl:col-span-2">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="text-base font-bold">Enrollments per month</h2>
              <p className="text-xs text-slate-500">Applications received in the last six months</p>
            </div>
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700"><TrendingUp className="h-3.5 w-3.5" /> {totals.approvedApplications} approved</span>
          </div>
          <div className="mt-6">
            <BarChart
              data={enrollmentsByMonth.map((m) => ({ label: monthLabel(m.month).split(' ')[0], value: m.applications }))}
              height={190}
              tone="brand"
            />
          </div>
        </div>

        <div className="card p-5">
          <h2 className="text-base font-bold">Application status</h2>
          <p className="text-xs text-slate-500">All applications</p>
          <div className="mt-5">
            <Donut
              segments={[
                { label: 'Approved', value: totals.approvedApplications, color: '#059669' },
                { label: 'Pending', value: pending, color: '#f59e0b' },
                { label: 'Rejected', value: rejected, color: '#ef4444' },
              ]}
              centerLabel="Applications"
            />
          </div>
        </div>
      </div>

      <div className="mt-5 grid gap-5 xl:grid-cols-3">
        <div className="card p-5">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold">Enrollments per course</h2>
            <Link to="/admin/courses" className="text-xs font-semibold text-brand-800 hover:underline">Manage</Link>
          </div>
          <div className="mt-4">
            <HorizontalBars data={enrollmentsByCourse.slice(0, 6).map((c) => ({ label: c.title, value: c.students }))} formatValue={(v) => `${v} students`} />
          </div>
        </div>

        <div className="card overflow-hidden xl:col-span-2">
          <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
            <h2 className="text-base font-bold">Recent applications</h2>
            <Link to="/admin/applications" className="inline-flex items-center gap-1 text-xs font-semibold text-brand-800 hover:underline">All applications <ArrowRight className="h-3.5 w-3.5" /></Link>
          </div>
          <div className="overflow-x-auto">
            <table className="table-base">
              <thead><tr><th>Applicant</th><th>Course</th><th>Status</th><th>Applied</th></tr></thead>
              <tbody>
                {recentApplications.map((app) => (
                  <tr key={app.id}>
                    <td>
                      <div className="flex items-center gap-2.5">
                        <Avatar name={app.fullName} size="xs" />
                        <div>
                          <p className="text-sm font-semibold text-ink">{app.fullName}</p>
                          <p className="text-[11px] text-slate-400">{app.applicationId}</p>
                        </div>
                      </div>
                    </td>
                    <td className="max-w-[180px] truncate text-xs">{app.course}</td>
                    <td><Badge tone={statusTone(app.status)}>{app.status}</Badge></td>
                    <td className="text-xs text-slate-500">{String(app.createdAt).slice(0, 10)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-2">
        <div className="card p-5">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold">New contact messages</h2>
            <Link to="/admin/messages" className="text-xs font-semibold text-brand-800 hover:underline">Open inbox</Link>
          </div>
          <ul className="mt-3 divide-y divide-slate-100">
            {recentMessages.map((message) => (
              <li key={message.id} className="py-2.5">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-ink">{message.subject}</p>
                    <p className="truncate text-xs text-slate-500">{message.name} · {message.email}</p>
                  </div>
                  {!message.read && <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-brand-600" aria-label="Unread" />}
                </div>
              </li>
            ))}
          </ul>
        </div>

        <div className="card p-5">
          <h2 className="text-base font-bold">Recent admin activity</h2>
          <ol className="mt-3 space-y-3">
            {activities.slice(0, 6).map((activity) => (
              <li key={activity.id} className="flex gap-3">
                <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-brand-300" aria-hidden="true" />
                <div className="min-w-0">
                  <p className="text-sm text-slate-700"><span className="font-semibold text-ink">{activity.actor}</span> {activity.action.toLowerCase()} <span className="font-medium">{activity.target}</span></p>
                  <p className="text-[11px] text-slate-400">{dateTime(activity.at)}</p>
                </div>
              </li>
            ))}
          </ol>
          <Link to="/admin/activity" className="mt-3 inline-flex text-xs font-semibold text-brand-800 hover:underline">Full activity log →</Link>
        </div>
      </div>
    </div>
  );
}
