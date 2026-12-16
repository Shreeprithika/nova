import { useEffect, useState } from 'react';
import { Award, GraduationCap, Pencil, Plus, Save, Trash2, UserCheck, UserX } from 'lucide-react';
import { api, qs } from '../../lib/api.js';
import { AdminHeader } from '../../components/admin/AdminLayout.jsx';
import { Alert, Avatar, Badge, EmptyState, Modal, PageLoader, Progress, Select, TextInput, cx } from '../../components/ui.jsx';
import { dateLong } from '../../lib/format.js';

export default function AdminStudents() {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('all');
  const [selected, setSelected] = useState(null);
  const [panel, setPanel] = useState(null);
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);

  const load = async () => {
    try {
      const res = await api.get(`/admin/students${qs({ q: query, status })}`);
      setData(res);
    } catch (err) {
      setError(err.message);
    }
  };

  useEffect(() => {
    const timer = setTimeout(load, query ? 300 : 0);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query, status]);

  const openPanel = (student, type) => {
    setSelected(student);
    setPanel(type);
    setNotice('');
  };

  if (error) return <div className="card p-8 text-center"><h1 className="text-lg font-bold">Students could not load</h1><p className="mt-2 text-sm text-slate-500">{error}</p></div>;
  if (!data) return <PageLoader label="Loading students…" />;

  return (
    <div>
      <AdminHeader title="Student management" description="View student accounts, update academics and issue certificates." />

      {notice && <Alert tone="success" className="mb-4">{notice}</Alert>}

      <div className="card overflow-hidden">
        <div className="flex flex-col gap-3 border-b border-slate-100 p-4 sm:flex-row sm:items-center">
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search name, email or register number" className="input min-h-[40px] w-full py-2 text-sm sm:max-w-sm" type="search" aria-label="Search students" />
          <select value={status} onChange={(e) => setStatus(e.target.value)} className="input min-h-[40px] w-full py-2 text-sm sm:max-w-[180px]" aria-label="Filter by status">
            <option value="all">All accounts</option>
            <option value="active">Active only</option>
            <option value="inactive">Deactivated</option>
          </select>
          <p className="text-xs text-slate-500 sm:ml-auto">{data.students.length} students</p>
        </div>

        {data.students.length === 0 ? (
          <div className="p-4"><EmptyState title="No students found" text="Try a different search or status." /></div>
        ) : (
          <>
            <div className="hidden overflow-x-auto md:block">
              <table className="table-base">
                <thead><tr><th>Student</th><th>Register no.</th><th>Courses</th><th>Score</th><th>Status</th><th className="text-right">Actions</th></tr></thead>
                <tbody>
                  {data.students.map((student) => (
                    <tr key={student.id}>
                      <td>
                        <div className="flex items-center gap-3">
                          <Avatar name={student.name} photo={student.photo} size="sm" />
                          <div>
                            <p className="text-sm font-semibold text-ink">{student.name}</p>
                            <p className="text-[11px] text-slate-400">{student.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="font-mono text-[11px]">{student.registerNumber || '—'}</td>
                      <td className="text-xs">{student.courseCount}</td>
                      <td className="font-display text-base font-bold text-brand-900">{student.scoreTotal}</td>
                      <td><Badge tone={student.active === false ? 'danger' : 'success'}>{student.active === false ? 'Inactive' : 'Active'}</Badge></td>
                      <td>
                        <div className="flex flex-wrap justify-end gap-1">
                          <button type="button" onClick={() => openPanel(student, 'edit')} className="btn btn-ghost btn-sm"><Pencil className="h-3.5 w-3.5" /> Edit</button>
                          <button type="button" onClick={() => openPanel(student, 'academics')} className="btn btn-ghost btn-sm"><GraduationCap className="h-3.5 w-3.5" /> Academics</button>
                          <button type="button" onClick={() => openPanel(student, 'certificates')} className="btn btn-ghost btn-sm"><Award className="h-3.5 w-3.5" /> Certificates</button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <ul className="divide-y divide-slate-100 md:hidden">
              {data.students.map((student) => (
                <li key={student.id} className="p-4">
                  <div className="flex items-start gap-3">
                    <Avatar name={student.name} photo={student.photo} size="sm" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-bold">{student.name}</p>
                      <p className="truncate text-[11px] text-slate-500">{student.email}</p>
                      <div className="mt-1 flex flex-wrap items-center gap-2 text-[11px] text-slate-500">
                        <span>{student.courseCount} courses</span>
                        <span>·</span>
                        <span>{student.scoreTotal} pts</span>
                        <Badge tone={student.active === false ? 'danger' : 'success'} className="text-[9px]">{student.active === false ? 'Inactive' : 'Active'}</Badge>
                      </div>
                    </div>
                  </div>
                  <div className="mt-3 grid grid-cols-3 gap-1.5">
                    <button type="button" onClick={() => openPanel(student, 'edit')} className="btn btn-outline btn-sm">Edit</button>
                    <button type="button" onClick={() => openPanel(student, 'academics')} className="btn btn-outline btn-sm">Marks</button>
                    <button type="button" onClick={() => openPanel(student, 'certificates')} className="btn btn-outline btn-sm">Certs</button>
                  </div>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>

      <EditStudent open={panel === 'edit'} student={selected} onClose={() => setPanel(null)} onSaved={async (message) => { setPanel(null); setNotice(message); await load(); setTimeout(() => setNotice(''), 4000); }} />
      <Academics open={panel === 'academics'} student={selected} courses={data.courses} onClose={() => setPanel(null)} onSaved={async (message) => { setPanel(null); setNotice(message); await load(); setTimeout(() => setNotice(''), 4000); }} />
      <Certificates open={panel === 'certificates'} student={selected} courses={data.courses} onClose={() => setPanel(null)} onChanged={load} />
    </div>
  );
}

function EditStudent({ open, student, onClose, onSaved }) {
  const [form, setForm] = useState({});
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (student) {
      setForm({
        name: student.name || '',
        email: student.email || '',
        phone: student.phone || '',
        registerNumber: student.registerNumber || '',
        address: student.address || '',
        eduQualification: student.eduQualification || '',
        institution: student.institution || '',
        active: student.active !== false,
      });
      setError('');
    }
  }, [student]);

  const save = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      await api.put(`/admin/students/${student.id}`, form);
      await onSaved('Student details saved.');
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  if (!student) return null;
  return (
    <Modal open={open} onClose={onClose} title="Edit student" size="md" footer={<><button type="button" onClick={onClose} className="btn btn-ghost">Cancel</button><button type="submit" form="student-edit" disabled={busy} className="btn btn-primary">{busy ? 'Saving…' : 'Save changes'}</button></>}>
      {error && <Alert tone="error" className="mb-4">{error}</Alert>}
      <form id="student-edit" onSubmit={save} className="grid gap-4 sm:grid-cols-2">
        <TextInput label="Full name" value={form.name || ''} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} required />
        <TextInput label="Register number" value={form.registerNumber || ''} onChange={(e) => setForm((f) => ({ ...f, registerNumber: e.target.value }))} />
        <TextInput label="Email" type="email" value={form.email || ''} onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))} required />
        <TextInput label="Phone" value={form.phone || ''} onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))} />
        <TextInput label="Qualification" value={form.eduQualification || ''} onChange={(e) => setForm((f) => ({ ...f, eduQualification: e.target.value }))} />
        <TextInput label="Institution" value={form.institution || ''} onChange={(e) => setForm((f) => ({ ...f, institution: e.target.value }))} />
        <TextInput label="Address" value={form.address || ''} onChange={(e) => setForm((f) => ({ ...f, address: e.target.value }))} className="sm:col-span-2" />
        <label className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-3 sm:col-span-2">
          <input type="checkbox" checked={Boolean(form.active)} onChange={(e) => setForm((f) => ({ ...f, active: e.target.checked }))} className="h-4 w-4 accent-brand-800" />
          <span className="text-sm text-slate-700">Account active. Deactivated students cannot log in.</span>
        </label>
      </form>
    </Modal>
  );
}

