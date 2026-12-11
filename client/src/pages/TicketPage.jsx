import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../lib/api';
import { PageLoader, Alert, Spinner } from '../components/ui';
import { formatDate, formatDateTime } from '../lib/format';

export default function TicketPage() {
  const { registrationId } = useParams();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .get(`/public/tickets/${registrationId}`)
      .then(({ data }) => setData(data))
      .catch((e) => setError(e.friendlyMessage));
  }, [registrationId]);

  if (error)
    return (
      <div className="flex min-h-screen flex-col items-center justify-center px-4 text-center">
        <p className="text-5xl">🎟️</p>
        <h1 className="mt-4 text-2xl font-bold">Ticket not found</h1>
        <p className="mt-2 text-slate-500">{error}</p>
        <Link to="/" className="btn-primary mt-6">Go home</Link>
      </div>
    );
  if (!data) return <PageLoader label="Loading your ticket…" />;

  const { registration, event, organization, qrCode } = data;

  return (
    <div className="min-h-screen bg-gradient-to-br from-brand-50 via-white to-purple-50 px-4 py-10">
      <div className="mx-auto max-w-2xl">
        <div className="mb-6 text-center print:hidden">
          <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-3xl">✓</div>
          <h1 className="text-2xl font-bold text-slate-900">You're registered!</h1>
          <p className="mt-1 text-sm text-slate-500">A confirmation email has been sent to {registration.email}.</p>
        </div>

        <div className="card overflow-hidden">
          <div className="bg-gradient-to-r from-brand-600 to-purple-600 px-6 py-6 text-white">
            <p className="text-xs uppercase tracking-wide text-white/70">{event.name}</p>
            <p className="mt-1 text-sm text-white/90">{formatDate(event.date)} · {event.startTime}{event.endTime ? `–${event.endTime}` : ''}</p>
            <p className="mt-0.5 text-sm text-white/90">
              {event.locationType === 'online' ? 'Online event' : event.venue}
            </p>
          </div>

          <div className="grid gap-6 p-6 sm:grid-cols-[1fr_auto]">
            <div className="space-y-3">
              <div>
                <p className="text-xs text-slate-400">Attendee</p>
                <p className="text-lg font-semibold text-slate-900">{registration.name || 'Guest'}</p>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <p className="text-xs text-slate-400">Ticket category</p>
                  <p className="font-medium text-slate-800">{registration.ticketCategory?.name || 'General'}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-400">Status</p>
                  <p className="font-medium capitalize text-emerald-600">{registration.status}</p>
                </div>
                <div className="col-span-2">
                  <p className="text-xs text-slate-400">Registration ID</p>
                  <p className="font-mono text-sm font-semibold text-slate-900">{registration.registrationId}</p>
                </div>
              </div>
              <div>
                <p className="text-xs text-slate-400">Registered</p>
                <p className="text-sm text-slate-600">{formatDateTime(registration.createdAt)}</p>
              </div>
              {event.locationType === 'online' && event.onlineLink && (
                <div>
                  <p className="text-xs text-slate-400">Join link</p>
                  <a href={event.onlineLink} className="break-all text-sm text-brand-600 hover:underline">{event.onlineLink}</a>
                </div>
              )}
            </div>
            <div className="flex flex-col items-center justify-center">
              <img src={qrCode} alt="Ticket QR code" className="h-40 w-40 rounded-lg border border-slate-200" />
              <p className="mt-2 text-center text-xs text-slate-400">Show this at the venue</p>
            </div>
          </div>

          <div className="border-t border-dashed border-slate-200 px-6 py-4 text-sm text-slate-500">
            Organized by <span className="font-medium text-slate-700">{organization?.name}</span>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap justify-center gap-3 print:hidden">
          <button className="btn-primary" onClick={() => window.print()}>Download / print ticket</button>
          <Link to={`/event/${event.slug}`} className="btn-secondary">Back to event</Link>
        </div>
      </div>
    </div>
  );
}
