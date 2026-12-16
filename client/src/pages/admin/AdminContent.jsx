import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Image as ImageIcon, LayoutList, Megaphone, MessageSquareQuote, Pencil, Save } from 'lucide-react';
import { api } from '../../lib/api.js';
import CrudPage from '../../components/admin/CrudPage.jsx';
import { AdminHeader } from '../../components/admin/AdminLayout.jsx';
import { Alert, Badge, PageLoader, SectionHeading, TextArea, TextInput, cx } from '../../components/ui.jsx';

const slideFields = [
  { name: 'eyebrow', label: 'Small label', placeholder: 'Admissions open for 2027' },
  { name: 'title', label: 'Headline', required: true, span: 2 },
  { name: 'tagline', label: 'Tagline', type: 'textarea', span: 2, rows: 3 },
  { name: 'image', label: 'Background image', type: 'image', span: 2, required: true },
  { name: 'primaryLabel', label: 'Primary button label', default: 'Explore Courses' },
  { name: 'primaryLink', label: 'Primary button link', default: '/courses' },
  { name: 'secondaryLabel', label: 'Secondary button label', default: 'Apply Now' },
  { name: 'secondaryLink', label: 'Secondary button link', default: '/apply' },
  { name: 'order', label: 'Order', type: 'number', default: 1 },
  { name: 'active', label: 'Show on home page', type: 'checkbox', default: true, checkboxLabel: 'Active' },
];

const announcementFields = [
  { name: 'title', label: 'Title', required: true, span: 2 },
  { name: 'body', label: 'Message', type: 'textarea', span: 2, rows: 3, required: true },
  { name: 'date', label: 'Date', type: 'date', default: new Date().toISOString().slice(0, 10) },
  { name: 'level', label: 'Type', type: 'select', options: ['info', 'important', 'event'], default: 'info' },
  { name: 'published', label: 'Published', type: 'checkbox', default: true, checkboxLabel: 'Show on the site' },
];

const testimonialFields = [
  { name: 'name', label: 'Student name', required: true },
  { name: 'role', label: 'Role / programme', placeholder: 'Data Science Student' },
  { name: 'quote', label: 'Quote', type: 'textarea', rows: 4, required: true, span: 2 },
  { name: 'rating', label: 'Rating (1–5)', type: 'number', min: 1, default: 5 },
  { name: 'avatar', label: 'Photo (optional)', type: 'image' },
];

const tabs = [
  { key: 'slides', label: 'Banner slides', icon: ImageIcon },
  { key: 'announcements', label: 'Announcements', icon: Megaphone },
  { key: 'testimonials', label: 'Testimonials', icon: MessageSquareQuote },
  { key: 'intro', label: 'Intro & highlights', icon: LayoutList },
];

export function AdminHome() {
  const [tab, setTab] = useState('slides');

  return (
    <div>
      <AdminHeader title="Home page management" description="Edit the banner, announcements, testimonials and the introduction text." />
      <div className="mb-5 flex gap-1 overflow-x-auto border-b border-slate-200">
        {tabs.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.key}
              type="button"
              onClick={() => setTab(item.key)}
              className={cx('inline-flex shrink-0 items-center gap-2 border-b-2 px-3.5 py-2.5 text-sm font-semibold', tab === item.key ? 'border-brand-800 text-brand-900' : 'border-transparent text-slate-500 hover:text-ink')}
            >
              <Icon className="h-4 w-4" /> {item.label}
            </button>
          );
        })}
      </div>

      {tab === 'slides' && (
        <CrudPage
          title="Banner slides"
          hideHeader
          endpoint="/admin/slides"
          collection="slides"
          searchKeys={['title']}
          addLabel="Add slide"
          columns={[
            { key: 'image', label: 'Image', render: (row) => <img src={row.image} alt="" className="h-10 w-16 rounded object-cover" /> },
            { key: 'title', label: 'Headline', render: (row) => <span className="block max-w-[240px] truncate font-medium">{row.title}</span> },
            { key: 'eyebrow', label: 'Label' },
            { key: 'order', label: 'Order' },
            { key: 'active', label: 'Visible', render: (row) => <Badge tone={row.active ? 'success' : 'neutral'}>{row.active ? 'Active' : 'Hidden'}</Badge> },
          ]}
          fields={slideFields}
          emptyText="No slides yet."
        />
      )}

      {tab === 'announcements' && (
        <CrudPage
          title="Announcements"
          hideHeader
          endpoint="/admin/announcements"
          collection="announcements"
          searchKeys={['title']}
          addLabel="New announcement"
          columns={[
            { key: 'title', label: 'Title', render: (row) => <span className="block max-w-[280px] truncate font-medium">{row.title}</span> },
            { key: 'date', label: 'Date' },
            { key: 'level', label: 'Type', render: (row) => <Badge tone={row.level === 'important' ? 'danger' : row.level === 'event' ? 'purple' : 'brand'}>{row.level}</Badge> },
            { key: 'published', label: 'Published', render: (row) => <Badge tone={row.published ? 'success' : 'neutral'}>{row.published ? 'Yes' : 'No'}</Badge> },
          ]}
          fields={announcementFields}
        />
      )}

      {tab === 'testimonials' && (
        <CrudPage
          title="Testimonials"
          hideHeader
          endpoint="/admin/testimonials"
          collection="testimonials"
          searchKeys={['name']}
          addLabel="Add testimonial"
          columns={[
            { key: 'name', label: 'Name', render: (row) => <span className="font-medium">{row.name}</span> },
            { key: 'role', label: 'Role' },
            { key: 'quote', label: 'Quote', render: (row) => <span className="block max-w-[320px] truncate text-slate-500">{row.quote}</span> },
            { key: 'rating', label: 'Rating' },
          ]}
          fields={testimonialFields}
        />
      )}

      {tab === 'intro' && <IntroEditor />}
    </div>
  );
}

