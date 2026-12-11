import { useState } from 'react';
import api from '../../lib/api';
import { Alert, Spinner } from '../../components/ui';
import ImageUpload from '../../components/ImageUpload';
import { toInputDate } from '../../lib/format';

const CATEGORIES = ['Technology', 'Conference', 'Workshop', 'Music', 'Sports', 'Community', 'Education', 'Business', 'Other'];

export default function OverviewTab({ event, onSaved }) {
  const [form, setForm] = useState({
    name: event.name || '',
    category: event.category || 'Other',
    description: event.description || '',
    date: toInputDate(event.date),
    startTime: event.startTime || '',
    endTime: event.endTime || '',
    locationType: event.locationType || 'offline',
    venue: event.venue || '',
    onlineLink: event.onlineLink || '',
    organizerDetails: event.organizerDetails || '',
    contactInfo: event.contactInfo || '',
    banner: event.banner || '',
    logo: event.logo || '',
    images: event.images || [],
    videoUrl: event.videoUrl || '',
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const save = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    if (!form.name.trim()) return setError('Event name is required');
    setSaving(true);
    try {
      await api.put(`/events/${event._id}`, { ...form, date: form.date || undefined });
      setSuccess('Event details saved');
      onSaved();
    } catch (err) {
      setError(err.friendlyMessage);
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={save} className="card space-y-4 p-6">
      {error && <Alert onClose={() => setError('')}>{error}</Alert>}
      {success && <Alert type="success" onClose={() => setSuccess('')}>{success}</Alert>}

      <div>
        <label className="label">Event name *</label>
        <input className="input" value={form.name} onChange={set('name')} />
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        <div>
          <label className="label">Category</label>
          <select className="input" value={form.category} onChange={set('category')}>
            {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
          </select>
        </div>
        <div>
          <label className="label">Date</label>
          <input type="date" className="input" value={form.date} onChange={set('date')} />
        </div>
        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="label">Start</label>
            <input type="time" className="input" value={form.startTime} onChange={set('startTime')} />
          </div>
          <div>
            <label className="label">End</label>
            <input type="time" className="input" value={form.endTime} onChange={set('endTime')} />
          </div>
        </div>
      </div>
      <div>
        <label className="label">Description</label>
        <textarea rows={4} className="input" value={form.description} onChange={set('description')} />
      </div>
      <div>
        <label className="label">Event type</label>
        <div className="flex gap-2">
          {['offline', 'online'].map((t) => (
            <button key={t} type="button" onClick={() => setForm({ ...form, locationType: t })}
              className={`btn flex-1 ${form.locationType === t ? 'bg-brand-600 text-white' : 'border border-slate-300 bg-white text-slate-600'}`}>
              {t === 'offline' ? '📍 In person' : '💻 Online'}
            </button>
          ))}
        </div>
      </div>
      {form.locationType === 'offline' ? (
        <div>
          <label className="label">Venue</label>
          <input className="input" value={form.venue} onChange={set('venue')} />
        </div>
      ) : (
        <div>
          <label className="label">Online link</label>
          <input className="input" value={form.onlineLink} onChange={set('onlineLink')} />
        </div>
      )}
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="label">Organizer details</label>
          <input className="input" value={form.organizerDetails} onChange={set('organizerDetails')} />
        </div>
        <div>
          <label className="label">Contact information</label>
          <input className="input" value={form.contactInfo} onChange={set('contactInfo')} />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <ImageUpload value={form.banner} onChange={(banner) => setForm({ ...form, banner })} label="Event banner" />
        <ImageUpload value={form.logo} onChange={(logo) => setForm({ ...form, logo })} label="Event logo" />
      </div>

      <div>
        <label className="label">Gallery images</label>
        <div className="mb-2 flex flex-wrap gap-2">
          {form.images.map((img, i) => (
            <div key={i} className="relative h-16 w-16 overflow-hidden rounded-lg border">
              <img src={img} alt="" className="h-full w-full object-cover" />
              <button type="button" onClick={() => setForm({ ...form, images: form.images.filter((_, idx) => idx !== i) })}
                className="absolute right-0 top-0 bg-red-600 px-1 text-xs text-white">×</button>
            </div>
          ))}
        </div>
        <ImageUpload value="" onChange={(url) => url && setForm({ ...form, images: [...form.images, url] })} label="Add gallery image" />
      </div>
      <div>
        <label className="label">Promotional video URL</label>
        <input className="input" value={form.videoUrl} onChange={set('videoUrl')} placeholder="https://youtube.com/..." />
      </div>

      <div className="flex justify-end pt-2">
        <button className="btn-primary" disabled={saving}>
          {saving && <Spinner className="h-4 w-4" />}
          {saving ? 'Saving…' : 'Save details'}
        </button>
      </div>
    </form>
  );
}
