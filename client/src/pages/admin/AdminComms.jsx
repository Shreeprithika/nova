import { useEffect, useState } from 'react';
import { Bell, Check, Mail, MailOpen, Reply, Send, Trash2 } from 'lucide-react';
import { api } from '../../lib/api.js';
import { AdminHeader } from '../../components/admin/AdminLayout.jsx';
import { Alert, Badge, EmptyState, Modal, PageLoader, Select, TextArea, TextInput, cx } from '../../components/ui.jsx';
import { dateTime } from '../../lib/format.js';

export function AdminMessages() {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [selected, setSelected] = useState(null);
  const [reply, setReply] = useState('');
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [unreadOnly, setUnreadOnly] = useState(false);

  const load = async () => {
    try {
      const res = await api.get('/admin/messages');
      setData(res);
    } catch (err) {
      setError(err.message);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const open = async (message) => {
    setSelected(message);
    setReply(message.reply || '');
    setNotice('');
    if (!message.read) {
      await api.put(`/admin/messages/${message.id}/read`, { read: true }).catch(() => {});
      setData((current) => ({ ...current, messages: current.messages.map((m) => (m.id === message.id ? { ...m, read: true } : m)) }));
    }
  };

  const sendReply = async () => {
    if (reply.trim().length < 5) {
      setNotice('Write a reply first.');
      return;
    }
    setBusy(true);
    try {
      await api.post(`/admin/messages/${selected.id}/reply`, { reply });
      setSelected(null);
      setNotice('Reply sent and recorded in the email log.');
      setTimeout(() => setNotice(''), 4000);
      await load();
    } catch (err) {
      setNotice(err.message);
    } finally {
      setBusy(false);
    }
  };

  const remove = async () => {
    if (!deleteTarget) return;
    setBusy(true);
    try {
      await api.del(`/admin/messages/${deleteTarget.id}`);
      setDeleteTarget(null);
      setNotice('Message deleted.');
      await load();
    } finally {
      setBusy(false);
    }
  };

  if (error) return <div className="card p-8 text-center"><h1 className="text-lg font-bold">Messages could not load</h1><p className="mt-2 text-sm text-slate-500">{error}</p></div>;
  if (!data) return <PageLoader label="Loading inbox…" />;

  const messages = unreadOnly ? data.messages.filter((m) => !m.read) : data.messages;

  return (
    <div>
      <AdminHeader title="Contact messages" description="Messages sent from the public contact form. Reply by email or mark them as read." />

      {notice && <Alert tone="success" className="mb-4">{notice}</Alert>}

      <div className="card overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 p-4">
          <div className="flex items-center gap-2">
            <h2 className="text-sm font-bold">Inbox</h2>
            <Badge tone="warning">{data.unread} unread</Badge>
          </div>
          <label className="flex cursor-pointer items-center gap-2 text-xs text-slate-600">
            <input type="checkbox" checked={unreadOnly} onChange={(e) => setUnreadOnly(e.target.checked)} className="h-4 w-4 accent-brand-800" /> Unread only
          </label>
        </div>

        {messages.length === 0 ? (
          <div className="p-4"><EmptyState icon={Mail} title="No messages here" text="New contact form messages appear in this inbox." /></div>
        ) : (
          <ul className="divide-y divide-slate-100">
            {messages.map((message) => (
              <li key={message.id}>
                <div className={cx('flex flex-col gap-3 p-4 transition hover:bg-slate-50 sm:flex-row sm:items-center', !message.read && 'bg-brand-50/40')}>
                  <button type="button" onClick={() => open(message)} className="min-w-0 flex-1 text-left">
                    <div className="flex items-center gap-2">
                      <p className="truncate text-sm font-bold text-ink">{message.subject}</p>
                      {!message.read && <span className="h-2 w-2 shrink-0 rounded-full bg-brand-600" aria-label="Unread" />}
                      {message.replied && <Badge tone="success" className="text-[9px]">Replied</Badge>}
                    </div>
                    <p className="mt-0.5 truncate text-xs text-slate-500">{message.name} · {message.email} · {dateTime(message.createdAt)}</p>
                    <p className="mt-1 line-clamp-1 text-xs text-slate-500">{message.message}</p>
                  </button>
                  <div className="flex shrink-0 gap-1">
                    <button type="button" onClick={() => open(message)} className="btn btn-outline btn-sm">{message.read ? <MailOpen className="h-3.5 w-3.5" /> : <Mail className="h-3.5 w-3.5" />} Open</button>
                    <button type="button" onClick={() => setDeleteTarget(message)} className="btn btn-ghost btn-sm text-red-600" aria-label={`Delete message from ${message.name}`}><Trash2 className="h-3.5 w-3.5" /></button>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      <Modal
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={selected?.subject || 'Message'}
        size="md"
        footer={selected && <><button type="button" onClick={() => setSelected(null)} className="btn btn-ghost">Close</button><button type="button" onClick={sendReply} disabled={busy} className="btn btn-primary"><Reply className="h-4 w-4" /> {busy ? 'Sending…' : 'Send reply'}</button></>}
      >
        {selected && (
          <div>
            {notice && <Alert tone="error" className="mb-3">{notice}</Alert>}
            <div className="rounded-xl bg-slate-50 p-4">
              <p className="text-sm font-bold text-ink">{selected.name}</p>
              <p className="text-xs text-slate-500">{selected.email}{selected.phone ? ` · ${selected.phone}` : ''}</p>
              <p className="mt-1 text-[11px] text-slate-400">{dateTime(selected.createdAt)}</p>
            </div>
            <p className="mt-4 whitespace-pre-line text-sm leading-relaxed text-slate-700">{selected.message}</p>
            <div className="mt-5">
              <TextArea label="Your reply" rows={5} value={reply} onChange={(e) => setReply(e.target.value)} placeholder="Write a helpful reply. It is emailed to the sender." />
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              <a href={`mailto:${selected.email}?subject=${encodeURIComponent(`Re: ${selected.subject}`)}`} className="btn btn-outline btn-sm">Open in mail app</a>
              <button type="button" onClick={async () => { await api.put(`/admin/messages/${selected.id}/read`, { read: false }); await load(); setSelected(null); }} className="btn btn-ghost btn-sm"><Mail className="h-3.5 w-3.5" /> Mark as unread</button>
            </div>
          </div>
        )}
      </Modal>

      <Modal open={Boolean(deleteTarget)} onClose={() => setDeleteTarget(null)} title="Delete this message?" size="sm" footer={<><button type="button" onClick={() => setDeleteTarget(null)} className="btn btn-ghost">Cancel</button><button type="button" onClick={remove} disabled={busy} className="btn btn-danger">Delete</button></>}>
        <p className="text-sm text-slate-600">The message from <span className="font-semibold">{deleteTarget?.name}</span> will be removed permanently.</p>
      </Modal>
    </div>
  );
}

export function AdminNotifications() {
  const [data, setData] = useState(null);
  const [students, setStudents] = useState([]);
  const [form, setForm] = useState({ title: '', body: '', audience: 'all' });
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);

  const load = async () => {
    try {
      const [res, studentRes] = await Promise.all([api.get('/admin/notifications'), api.get('/admin/students')]);
      setData(res);
      setStudents(studentRes.students);
    } catch (err) {
      setError(err.message);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const send = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      const res = await api.post('/admin/notifications', form);
      setNotice(`Notification sent to ${res.sent} recipient${res.sent === 1 ? '' : 's'}.`);
      setForm({ title: '', body: '', audience: 'all' });
      setTimeout(() => setNotice(''), 4000);
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  if (!data) return <PageLoader label="Loading notifications…" />;

  return (
    <div>
      <AdminHeader title="Notifications" description="Send an announcement to every student, or only to one course." />
      {notice && <Alert tone="success" className="mb-4">{notice}</Alert>}

      <div className="grid gap-5 lg:grid-cols-[1fr_1.1fr]">
        <form onSubmit={send} className="card p-5">
          <h2 className="flex items-center gap-2 text-base font-bold"><Bell className="h-4 w-4 text-brand-700" /> New notification</h2>
          {error && <Alert tone="error" className="mt-3">{error}</Alert>}
          <div className="mt-4 space-y-4">
            <TextInput label="Title" required value={form.title} onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))} placeholder="Capstone review schedule" />
            <TextArea label="Message" rows={4} required value={form.body} onChange={(e) => setForm((f) => ({ ...f, body: e.target.value }))} placeholder="Write the announcement…" />
            <Select label="Send to" value={form.audience} onChange={(e) => setForm((f) => ({ ...f, audience: e.target.value }))}>
              <option value="all">All students</option>
              {data.courses.map((c) => <option key={c.id} value={c.id}>Students in {c.title}</option>)}
            </Select>
          </div>
          <button type="submit" disabled={busy} className="btn btn-primary mt-5 w-full"><Send className="h-4 w-4" /> {busy ? 'Sending…' : 'Send notification'}</button>
          <p className="mt-2 text-[11px] text-slate-500">Students see it in their dashboard and the notification list.</p>
        </form>

        <div className="card overflow-hidden">
          <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
            <h2 className="text-base font-bold">Sent notifications</h2>
            <span className="text-xs text-slate-500">{data.notifications.length} total</span>
          </div>
          <ul className="max-h-[540px] divide-y divide-slate-100 overflow-y-auto">
            {data.notifications.length === 0 && <li className="p-6 text-center text-sm text-slate-500">Nothing sent yet.</li>}
            {data.notifications.slice(0, 40).map((note) => {
              const recipient = note.userId === 'all' ? 'All students' : students.find((s) => s.id === note.userId)?.name || note.userId;
              return (
                <li key={note.id} className="p-4">
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-sm font-semibold text-ink">{note.title}</p>
                    <span className="shrink-0 text-[10px] text-slate-400">{dateTime(note.createdAt)}</span>
                  </div>
                  <p className="mt-1 line-clamp-2 text-xs text-slate-600">{note.body}</p>
                  <p className="mt-1 text-[10px] font-semibold uppercase tracking-wide text-brand-700">{recipient}</p>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </div>
  );
}
