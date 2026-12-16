import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowRight, KeyRound, MailCheck } from 'lucide-react';
import AuthShell from '../components/AuthShell.jsx';
import { Alert, TextInput } from '../components/ui.jsx';
import { api } from '../lib/api.js';

export function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState(null);

  const submit = async (e) => {
    e.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
      setError('Enter a valid email address.');
      return;
    }
    setBusy(true);
    setError('');
    try {
      const data = await api.post('/auth/forgot-password', { email });
      setResult(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthShell
      title="Forgot your password?"
      subtitle="Enter your account email. We will create a secure reset link."
      eyebrow="Account recovery"
      footer={<Link to="/login" className="font-bold text-brand-900 hover:underline">Back to login</Link>}
    >
      {result ? (
        <div>
          <Alert tone="success">
            <p className="font-semibold">Reset link created</p>
            <p className="mt-1 text-xs">{result.message}</p>
          </Alert>
          <div className="mt-4 rounded-xl border border-dashed border-slate-300 bg-slate-50 p-4">
            <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-slate-500"><MailCheck className="h-3.5 w-3.5" /> Email preview (demo mode)</p>
            <p className="mt-2 text-xs leading-relaxed text-slate-600">
              No mail server is connected to this demo. Use the link below to continue. In production this link arrives by email.
            </p>
            <Link to={result.previewLink} className="btn btn-primary btn-sm mt-3 w-full">Open reset link</Link>
          </div>
        </div>
      ) : (
        <form onSubmit={submit} noValidate className="space-y-4">
          {error && <Alert tone="error">{error}</Alert>}
          <TextInput label="Email address" type="email" required value={email} onChange={(e) => { setEmail(e.target.value); setError(''); }} placeholder="you@example.com" autoComplete="email" />
          <button type="submit" disabled={busy} className="btn btn-primary w-full">
            {busy ? 'Creating link…' : 'Send reset link'} <ArrowRight className="h-4 w-4" />
          </button>
          <p className="text-center text-xs text-slate-500">The link expires after 30 minutes.</p>
        </form>
      )}
    </AuthShell>
  );
}

export function ResetPassword() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const token = params.get('token') || '';
  const [form, setForm] = useState({ password: '', confirm: '' });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    if (form.password.length < 8) { setError('Use at least 8 characters.'); return; }
    if (form.password !== form.confirm) { setError('The passwords do not match.'); return; }
    setBusy(true);
    setError('');
    try {
      await api.post('/auth/reset-password', { token, password: form.password });
      setSuccess(true);
      setTimeout(() => navigate('/login', { replace: true }), 2200);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthShell title="Choose a new password" subtitle="Use at least 8 characters. Mix letters and numbers." eyebrow="Account recovery" footer={<Link to="/login" className="font-bold text-brand-900 hover:underline">Back to login</Link>}>
      {!token ? (
        <Alert tone="error">This page needs a reset token. Open the link from your email, or request a new one.</Alert>
      ) : success ? (
        <Alert tone="success">
          <p className="font-semibold">Password updated</p>
          <p className="mt-1 text-xs">You can log in now. Taking you to the login page…</p>
        </Alert>
      ) : (
        <form onSubmit={submit} className="space-y-4">
          {error && <Alert tone="error">{error}</Alert>}
          <TextInput label="New password" type="password" required value={form.password} onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))} placeholder="At least 8 characters" autoComplete="new-password" />
          <TextInput label="Confirm new password" type="password" required value={form.confirm} onChange={(e) => setForm((f) => ({ ...f, confirm: e.target.value }))} placeholder="Repeat the password" autoComplete="new-password" />
          <button type="submit" disabled={busy} className="btn btn-primary w-full">
            <KeyRound className="h-4 w-4" /> {busy ? 'Saving…' : 'Update password'}
          </button>
        </form>
      )}
    </AuthShell>
  );
}
