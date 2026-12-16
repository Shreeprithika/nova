import { useEffect, useState } from 'react';
import { Clock, Mail, MapPin, Phone, Send } from 'lucide-react';
import { api } from '../lib/api.js';
import { Alert, Field, PageLoader, TextArea, TextInput } from '../components/ui.jsx';

const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export default function Contact() {
  const [settings, setSettings] = useState(null);
  const [form, setForm] = useState({ name: '', email: '', phone: '', subject: '', message: '' });
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState('idle');
  const [serverError, setServerError] = useState('');
  const [sent, setSent] = useState(false);

  useEffect(() => {
    api.get('/settings').then(setSettings).catch(() => setSettings({}));
  }, []);

  const set = (key) => (e) => {
    setForm((f) => ({ ...f, [key]: e.target.value }));
    setErrors((prev) => ({ ...prev, [key]: undefined }));
  };

  const validate = () => {
    const next = {};
    if (form.name.trim().length < 3) next.name = 'Enter your full name.';
    if (!emailRe.test(form.email)) next.email = 'Enter a valid email address.';
    if (form.phone && form.phone.replace(/\D/g, '').length < 7) next.phone = 'Enter a valid phone number, or leave it empty.';
    if (form.subject.trim().length < 3) next.subject = 'Add a short subject.';
    if (form.message.trim().length < 10) next.message = 'Write at least 10 characters.';
    return next;
  };

  const submit = async (e) => {
    e.preventDefault();
    const next = validate();
    setErrors(next);
    if (Object.keys(next).length) return;
    setStatus('sending');
    setServerError('');
    try {
      await api.post('/contact', form);
      setStatus('sent');
      setSent(true);
      setForm({ name: '', email: '', phone: '', subject: '', message: '' });
    } catch (err) {
      setStatus('error');
      setServerError(err.message);
      if (err.errors) setErrors(err.errors);
    }
  };

  if (!settings) return <PageLoader label="Loading contact details…" />;

  const mapSrc = `https://www.google.com/maps?q=${encodeURIComponent(settings.mapQuery || settings.address || 'San Francisco')}&output=embed`;

  return (
    <>
      <section className="border-b border-slate-200 bg-white">
        <div className="container-x py-10 sm:py-14">
          <p className="eyebrow">Get in touch</p>
          <h1 className="mt-3 text-3xl font-extrabold sm:text-4xl">Contact us</h1>
          <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-slate-600">
            Questions about admissions, fees or campus visits? Send a message. Our team replies within two working days.
          </p>
        </div>
      </section>

      <section className="section pt-8">
        <div className="container-x grid gap-8 lg:grid-cols-[1.1fr_0.9fr]">
          <div className="card p-5 sm:p-7">
            <h2 className="text-xl font-bold">Send a message</h2>
            <p className="mt-1 text-sm text-slate-500">Fields marked with * are required.</p>

            {sent && (
              <Alert tone="success" className="mt-5">
                Your message was sent. A copy has been recorded for our admissions team, and we will reply by email.
              </Alert>
            )}
            {status === 'error' && <Alert tone="error" className="mt-5">{serverError}</Alert>}

            <form onSubmit={submit} noValidate className="mt-5 grid gap-4 sm:grid-cols-2">
              <TextInput label="Full name" required value={form.name} onChange={set('name')} error={errors.name} placeholder="Your name" autoComplete="name" />
              <TextInput label="Email" type="email" required value={form.email} onChange={set('email')} error={errors.email} placeholder="you@example.com" autoComplete="email" />
              <TextInput label="Phone (optional)" type="tel" value={form.phone} onChange={set('phone')} error={errors.phone} placeholder="+1 (415) 555-0100" autoComplete="tel" />
              <TextInput label="Subject" required value={form.subject} onChange={set('subject')} error={errors.subject} placeholder="Admissions, campus visit…" />
              <Field label="Message" required error={errors.message} className="sm:col-span-2" htmlFor="contact-message">
                <textarea id="contact-message" rows={5} value={form.message} onChange={set('message')} className={`input ${errors.message ? 'input-error' : ''}`} placeholder="Tell us what you need help with." />
              </Field>
              <div className="sm:col-span-2">
                <button type="submit" disabled={status === 'sending'} className="btn btn-primary w-full sm:w-auto">
                  <Send className="h-4 w-4" /> {status === 'sending' ? 'Sending…' : 'Send message'}
                </button>
                <p className="mt-2 text-xs text-slate-500">We use your details only to answer this enquiry.</p>
              </div>
            </form>
          </div>

          <div className="space-y-4">
            <div className="card p-5 sm:p-6">
              <h2 className="text-base font-bold">Visit us</h2>
              <ul className="mt-4 space-y-4 text-sm">
                <li className="flex gap-3">
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-brand-50 text-brand-800"><MapPin className="h-4 w-4" /></span>
                  <div><p className="font-semibold text-ink">Campus address</p><p className="text-slate-600">{settings.address}</p></div>
                </li>
                <li className="flex gap-3">
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-brand-50 text-brand-800"><Phone className="h-4 w-4" /></span>
                  <div><p className="font-semibold text-ink">Phone</p><a href={`tel:${(settings.phone || '').replace(/\s/g, '')}`} className="text-slate-600 hover:text-brand-800">{settings.phone}</a></div>
                </li>
                <li className="flex gap-3">
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-brand-50 text-brand-800"><Mail className="h-4 w-4" /></span>
                  <div>
                    <p className="font-semibold text-ink">Email</p>
                    <a href={`mailto:${settings.email}`} className="block text-slate-600 hover:text-brand-800">{settings.email}</a>
                    <a href={`mailto:${settings.admissionsEmail}`} className="block text-slate-600 hover:text-brand-800">{settings.admissionsEmail}</a>
                  </div>
                </li>
                <li className="flex gap-3">
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-brand-50 text-brand-800"><Clock className="h-4 w-4" /></span>
                  <div><p className="font-semibold text-ink">Working hours</p><p className="text-slate-600">{settings.hours}</p></div>
                </li>
              </ul>
            </div>

            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-soft">
              <iframe
                title="Map showing the Nova Institute campus"
                src={mapSrc}
                width="100%"
                height="300"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="block h-[300px] w-full border-0"
              />
            </div>

            <div className="rounded-2xl bg-brand-900 p-5 text-white">
              <h3 className="text-sm font-bold">Campus visits</h3>
              <p className="mt-1 text-xs leading-relaxed text-brand-100/80">Guided tours run every Wednesday at 3:00 PM. Email admissions to reserve a place.</p>
              <a href={`mailto:${settings.admissionsEmail}`} className="mt-3 inline-flex text-xs font-bold text-accent-300 hover:text-accent-200">Email admissions →</a>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
