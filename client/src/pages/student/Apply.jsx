import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  ClipboardCheck,
  FileText,
  GraduationCap,
  ImagePlus,
  Info,
  Mail,
  ShieldCheck,
  Upload,
  X,
} from 'lucide-react';
import { api } from '../../lib/api.js';
import { Alert, Badge, PageLoader, Progress, Select, TextArea, TextInput, cx } from '../../components/ui.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { batchOptions, money, qualificationOptions } from '../../lib/format.js';

const steps = [
  { title: 'Personal details', hint: 'Who you are and how we reach you' },
  { title: 'Education & course', hint: 'Your background and programme choice' },
  { title: 'Documents & review', hint: 'Uploads, declaration and submit' },
];

const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function validateField(key, value) {
  switch (key) {
    case 'fullName':
      return String(value).trim().length < 3 ? 'Enter your full name.' : '';
    case 'dob': {
      if (!value) return 'Select your date of birth.';
      const age = (Date.now() - new Date(value).getTime()) / (365.25 * 24 * 3600 * 1000);
      if (Number.isNaN(age) || age < 15) return 'You must be at least 15 years old.';
      if (age > 100) return 'Check the date of birth.';
      return '';
    }
    case 'gender':
      return !value ? 'Select a gender.' : '';
    case 'phone':
      return String(value).replace(/\D/g, '').length < 7 ? 'Enter a valid phone number.' : '';
    case 'email':
      return emailRe.test(value) ? '' : 'Enter a valid email address.';
    case 'address':
      return String(value).trim().length < 10 ? 'Enter your full address.' : '';
    case 'eduQualification':
      return !value ? 'Select your highest qualification.' : '';
    case 'institution':
      return String(value).trim().length < 2 ? 'Enter your institution name.' : '';
    case 'courseId':
      return !value ? 'Choose a course.' : '';
    case 'batch':
      return !value ? 'Choose a preferred batch.' : '';
    case 'mode':
      return !value ? 'Choose a study mode.' : '';
    default:
      return '';
  }
}

