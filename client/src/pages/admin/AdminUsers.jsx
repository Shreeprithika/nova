import { useEffect, useState } from 'react';
import { Activity, KeyRound, Plus, ShieldCheck, UserCheck, UserX } from 'lucide-react';
import { api } from '../../lib/api.js';
import { AdminHeader } from '../../components/admin/AdminLayout.jsx';
import { Alert, Avatar, Badge, Modal, PageLoader, TextInput } from '../../components/ui.jsx';
import { dateLong, dateTime } from '../../lib/format.js';

export function AdminUsers() {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [createOpen, setCreateOpen] = useState(false);
  const [resetUser, setResetUser] = useState(null);
  const [form, setForm] = useState({ name: '', email: '', title: '', password: '' });
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);

  const load = async () => {
    try {
      setData(await api.get('/admin/users'));
    } catch (err) {
      setError(err.message);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const create = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      await api.post('/admin/users', form);
      setCreateOpen(false);
      setForm({ name: '', email: '', title: '', password: '' });
      setNotice('Administrator account created.');
      setTimeout(() => setNotice(''), 4000);
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const reset = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      await api.put(`/admin/users/${resetUser.id}/password`, { password });
      setResetUser(null);
      setPassword('');
      setNotice(`Password reset for ${resetUser.name}.`);
      setTimeout(() => setNotice(''), 4000);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const toggleActive = async (user) => {
    try {
      await api.put(`/admin/users/${user.id}`, { active: !user.active });
      await load();
    } catch (err) {
      setError(err.message);
    }
  };

  if (!data) return <PageLoader label="Loading users…" />;
  const admins = data.users.filter((u) => u.role === 'admin');
  const students = data.users.filter((u) => u.role === 'student');

  return (
    <div>
      <AdminHeader
        title="Users and roles"
        description="Create additional administrators and reset passwords. Student accounts are managed on the Students page."
        actions={<button type="button" onClick={() => { setCreateOpen(true); setError(''); }} className="btn btn-primary btn-sm"><Plus className="h-4 w-4" /> Add administrator</button>}
      />
      {notice && <Alert tone="success" className="mb-4">{notice}</Alert>}
      {error && !createOpen && !resetUser && <Alert tone="error" className="mb-4">{error}</Alert>}

      <div className="card overflow-hidden">
        <div className="border-b border-slate-100 px-5 py-4">
          <h2 className="flex items-center gap-2 text-base font-bold"><ShieldCheck className="h-4 w-4 text-brand-700" /> Administrators ({admins.length})</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="table-base min-w-[640px]">
            <thead><tr><th>User</th><th>Role</th><th>Created</th><th>Status</th><th className="text-right">Actions</th></tr></thead>
            <tbody>
              {admins.map((user) => (
                <tr key={user.id}>
                  <td>
                    <div className="flex items-center gap-2.5">
                      <Avatar name={user.name} size="xs" />
                      <div>
                        <p className="text-sm font-semibold text-ink">{user.name}</p>
                        <p className="text-[11px] text-slate-400">{user.email}</p>
                      </div>
                    </div>
                  </td>
                  <td><Badge tone="brand">{user.title || 'Administrator'}</Badge></td>
                  <td className="text-xs text-slate-500">{dateLong(user.createdAt)}</td>
                  <td><Badge tone={user.active ? 'success' : 'danger'}>{user.active ? 'Active' : 'Disabled'}</Badge></td>
                  <td>
                    <div className="flex justify-end gap-1">
                      <button type="button" onClick={() => { setResetUser(user); setPassword(''); setError(''); }} className="btn btn-ghost btn-sm"><KeyRound className="h-3.5 w-3.5" /> Reset password</button>
                      <button type="button" onClick={() => toggleActive(user)} className="btn btn-ghost btn-sm">{user.active ? <UserX className="h-3.5 w-3.5" /> : <UserCheck className="h-3.5 w-3.5" />} {user.active ? 'Disable' : 'Enable'}</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="mt-5 rounded-xl border border-slate-200 bg-white p-4 text-xs text-slate-600">
        <p className="font-bold text-ink">Student accounts</p>
        <p className="mt-1">{students.length} student accounts exist. Use the <a href="/admin/students" className="font-semibold text-brand-800 hover:underline">Students page</a> to edit, deactivate or reset an individual student.</p>
      </div>

      <Modal open={createOpen} onClose={() => setCreateOpen(false)} title="Add administrator" size="md" footer={<><button type="button" onClick={() => setCreateOpen(false)} className="btn btn-ghost">Cancel</button><button type="submit" form="create-admin" disabled={busy} className="btn btn-primary">{busy ? 'Creating…' : 'Create account'}</button></>}>
        {error && <Alert tone="error" className="mb-4">{error}</Alert>}
        <form id="create-admin" onSubmit={create} className="grid gap-4 sm:grid-cols-2">
          <TextInput label="Full name" required value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} />
          <TextInput label="Role title" value={form.title} onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))} placeholder="Admissions Officer" />
          <TextInput label="Email" type="email" required value={form.email} onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))} className="sm:col-span-2" />
          <TextInput label="Temporary password" type="password" required value={form.password} onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))} hint="At least 8 characters. Share it securely." className="sm:col-span-2" />
        </form>
      </Modal>

      <Modal open={Boolean(resetUser)} onClose={() => setResetUser(null)} title={`Reset password · ${resetUser?.name || ''}`} size="sm" footer={<><button type="button" onClick={() => setResetUser(null)} className="btn btn-ghost">Cancel</button><button type="submit" form="reset-form" disabled={busy} className="btn btn-primary">Reset password</button></>}>
        {error && <Alert tone="error" className="mb-4">{error}</Alert>}
        <form id="reset-form" onSubmit={reset}>
          <TextInput label="New password" type="password" required value={password} onChange={(e) => setPassword(e.target.value)} hint="At least 8 characters." />
        </form>
      </Modal>
    </div>
  );
}

export function AdminActivity() {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/admin/activity').then(setData).catch((err) => setError(err.message));
  }, []);

  if (error) return <div className="card p-8 text-center"><h1 className="text-lg font-bold">Activity log could not load</h1><p className="mt-2 text-sm text-slate-500">{error}</p></div>;
  if (!data) return <PageLoader label="Loading activity log…" />;

  return (
    <div>
      <AdminHeader title="Activity log" description="A record of admin actions. The newest entry appears first." actions={<Badge tone="neutral">{data.activities.length} entries</Badge>} />
      <div className="card p-5 sm:p-6">
        {data.activities.length === 0 ? (
          <p className="text-sm text-slate-500">No activity recorded yet.</p>
        ) : (
          <ol className="relative space-y-5 border-l-2 border-slate-100 pl-5">
            {data.activities.map((activity) => (
              <li key={activity.id} className="relative">
                <span className="absolute -left-[27px] top-1 grid h-4 w-4 place-items-center rounded-full border-2 border-white bg-brand-600">
                  <Activity className="h-2 w-2 text-white" />
                </span>
                <p className="text-sm text-slate-700">
                  <span className="font-bold text-ink">{activity.actor}</span> {activity.action.toLowerCase()}
                  {activity.target && <span className="font-medium text-brand-900"> · {activity.target}</span>}
                </p>
                <p className="text-[11px] text-slate-400">{dateTime(activity.at)}</p>
              </li>
            ))}
          </ol>
        )}
      </div>
    </div>
  );
}
