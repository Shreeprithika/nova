import { useEffect, useMemo, useState } from 'react';
import { Plus, Pencil, Trash2, Search, Upload, X, Loader2 } from 'lucide-react';
import { api } from '../../lib/api.js';
import { Alert, Badge, EmptyState, Modal, Spinner } from '../ui.jsx';

/**
 * Generic admin table with a form modal. Field types:
 * text, textarea, number, select, checkbox, date, tags (array), json (object/array), image.
 */
export default function CrudPage({
  title,
  description,
  endpoint,
  collection,
  columns = [],
  fields = [],
  defaults = {},
  emptyText = 'No records yet.',
  addLabel = 'Add new',
  hideHeader = false,
  actions,
  searchKeys = [],
}) {
  const [rows, setRows] = useState(null);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({});
  const [formErrors, setFormErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const [confirmRow, setConfirmRow] = useState(null);
  const [options, setOptions] = useState({});
  const [saved, setSaved] = useState('');

  const load = async () => {
    try {
      const data = await api.get(endpoint);
      setRows(data[collection] || []);
    } catch (err) {
      setError(err.message);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [endpoint]);

  useEffect(() => {
    const dynamicFields = fields.filter((f) => f.optionsUrl);
    dynamicFields.forEach(async (field) => {
      try {
        const data = await api.get(field.optionsUrl);
        const list = Array.isArray(data) ? data : data[field.optionsKey] || [];
        setOptions((current) => ({ ...current, [field.name]: list.map(field.optionsMap) }));
      } catch {
        /* options are optional */
      }
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const toForm = (row) => {
    const value = {};
    fields.forEach((field) => {
      const raw = row ? row[field.name] : field.default !== undefined ? field.default : defaults[field.name];
      if (field.type === 'tags') value[field.name] = Array.isArray(raw) ? raw.join(', ') : raw || '';
      else if (field.type === 'json') value[field.name] = raw === undefined ? '' : typeof raw === 'string' ? raw : JSON.stringify(raw, null, 2);
      else if (field.type === 'checkbox') value[field.name] = Boolean(raw);
      else value[field.name] = raw ?? '';
    });
    return value;
  };

  const openCreate = () => {
    setEditing(null);
    setForm(toForm(null));
    setFormErrors({});
    setOpen(true);
  };

  const openEdit = (row) => {
    setEditing(row);
    setForm(toForm(row));
    setFormErrors({});
    setOpen(true);
  };

  const set = (name, value) => {
    setForm((current) => ({ ...current, [name]: value }));
    setFormErrors((current) => ({ ...current, [name]: undefined }));
  };

  const upload = async (field, file) => {
    if (!file) return;
    setBusy(true);
    const body = new FormData();
    body.append('file', file);
    try {
      const data = await api.upload('/admin/upload', body);
      set(field, data.url);
    } catch (err) {
      setFormErrors((current) => ({ ...current, [field]: err.message }));
    } finally {
      setBusy(false);
    }
  };

  const save = async (e) => {
    e.preventDefault();
    const next = {};
    fields.forEach((field) => {
      if (field.required && (form[field.name] === undefined || form[field.name] === '' || form[field.name] === false)) {
        next[field.name] = 'This field is required.';
      }
      if (field.type === 'json' && form[field.name]) {
        try {
          JSON.parse(form[field.name]);
        } catch {
          next[field.name] = 'This must be valid JSON.';
        }
      }
    });
    if (Object.keys(next).length) {
      setFormErrors(next);
      return;
    }
    const payload = {};
    fields.forEach((field) => {
      const value = form[field.name];
      if (field.type === 'tags') payload[field.name] = String(value || '').split(',').map((v) => v.trim()).filter(Boolean);
      else if (field.type === 'json') payload[field.name] = value ? JSON.parse(value) : field.array ? [] : {};
      else if (field.type === 'number') payload[field.name] = value === '' ? 0 : Number(value);
      else if (field.type === 'checkbox') payload[field.name] = Boolean(value);
      else payload[field.name] = value;
    });
    setBusy(true);
    try {
      if (editing) await api.put(`${endpoint}/${editing.id}`, payload);
      else await api.post(endpoint, payload);
      setOpen(false);
      setSaved(editing ? 'Changes saved.' : 'Record created.');
      setTimeout(() => setSaved(''), 3500);
      await load();
    } catch (err) {
      setFormErrors({ _: err.message });
    } finally {
      setBusy(false);
    }
  };

  const remove = async () => {
    if (!confirmRow) return;
    setBusy(true);
    try {
      await api.del(`${endpoint}/${confirmRow.id}`);
      setConfirmRow(null);
      setSaved('Record deleted.');
      setTimeout(() => setSaved(''), 3500);
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const filtered = useMemo(() => {
    if (!rows) return [];
    if (!search.trim() || !searchKeys.length) return rows;
    const needle = search.toLowerCase();
    return rows.filter((row) => searchKeys.some((key) => String(row[key] || '').toLowerCase().includes(needle)));
  }, [rows, search, searchKeys]);

  const renderField = (field) => {
    const value = form[field.name] ?? '';
    const common = { id: `field-${field.name}`, className: `input ${formErrors[field.name] ? 'input-error' : ''}` };
    if (field.type === 'textarea' || field.type === 'json') {
      return (
        <textarea
          {...common}
          rows={field.type === 'json' ? 8 : field.rows || 4}
          value={value}
          onChange={(e) => set(field.name, e.target.value)}
          className={`${common.className} font-mono text-xs`}
          placeholder={field.placeholder}
        />
      );
    }
    if (field.type === 'select') {
      return (
        <select {...common} value={value} onChange={(e) => set(field.name, e.target.value)}>
          {field.placeholder && <option value="">{field.placeholder}</option>}
          {(field.options || options[field.name] || []).map((opt) => {
            const option = typeof opt === 'string' ? { value: opt, label: opt } : opt;
            return <option key={option.value} value={option.value}>{option.label}</option>;
          })}
        </select>
      );
    }
    if (field.type === 'checkbox') {
      return (
        <label className="flex min-h-[46px] cursor-pointer items-center gap-2.5 rounded-xl border border-slate-200 bg-slate-50 px-3.5">
          <input type="checkbox" checked={Boolean(value)} onChange={(e) => set(field.name, e.target.checked)} className="h-4 w-4 rounded accent-brand-800" />
          <span className="text-sm text-slate-700">{field.checkboxLabel || 'Enabled'}</span>
        </label>
      );
    }
    if (field.type === 'image') {
      return (
        <div>
          <div className="flex gap-2">
            <input {...common} value={value} onChange={(e) => set(field.name, e.target.value)} placeholder="/img/photo.jpg or https://…" />
            <label className="btn btn-outline btn-sm shrink-0 cursor-pointer">
              <Upload className="h-3.5 w-3.5" /> Upload
              <input type="file" accept="image/*" className="sr-only" onChange={(e) => upload(field.name, e.target.files?.[0])} />
            </label>
          </div>
          {value && (
            <div className="mt-2 flex items-center gap-2">
              <img src={value} alt="" className="h-16 w-24 rounded-lg border border-slate-200 object-cover" />
              <button type="button" onClick={() => set(field.name, '')} className="btn btn-ghost btn-sm text-red-600"><X className="h-3.5 w-3.5" /> Remove</button>
            </div>
          )}
        </div>
      );
    }
    return (
      <input
        {...common}
        type={field.type === 'number' ? 'number' : field.type === 'date' ? 'date' : field.type === 'email' ? 'email' : 'text'}
        value={value}
        onChange={(e) => set(field.name, e.target.value)}
        placeholder={field.placeholder}
        min={field.min}
        step={field.step}
      />
    );
  };

  return (
    <div>
      {!hideHeader && (
        <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-xl font-extrabold sm:text-2xl">{title}</h1>
            {description && <p className="mt-1 max-w-2xl text-sm text-slate-500">{description}</p>}
          </div>
          <div className="flex flex-wrap gap-2">
            {actions}
            <button type="button" onClick={openCreate} className="btn btn-primary btn-sm"><Plus className="h-4 w-4" /> {addLabel}</button>
          </div>
        </div>
      )}

      {saved && <Alert tone="success" className="mb-4">{saved}</Alert>}
      {error && <Alert tone="error" className="mb-4">{error}</Alert>}

      <div className="card overflow-hidden">
        <div className="flex flex-col gap-3 border-b border-slate-100 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative w-full sm:max-w-xs">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={searchKeys.length ? `Search ${collection}…` : 'Search…'}
              className="input min-h-[40px] pl-9 py-2 text-sm"
              aria-label={`Search ${collection}`}
              type="search"
            />
          </div>
          <div className="flex items-center justify-between gap-3">
            <p className="text-xs text-slate-500">{filtered.length} {filtered.length === 1 ? 'record' : 'records'}</p>
            {hideHeader && (
              <button type="button" onClick={openCreate} className="btn btn-primary btn-sm">
                <Plus className="h-4 w-4" /> {addLabel}
              </button>
            )}
          </div>
        </div>

        {!rows ? (
          <div className="flex justify-center py-16"><Spinner className="h-6 w-6 text-brand-700" /></div>
        ) : filtered.length === 0 ? (
          <div className="p-4"><EmptyState title={emptyText} action={<button type="button" onClick={openCreate} className="btn btn-primary btn-sm"><Plus className="h-4 w-4" /> {addLabel}</button>} /></div>
        ) : (
          <>
            <div className="hidden overflow-x-auto md:block">
              <table className="table-base">
                <thead>
                  <tr>
                    {columns.map((col) => <th key={col.key} scope="col">{col.label}</th>)}
                    <th scope="col" className="text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((row) => (
                    <tr key={row.id}>
                      {columns.map((col) => (
                        <td key={col.key} className={col.className}>{col.render ? col.render(row) : row[col.key]}</td>
                      ))}
                      <td>
                        <div className="flex justify-end gap-1">
                          <button type="button" onClick={() => openEdit(row)} className="btn btn-ghost btn-sm" aria-label={`Edit ${row.title || row.name || 'record'}`}><Pencil className="h-3.5 w-3.5" /> Edit</button>
                          <button type="button" onClick={() => setConfirmRow(row)} className="btn btn-ghost btn-sm text-red-600" aria-label={`Delete ${row.title || row.name || 'record'}`}><Trash2 className="h-3.5 w-3.5" /></button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <ul className="divide-y divide-slate-100 md:hidden">
              {filtered.map((row) => (
                <li key={row.id} className="p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0 flex-1 space-y-1.5">
                      {columns.slice(0, 4).map((col) => (
                        <div key={col.key} className="flex items-start gap-2 text-xs">
                          <span className="w-20 shrink-0 text-slate-400">{col.label}</span>
                          <span className="min-w-0 flex-1 font-medium text-slate-700">{col.render ? col.render(row) : row[col.key] || '—'}</span>
                        </div>
                      ))}
                    </div>
                    <div className="flex shrink-0 flex-col gap-1">
                      <button type="button" onClick={() => openEdit(row)} className="btn btn-outline btn-sm">Edit</button>
                      <button type="button" onClick={() => setConfirmRow(row)} className="btn btn-ghost btn-sm text-red-600">Delete</button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title={editing ? `Edit ${collection.slice(0, -1)}` : addLabel}
        size="lg"
        footer={
          <>
            <button type="button" onClick={() => setOpen(false)} className="btn btn-ghost">Cancel</button>
            <button type="submit" form="crud-form" disabled={busy} className="btn btn-primary">{busy ? 'Saving…' : 'Save'}</button>
          </>
        }
      >
        {formErrors._ && <Alert tone="error" className="mb-4">{formErrors._}</Alert>}
        <form id="crud-form" onSubmit={save} className="grid gap-4 sm:grid-cols-2">
          {fields.map((field) => (
            <div key={field.name} className={field.span === 2 ? 'sm:col-span-2' : ''}>
              <label htmlFor={`field-${field.name}`} className="label">
                {field.label} {field.required && <span className="text-red-500">*</span>}
              </label>
              {renderField(field)}
              {field.help && !formErrors[field.name] && <p className="mt-1 text-[11px] text-slate-500">{field.help}</p>}
              {formErrors[field.name] && <p className="field-error">{formErrors[field.name]}</p>}
            </div>
          ))}
        </form>
        {busy && <p className="mt-3 flex items-center gap-2 text-xs text-slate-500"><Loader2 className="h-3.5 w-3.5 animate-spin" /> Working…</p>}
      </Modal>

      <Modal
        open={Boolean(confirmRow)}
        onClose={() => setConfirmRow(null)}
        title="Delete this record?"
        size="sm"
        footer={
          <>
            <button type="button" onClick={() => setConfirmRow(null)} className="btn btn-ghost">Cancel</button>
            <button type="button" onClick={remove} disabled={busy} className="btn btn-danger">{busy ? 'Deleting…' : 'Delete'}</button>
          </>
        }
      >
        <p className="text-sm text-slate-600">
          <span className="font-semibold text-ink">{confirmRow?.title || confirmRow?.name || 'This record'}</span> will be removed permanently. This cannot be undone.
        </p>
        <p className="mt-2 text-xs text-slate-500">Related student data is not deleted.</p>
        <div className="mt-3"><Badge tone="danger">Permanent action</Badge></div>
      </Modal>
    </div>
  );
}
