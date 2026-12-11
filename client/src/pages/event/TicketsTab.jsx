import { useState } from 'react';
import api from '../../lib/api';
import { Alert, Spinner } from '../../components/ui';
import { toInputDateTime } from '../../lib/format';

export default function TicketsTab({ event, onSaved }) {
  const [tickets, setTickets] = useState(() =>
    (event.ticketCategories || []).map((t) => ({
      id: t.id,
      name: t.name,
      description: t.description || '',
      quantity: t.quantity,
      sold: t.sold,
    }))
  );
  const [meta, setMeta] = useState({
    maxRegistrations: event.maxRegistrations || '',
    registrationStart: toInputDateTime(event.registrationStart),
    registrationEnd: toInputDateTime(event.registrationEnd),
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const update = (idx, patch) => setTickets(tickets.map((t, i) => (i === idx ? { ...t, ...patch } : t)));
  const add = () =>
    setTickets([...tickets, { id: `tkt_${Date.now()}`, name: '', description: '', quantity: 50, sold: 0 }]);
  const remove = (idx) => setTickets(tickets.filter((_, i) => i !== idx));

  const save = async () => {
    setError('');
    setSuccess('');
    if (tickets.some((t) => !t.name.trim())) return setError('Every category needs a name');
    if (tickets.some((t) => Number(t.quantity) < (t.sold || 0)))
      return setError('Quantity cannot be lower than the number already sold');
    setSaving(true);
    try {
      await api.put(`/events/${event._id}/tickets`, {
        ticketCategories: tickets.map((t) => ({
          id: t.id, name: t.name.trim(), description: t.description, quantity: Number(t.quantity) || 0,
        })),
        maxRegistrations: Number(meta.maxRegistrations) || 0,
        registrationStart: meta.registrationStart || undefined,
        registrationEnd: meta.registrationEnd || undefined,
      });
      setSuccess('Tickets saved');
      onSaved();
    } catch (err) {
      setError(err.friendlyMessage);
    } finally {
      setSaving(false);
    }
  };

  const totalSold = tickets.reduce((s, t) => s + (t.sold || 0), 0);
  const totalCapacity = tickets.reduce((s, t) => s + (Number(t.quantity) || 0), 0);

  return (
    <div className="space-y-4">
      {error && <Alert onClose={() => setError('')}>{error}</Alert>}
      {success && <Alert type="success" onClose={() => setSuccess('')}>{success}</Alert>}

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="card p-4"><p className="text-sm text-slate-500">Total capacity</p><p className="mt-1 text-2xl font-bold">{totalCapacity}</p></div>
        <div className="card p-4"><p className="text-sm text-slate-500">Sold</p><p className="mt-1 text-2xl font-bold">{totalSold}</p></div>
        <div className="card p-4"><p className="text-sm text-slate-500">Remaining</p><p className="mt-1 text-2xl font-bold">{Math.max(totalCapacity - totalSold, 0)}</p></div>
      </div>

      <div className="card space-y-4 p-5">
        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="label">Max registrations</label>
            <input type="number" min="0" className="input" value={meta.maxRegistrations}
              onChange={(e) => setMeta({ ...meta, maxRegistrations: e.target.value })} placeholder="0 = unlimited" />
          </div>
          <div>
            <label className="label">Registration opens</label>
            <input type="datetime-local" className="input" value={meta.registrationStart}
              onChange={(e) => setMeta({ ...meta, registrationStart: e.target.value })} />
          </div>
          <div>
            <label className="label">Registration closes</label>
            <input type="datetime-local" className="input" value={meta.registrationEnd}
              onChange={(e) => setMeta({ ...meta, registrationEnd: e.target.value })} />
          </div>
        </div>
      </div>

      <div className="space-y-3">
        {tickets.map((t, i) => (
          <div key={t.id} className="card p-4">
            <div className="grid gap-3 sm:grid-cols-[1fr_1.5fr_110px_100px_40px] sm:items-end">
              <div>
                <label className="label">Name</label>
                <input className="input" value={t.name} onChange={(e) => update(i, { name: e.target.value })} placeholder="General" />
              </div>
              <div>
                <label className="label">Description</label>
                <input className="input" value={t.description} onChange={(e) => update(i, { description: e.target.value })} />
              </div>
              <div>
                <label className="label">Quantity</label>
                <input type="number" min="0" className="input" value={t.quantity} onChange={(e) => update(i, { quantity: e.target.value })} />
              </div>
              <div>
                <label className="label">Sold</label>
                <div className="input bg-slate-50 text-slate-500">{t.sold || 0}</div>
              </div>
              <button onClick={() => remove(i)} className="btn-ghost text-red-500">×</button>
            </div>
          </div>
        ))}
        <button className="btn-secondary" onClick={add}>+ Add category</button>
      </div>

      <div className="flex justify-end">
        <button className="btn-primary" onClick={save} disabled={saving}>
          {saving && <Spinner className="h-4 w-4" />}
          {saving ? 'Saving…' : 'Save tickets'}
        </button>
      </div>
    </div>
  );
}
