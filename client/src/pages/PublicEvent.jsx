import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import api from '../lib/api';
import LandingRenderer from '../components/LandingRenderer';
import { Alert, Spinner, PageLoader } from '../components/ui';

function FieldInput({ field, value, onChange, error }) {
  const common = { className: `input ${error ? 'border-red-400' : ''}` };
  if (field.type === 'textarea')
    return <textarea rows={3} {...common} placeholder={field.placeholder} value={value} onChange={(e) => onChange(e.target.value)} />;
  if (field.type === 'select')
    return (
      <select {...common} value={value} onChange={(e) => onChange(e.target.value)}>
        <option value="">{field.placeholder || 'Select an option'}</option>
        {field.options?.map((o) => <option key={o} value={o}>{o}</option>)}
      </select>
    );
  if (field.type === 'radio')
    return (
      <div className="space-y-1.5">
        {field.options?.map((o) => (
          <label key={o} className="flex items-center gap-2 text-sm text-slate-700">
            <input type="radio" name={field.name} value={o} checked={value === o} onChange={() => onChange(o)} /> {o}
          </label>
        ))}
      </div>
    );
  if (field.type === 'checkbox')
    return (
      <div className="space-y-1.5">
        {field.options?.map((o) => (
          <label key={o} className="flex items-center gap-2 text-sm text-slate-700">
            <input type="checkbox" checked={Array.isArray(value) && value.includes(o)}
              onChange={(e) => {
                const arr = Array.isArray(value) ? value : [];
                onChange(e.target.checked ? [...arr, o] : arr.filter((v) => v !== o));
              }} /> {o}
          </label>
        ))}
      </div>
    );
  return (
    <input {...common} type={field.type === 'phone' ? 'tel' : field.type === 'file' ? 'text' : field.type}
      placeholder={field.type === 'file' ? 'File upload link (optional)' : field.placeholder}
      value={value} onChange={(e) => onChange(e.target.value)} />
  );
}

