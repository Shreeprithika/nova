import { useEffect, useState } from 'react';
import { Award, RefreshCw, Save, Star, Trophy } from 'lucide-react';
import { api } from '../../lib/api.js';
import { AdminHeader } from '../../components/admin/AdminLayout.jsx';
import { Alert, Avatar, Badge, Modal, PageLoader, Select, TextInput, cx } from '../../components/ui.jsx';
import { monthLabel } from '../../lib/format.js';

export default function AdminLeaderboard() {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [featured, setFeatured] = useState([]);
  const [notice, setNotice] = useState('');
  const [selected, setSelected] = useState(null);
  const [panel, setPanel] = useState(null);
  const [busy, setBusy] = useState(false);

  const load = async () => {
    try {
      const res = await api.get('/admin/leaderboard');
      setData(res);
      setFeatured(res.featured || []);
    } catch (err) {
      setError(err.message);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const toggleFeatured = (id) => {
    setFeatured((current) => {
      if (current.includes(id)) return current.filter((x) => x !== id);
      if (current.length >= 3) {
        setNotice('You can feature up to three students. Remove one first.');
        return current;
      }
      return [...current, id];
    });
  };

  const saveFeatured = async () => {
    setBusy(true);
    try {
      await api.put('/admin/leaderboard/featured', { ids: featured });
      setNotice('Featured students updated. They now appear on the home page.');
      setTimeout(() => setNotice(''), 4000);
      await load();
    } catch (err) {
      setNotice(err.message);
    } finally {
      setBusy(false);
    }
  };

  const recalculate = async () => {
    setBusy(true);
    try {
      const res = await api.post('/admin/leaderboard/recalculate');
      setNotice(`Ranks recalculated for ${res.leaderboard.length} students.`);
      setTimeout(() => setNotice(''), 4000);
      await load();
    } catch (err) {
      setNotice(err.message);
    } finally {
      setBusy(false);
    }
  };

  if (error) return <div className="card p-8 text-center"><h1 className="text-lg font-bold">Leaderboard could not load</h1><p className="mt-2 text-sm text-slate-500">{error}</p></div>;
  if (!data) return <PageLoader label="Loading leaderboard…" />;

  return (
    <div>
      <AdminHeader
        title="Leaderboard management"
        description="Update scores, assign badges and choose the three featured students for the home page."
        actions={
          <>
            <button type="button" onClick={recalculate} disabled={busy} className="btn btn-outline btn-sm"><RefreshCw className="h-3.5 w-3.5" /> Recalculate ranks</button>
            <button type="button" onClick={saveFeatured} disabled={busy} className="btn btn-primary btn-sm"><Save className="h-3.5 w-3.5" /> Save featured ({featured.length}/3)</button>
          </>
        }
      />

      {notice && <Alert tone="success" className="mb-4">{notice}</Alert>}

      <div className="mb-4 flex flex-wrap items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 text-xs text-slate-500">
        <Trophy className="h-4 w-4 text-accent-500" />
        Ranks recalculated on {new Date(data.updatedAt).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })}
        <span className="ml-auto">{data.leaderboard.length} ranked students</span>
      </div>

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="table-base min-w-[760px]">
            <thead><tr><th>Rank</th><th>Student</th><th>Course</th><th>Total</th><th>Badges</th><th>Featured</th><th className="text-right">Actions</th></tr></thead>
            <tbody>
              {data.leaderboard.map((row) => (
                <tr key={row.id} className={cx(featured.includes(row.id) && 'bg-brand-50/50')}>
                  <td>
                    <span className={cx('inline-grid h-8 w-8 place-items-center rounded-full text-xs font-extrabold', row.rank === 1 ? 'bg-amber-400 text-amber-950' : row.rank === 2 ? 'bg-slate-200 text-slate-700' : row.rank === 3 ? 'bg-orange-300 text-orange-950' : 'bg-slate-100 text-slate-600')}>{row.rank}</span>
                  </td>
                  <td>
                    <div className="flex items-center gap-2.5">
                      <Avatar name={row.name} photo={row.photo} size="xs" />
                      <div>
                        <p className="text-sm font-semibold text-ink">{row.name}</p>
                        <p className="text-[11px] text-slate-400">{row.registerNumber}</p>
                      </div>
                    </div>
                  </td>
                  <td className="max-w-[220px] truncate text-xs">{row.course}</td>
                  <td className="font-display text-lg font-extrabold text-brand-900">{row.total}</td>
                  <td>
                    <div className="flex max-w-[200px] flex-wrap gap-1">
                      {row.badges.length ? row.badges.map((b) => <Badge key={b} tone="accent" className="text-[10px]">{b}</Badge>) : <span className="text-xs text-slate-400">—</span>}
                    </div>
                  </td>
                  <td>
                    <button type="button" onClick={() => toggleFeatured(row.id)} className={cx('grid h-8 w-8 place-items-center rounded-full border transition', featured.includes(row.id) ? 'border-accent-400 bg-accent-400 text-brand-950' : 'border-slate-200 text-slate-300 hover:text-accent-500')} aria-label={featured.includes(row.id) ? `Remove ${row.name} from featured` : `Feature ${row.name}`} aria-pressed={featured.includes(row.id)}>
                      <Star className={cx('h-4 w-4', featured.includes(row.id) && 'fill-current')} />
                    </button>
                  </td>
                  <td>
                    <div className="flex justify-end gap-1">
                      <button type="button" onClick={() => { setSelected(row); setPanel('score'); }} className="btn btn-ghost btn-sm">Score</button>
                      <button type="button" onClick={() => { setSelected(row); setPanel('badges'); }} className="btn btn-ghost btn-sm">Badges</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <ScoreModal open={panel === 'score'} student={selected} courses={data.filters.courses} onClose={() => setPanel(null)} onSaved={async (message) => { setPanel(null); setNotice(message); await load(); setTimeout(() => setNotice(''), 4000); }} />
      <BadgesModal open={panel === 'badges'} student={selected} onClose={() => setPanel(null)} onSaved={async (message) => { setPanel(null); setNotice(message); await load(); setTimeout(() => setNotice(''), 4000); }} />
    </div>
  );
}

function ScoreModal({ open, student, courses, onClose, onSaved }) {
  const [form, setForm] = useState({ courseId: '', score: 0, month: '', assignment: 'Assessment' });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (student) {
      setForm({
        courseId: student.courseId || courses[0]?.id || '',
        score: 0,
        month: new Date().toISOString().slice(0, 7),
        assignment: 'Assessment',
      });
      setError('');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [student]);

  if (!student) return null;

  const save = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      await api.put(`/admin/leaderboard/${student.id}/score`, form);
      await onSaved('Score saved. Ranks update on the public leaderboard.');
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal open={open} onClose={onClose} title={`Update score · ${student.name}`} size="md" footer={<><button type="button" onClick={onClose} className="btn btn-ghost">Cancel</button><button type="submit" form="score-form" disabled={busy} className="btn btn-primary">{busy ? 'Saving…' : 'Save score'}</button></>}>
      {error && <Alert tone="error" className="mb-4">{error}</Alert>}
      <form id="score-form" onSubmit={save} className="grid gap-4 sm:grid-cols-2">
        <Select label="Course" value={form.courseId} onChange={(e) => setForm((f) => ({ ...f, courseId: e.target.value }))} required className="sm:col-span-2">
          {courses.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}
        </Select>
        <TextInput label="Score (0–100)" type="number" min="0" max="100" value={form.score} onChange={(e) => setForm((f) => ({ ...f, score: e.target.value }))} required />
        <TextInput label="Month" type="month" value={form.month} onChange={(e) => setForm((f) => ({ ...f, month: e.target.value }))} required />
        <TextInput label="Assessment" value={form.assignment} onChange={(e) => setForm((f) => ({ ...f, assignment: e.target.value }))} className="sm:col-span-2" />
      </form>
      <div className="mt-4 rounded-xl bg-slate-50 p-3">
        <p className="text-[11px] font-bold uppercase tracking-wide text-slate-500">Existing scores</p>
        <ul className="mt-2 space-y-1 text-xs text-slate-600">
          {(student.months || []).length === 0 && <li>No scores recorded.</li>}
          {(student.months || []).map((month) => <li key={month}>{monthLabel(month)}</li>)}
        </ul>
      </div>
    </Modal>
  );
}

function BadgesModal({ open, student, onClose, onSaved }) {
  const [value, setValue] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    setValue((student?.badges || []).join(', '));
    setError('');
  }, [student]);

  if (!student) return null;

  const save = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      await api.put(`/admin/leaderboard/${student.id}/badges`, { badges: value.split(',').map((b) => b.trim()).filter(Boolean).slice(0, 6) });
      await onSaved('Badges updated.');
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal open={open} onClose={onClose} title={`Badges · ${student.name}`} size="sm" footer={<><button type="button" onClick={onClose} className="btn btn-ghost">Cancel</button><button type="submit" form="badge-form" disabled={busy} className="btn btn-primary">Save</button></>}>
      {error && <Alert tone="error" className="mb-4">{error}</Alert>}
      <form id="badge-form" onSubmit={save}>
        <TextInput label="Badges" value={value} onChange={(e) => setValue(e.target.value)} help="Separate with commas, up to six badges." placeholder="Gold Scholar, Peer Mentor" />
        <div className="mt-4 rounded-xl bg-accent-50 p-3 text-xs text-amber-800">
          <p className="flex items-center gap-1.5 font-bold"><Award className="h-3.5 w-3.5" /> Suggested badges</p>
          <p className="mt-1">Gold Scholar · Rising Star · Perfect Attendance · Peer Mentor · Hackathon Winner · Studio Lead</p>
        </div>
      </form>
    </Modal>
  );
}
