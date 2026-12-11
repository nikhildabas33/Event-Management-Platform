import { useState } from 'react';
import api from '../../lib/api';
import { Alert, Spinner } from '../../components/ui';

const FIELD_TYPES = [
  { value: 'text', label: 'Short text' },
  { value: 'textarea', label: 'Long text' },
  { value: 'email', label: 'Email' },
  { value: 'phone', label: 'Phone' },
  { value: 'number', label: 'Number' },
  { value: 'select', label: 'Dropdown' },
  { value: 'radio', label: 'Radio' },
  { value: 'checkbox', label: 'Checkbox' },
  { value: 'date', label: 'Date' },
  { value: 'file', label: 'File upload (bonus)' },
];

const needsOptions = (type) => ['select', 'radio', 'checkbox'].includes(type);
const rid = () => `fld_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;

export default function FormBuilder({ event, onSaved }) {
  const [fields, setFields] = useState(() => JSON.parse(JSON.stringify(event.formFields || [])));
  const [newType, setNewType] = useState('text');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const update = (id, patch) => setFields(fields.map((f) => (f.id === id ? { ...f, ...patch } : f)));
  const remove = (id) => setFields(fields.filter((f) => f.id !== id));
  const move = (idx, dir) => {
    const next = [...fields];
    const t = idx + dir;
    if (t < 0 || t >= next.length) return;
    [next[idx], next[t]] = [next[t], next[idx]];
    setFields(next);
  };

  const addField = () => {
    const type = newType;
    setFields([
      ...fields,
      {
        id: rid(),
        label: FIELD_TYPES.find((t) => t.value === type)?.label || 'New field',
        name: `field_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 4)}`,
        type,
        required: false,
        placeholder: '',
        options: needsOptions(type) ? ['Option 1'] : [],
        system: false,
        validation: {},
      },
    ]);
  };

  const save = async () => {
    setError('');
    setSuccess('');
    if (fields.some((f) => !f.label.trim())) return setError('Every field needs a label');
    if (fields.some((f) => needsOptions(f.type) && (!f.options || f.options.length === 0)))
      return setError('Dropdown, radio and checkbox fields need at least one option');
    setSaving(true);
    try {
      await api.put(`/events/${event._id}/form`, {
        formFields: fields.map((f) => ({
          ...f,
          name: f.name?.trim() || f.label.toLowerCase().replace(/[^a-z0-9]+/g, '_'),
          options: f.options || [],
        })),
      });
      setSuccess('Registration form saved');
      onSaved();
    } catch (err) {
      setError(err.friendlyMessage);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <div className="space-y-4">
        {error && <Alert onClose={() => setError('')}>{error}</Alert>}
        {success && <Alert type="success" onClose={() => setSuccess('')}>{success}</Alert>}

        <div className="flex flex-wrap items-center gap-2">
          <select className="input max-w-[200px]" value={newType} onChange={(e) => setNewType(e.target.value)}>
            {FIELD_TYPES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
          </select>
          <button className="btn-secondary" onClick={addField}>+ Add field</button>
          <button className="btn-primary ml-auto" onClick={save} disabled={saving}>
            {saving && <Spinner className="h-4 w-4" />}
            {saving ? 'Saving…' : 'Save form'}
          </button>
        </div>

        <p className="text-sm text-slate-500">{fields.length} field{fields.length === 1 ? '' : 's'}. The form appears on the public landing page automatically.</p>

        <div className="space-y-3">
          {fields.map((f, idx) => (
            <div key={f.id} className="card p-4">
              <div className="flex flex-wrap items-start gap-3">
                <div className="flex flex-col gap-1">
                  <button onClick={() => move(idx, -1)} disabled={idx === 0} className="text-slate-400 hover:text-slate-700 disabled:opacity-30">↑</button>
                  <button onClick={() => move(idx, 1)} disabled={idx === fields.length - 1} className="text-slate-400 hover:text-slate-700 disabled:opacity-30">↓</button>
                </div>
                <div className="grid flex-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="label">Label</label>
                    <input className="input" value={f.label} disabled={f.system}
                      onChange={(e) => update(f.id, { label: e.target.value })} />
                  </div>
                  <div>
                    <label className="label">Type</label>
                    <select className="input" value={f.type} disabled={f.system}
                      onChange={(e) => {
                        const type = e.target.value;
                        update(f.id, { type, options: needsOptions(type) ? f.options?.length ? f.options : ['Option 1'] : [] });
                      }}>
                      {FIELD_TYPES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
                    </select>
                  </div>
                  <div className="sm:col-span-2">
                    <label className="label">Placeholder / help text</label>
                    <input className="input" value={f.placeholder || ''}
                      onChange={(e) => update(f.id, { placeholder: e.target.value })} />
                  </div>
                </div>
                <div className="flex flex-col items-end gap-2">
                  <label className="flex items-center gap-1 text-xs text-slate-600">
                    <input type="checkbox" checked={!!f.required} onChange={(e) => update(f.id, { required: e.target.checked })} />
                    Required
                  </label>
                  {f.system ? (
                    <span className="text-xs text-slate-400">core</span>
                  ) : (
                    <button onClick={() => remove(f.id)} className="text-sm text-red-500 hover:text-red-700">Remove</button>
                  )}
                </div>
              </div>

              {needsOptions(f.type) && (
                <div className="mt-3 rounded-lg bg-slate-50 p-3">
                  <label className="label">Options</label>
                  <div className="space-y-2">
                    {(f.options || []).map((opt, oi) => (
                      <div key={oi} className="flex gap-2">
                        <input className="input" value={opt}
                          onChange={(e) => update(f.id, { options: f.options.map((o, i) => (i === oi ? e.target.value : o)) })} />
                        <button className="btn-ghost text-red-500"
                          onClick={() => update(f.id, { options: f.options.filter((_, i) => i !== oi) })}>×</button>
                      </div>
                    ))}
                  </div>
                  <button className="btn-secondary mt-2 text-xs"
                    onClick={() => update(f.id, { options: [...(f.options || []), `Option ${(f.options?.length || 0) + 1}`] })}>
                    + Add option
                  </button>
                </div>
              )}

              {(f.type === 'text' || f.type === 'textarea' || f.type === 'number') && (
                <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {f.type === 'number' ? (
                    <>
                      <div><label className="label text-xs">Min</label><input type="number" className="input" value={f.validation?.min ?? ''} onChange={(e) => update(f.id, { validation: { ...f.validation, min: e.target.value === '' ? undefined : Number(e.target.value) } })} /></div>
                      <div><label className="label text-xs">Max</label><input type="number" className="input" value={f.validation?.max ?? ''} onChange={(e) => update(f.id, { validation: { ...f.validation, max: e.target.value === '' ? undefined : Number(e.target.value) } })} /></div>
                    </>
                  ) : (
                    <>
                      <div><label className="label text-xs">Min length</label><input type="number" className="input" value={f.validation?.minLength ?? ''} onChange={(e) => update(f.id, { validation: { ...f.validation, minLength: e.target.value === '' ? undefined : Number(e.target.value) } })} /></div>
                      <div><label className="label text-xs">Max length</label><input type="number" className="input" value={f.validation?.maxLength ?? ''} onChange={(e) => update(f.id, { validation: { ...f.validation, maxLength: e.target.value === '' ? undefined : Number(e.target.value) } })} /></div>
                    </>
                  )}
                </div>
              )}
            </div>
          ))}
          {fields.length === 0 && <p className="rounded-lg border border-dashed p-6 text-center text-sm text-slate-400">No fields yet. Add your first field above.</p>}
        </div>
      </div>

      <div className="lg:sticky lg:top-20 lg:self-start">
        <div className="rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-200 px-4 py-2 text-xs text-slate-500">Form preview</div>
          <div className="space-y-4 p-6">
            {fields.map((f) => (
              <div key={f.id}>
                <label className="label">
                  {f.label} {f.required && <span className="text-red-500">*</span>}
                </label>
                {f.type === 'textarea' ? (
                  <textarea rows={3} className="input" placeholder={f.placeholder} disabled />
                ) : f.type === 'select' ? (
                  <select className="input" disabled><option>{f.options?.[0] || 'Select'}</option></select>
                ) : f.type === 'radio' || f.type === 'checkbox' ? (
                  <div className="space-y-1">
                    {(f.options?.length ? f.options : ['Option']).map((o, i) => (
                      <label key={i} className="flex items-center gap-2 text-sm text-slate-600">
                        <input type={f.type === 'radio' ? 'radio' : 'checkbox'} disabled /> {o}
                      </label>
                    ))}
                  </div>
                ) : (
                  <input className="input" type={f.type === 'phone' ? 'tel' : f.type} placeholder={f.placeholder} disabled />
                )}
              </div>
            ))}
            <button className="btn-primary w-full" disabled>Register (preview)</button>
          </div>
        </div>
      </div>
    </div>
  );
}
