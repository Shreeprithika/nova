import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Eye, EyeOff, ShieldCheck } from 'lucide-react';
import AuthShell from '../../components/AuthShell.jsx';
import { Alert, TextInput } from '../../components/ui.jsx';
import { useAuth } from '../../context/AuthContext.jsx';

export default function AdminLogin() {
  const { user, loading, login, logout } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [show, setShow] = useState(false);

  useEffect(() => {
    if (!loading && user?.role === 'admin') navigate('/admin', { replace: true });
  }, [user, loading, navigate]);

  const submit = async (e) => {
    e.preventDefault();
    const next = {};
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(form.email)) next.email = 'Enter a valid email address.';
    if (!form.password) next.password = 'Enter your password.';
    setErrors(next);
    if (Object.keys(next).length) return;
    setBusy(true);
    setError('');
    try {
      const loggedIn = await login(form.email.trim(), form.password);
      if (loggedIn.role !== 'admin') {
        await logout();
        setError('This account is not an administrator. Use the student login instead.');
        return;
      }
      navigate('/admin', { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthShell
      eyebrow="Admin access"
      title="Administrator login"
      subtitle="This area is restricted. Every admin route requires a valid administrator session."
      footer={<a href="/" className="text-xs font-semibold text-slate-500 hover:text-brand-800">← Back to the public site</a>}
    >
      {user && user.role !== 'admin' && (
        <Alert tone="warning" className="mb-4">
          You are logged in as a student. Log out to use an administrator account.
          <button type="button" onClick={logout} className="ml-2 font-bold underline">Log out</button>
        </Alert>
      )}
      {error && <Alert tone="error" className="mb-4">{error}</Alert>}

      <form onSubmit={submit} noValidate className="space-y-4">
        <TextInput label="Admin email" type="email" required value={form.email} onChange={(e) => { setForm((f) => ({ ...f, email: e.target.value })); setErrors((x) => ({ ...x, email: undefined })); }} error={errors.email} placeholder="admin@nova.edu" autoComplete="email" />
        <div>
          <label htmlFor="admin-password" className="label">Password <span className="text-red-500">*</span></label>
          <div className="relative">
            <input
              id="admin-password"
              type={show ? 'text' : 'password'}
              value={form.password}
              onChange={(e) => { setForm((f) => ({ ...f, password: e.target.value })); setErrors((x) => ({ ...x, password: undefined })); }}
              className={`input pr-11 ${errors.password ? 'input-error' : ''}`}
              placeholder="Your admin password"
              autoComplete="current-password"
            />
            <button type="button" onClick={() => setShow((v) => !v)} className="absolute right-1 top-1/2 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-lg text-slate-400 hover:bg-slate-100" aria-label={show ? 'Hide password' : 'Show password'}>
              {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
          {errors.password && <p className="field-error">{errors.password}</p>}
        </div>
        <button type="submit" disabled={busy} className="btn btn-primary w-full">
          <ShieldCheck className="h-4 w-4" /> {busy ? 'Checking…' : 'Log in to admin panel'} <ArrowRight className="h-4 w-4" />
        </button>
      </form>

      <div className="mt-5 rounded-xl border border-dashed border-slate-300 bg-slate-50 p-3.5">
        <p className="text-[11px] font-bold uppercase tracking-wide text-slate-500">Demo administrator</p>
        <button type="button" onClick={() => setForm({ email: 'admin@nova.edu', password: 'Admin@123' })} className="mt-2 w-full rounded-lg bg-white px-3 py-2 text-left text-xs ring-1 ring-slate-200 transition hover:ring-brand-400">
          <span className="block font-bold text-ink">admin@nova.edu</span>
          <span className="text-slate-500">Password: Admin@123</span>
        </button>
      </div>
    </AuthShell>
  );
}