function IntroEditor() {
  const [data, setData] = useState(null);
  const [form, setForm] = useState({ pointsText: '', highlightsText: '', whyText: '' });
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/admin/settings').then((res) => {
      setData(res);
      setForm({
        eyebrow: res.intro.eyebrow,
        title: res.intro.title,
        welcome: res.intro.welcome,
        mission: res.intro.mission,
        vision: res.intro.vision,
        pointsText: (res.intro.points || []).join('\n'),
        highlightsText: JSON.stringify(res.intro.highlights || [], null, 2),
        whyText: JSON.stringify(res.intro.whyChoose || [], null, 2),
      });
    }).catch((err) => setError(err.message));
  }, []);

  const save = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      const payload = {
        eyebrow: form.eyebrow,
        title: form.title,
        welcome: form.welcome,
        mission: form.mission,
        vision: form.vision,
        points: form.pointsText.split('\n').map((s) => s.trim()).filter(Boolean),
        highlights: JSON.parse(form.highlightsText || '[]'),
        whyChoose: JSON.parse(form.whyText || '[]'),
      };
      await api.put('/admin/intro', payload);
      setNotice('Home page text saved.');
      setTimeout(() => setNotice(''), 3500);
    } catch (err) {
      setError(err.message.includes('JSON') ? 'The highlights or benefits block is not valid JSON.' : err.message);
    } finally {
      setBusy(false);
    }
  };

  if (!data) return <PageLoader label="Loading home content…" />;

  return (
    <form onSubmit={save} className="grid gap-5 lg:grid-cols-[1.4fr_1fr]">
      <div className="card p-5">
        {notice && <Alert tone="success" className="mb-4">{notice}</Alert>}
        {error && <Alert tone="error" className="mb-4">{error}</Alert>}
        <h2 className="text-base font-bold">Introduction section</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <TextInput label="Small label" value={form.eyebrow || ''} onChange={(e) => setForm((f) => ({ ...f, eyebrow: e.target.value }))} />
          <TextInput label="Heading" value={form.title || ''} onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))} />
          <TextArea label="Welcome text" rows={4} className="sm:col-span-2" value={form.welcome || ''} onChange={(e) => setForm((f) => ({ ...f, welcome: e.target.value }))} />
          <TextArea label="Mission" rows={3} value={form.mission || ''} onChange={(e) => setForm((f) => ({ ...f, mission: e.target.value }))} />
          <TextArea label="Vision" rows={3} value={form.vision || ''} onChange={(e) => setForm((f) => ({ ...f, vision: e.target.value }))} />
          <TextArea label="Bullet points (one per line)" rows={4} className="sm:col-span-2" value={form.pointsText} onChange={(e) => setForm((f) => ({ ...f, pointsText: e.target.value }))} />
        </div>
        <div className="mt-5 flex justify-end">
          <button type="submit" disabled={busy} className="btn btn-primary"><Save className="h-4 w-4" /> {busy ? 'Saving…' : 'Save home text'}</button>
        </div>
      </div>

      <div className="space-y-5">
        <div className="card p-5">
          <h2 className="flex items-center gap-2 text-base font-bold"><Pencil className="h-4 w-4" /> Highlights (animated counters)</h2>
          <p className="mt-1 text-xs text-slate-500">JSON list with label, value and suffix. Values animate on scroll.</p>
          <textarea rows={9} value={form.highlightsText} onChange={(e) => setForm((f) => ({ ...f, highlightsText: e.target.value }))} className="input mt-3 font-mono text-xs" aria-label="Highlights JSON" />
        </div>
        <div className="card p-5">
          <h2 className="text-base font-bold">Why choose Nova</h2>
          <p className="mt-1 text-xs text-slate-500">Each item needs title, text and icon (Hammer, Users, UsersRound, Briefcase).</p>
          <textarea rows={11} value={form.whyText} onChange={(e) => setForm((f) => ({ ...f, whyText: e.target.value }))} className="input mt-3 font-mono text-xs" aria-label="Benefits JSON" />
        </div>
        <div className="rounded-xl bg-brand-50 p-4 text-xs text-slate-600">
          <p className="font-bold text-brand-900">Tip</p>
          <p className="mt-1">Keep counter values as numbers, without commas or symbols.</p>
          <Link to="/" className="mt-2 inline-flex font-semibold text-brand-800 hover:underline">Open the home page →</Link>
        </div>
      </div>
    </form>
  );
}