export default function PublicEvent() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const [event, setEvent] = useState(null);
  const [error, setError] = useState('');
  const [values, setValues] = useState({});
  const [category, setCategory] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    api
      .get(`/public/events/${slug}`)
      .then(({ data }) => setEvent(data.event))
      .catch((e) => setError(e.friendlyMessage));
    window.scrollTo(0, 0);
  }, [slug]);

  if (error)
    return (
      <div className="flex min-h-screen flex-col items-center justify-center px-4 text-center">
        <p className="text-5xl">🔍</p>
        <h1 className="mt-4 text-2xl font-bold text-slate-900">Event not available</h1>
        <p className="mt-2 text-slate-500">{error}</p>
        <Link to="/" className="btn-primary mt-6">Go home</Link>
      </div>
    );
  if (!event) return <PageLoader label="Loading event…" />;

  const open = event.isRegistrationOpen;

  const validate = () => {
    const errs = {};
    for (const f of event.formFields) {
      const v = values[f.name];
      const empty = Array.isArray(v) ? v.length === 0 : !String(v ?? '').trim();
      if (f.required && empty) errs[f.name] = `${f.label} is required`;
      else if (!empty) {
        if (f.type === 'email' && !/^\S+@\S+\.\S+$/.test(v)) errs[f.name] = 'Enter a valid email';
        if (f.type === 'phone' && !/^[+]?[\d\s()-]{7,20}$/.test(v)) errs[f.name] = 'Enter a valid phone number';
        if (f.type === 'number' && Number.isNaN(Number(v))) errs[f.name] = 'Enter a number';
        const val = f.validation || {};
        if (val.minLength && String(v).length < val.minLength) errs[f.name] = `Minimum ${val.minLength} characters`;
        if (val.maxLength && String(v).length > val.maxLength) errs[f.name] = `Maximum ${val.maxLength} characters`;
      }
    }
    if (event.ticketCategories.length && !category) errs.__category = 'Please choose a ticket category';
    return errs;
  };

  const submit = async (e) => {
    e.preventDefault();
    setSubmitError('');
    const errs = validate();
    setFieldErrors(errs);
    if (Object.keys(errs).length) return;
    setSubmitting(true);
    try {
      const payload = { ticketCategoryId: category || undefined, fields: {} };
      for (const [k, v] of Object.entries(values)) payload.fields[k] = Array.isArray(v) ? v.join(', ') : v;
      const { data } = await api.post(`/public/events/${slug}/register`, payload);
      navigate(`/ticket/${data.registration.registrationId}`);
    } catch (err) {
      if (err.response?.data?.errors) setFieldErrors(err.response.data.errors);
      setSubmitError(err.friendlyMessage || 'Registration failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-white">
      <LandingRenderer event={event} />

      <div id="register" className="border-t border-slate-100 bg-slate-50 py-14">
        <div className="mx-auto max-w-2xl px-6">
          <div className="mb-6 text-center">
            <h2 className="text-2xl font-bold text-slate-900 sm:text-3xl">Register for this event</h2>
            <p className="mt-2 text-sm text-slate-500">
              {open
                ? event.seatsRemaining === null
                  ? 'Free registration · seats available'
                  : `Free registration · ${event.seatsRemaining} seat${event.seatsRemaining === 1 ? '' : 's'} remaining`
                : 'Registration is currently closed.'}
            </p>
          </div>

          {!open ? (
            <div className="card p-8 text-center">
              <p className="text-4xl">🔒</p>
              <p className="mt-3 font-semibold text-slate-800">Registration is closed</p>
              <p className="mt-1 text-sm text-slate-500">Please contact the organizer for more information.</p>
            </div>
          ) : (
            <form onSubmit={submit} className="card space-y-5 p-6 sm:p-8">
              {submitError && <Alert onClose={() => setSubmitError('')}>{submitError}</Alert>}

              {event.ticketCategories.length > 0 && (
                <div>
                  <label className="label">Choose a ticket category <span className="text-red-500">*</span></label>
                  <div className="grid gap-2 sm:grid-cols-2">
                    {event.ticketCategories.map((t) => (
                      <button
                        type="button"
                        key={t.id}
                        disabled={t.soldOut}
                        onClick={() => { setCategory(t.id); setFieldErrors((p) => ({ ...p, __category: undefined })); }}
                        className={`rounded-xl border p-4 text-left transition disabled:opacity-50 ${
                          category === t.id ? 'border-brand-500 bg-brand-50 ring-1 ring-brand-500' : 'border-slate-200 bg-white hover:border-slate-300'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-semibold text-slate-800">{t.name}</span>
                          <span className="text-xs font-medium text-slate-500">{t.soldOut ? 'Sold out' : `${t.remaining} left`}</span>
                        </div>
                        {t.description && <p className="mt-1 text-xs text-slate-500">{t.description}</p>}
                      </button>
                    ))}
                  </div>
                  {fieldErrors.__category && <p className="mt-1 text-xs text-red-600">{fieldErrors.__category}</p>}
                </div>
              )}

              {event.formFields.map((f) => (
                <div key={f.id}>
                  <label className="label">
                    {f.label} {f.required && <span className="text-red-500">*</span>}
                  </label>
                  <FieldInput
                    field={f}
                    value={values[f.name] ?? (f.type === 'checkbox' ? [] : '')}
                    error={fieldErrors[f.name]}
                    onChange={(v) => {
                      setValues((prev) => ({ ...prev, [f.name]: v }));
                      setFieldErrors((p) => ({ ...p, [f.name]: undefined }));
                    }}
                  />
                  {fieldErrors[f.name] && <p className="mt-1 text-xs text-red-600">{fieldErrors[f.name]}</p>}
                </div>
              ))}

              <button className="btn-primary w-full" disabled={submitting}>
                {submitting && <Spinner className="h-4 w-4" />}
                {submitting ? 'Submitting…' : 'Complete registration'}
              </button>
              <p className="text-center text-xs text-slate-400">All registrations are free. A confirmation email will be sent.</p>
            </form>
          )}

          <p className="mt-8 text-center text-xs text-slate-400">
            Organized by {event.organization?.name} · Powered by Eventra
          </p>
        </div>
      </div>
    </div>
  );
}