function Academics({ open, student, courses, onClose, onSaved }) {
  const [marks, setMarks] = useState([]);
  const [attendance, setAttendance] = useState({});
  const [progress, setProgress] = useState({});
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!student) return;
    setMarks((student.marks || []).map((m) => ({ ...m })));
    setAttendance(Object.fromEntries((student.courses || []).map((c) => [c.courseId, c.attendance || 0])));
    setProgress(Object.fromEntries((student.courses || []).map((c) => [c.courseId, c.progress || 0])));
    setError('');
  }, [student]);

  const addMark = () => setMarks((list) => [...list, { id: `new_${Date.now()}`, courseId: courses[0]?.id || '', exam: '', score: 0, total: 100 }]);
  const updateMark = (id, key, value) => setMarks((list) => list.map((m) => (m.id === id ? { ...m, [key]: value } : m)));
  const removeMark = (id) => setMarks((list) => list.filter((m) => m.id !== id));

  const save = async () => {
    setBusy(true);
    setError('');
    try {
      await api.put(`/admin/students/${student.id}/academics`, {
        marks,
        attendance: Object.entries(attendance).map(([courseId, value]) => ({ courseId, value: Number(value) })),
        progress: Object.entries(progress).map(([courseId, value]) => ({ courseId, value: Number(value) })),
      });
      await onSaved('Marks, progress and attendance saved.');
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  if (!student) return null;
  return (
    <Modal open={open} onClose={onClose} title={`Academics · ${student.name}`} size="lg" footer={<><button type="button" onClick={onClose} className="btn btn-ghost">Cancel</button><button type="button" onClick={save} disabled={busy} className="btn btn-primary"><Save className="h-4 w-4" /> {busy ? 'Saving…' : 'Save academics'}</button></>}>
      {error && <Alert tone="error" className="mb-4">{error}</Alert>}
      <div>
        <h3 className="text-sm font-bold">Marks</h3>
        <div className="mt-2 overflow-x-auto rounded-xl border border-slate-200">
          <table className="table-base min-w-[560px]">
            <thead><tr><th>Course</th><th>Assessment</th><th className="w-20">Score</th><th className="w-20">Total</th><th className="w-12"></th></tr></thead>
            <tbody>
              {marks.length === 0 && <tr><td colSpan={5} className="text-center text-xs text-slate-500">No marks yet.</td></tr>}
              {marks.map((mark) => (
                <tr key={mark.id}>
                  <td>
                    <select value={mark.courseId} onChange={(e) => updateMark(mark.id, 'courseId', e.target.value)} className="input min-h-[36px] w-full min-w-[150px] py-1 text-xs" aria-label="Mark course">
                      {courses.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}
                    </select>
                  </td>
                  <td><input value={mark.exam} onChange={(e) => updateMark(mark.id, 'exam', e.target.value)} className="input min-h-[36px] w-full py-1 text-xs" placeholder="Mid-term" aria-label="Assessment name" /></td>
                  <td><input type="number" min="0" value={mark.score} onChange={(e) => updateMark(mark.id, 'score', e.target.value)} className="input min-h-[36px] w-full py-1 text-xs" aria-label="Score" /></td>
                  <td><input type="number" min="0" value={mark.total} onChange={(e) => updateMark(mark.id, 'total', e.target.value)} className="input min-h-[36px] w-full py-1 text-xs" aria-label="Total marks" /></td>
                  <td><button type="button" onClick={() => removeMark(mark.id)} className="btn-icon text-red-600" aria-label="Remove mark"><Trash2 className="h-4 w-4" /></button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <button type="button" onClick={addMark} className="btn btn-outline btn-sm mt-2"><Plus className="h-3.5 w-3.5" /> Add mark</button>

        <h3 className="mt-6 text-sm font-bold">Progress and attendance</h3>
        {student.courses?.length ? (
          <div className="mt-2 space-y-4">
            {student.courses.map((course) => (
              <div key={course.courseId} className="rounded-xl border border-slate-200 p-4">
                <div className="flex items-center justify-between gap-3">
                  <p className="text-sm font-semibold">{course.title}</p>
                  <Badge tone="brand">{course.progress || 0}% complete</Badge>
                </div>
                <div className="mt-3 grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="label text-xs" htmlFor={`progress-${course.courseId}`}>Course progress (%)</label>
                    <input id={`progress-${course.courseId}`} type="number" min="0" max="100" value={progress[course.courseId] ?? 0} onChange={(e) => setProgress((p) => ({ ...p, [course.courseId]: e.target.value }))} className="input min-h-[38px] py-1.5 text-sm" />
                    <Progress value={progress[course.courseId] ?? 0} className="mt-2" />
                  </div>
                  <div>
                    <label className="label text-xs" htmlFor={`attendance-${course.courseId}`}>Attendance (%)</label>
                    <input id={`attendance-${course.courseId}`} type="number" min="0" max="100" value={attendance[course.courseId] ?? 0} onChange={(e) => setAttendance((a) => ({ ...a, [course.courseId]: e.target.value }))} className="input min-h-[38px] py-1.5 text-sm" />
                    <Progress value={attendance[course.courseId] ?? 0} tone="success" className="mt-2" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="mt-2 text-sm text-slate-500">This student is not enrolled in any course yet.</p>
        )}
      </div>
    </Modal>
  );
}

function Certificates({ open, student, courses, onClose, onChanged }) {
  const [courseId, setCourseId] = useState('');
  const [title, setTitle] = useState('Certificate of Completion');
  const [grade, setGrade] = useState('Merit');
  const [certs, setCerts] = useState([]);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    setCourseId(student?.courses?.[0]?.courseId || courses[0]?.id || '');
    setCerts(student?.certificates || []);
    setError('');
  }, [student, courses]);

  const refresh = async () => {
    const res = await api.get(`/admin/students/${student.id}`);
    setCerts(res.student.certificates || []);
    await onChanged();
  };

  if (!student) return null;

  const issue = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      await api.post(`/admin/students/${student.id}/certificates`, { courseId, title, grade });
      await refresh();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const revoke = async (certId) => {
    await api.del(`/admin/students/${student.id}/certificates/${certId}`).catch(() => {});
    await refresh();
  };

  return (
    <Modal open={open} onClose={onClose} title={`Certificates · ${student.name}`} size="md">
      {error && <Alert tone="error" className="mb-4">{error}</Alert>}
      <div className="space-y-2">
        {certs.length === 0 && <p className="rounded-xl border border-dashed border-slate-300 p-4 text-center text-sm text-slate-500">No certificates issued yet.</p>}
        {certs.map((cert) => (
          <div key={cert.id} className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 p-3">
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold">{cert.title}</p>
              <p className="text-[11px] text-slate-500">{courses.find((c) => c.id === cert.courseId)?.title || cert.courseId} · {cert.grade} · {dateLong(cert.issuedAt)}</p>
            </div>
            <button type="button" onClick={() => revoke(cert.id)} className="btn btn-ghost btn-sm text-red-600"><Trash2 className="h-3.5 w-3.5" /> Revoke</button>
          </div>
        ))}
      </div>

      <form onSubmit={issue} className="mt-5 rounded-xl border border-slate-200 bg-slate-50 p-4">
        <h3 className="text-sm font-bold">Issue a certificate</h3>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          <Select label="Course" value={courseId} onChange={(e) => setCourseId(e.target.value)} required>
            {courses.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}
          </Select>
          <Select label="Grade" value={grade} onChange={(e) => setGrade(e.target.value)}>
            <option>Distinction</option><option>Merit</option><option>Pass</option>
          </Select>
          <TextInput label="Certificate title" value={title} onChange={(e) => setTitle(e.target.value)} className="sm:col-span-2" required />
        </div>
        <button type="submit" disabled={busy} className="btn btn-primary btn-sm mt-3"><Award className="h-3.5 w-3.5" /> {busy ? 'Issuing…' : 'Issue certificate'}</button>
      </form>
      <p className="mt-3 flex items-center gap-1.5 text-[11px] text-slate-500"><UserCheck className="h-3.5 w-3.5" /> The student is notified and can download it as a printable certificate.</p>
    </Modal>
  );
}
