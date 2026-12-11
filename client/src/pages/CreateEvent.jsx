import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../lib/api';
import { Alert, Spinner } from '../components/ui';
import ImageUpload from '../components/ImageUpload';

const CATEGORIES = ['Technology', 'Conference', 'Workshop', 'Music', 'Sports', 'Community', 'Education', 'Business', 'Other'];

const STEPS = ['Basic details', 'Media & extras', 'Tickets & capacity'];

export default function CreateEvent() {
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    name: '',
    category: 'Technology',
    description: '',
    date: '',
    startTime: '',
    endTime: '',
    locationType: 'offline',
    venue: '',
    onlineLink: '',
    organizerDetails: '',
    contactInfo: '',
    banner: '',
    logo: '',
    images: [],
    videoUrl: '',
  });
  const [tickets, setTickets] = useState([
    { id: 'tkt_general', name: 'General', description: 'Standard admission', quantity: 100 },
  ]);
  const [capacity, setCapacity] = useState({ maxRegistrations: '', registrationStart: '', registrationEnd: '' });

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const next = () => {
    setError('');
    if (step === 0) {
      if (!form.name.trim()) return setError('Event name is required');
      if (!form.date) return setError('Event date is required');
      if (form.locationType === 'offline' && !form.venue.trim()) return setError('Venue is required for offline events');
    }
    setStep((s) => Math.min(s + 1, STEPS.length - 1));
  };

  const updateTicket = (idx, field, value) =>
    setTickets(tickets.map((t, i) => (i === idx ? { ...t, [field]: value } : t)));

  const addTicket = () =>
    setTickets([...tickets, { id: `tkt_${Date.now()}`, name: '', description: '', quantity: 50 }]);

  const removeTicket = (idx) => setTickets(tickets.filter((_, i) => i !== idx));

  const submit = async () => {
    setError('');
    if (!tickets.length) return setError('Add at least one ticket category');
    if (tickets.some((t) => !t.name.trim())) return setError('Every ticket category needs a name');
    setSaving(true);
    try {
      const { data } = await api.post('/events', form);
      const event = data.event;
      await api.put(`/events/${event._id}/tickets`, {
        ticketCategories: tickets.map((t) => ({
          id: t.id,
          name: t.name.trim(),
          description: t.description,
          quantity: Number(t.quantity) || 0,
        })),
        maxRegistrations: Number(capacity.maxRegistrations) || 0,
        registrationStart: capacity.registrationStart || undefined,
        registrationEnd: capacity.registrationEnd || undefined,
      });
      navigate(`/app/events/${event._id}`);
    } catch (err) {
      setError(err.friendlyMessage || 'Could not create event');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Create a new event</h1>
        <p className="mt-1 text-sm text-slate-500">Step {step + 1} of {STEPS.length} — {STEPS[step]}</p>
      </div>

      <ol className="flex items-center gap-2 text-sm">
        {STEPS.map((label, i) => (
          <li key={label} className="flex flex-1 items-center gap-2">
            <span
              className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                i <= step ? 'bg-brand-600 text-white' : 'bg-slate-200 text-slate-500'
              }`}
            >
              {i + 1}
            </span>
            <span className={`hidden sm:block ${i === step ? 'font-semibold text-slate-800' : 'text-slate-500'}`}>{label}</span>
            {i < STEPS.length - 1 && <span className="h-px flex-1 bg-slate-200" />}
          </li>
        ))}
      </ol>

      <div className="card p-6">
        {error && <div className="mb-4"><Alert onClose={() => setError('')}>{error}</Alert></div>}

        {step === 0 && (
          <div className="space-y-4">
            <div>
              <label className="label">Event name *</label>
              <input className="input" value={form.name} onChange={set('name')} placeholder="TechFest 2027" />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="label">Category</label>
                <select className="input" value={form.category} onChange={set('category')}>
                  {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
                </select>
              </div>
              <div>
                <label className="label">Date *</label>
                <input type="date" className="input" value={form.date} onChange={set('date')} />
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="label">Start time</label>
                <input type="time" className="input" value={form.startTime} onChange={set('startTime')} />
              </div>
              <div>
                <label className="label">End time</label>
                <input type="time" className="input" value={form.endTime} onChange={set('endTime')} />
              </div>
            </div>
            <div>
              <label className="label">Description</label>
              <textarea rows={4} className="input" value={form.description} onChange={set('description')} placeholder="What is this event about?" />
            </div>
            <div>
              <label className="label">Event type</label>
              <div className="flex gap-2">
                {['offline', 'online'].map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setForm({ ...form, locationType: t })}
                    className={`btn flex-1 ${form.locationType === t ? 'bg-brand-600 text-white' : 'border border-slate-300 bg-white text-slate-600'}`}
                  >
                    {t === 'offline' ? '📍 In person' : '💻 Online'}
                  </button>
                ))}
              </div>
            </div>
            {form.locationType === 'offline' ? (
              <div>
                <label className="label">Venue *</label>
                <input className="input" value={form.venue} onChange={set('venue')} placeholder="Venue name and address" />
              </div>
            ) : (
              <div>
                <label className="label">Online link</label>
                <input className="input" value={form.onlineLink} onChange={set('onlineLink')} placeholder="https://meet.example.com/..." />
              </div>
            )}
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="label">Organizer details</label>
                <input className="input" value={form.organizerDetails} onChange={set('organizerDetails')} placeholder="Who is organizing?" />
              </div>
              <div>
                <label className="label">Contact information</label>
                <input className="input" value={form.contactInfo} onChange={set('contactInfo')} placeholder="Email or phone" />
              </div>
            </div>
          </div>
        )}

        {step === 1 && (
          <div className="space-y-5">
            <ImageUpload value={form.banner} onChange={(banner) => setForm({ ...form, banner })} label="Event banner" />
            <ImageUpload value={form.logo} onChange={(logo) => setForm({ ...form, logo })} label="Event logo" />
            <div>
              <label className="label">Gallery images (bonus)</label>
              <div className="flex flex-wrap gap-2">
                {form.images.map((img, i) => (
                  <div key={i} className="relative h-20 w-20 overflow-hidden rounded-lg border">
                    <img src={img} alt="" className="h-full w-full object-cover" />
                    <button
                      type="button"
                      onClick={() => setForm({ ...form, images: form.images.filter((_, idx) => idx !== i) })}
                      className="absolute right-0 top-0 bg-red-600 px-1 text-xs text-white"
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
              <div className="mt-2">
                <ImageUpload value="" onChange={(url) => url && setForm({ ...form, images: [...form.images, url] })} label="Add gallery image" />
              </div>
            </div>
            <div>
              <label className="label">Promotional video URL (bonus)</label>
              <input className="input" value={form.videoUrl} onChange={set('videoUrl')} placeholder="https://youtube.com/watch?v=..." />
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-5">
            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label className="label">Max registrations</label>
                <input type="number" min="0" className="input" value={capacity.maxRegistrations} onChange={(e) => setCapacity({ ...capacity, maxRegistrations: e.target.value })} placeholder="0 = unlimited" />
              </div>
              <div>
                <label className="label">Registration opens</label>
                <input type="datetime-local" className="input" value={capacity.registrationStart} onChange={(e) => setCapacity({ ...capacity, registrationStart: e.target.value })} />
              </div>
              <div>
                <label className="label">Registration closes</label>
                <input type="datetime-local" className="input" value={capacity.registrationEnd} onChange={(e) => setCapacity({ ...capacity, registrationEnd: e.target.value })} />
              </div>
            </div>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <p className="text-sm font-semibold text-slate-800">Ticket categories</p>
                <button type="button" onClick={addTicket} className="btn-secondary text-xs">+ Add category</button>
              </div>
              {tickets.map((t, i) => (
                <div key={t.id} className="grid gap-2 rounded-xl border border-slate-200 p-3 sm:grid-cols-[1fr_1fr_110px_40px]">
                  <input className="input" placeholder="Name (e.g. General)" value={t.name} onChange={(e) => updateTicket(i, 'name', e.target.value)} />
                  <input className="input" placeholder="Description" value={t.description} onChange={(e) => updateTicket(i, 'description', e.target.value)} />
                  <input type="number" min="0" className="input" placeholder="Qty" value={t.quantity} onChange={(e) => updateTicket(i, 'quantity', e.target.value)} />
                  <button type="button" onClick={() => removeTicket(i)} className="btn-ghost text-red-600" disabled={tickets.length === 1}>×</button>
                </div>
              ))}
            </div>
            <Alert type="info">All registrations are free. After creating the event you can design the landing page and registration form.</Alert>
          </div>
        )}
      </div>

      <div className="flex justify-between">
        <button className="btn-secondary" onClick={() => (step === 0 ? navigate('/app/events') : setStep((s) => s - 1))} disabled={saving}>
          {step === 0 ? 'Cancel' : 'Back'}
        </button>
        {step < STEPS.length - 1 ? (
          <button className="btn-primary" onClick={next}>Continue</button>
        ) : (
          <button className="btn-primary" onClick={submit} disabled={saving}>
            {saving && <Spinner className="h-4 w-4" />}
            {saving ? 'Creating…' : 'Create event'}
          </button>
        )}
      </div>
    </div>
  );
}
