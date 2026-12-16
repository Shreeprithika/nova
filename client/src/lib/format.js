export function money(value, currency = 'USD') {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency, maximumFractionDigits: 0 }).format(Number(value) || 0);
}

export function number(value) {
  return new Intl.NumberFormat('en-US').format(Number(value) || 0);
}

export function dateLong(value) {
  if (!value) return '—';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return String(value);
  return d.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
}

export function dateTime(value) {
  if (!value) return '—';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return String(value);
  return d.toLocaleString('en-US', { year: 'numeric', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });
}

export function monthLabel(key) {
  if (!key || !String(key).includes('-')) return key || '';
  const [year, month] = String(key).split('-');
  const d = new Date(Number(year), Number(month) - 1, 1);
  return d.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
}

export function initials(name = '') {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase();
}

export function statusTone(status) {
  if (status === 'Approved') return 'success';
  if (status === 'Rejected') return 'danger';
  if (status === 'Pending') return 'warning';
  return 'neutral';
}

export function fileUrl(path) {
  if (!path) return '';
  if (/^https?:/.test(path)) return path;
  return path;
}

export const departments = ['All', 'Computer Science', 'Design', 'Business', 'Data & AI', 'Engineering', 'Science'];
export const qualificationOptions = ['Grade 12 — Science', 'Grade 12 — Commerce', 'Grade 12 — Arts', 'Diploma', 'Bachelor of Science — IT', 'Bachelor of Arts', 'Bachelor of Commerce', 'Master’s degree', 'Other'];
export const batchOptions = ['2026 Morning', '2026 Afternoon', '2026 Evening', '2027 Morning', '2027 Afternoon', '2027 Weekend'];
