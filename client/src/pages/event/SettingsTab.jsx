import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../lib/api';
import { Alert, Spinner, Modal, statusBadge } from '../../components/ui';
import { publicUrl } from '../../lib/format';

export default function SettingsTab({ event, onSaved }) {
  const navigate = useNavigate();
  const [busy, setBusy] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(false);

  const url = publicUrl(event.slug);

  const setStatus = async (status) => {
    setError('');
    setSuccess('');
    setBusy(status);
    try {
      await api.patch(`/events/${event._id}/status`, { status });
      setSuccess(`Event status updated to "${status}"`);
      onSaved();
    } catch (err) {
      setError(err.friendlyMessage);
    } finally {
      setBusy('');
    }
  };

  const del = async () => {
    setBusy('delete');
    try {
      await api.delete(`/events/${event._id}`);
      navigate('/app/events');
    } catch (err) {
      setError(err.friendlyMessage);
      setBusy('');
    }
  };

  const checks = [
    { ok: event.ticketCategories?.length > 0, label: 'At least one ticket category' },
    { ok: event.formFields?.length > 0, label: 'At least one registration field' },
    { ok: !!event.date, label: 'Event date set' },
    { ok: event.locationType === 'online' || !!event.venue, label: 'Venue / online link set' },
  ];

  return (
    <div className="space-y-6">
      {error && <Alert onClose={() => setError('')}>{error}</Alert>}
      {success && <Alert type="success" onClose={() => setSuccess('')}>{success}</Alert>}

      <div className="card p-6">
        <div className="flex items-center justify-between">
          <h3 className="font-semibold text-slate-900">Publishing</h3>
          {statusBadge(event.status)}
        </div>
        <p className="mt-2 text-sm text-slate-500">
          Publish to make the event page and registration form public. You can unpublish, close registrations or cancel at any time.
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          {event.status !== 'published' && event.status !== 'cancelled' && (
            <button className="btn-primary" onClick={() => setStatus('published')} disabled={!!busy}>
              {busy === 'published' && <Spinner className="h-4 w-4" />} Publish
            </button>
          )}
          {event.status === 'published' && (
            <>
              <button className="btn-secondary" onClick={() => setStatus('unpublished')} disabled={!!busy}>Unpublish</button>
              <button className="btn-secondary" onClick={() => setStatus('closed')} disabled={!!busy}>Close registrations</button>
            </>
          )}
          {event.status === 'closed' && (
            <button className="btn-primary" onClick={() => setStatus('published')} disabled={!!busy}>Reopen registrations</button>
          )}
          {event.status !== 'cancelled' && (
            <button className="btn-danger" onClick={() => setStatus('cancelled')} disabled={!!busy}>Cancel event</button>
          )}
        </div>

        <div className="mt-5 space-y-2 rounded-xl bg-slate-50 p-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Readiness checklist</p>
          {checks.map((c) => (
            <p key={c.label} className={`text-sm ${c.ok ? 'text-emerald-600' : 'text-slate-500'}`}>
              {c.ok ? '✓' : '○'} {c.label}
            </p>
          ))}
        </div>

        {['published', 'closed'].includes(event.status) && (
          <div className="mt-4 rounded-xl border border-slate-200 p-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Public link</p>
            <div className="mt-1 flex flex-wrap items-center gap-2">
              <a href={url} target="_blank" rel="noreferrer" className="break-all text-sm text-brand-600 hover:underline">{url}</a>
              <button className="btn-ghost text-xs" onClick={() => navigator.clipboard?.writeText(url)}>Copy</button>
            </div>
          </div>
        )}
      </div>

      <div className="card border-red-200 p-6">
        <h3 className="font-semibold text-red-700">Danger zone</h3>
        <p className="mt-1 text-sm text-slate-500">Deleting an event permanently removes it and all its registrations.</p>
        <button className="btn-danger mt-4" onClick={() => setConfirmDelete(true)}>Delete event</button>
      </div>

      <Modal
        open={confirmDelete}
        onClose={() => setConfirmDelete(false)}
        title="Delete this event?"
        footer={
          <>
            <button className="btn-secondary" onClick={() => setConfirmDelete(false)}>Cancel</button>
            <button className="btn-danger" onClick={del} disabled={busy === 'delete'}>
              {busy === 'delete' && <Spinner className="h-4 w-4" />} Delete permanently
            </button>
          </>
        }
      >
        <p className="text-sm text-slate-600">
          This will delete <strong>{event.name}</strong> and every registration associated with it. This cannot be undone.
        </p>
      </Modal>
    </div>
  );
}