export function AdminAbout() {
  const [data, setData] = useState(null);
  const [form, setForm] = useState({ achievementsText: '', valuesText: '', accreditationsText: '', timelineText: '', statsText: '' });
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/admin/settings').then((res) => {
      setData(res);
      setForm({
        history: res.about.history,
        mission: res.about.mission,
        vision: res.about.vision,
        achievementsText: (res.about.achievements || []).join('\n'),
        valuesText: JSON.stringify(res.about.values || [], null, 2),
        accreditationsText: JSON.stringify(res.about.accreditations || [], null, 2),
        timelineText: JSON.stringify(res.about.timeline || [], null, 2),
        statsText: JSON.stringify(res.about.stats || [], null, 2),
      });
    }).catch((err) => setError(err.message));
  }, []);

  const save = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      await api.put('/admin/about', {
        history: form.history,
        mission: form.mission,
        vision: form.vision,
        achievements: form.achievementsText.split('\n').map((s) => s.trim()).filter(Boolean),
        values: JSON.parse(form.valuesText || '[]'),
        accreditations: JSON.parse(form.accreditationsText || '[]'),
        timeline: JSON.parse(form.timelineText || '[]'),
        stats: JSON.parse(form.statsText || '[]'),
      });
      setNotice('About page content saved.');
      setTimeout(() => setNotice(''), 3500);
    } catch (err) {
      setError(err.message.includes('JSON') ? 'One of the JSON blocks is not valid. Check commas and quotes.' : err.message);
    } finally {
      setBusy(false);
    }
  };

  if (!data) return <PageLoader label="Loading About content…" />;

  return (
    <div>
      <AdminHeader title="About us management" description="Edit the history, mission, timeline and accreditation content." actions={<Link to="/about" className="btn btn-outline btn-sm">Preview page</Link>} />
      <form onSubmit={save} className="grid gap-5 xl:grid-cols-2">
        <div className="card p-5">
          {notice && <Alert tone="success" className="mb-4">{notice}</Alert>}
          {error && <Alert tone="error" className="mb-4">{error}</Alert>}
          <h2 className="text-base font-bold">Main content</h2>
          <div className="mt-4 space-y-4">
            <TextArea label="Institute history" rows={7} value={form.history || ''} onChange={(e) => setForm((f) => ({ ...f, history: e.target.value }))} />
            <TextArea label="Mission" rows={3} value={form.mission || ''} onChange={(e) => setForm((f) => ({ ...f, mission: e.target.value }))} />
            <TextArea label="Vision" rows={3} value={form.vision || ''} onChange={(e) => setForm((f) => ({ ...f, vision: e.target.value }))} />
            <TextArea label="Achievements (one per line)" rows={6} value={form.achievementsText} onChange={(e) => setForm((f) => ({ ...f, achievementsText: e.target.value }))} />
          </div>
          <div className="mt-5 flex justify-end">
            <button type="submit" disabled={busy} className="btn btn-primary"><Save className="h-4 w-4" /> {busy ? 'Saving…' : 'Save About page'}</button>
          </div>
        </div>

        <div className="space-y-5">
          {[
            ['valuesText', 'Values', 'JSON list of {title, text}'],
            ['timelineText', 'Timeline', 'JSON list of {year, title, text}'],
            ['accreditationsText', 'Accreditations', 'JSON list of {name, detail}'],
            ['statsText', 'Statistics', 'JSON list of {label, value}'],
          ].map(([key, label, help]) => (
            <div key={key} className="card p-5">
              <SectionHeading title={label} text={help} />
              <textarea rows={7} value={form[key] || ''} onChange={(e) => setForm((f) => ({ ...f, [key]: e.target.value }))} className="input mt-2 font-mono text-xs" aria-label={`${label} JSON`} />
            </div>
          ))}
        </div>
      </form>
    </div>
  );
}
