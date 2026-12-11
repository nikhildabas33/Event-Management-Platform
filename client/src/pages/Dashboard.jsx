import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { StatCard, PageLoader, Alert, EmptyState, statusBadge } from '../components/ui';
import { formatDate, formatDateTime } from '../lib/format';

function EventMini({ event }) {
  return (
    <Link
      to={`/app/events/${event._id}`}
      className="flex items-center gap-4 rounded-xl border border-slate-200 bg-white p-4 transition hover:border-brand-300 hover:shadow-sm"
    >
      <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-brand-50 text-xl">
        {event.banner ? <img src={event.banner} alt="" className="h-full w-full object-cover" /> : '📅'}
      </div>
      <div className="min-w-0 flex-1">
        <p className="truncate font-semibold text-slate-800">{event.name}</p>
        <p className="text-xs text-slate-500">{formatDate(event.date)} · {event.venue || (event.locationType === 'online' ? 'Online' : 'Venue TBD')}</p>
      </div>
      {statusBadge(event.status)}
    </Link>
  );
}

export default function Dashboard() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .get('/dashboard')
      .then(({ data }) => setData(data))
      .catch((e) => setError(e.friendlyMessage));
  }, []);

  if (error) return <Alert>{error}</Alert>;
  if (!data) return <PageLoader />;

  const { stats, upcoming, past, recentRegistrations } = data;

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Welcome back, {user?.name}</h1>
          <p className="mt-1 text-sm text-slate-500">Here is what is happening across your events.</p>
        </div>
        <Link to="/app/events/new" className="btn-primary">
          + Create event
        </Link>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Total events" value={stats.totalEvents} hint="All time" accent="brand" />
        <StatCard label="Active events" value={stats.activeEvents} hint="Currently published" accent="green" />
        <StatCard label="Total registrations" value={stats.totalRegistrations} hint="Across all events" accent="purple" />
        <StatCard label="Upcoming" value={upcoming.length} hint="Events coming up" accent="amber" />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <section>
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-lg font-semibold text-slate-900">Upcoming events</h2>
            <Link to="/app/events" className="text-sm font-medium text-brand-600 hover:underline">View all</Link>
          </div>
          {upcoming.length ? (
            <div className="space-y-3">
              {upcoming.map((e) => <EventMini key={e._id} event={e} />)}
            </div>
          ) : (
            <EmptyState
              icon="📅"
              title="No upcoming events"
              description="Create your first event and publish it in minutes."
              action={<Link to="/app/events/new" className="btn-primary">Create event</Link>}
            />
          )}
        </section>

        <section>
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-lg font-semibold text-slate-900">Recent registrations</h2>
          </div>
          {recentRegistrations.length ? (
            <div className="card divide-y divide-slate-100">
              {recentRegistrations.map((r) => (
                <div key={r._id} className="flex items-center justify-between gap-3 px-4 py-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-slate-800">{r.name || r.email || 'Participant'}</p>
                    <p className="truncate text-xs text-slate-500">{r.event?.name}</p>
                  </div>
                  <div className="shrink-0 text-right">
                    <p className="text-xs text-slate-400">{formatDateTime(r.createdAt)}</p>
                    <p className="text-xs font-medium text-slate-500">{r.ticketCategory?.name || '—'}</p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <EmptyState icon="🧾" title="No registrations yet" description="Share your public event link to start collecting registrations." />
          )}
        </section>
      </div>

      {past.length > 0 && (
        <section>
          <h2 className="mb-3 text-lg font-semibold text-slate-900">Past events</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            {past.map((e) => <EventMini key={e._id} event={e} />)}
          </div>
        </section>
      )}
    </div>
  );
}