export default function Apply() {
  const [params] = useSearchParams();
  const { user } = useAuth();
  const [dashboard, setDashboard] = useState(null);
  const [loadError, setLoadError] = useState('');
  const [step, setStep] = useState(0);
  const [form, setForm] = useState({
    fullName: user?.name || '',
    dob: user?.dob || '',
    gender: user?.gender || '',
    phone: user?.phone || '',
    email: user?.email || '',
    address: user?.address || '',
    eduQualification: user?.eduQualification || '',
    institution: user?.institution || '',
    courseId: params.get('course') || '',
    batch: '',
    mode: '',
  });
  const [errors, setErrors] = useState({});
  const [photo, setPhoto] = useState(null);
  const [document, setDocument] = useState(null);
  const [photoPreview, setPhotoPreview] = useState('');
  const [declaration, setDeclaration] = useState(false);
  const [busy, setBusy] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [result, setResult] = useState(null);
  const photoRef = useRef(null);
  const docRef = useRef(null);

  useEffect(() => {
    api
      .get('/student/dashboard')
      .then((data) => {
        setDashboard(data);
        setForm((current) => ({
          ...current,
          fullName: current.fullName || data.profile.name || '',
          dob: current.dob || data.profile.dob || '',
          gender: current.gender || data.profile.gender || '',
          phone: current.phone || data.profile.phone || '',
          email: current.email || data.profile.email || '',
          address: current.address || data.profile.address || '',
          eduQualification: current.eduQualification || data.profile.eduQualification || '',
          institution: current.institution || data.profile.institution || '',
          courseId: current.courseId || data.availableCourses[0]?.id || '',
        }));
      })
      .catch((err) => setLoadError(err.message));
  }, []);

  const courses = dashboard?.availableCourses || [];
  const selectedCourse = useMemo(() => courses.find((c) => c.id === form.courseId), [courses, form.courseId]);

  const setField = (key, value) => {
    setForm((current) => ({ ...current, [key]: value }));
    setErrors((current) => ({ ...current, [key]: undefined }));
    setSubmitError('');
  };

  const blur = (key) => setErrors((current) => ({ ...current, [key]: validateField(key, form[key]) }));

  const validateStep = (index) => {
    const keys = index === 0
      ? ['fullName', 'dob', 'gender', 'phone', 'email', 'address']
      : index === 1
        ? ['eduQualification', 'institution', 'courseId', 'batch', 'mode']
        : [];
    const next = {};
    keys.forEach((key) => {
      const message = validateField(key, form[key]);
      if (message) next[key] = message;
    });
    if (index === 2 && !declaration) next.declaration = 'Please accept the declaration before you submit.';
    setErrors((current) => ({ ...current, ...next }));
    return Object.keys(next).length === 0;
  };

  const nextStep = () => {
    if (!validateStep(step)) return;
    setStep((s) => Math.min(2, s + 1));
    window.scrollTo({ top: 180, behavior: 'smooth' });
  };

  const prevStep = () => {
    setStep((s) => Math.max(0, s - 1));
    window.scrollTo({ top: 180, behavior: 'smooth' });
  };

  const pickPhoto = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!/^image\//.test(file.type)) {
      setErrors((c) => ({ ...c, photo: 'Choose a JPG, PNG or WebP image.' }));
      return;
    }
    if (file.size > 8 * 1024 * 1024) {
      setErrors((c) => ({ ...c, photo: 'The photo must be smaller than 8 MB.' }));
      return;
    }
    setErrors((c) => ({ ...c, photo: undefined }));
    setPhoto(file);
    setPhotoPreview(URL.createObjectURL(file));
  };

  const pickDoc = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!/\.(pdf|jpg|jpeg|png|webp)$/i.test(file.name)) {
      setErrors((c) => ({ ...c, document: 'Upload a PDF or an image file.' }));
      return;
    }
    if (file.size > 8 * 1024 * 1024) {
      setErrors((c) => ({ ...c, document: 'The document must be smaller than 8 MB.' }));
      return;
    }
    setErrors((c) => ({ ...c, document: undefined }));
    setDocument(file);
  };

  const submit = async () => {
    if (!validateStep(0) || !validateStep(1) || !validateStep(2)) {
      setSubmitError('Some details need attention. Check the highlighted fields.');
      return;
    }
    setBusy(true);
    setSubmitError('');
    const body = new FormData();
    Object.entries(form).forEach(([key, value]) => body.append(key, value));
    body.append('declaration', 'true');
    if (photo) body.append('photo', photo);
    if (document) body.append('document', document);
    try {
      const data = await api.upload('/student/applications', body);
      setResult(data.application);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      setSubmitError(err.message);
      if (err.errors) setErrors(err.errors);
    } finally {
      setBusy(false);
    }
  };

  if (loadError) return <div className="container-x py-20 text-center"><h1 className="text-xl font-bold">Application form could not load</h1><p className="mt-2 text-sm text-slate-500">{loadError}</p></div>;
  if (!dashboard) return <PageLoader label="Preparing your application…" />;

  if (result) {
    return (
      <section className="container-x py-14 sm:py-20">
        <div className="mx-auto max-w-2xl">
          <div className="card overflow-hidden text-center">
            <div className="bg-emerald-600 px-6 py-9 text-white">
              <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-white/15"><CheckCircle2 className="h-9 w-9" /></span>
              <h1 className="mt-4 text-2xl font-extrabold text-white sm:text-3xl">Application submitted</h1>
              <p className="mt-2 text-sm text-emerald-50">We will review it within two working days.</p>
            </div>
            <div className="p-6 text-left sm:p-8">
              <div className="rounded-xl border border-dashed border-emerald-300 bg-emerald-50 p-4 text-center">
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-emerald-700">Your application ID</p>
                <p className="mt-1 font-display text-2xl font-extrabold tracking-wide text-emerald-900">{result.applicationId}</p>
              </div>
              <dl className="mt-5 space-y-2.5 text-sm">
                <div className="flex justify-between gap-3"><dt className="text-slate-500">Applicant</dt><dd className="font-semibold text-ink">{result.fullName}</dd></div>
                <div className="flex justify-between gap-3"><dt className="text-slate-500">Course</dt><dd className="text-right font-semibold text-ink">{selectedCourse?.title || 'Selected course'}</dd></div>
                <div className="flex justify-between gap-3"><dt className="text-slate-500">Batch</dt><dd className="font-semibold text-ink">{result.batch}</dd></div>
                <div className="flex justify-between gap-3"><dt className="text-slate-500">Mode</dt><dd className="font-semibold text-ink">{result.mode}</dd></div>
                <div className="flex justify-between gap-3"><dt className="text-slate-500">Status</dt><dd><Badge tone="warning">Pending review</Badge></dd></div>
              </dl>
              <Alert tone="success" className="mt-5">
                <p className="font-semibold">Confirmation email recorded</p>
                <p className="mt-1 text-xs">A confirmation was sent to {result.email}. No mail server is connected in this demo, so you can read it in server/data/mail.log.</p>
              </Alert>
              <div className="mt-6 flex flex-col gap-2 sm:flex-row">
                <Link to="/dashboard" className="btn btn-primary flex-1">Go to my dashboard</Link>
                <Link to="/courses" className="btn btn-outline flex-1">Browse more courses</Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    );
  }

  const progress = ((step + (step === 2 && declaration ? 1 : 0)) / 3) * 100;

  return (
    <>
      <section className="border-b border-slate-200 bg-white">
        <div className="container-x py-8 sm:py-10">
          <Link to="/courses" className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-brand-800">
            <ArrowLeft className="h-3.5 w-3.5" /> Back to courses
          </Link>
          <div className="mt-3 flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="eyebrow">Admissions · 2027 intake</p>
              <h1 className="mt-2 text-2xl font-extrabold sm:text-3xl">Course application form</h1>
              <p className="mt-1.5 text-sm text-slate-500">Step {step + 1} of 3 · {steps[step].hint}</p>
            </div>
            <Badge tone="success"><ShieldCheck className="h-3.5 w-3.5" /> Secure form</Badge>
          </div>
        </div>
      </section>

      <section className="container-x py-8">
        <div className="grid gap-8 lg:grid-cols-[1fr_320px]">
          <div>
            {/* stepper */}
            <ol className="mb-6 grid grid-cols-3 gap-2 sm:gap-3">
              {steps.map((item, i) => {
                const done = i < step;
                const active = i === step;
                return (
                  <li key={item.title}>
                    <button
                      type="button"
                      onClick={() => i < step && setStep(i)}
                      className={cx('w-full text-left', i < step ? 'cursor-pointer' : 'cursor-default')}
                      aria-current={active ? 'step' : undefined}
                    >
                      <div className={cx('mb-2 h-1.5 rounded-full transition', done || active ? 'bg-brand-800' : 'bg-slate-200')} />
                      <div className="flex items-start gap-2">
                        <span className={cx('grid h-6 w-6 shrink-0 place-items-center rounded-full text-[11px] font-bold', done ? 'bg-emerald-500 text-white' : active ? 'bg-brand-900 text-white' : 'bg-slate-200 text-slate-500')}>
                          {done ? <Check className="h-3.5 w-3.5" /> : i + 1}
                        </span>
                        <span className={cx('hidden text-xs font-semibold leading-tight sm:block', active ? 'text-ink' : 'text-slate-500')}>{item.title}</span>
                      </div>
                    </button>
                  </li>
                );
              })}
            </ol>
            <Progress value={progress} className="mb-6 sm:hidden" />

            <div className="card p-5 sm:p-7">
              {submitError && <Alert tone="error" className="mb-5">{submitError}</Alert>}

              {step === 0 && (
                <div className="animate-fadeIn">
                  <h2 className="text-lg font-bold">Personal details</h2>
                  <p className="mt-1 text-xs text-slate-500">We filled these from your profile. Change anything that is not correct.</p>
                  <div className="mt-5 grid gap-4 sm:grid-cols-2">
                    <TextInput label="Full name" required value={form.fullName} onChange={(e) => setField('fullName', e.target.value)} onBlur={() => blur('fullName')} error={errors.fullName} placeholder="Your full name" autoComplete="name" className="sm:col-span-2" />
                    <TextInput label="Date of birth" type="date" required value={form.dob} onChange={(e) => setField('dob', e.target.value)} onBlur={() => blur('dob')} error={errors.dob} />
                    <Select label="Gender" required value={form.gender} onChange={(e) => setField('gender', e.target.value)} onBlur={() => blur('gender')} error={errors.gender}>
                      <option value="">Select gender</option>
                      <option>Female</option><option>Male</option><option>Other</option>
                    </Select>
                    <TextInput label="Phone number" type="tel" required value={form.phone} onChange={(e) => setField('phone', e.target.value)} onBlur={() => blur('phone')} error={errors.phone} placeholder="+1 (415) 555-0100" autoComplete="tel" />
                    <TextInput label="Email address" type="email" required value={form.email} onChange={(e) => setField('email', e.target.value)} onBlur={() => blur('email')} error={errors.email} placeholder="you@example.com" autoComplete="email" />
                    <TextArea label="Full address" required value={form.address} onChange={(e) => setField('address', e.target.value)} onBlur={() => blur('address')} error={errors.address} rows={3} className="sm:col-span-2" placeholder="Street, city, postcode" />
                  </div>
                </div>
              )}

              {step === 1 && (
                <div className="animate-fadeIn">
                  <h2 className="text-lg font-bold">Education and course choice</h2>
                  <p className="mt-1 text-xs text-slate-500">Tell us about your background and the programme you want.</p>
                  <div className="mt-5 grid gap-4 sm:grid-cols-2">
                    <Select label="Highest qualification" name="eduQualification" required value={form.eduQualification} onChange={(e) => setField('eduQualification', e.target.value)} onBlur={() => blur('eduQualification')} error={errors.eduQualification}>
                      <option value="">Select qualification</option>
                      {qualificationOptions.map((q) => <option key={q} value={q}>{q}</option>)}
                    </Select>
                    <TextInput label="Institution" required value={form.institution} onChange={(e) => setField('institution', e.target.value)} onBlur={() => blur('institution')} error={errors.institution} placeholder="School or college name" />
                    <Select label="Course" name="courseId" required value={form.courseId} onChange={(e) => setField('courseId', e.target.value)} onBlur={() => blur('courseId')} error={errors.courseId} className="sm:col-span-2">
                      <option value="">Choose a course</option>
                      {courses.map((c) => <option key={c.id} value={c.id}>{c.title} — {money(c.fees)}</option>)}
                    </Select>
                    <Select label="Preferred batch" name="batch" required value={form.batch} onChange={(e) => setField('batch', e.target.value)} onBlur={() => blur('batch')} error={errors.batch}>
                      <option value="">Choose a batch</option>
                      {batchOptions.map((b) => <option key={b} value={b}>{b}</option>)}
                    </Select>
                    <Select label="Preferred mode" name="mode" required value={form.mode} onChange={(e) => setField('mode', e.target.value)} onBlur={() => blur('mode')} error={errors.mode}>
                      <option value="">Choose a mode</option>
                      <option>Online</option><option>Offline</option><option>Hybrid</option>
                    </Select>
                  </div>
                  {selectedCourse && (
                    <div className="mt-4 flex items-start gap-3 rounded-xl border border-brand-100 bg-brand-50 p-4">
                      <Info className="mt-0.5 h-4 w-4 shrink-0 text-brand-700" />
                      <div className="text-xs text-slate-600">
                        <p className="font-bold text-brand-950">{selectedCourse.title}</p>
                        <p className="mt-0.5">Duration {selectedCourse.duration} · Fee {money(selectedCourse.fees)} · Instalments available</p>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {step === 2 && (
                <div className="animate-fadeIn">
                  <h2 className="text-lg font-bold">Documents and declaration</h2>
                  <p className="mt-1 text-xs text-slate-500">Upload a clear photo and your latest transcript or ID. PDF or image, up to 8 MB each.</p>

                  <div className="mt-5 grid gap-4 sm:grid-cols-2">
                    <div>
                      <p className="label">Passport-size photo</p>
                      <input ref={photoRef} type="file" accept="image/*" onChange={pickPhoto} className="sr-only" id="photo-upload" />
                      {photoPreview ? (
                        <div className="relative overflow-hidden rounded-xl border border-slate-200">
                          <img src={photoPreview} alt="Selected application photo" className="h-40 w-full object-cover" />
                          <button type="button" onClick={() => { setPhoto(null); setPhotoPreview(''); }} className="absolute right-2 top-2 grid h-8 w-8 place-items-center rounded-full bg-white/90 text-red-600 shadow" aria-label="Remove photo">
                            <X className="h-4 w-4" />
                          </button>
                          <p className="truncate px-3 py-2 text-[11px] text-slate-500">{photo.name}</p>
                        </div>
                      ) : (
                        <button type="button" onClick={() => photoRef.current?.click()} className="flex h-40 w-full flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-slate-300 text-slate-500 transition hover:border-brand-400 hover:bg-brand-50/40">
                          <ImagePlus className="h-6 w-6" />
                          <span className="text-xs font-semibold">Upload photo</span>
                          <span className="text-[10px]">JPG, PNG or WebP</span>
                        </button>
                      )}
                      {errors.photo && <p className="field-error">{errors.photo}</p>}
                    </div>

                    <div>
                      <p className="label">Document (transcript or ID)</p>
                      <input ref={docRef} type="file" accept=".pdf,.jpg,.jpeg,.png,.webp" onChange={pickDoc} className="sr-only" id="document-upload" />
                      {document ? (
                        <div className="flex h-40 flex-col items-center justify-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3 text-center">
                          <FileText className="h-8 w-8 text-emerald-600" />
                          <p className="w-full truncate text-xs font-semibold text-emerald-900">{document.name}</p>
                          <p className="text-[10px] text-emerald-700">{(document.size / 1024 / 1024).toFixed(2)} MB</p>
                          <button type="button" onClick={() => setDocument(null)} className="btn btn-outline btn-sm">Replace</button>
                        </div>
                      ) : (
                        <button type="button" onClick={() => docRef.current?.click()} className="flex h-40 w-full flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-slate-300 text-slate-500 transition hover:border-brand-400 hover:bg-brand-50/40">
                          <Upload className="h-6 w-6" />
                          <span className="text-xs font-semibold">Upload document</span>
                          <span className="text-[10px]">PDF, JPG or PNG</span>
                        </button>
                      )}
                      {errors.document && <p className="field-error">{errors.document}</p>}
                    </div>
                  </div>

                  <div className="mt-6 rounded-xl border border-slate-200 bg-slate-50 p-4">
                    <h3 className="flex items-center gap-2 text-sm font-bold"><ClipboardCheck className="h-4 w-4 text-brand-700" /> Review your application</h3>
                    <dl className="mt-3 grid gap-x-6 gap-y-2 text-xs sm:grid-cols-2">
                      <div className="flex justify-between gap-2"><dt className="text-slate-500">Name</dt><dd className="font-medium text-ink">{form.fullName}</dd></div>
                      <div className="flex justify-between gap-2"><dt className="text-slate-500">Email</dt><dd className="truncate font-medium text-ink">{form.email}</dd></div>
                      <div className="flex justify-between gap-2"><dt className="text-slate-500">Phone</dt><dd className="font-medium text-ink">{form.phone}</dd></div>
                      <div className="flex justify-between gap-2"><dt className="text-slate-500">Gender</dt><dd className="font-medium text-ink">{form.gender}</dd></div>
                      <div className="flex justify-between gap-2 sm:col-span-2"><dt className="text-slate-500">Address</dt><dd className="max-w-[70%] text-right font-medium text-ink">{form.address}</dd></div>
                      <div className="flex justify-between gap-2"><dt className="text-slate-500">Qualification</dt><dd className="text-right font-medium text-ink">{form.eduQualification}</dd></div>
                      <div className="flex justify-between gap-2"><dt className="text-slate-500">Institution</dt><dd className="truncate font-medium text-ink">{form.institution}</dd></div>
                      <div className="flex justify-between gap-2"><dt className="text-slate-500">Course</dt><dd className="text-right font-medium text-ink">{selectedCourse?.title || '—'}</dd></div>
                      <div className="flex justify-between gap-2"><dt className="text-slate-500">Batch / mode</dt><dd className="text-right font-medium text-ink">{form.batch} · {form.mode}</dd></div>
                    </dl>
                  </div>

                  <label className={cx('mt-5 flex cursor-pointer items-start gap-3 rounded-xl border p-4', errors.declaration ? 'border-red-300 bg-red-50/50' : 'border-slate-200 bg-white')}>
                    <input type="checkbox" checked={declaration} onChange={(e) => { setDeclaration(e.target.checked); setErrors((c) => ({ ...c, declaration: undefined })); }} className="mt-0.5 h-4 w-4 shrink-0 rounded border-slate-300 accent-brand-800" />
                    <span className="text-xs leading-relaxed text-slate-600">
                      <span className="font-bold text-ink">Declaration:</span> I confirm that the information in this form is true and complete. I understand that false information may lead to the cancellation of my admission.
                    </span>
                  </label>
                  {errors.declaration && <p className="field-error">{errors.declaration}</p>}
                  {errors.courseId && <p className="field-error">Course: {errors.courseId}</p>}
                </div>
              )}

              <div className="mt-7 flex items-center justify-between gap-3 border-t border-slate-100 pt-5">
                <button type="button" onClick={prevStep} disabled={step === 0} className="btn btn-ghost">
                  <ArrowLeft className="h-4 w-4" /> Back
                </button>
                {step < 2 ? (
                  <button type="button" onClick={nextStep} className="btn btn-primary">
                    Continue <ArrowRight className="h-4 w-4" />
                  </button>
                ) : (
                  <button type="button" onClick={submit} disabled={busy} className="btn btn-accent">
                    {busy ? 'Submitting…' : 'Submit application'} <CheckCircle2 className="h-4 w-4" />
                  </button>
                )}
              </div>
            </div>
          </div>

          <aside className="space-y-4">
            <div className="card p-5">
              <h2 className="flex items-center gap-2 text-sm font-bold"><GraduationCap className="h-4 w-4 text-brand-700" /> Application summary</h2>
              <dl className="mt-3 space-y-2.5 text-xs">
                <div className="flex justify-between gap-2"><dt className="text-slate-500">Applicant</dt><dd className="max-w-[60%] truncate text-right font-semibold text-ink">{form.fullName || '—'}</dd></div>
                <div className="flex justify-between gap-2"><dt className="text-slate-500">Course</dt><dd className="max-w-[60%] text-right font-semibold text-ink">{selectedCourse?.title || 'Not chosen'}</dd></div>
                <div className="flex justify-between gap-2"><dt className="text-slate-500">Fee</dt><dd className="font-semibold text-ink">{selectedCourse ? money(selectedCourse.fees) : '—'}</dd></div>
                <div className="flex justify-between gap-2"><dt className="text-slate-500">Mode</dt><dd className="font-semibold text-ink">{form.mode || '—'}</dd></div>
                <div className="flex justify-between gap-2"><dt className="text-slate-500">Batch</dt><dd className="font-semibold text-ink">{form.batch || '—'}</dd></div>
              </dl>
            </div>

            <div className="rounded-2xl bg-brand-900 p-5 text-white">
              <h3 className="flex items-center gap-2 text-sm font-bold"><Mail className="h-4 w-4 text-accent-300" /> What happens next?</h3>
              <ol className="mt-3 space-y-2.5 text-xs text-brand-100/85">
                <li>1. You receive an application ID and confirmation email.</li>
                <li>2. Admissions checks your documents (2 working days).</li>
                <li>3. Track the status in your dashboard.</li>
                <li>4. If approved, pay the fee to reserve your seat.</li>
              </ol>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-4 text-[11px] leading-relaxed text-slate-500">
              <p className="flex items-center gap-1.5 font-bold text-ink"><ShieldCheck className="h-3.5 w-3.5 text-emerald-600" /> Your data is safe</p>
              <p className="mt-1.5">Documents are stored on the institute server and are only visible to the admissions team.</p>
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}
