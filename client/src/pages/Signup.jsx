import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Eye, EyeOff } from 'lucide-react';
import AuthShell from '../components/AuthShell.jsx';
import { Alert, TextInput } from '../components/ui.jsx';
import { useAuth } from '../context/AuthContext.jsx';

export default function Signup() {
  const { user, loading, signup } = useAuth();
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '', confirm: '' });
  const [errors, setErrors] = useState({});
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [show, setShow] = useState(false);
  const redirect = params.get('redirect');

  useEffect(() => {
    if (!loading && user) navigate(redirect || '/dashboard', { replace: true });
  }, [user, loading, navigate, redirect]);

  const strength = (() => {
    const pw = form.password;
    let score = 0;
    if (pw.length >= 8) score += 1;
    if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) score += 1;
    if (/\d/.test(pw)) score += 1;
    if (/[^A-Za-z0-9]/.test(pw)) score += 1;
    return score;
  })();

  const set = (key) => (e) => {
    setForm((f) => ({ ...f, [key]: e.target.value }));
    setErrors((x) => ({ ...x, [key]: undefined }));
  };

  const submit = async (e) => {
    e.preventDefault();
    const next = {};
    if (form.name.trim().length < 3) next.name = 'Enter your full name.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(form.email)) next.email = 'Enter a valid email address.';
    if (form.phone && form.phone.replace(/\D/g, '').length < 7) next.phone = 'Enter a valid phone number.';
    if (form.password.length < 8) next.password = 'Use at least 8 characters.';
    if (form.confirm !== form.password) next.confirm = 'The passwords do not match.';
    setErrors(next);
    if (Object.keys(next).length) return;
    setBusy(true);
    setError('');
    try {
      await signup({ name: form.name.trim(), email: form.email.trim(), phone: form.phone.trim(), password: form.password });
      navigate(redirect || '/dashboard', { replace: true });
    } catch (err) {
      setError(err.message);
      if (err.errors) setErrors(err.errors);
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthShell
      title="Create your student account"
      subtitle="It takes less than a minute. You can apply for a course right after."
      eyebrow="Join Nova"
      footer={<>Already have an account? <Link to={`/login${redirect ? `?redirect=${encodeURIComponent(redirect)}` : ''}`} className="font-bold text-brand-900 hover:underline">Log in</Link></>}
    >
      {error && <Alert tone="error" className="mb-4">{error}</Alert>}

      <form onSubmit={submit} noValidate className="space-y-4">
        <TextInput label="Full name" required value={form.name} onChange={set('name')} error={errors.name} placeholder="Asha Menon" autoComplete="name" />
        <TextInput label="Email address" type="email" required value={form.email} onChange={set('email')} error={errors.email} placeholder="you@example.com" autoComplete="email" />
        <TextInput label="Phone (optional)" type="tel" value={form.phone} onChange={set('phone')} error={errors.phone} placeholder="+1 (415) 555-0100" autoComplete="tel" />

        <div>
          <label htmlFor="signup-password" className="label">Password <span className="text-red-500">*</span></label>
          <div className="relative">
            <input
              id="signup-password"
              type={show ? 'text' : 'password'}
              value={form.password}
              onChange={set('password')}
              className={`input pr-11 ${errors.password ? 'input-error' : ''}`}
              placeholder="At least 8 characters"
              autoComplete="new-password"
            />
            <button type="button" onClick={() => setShow((v) => !v)} className="absolute right-1 top-1/2 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-lg text-slate-400 hover:bg-slate-100" aria-label={show ? 'Hide password' : 'Show password'}>
              {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
          <div className="mt-2 flex gap-1" aria-hidden="true">
            {[1, 2, 3, 4].map((i) => (
              <span key={i} className={`h-1 flex-1 rounded-full ${strength >= i ? (strength <= 2 ? 'bg-amber-400' : 'bg-emerald-500') : 'bg-slate-200'}`} />
            ))}
          </div>
          <p className="mt-1 text-xs text-slate-500">
            {form.password ? (strength <= 2 ? 'Add capitals, numbers or symbols to make it stronger.' : 'Good password strength.') : 'Use 8 or more characters. Mix letters and numbers.'}
          </p>
          {errors.password && <p className="field-error">{errors.password}</p>}
        </div>

        <TextInput label="Confirm password" type="password" required value={form.confirm} onChange={set('confirm')} error={errors.confirm} placeholder="Repeat your password" autoComplete="new-password" />

        <label className="flex items-start gap-2.5 text-xs leading-relaxed text-slate-600">
          <input type="checkbox" required className="mt-0.5 h-4 w-4 rounded border-slate-300 accent-brand-800" />
          <span>I agree to the institute’s admission terms and privacy policy.</span>
        </label>

        <button type="submit" disabled={busy} className="btn btn-primary w-full">
          {busy ? 'Creating account…' : 'Create account'} <ArrowRight className="h-4 w-4" />
        </button>
        <p className="flex items-center justify-center gap-1.5 text-[11px] text-slate-500">
          <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" /> Your password is stored as a secure hash.
        </p>
      </form>
    </AuthShell>
  );
}
