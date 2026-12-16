import { useEffect, useState } from 'react';
import { Save } from 'lucide-react';
import { api } from '../../lib/api.js';
import { AdminHeader } from '../../components/admin/AdminLayout.jsx';
import { Alert, PageLoader, TextArea, TextInput } from '../../components/ui.jsx';

export default function AdminSettings() {
  const [form, setForm] = useState(null);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api.get('/admin/settings').then((res) => setForm(res.settings)).catch((err) => setError(err.message));
  }, []);

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));
  const setSocial = (key) => (e) => setForm((f) => ({ ...f, social: { ...f.social, [key]: e.target.value } }));

  const save = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      const res = await api.put('/admin/settings', form);
      setForm(res.settings);
      setNotice('Site settings saved. Public pages update immediately.');
      setTimeout(() => setNotice(''), 4000);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  if (!form) return <PageLoader label="Loading settings…" />;

  return (
    <div>
      <AdminHeader title="Site settings" description="Institute name, contact details, working hours and social links." />

      {notice && <Alert tone="success" className="mb-4">{notice}</Alert>}
      {error && <Alert tone="error" className="mb-4">{error}</Alert>}

      <form onSubmit={save} className="grid gap-5 xl:grid-cols-[1.4fr_1fr]">
        <div className="card p-5 sm:p-6">
          <h2 className="text-base font-bold">Institute identity</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <TextInput label="Site name" value={form.siteName || ''} onChange={set('siteName')} required />
            <TextInput label="Short name" value={form.shortName || ''} onChange={set('shortName')} />
            <TextInput label="Tagline" value={form.tagline || ''} onChange={set('tagline')} className="sm:col-span-2" />
            <TextInput label="Logo URL" value={form.logo || ''} onChange={set('logo')} className="sm:col-span-2" hint="Leave empty to use the built-in wordmark." />
          </div>

          <h2 className="mt-6 text-base font-bold">Contact information</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <TextInput label="Public email" type="email" value={form.email || ''} onChange={set('email')} />
            <TextInput label="Admissions email" type="email" value={form.admissionsEmail || ''} onChange={set('admissionsEmail')} />
            <TextInput label="Phone" value={form.phone || ''} onChange={set('phone')} />
            <TextInput label="Working hours" value={form.hours || ''} onChange={set('hours')} />
            <TextArea label="Address" rows={2} value={form.address || ''} onChange={set('address')} className="sm:col-span-2" />
            <TextInput label="Google Maps search query" value={form.mapQuery || ''} onChange={set('mapQuery')} className="sm:col-span-2" hint="Used by the embedded map on the contact page." />
          </div>

          <h2 className="mt-6 text-base font-bold">Social links</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            {['facebook', 'instagram', 'linkedin', 'youtube', 'x'].map((network) => (
              <TextInput key={network} label={network.charAt(0).toUpperCase() + network.slice(1)} value={form.social?.[network] || ''} onChange={setSocial(network)} placeholder={`https://${network}.com/nova`} />
            ))}
          </div>

          <div className="mt-6 flex justify-end">
            <button type="submit" disabled={busy} className="btn btn-primary"><Save className="h-4 w-4" /> {busy ? 'Saving…' : 'Save settings'}</button>
          </div>
        </div>

        <div className="space-y-4">
          <div className="card p-5">
            <h2 className="text-base font-bold">Footer and admissions</h2>
            <div className="mt-3 space-y-4">
              <TextArea label="Footer note" rows={3} value={form.footerNote || ''} onChange={set('footerNote')} />
              <label className="flex cursor-pointer items-start gap-2.5 rounded-xl border border-slate-200 bg-slate-50 p-3.5">
                <input type="checkbox" checked={Boolean(form.admissionsOpen)} onChange={(e) => setForm((f) => ({ ...f, admissionsOpen: e.target.checked }))} className="mt-0.5 h-4 w-4 accent-brand-800" />
                <span className="text-sm text-slate-700">Admissions are open. This shows the admissions banner on the site.</span>
              </label>
            </div>
          </div>

          <div className="rounded-2xl bg-brand-900 p-5 text-white">
            <h2 className="text-sm font-bold">Preview</h2>
            <p className="mt-2 font-display text-lg font-bold">{form.siteName}</p>
            <p className="text-xs text-brand-200">{form.tagline}</p>
            <div className="mt-3 space-y-1.5 border-t border-white/15 pt-3 text-xs text-brand-100/85">
              <p>{form.phone}</p>
              <p>{form.email}</p>
              <p>{form.address}</p>
              <p>{form.hours}</p>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-4 text-xs leading-relaxed text-slate-600">
            <p className="font-bold text-ink">Security note</p>
            <p className="mt-1">Change the demo administrator password from Users &amp; roles after your first login. Set the JWT_SECRET environment variable in production.</p>
          </div>
        </div>
      </form>
    </div>
  );
}
