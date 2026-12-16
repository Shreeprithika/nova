import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowRight, Eye, EyeOff, Lock, ShieldCheck } from 'lucide-react';
import AuthShell from '../components/AuthShell.jsx';
import { Alert, TextInput } from '../components/ui.jsx';
import { useAuth } from '../context/AuthContext.jsx';

export default function Login() {
  const { user, loading, login } = useAuth();
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const redirect = params.get('redirect');

  useEffect(() => {
    if (!loading && user) {
      if (redirect) navigate(redirect, { replace: true });
      else navigate(user.role === 'admin' ? '/admin' : '/dashboard', { replace: true });
    }
  }, [user, loading, navigate, redirect]);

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
      if (redirect) navigate(redirect, { replace: true });
      else navigate(loggedIn.role === 'admin' ? '/admin' : '/dashboard', { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const useDemo = (email, password) => setForm({ email, password });

  return (
    <AuthShell
      title="Welcome back"
      subtitle={redirect ? 'Log in to continue with your application.' : 'Log in to view your dashboard and applications.'}
      footer={
        <>
          New to Nova? <Link to="/signup" className="font-bold text-brand-900 hover:underline">Create an account</Link>
          <span className="mx-2 text-slate-300">·</span>
          <Link to="/admin/login" className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-brand-800">
            <ShieldCheck className="h-3.5 w-3.5" /> Admin login
          </Link>
        </>
      }
    >
      {error && <Alert tone="error" className="mb-4">{error}</Alert>}

      <form onSubmit={submit} noValidate className="space-y-4">
        <TextInput
          label="Email address"
          type="email"
          required
          value={form.email}
          onChange={(e) => { setForm((f) => ({ ...f, email: e.target.value })); setErrors((x) => ({ ...x, email: undefined })); }}
          error={errors.email}
          placeholder="you@example.com"
          autoComplete="email"
        />
        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <label htmlFor="password" className="text-sm font-medium text-slate-700">Password <span className="text-red-500">*</span></label>
            <Link to="/forgot-password" className="text-xs font-semibold text-brand-800 hover:underline">Forgot password?</Link>
          </div>
          <div className="relative">
            <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              id="password"
              type={showPassword ? 'text' : 'password'}
              value={form.password}
              onChange={(e) => { setForm((f) => ({ ...f, password: e.target.value })); setErrors((x) => ({ ...x, password: undefined })); }}
              className={`input pl-10 pr-11 ${errors.password ? 'input-error' : ''}`}
              placeholder="Your password"
              autoComplete="current-password"
            />
            <button type="button" onClick={() => setShowPassword((v) => !v)} className="absolute right-1 top-1/2 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-lg text-slate-400 hover:bg-slate-100" aria-label={showPassword ? 'Hide password' : 'Show password'}>
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
          {errors.password && <p className="field-error">{errors.password}</p>}
        </div>

        <button type="submit" disabled={busy} className="btn btn-primary w-full">
          {busy ? 'Logging in…' : 'Log in'} <ArrowRight className="h-4 w-4" />
        </button>
      </form>

      <div className="mt-6 rounded-xl border border-dashed border-slate-300 bg-slate-50 p-3.5">
        <p className="text-[11px] font-bold uppercase tracking-wide text-slate-500">Demo accounts</p>
        <div className="mt-2 grid gap-2 sm:grid-cols-2">
          <button type="button" onClick={() => useDemo('student@nova.edu', 'Student@123')} className="rounded-lg bg-white px-3 py-2 text-left text-xs ring-1 ring-slate-200 transition hover:ring-brand-400">
            <span className="block font-bold text-ink">Student</span>
            <span className="text-slate-500">student@nova.edu</span>
          </button>
          <button type="button" onClick={() => useDemo('admin@nova.edu', 'Admin@123')} className="rounded-lg bg-white px-3 py-2 text-left text-xs ring-1 ring-slate-200 transition hover:ring-brand-400">
            <span className="block font-bold text-ink">Admin</span>
            <span className="text-slate-500">admin@nova.edu</span>
          </button>
        </div>
        <p className="mt-2 text-[10px] text-slate-400">Passwords: Student@123 · Admin@123</p>
      </div>
    </AuthShell>
  );
}
