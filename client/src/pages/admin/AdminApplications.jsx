import { useEffect, useMemo, useState } from 'react';
import { CheckCheck, Download, Eye, FileText, Printer, X } from 'lucide-react';
import { api, qs } from '../../lib/api.js';
import { AdminHeader } from '../../components/admin/AdminLayout.jsx';
import { Alert, Avatar, Badge, EmptyState, Modal, PageLoader, TextArea, cx } from '../../components/ui.jsx';
import { dateLong, dateTime, statusTone } from '../../lib/format.js';

const statuses = ['All', 'Pending', 'Approved', 'Rejected'];

function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
}

export default function AdminApplications() {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [status, setStatus] = useState('All');
  const [courseId, setCourseId] = useState('All');
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState(null);
  const [remarks, setRemarks] = useState('');
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');

  const load = async () => {
    try {
      const res = await api.get(`/admin/applications${qs({ status, courseId, q: query })}`);
      setData(res);
    } catch (err) {
      setError(err.message);
    }
  };

  useEffect(() => {
    const timer = setTimeout(load, query ? 300 : 0);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status, courseId, query]);

  const counts = useMemo(() => {
    const list = data?.applications || [];
    return {
      all: list.length,
      pending: list.filter((a) => a.status === 'Pending').length,
      approved: list.filter((a) => a.status === 'Approved').length,
      rejected: list.filter((a) => a.status === 'Rejected').length,
    };
  }, [data]);

  const openApplication = (app) => {
    setSelected(app);
    setRemarks(app.remarks || '');
    setNotice('');
  };

  const decide = async (nextStatus) => {
    if (!selected) return;
    if (nextStatus === 'Rejected' && !remarks.trim()) {
      setNotice('Add a remark so the student knows why the application was rejected.');
      return;
    }
    setBusy(true);
    setNotice('');
    try {
      await api.put(`/admin/applications/${selected.id}/status`, { status: nextStatus, remarks });
      setSelected(null);
      await load();
      setNotice(`Application marked ${nextStatus.toLowerCase()}.`);
      setTimeout(() => setNotice(''), 4000);
    } catch (err) {
      setNotice(err.message);
    } finally {
      setBusy(false);
    }
  };

  const printList = () => {
    const rows = (data?.applications || [])
      .map((a) => `<tr><td>${escapeHtml(a.applicationId)}</td><td>${escapeHtml(a.fullName)}</td><td>${escapeHtml(a.email)}</td><td>${escapeHtml(a.course)}</td><td>${escapeHtml(a.status)}</td><td>${escapeHtml(String(a.createdAt).slice(0, 10))}</td></tr>`)
      .join('');
    const win = window.open('', '_blank');
    if (!win) return;
    win.document.write(`<!doctype html><html><head><title>Applications report</title><style>
      body{font-family:Arial,sans-serif;padding:28px;color:#111a42}
      h1{font-size:20px;margin:0 0 4px}p{font-size:12px;color:#666;margin:0 0 18px}
      table{width:100%;border-collapse:collapse;font-size:11px}
      th,td{border:1px solid #ddd;padding:6px 8px;text-align:left}
      th{background:#eef3ff}
    </style></head><body>
      <h1>Nova Institute — Applications report</h1>
      <p>Generated ${escapeHtml(new Date().toLocaleString())} · ${(data?.applications || []).length} records</p>
      <table><thead><tr><th>Application ID</th><th>Student</th><th>Email</th><th>Course</th><th>Status</th><th>Applied</th></tr></thead><tbody>${rows}</tbody></table>
      <script>window.onload=()=>window.print()</script>
    </body></html>`);
    win.document.close();
  };

  if (error) return <div className="card p-8 text-center"><h1 className="text-lg font-bold">Applications could not load</h1><p className="mt-2 text-sm text-slate-500">{error}</p></div>;
  if (!data) return <PageLoader label="Loading applications…" />;

  return (
    <div>
      <AdminHeader
        title="Application management"
        description="Review applications, open uploaded documents and approve or reject with a remark."
        actions={
          <>
            <a href="/api/admin/applications/export" className="btn btn-outline btn-sm"><Download className="h-3.5 w-3.5" /> Export CSV</a>
            <button type="button" onClick={printList} className="btn btn-outline btn-sm"><Printer className="h-3.5 w-3.5" /> Export PDF</button>
          </>
        }
      />

      {notice && <Alert tone="success" className="mb-4">{notice}</Alert>}

      <div className="mb-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
        {[['All', counts.all], ['Pending', counts.pending], ['Approved', counts.approved], ['Rejected', counts.rejected]].map(([label, value]) => (
          <button
            key={label}
            type="button"
            onClick={() => setStatus(label)}
            className={cx('rounded-xl border p-3 text-left transition', status === label ? 'border-brand-800 bg-brand-900 text-white' : 'border-slate-200 bg-white hover:border-brand-300')}
          >
            <p className={cx('text-[10px] font-bold uppercase tracking-wide', status === label ? 'text-brand-200' : 'text-slate-500')}>{label}</p>
            <p className={cx('mt-1 font-display text-xl font-extrabold', status === label ? 'text-white' : 'text-ink')}>{value}</p>
          </button>
        ))}
      </div>

      <div className="card overflow-hidden">
        <div className="flex flex-col gap-3 border-b border-slate-100 p-4 lg:flex-row lg:items-center">
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search by name, email or application ID" className="input min-h-[40px] w-full py-2 text-sm lg:max-w-sm" type="search" aria-label="Search applications" />
          <select value={courseId} onChange={(e) => setCourseId(e.target.value)} className="input min-h-[40px] w-full py-2 text-sm lg:max-w-[240px]" aria-label="Filter by course">
            <option value="All">All courses</option>
            {data.courses.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}
          </select>
          <select value={status} onChange={(e) => setStatus(e.target.value)} className="input min-h-[40px] w-full py-2 text-sm lg:max-w-[160px]" aria-label="Filter by status">
            {statuses.map((s) => <option key={s} value={s}>{s === 'All' ? 'All statuses' : s}</option>)}
          </select>
          <p className="text-xs text-slate-500 lg:ml-auto">{data.applications.length} results</p>
        </div>

        {data.applications.length === 0 ? (
          <div className="p-4"><EmptyState title="No applications match these filters" text="Try another course, status or search word." /></div>
        ) : (
          <div className="overflow-x-auto">
            <table className="table-base min-w-[820px]">
              <thead>
                <tr><th>Application</th><th>Student</th><th>Course</th><th>Batch / mode</th><th>Applied</th><th>Status</th><th className="text-right">Action</th></tr>
              </thead>
              <tbody>
                {data.applications.map((app) => (
                  <tr key={app.id}>
                    <td className="font-mono text-[11px] font-semibold text-brand-900">{app.applicationId}</td>
                    <td>
                      <div className="flex items-center gap-2.5">
                        <Avatar name={app.fullName} photo={app.photo} size="xs" />
                        <div>
                          <p className="text-sm font-semibold text-ink">{app.fullName}</p>
                          <p className="text-[11px] text-slate-400">{app.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="max-w-[200px] truncate text-xs">{app.course}</td>
                    <td className="text-xs">{app.batch}<br /><span className="text-slate-400">{app.mode}</span></td>
                    <td className="text-xs text-slate-500">{dateLong(app.createdAt)}</td>
                    <td><Badge tone={statusTone(app.status)}>{app.status}</Badge></td>
                    <td>
                      <div className="flex justify-end">
                        <button type="button" onClick={() => openApplication(app)} className="btn btn-outline btn-sm"><Eye className="h-3.5 w-3.5" /> Review</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Modal
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={selected ? `Application ${selected.applicationId}` : 'Application'}
        size="lg"
        footer={
          selected && (
            <>
              <button type="button" onClick={() => setSelected(null)} className="btn btn-ghost">Close</button>
              <button type="button" onClick={() => decide('Rejected')} disabled={busy} className="btn btn-danger"><X className="h-4 w-4" /> Reject</button>
              <button type="button" onClick={() => decide('Approved')} disabled={busy} className="btn btn-primary"><CheckCheck className="h-4 w-4" /> Approve</button>
            </>
          )
        }
      >
        {selected && (
          <div>
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <Avatar name={selected.fullName} photo={selected.photo} size="lg" />
                <div>
                  <h3 className="text-lg font-bold">{selected.fullName}</h3>
                  <p className="text-xs text-slate-500">{selected.email} · {selected.phone}</p>
                  <p className="mt-1 text-xs text-slate-500">Applied {dateTime(selected.createdAt)}</p>
                </div>
              </div>
              <Badge tone={statusTone(selected.status)}>{selected.status}</Badge>
            </div>

            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              {[
                ['Course', selected.course],
                ['Batch / mode', `${selected.batch} · ${selected.mode}`],
                ['Date of birth', selected.dob],
                ['Gender', selected.gender],
                ['Qualification', selected.eduQualification],
                ['Institution', selected.institution],
                ['Address', selected.address],
                ['Declaration accepted', selected.declaration ? 'Yes' : 'No'],
              ].map(([label, value]) => (
                <div key={label} className="rounded-xl bg-slate-50 p-3">
                  <p className="text-[10px] font-bold uppercase tracking-wide text-slate-500">{label}</p>
                  <p className="mt-0.5 text-sm text-slate-700">{value || '—'}</p>
                </div>
              ))}
            </div>

            <div className="mt-4 flex flex-wrap gap-2">
              {selected.photo ? <a href={selected.photo} target="_blank" rel="noreferrer" className="btn btn-outline btn-sm"><FileText className="h-3.5 w-3.5" /> View photo</a> : <span className="text-xs text-slate-400">No photo uploaded</span>}
              {selected.document ? <a href={selected.document} target="_blank" rel="noreferrer" className="btn btn-outline btn-sm"><FileText className="h-3.5 w-3.5" /> View document</a> : <span className="text-xs text-slate-400">No document uploaded</span>}
            </div>

            <div className="mt-5">
              <TextArea label="Remark to the student" rows={3} value={remarks} onChange={(e) => setRemarks(e.target.value)} placeholder="Optional for approval. Required for rejection." hint="This remark is shown in the student dashboard and sent by email." />
            </div>

            {selected.status !== 'Pending' && (
              <button type="button" onClick={() => decide('Pending')} disabled={busy} className="btn btn-ghost btn-sm mt-2">Move back to pending</button>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}
