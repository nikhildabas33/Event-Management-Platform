import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../lib/api';
import { PageLoader, Alert, EmptyState, statusBadge } from '../components/ui';
import { formatDate, publicUrl } from '../lib/format';

export default function Events() {
  const [events, setEvents] = useState(null);
  const [error, setError] = useState('');
  const [q, setQ] = useState('');
  const [status, setStatus] = useState('all');

  useEffect(() => {
    api
      .get('/events')
      .then(({ data }) => setEvents(data.events))
      .catch((e) => setError(e.friendlyMessage));
  }, []);

  const filtered = useMemo(() => {
    if (!events) return [];
    return events.filter((e) => {
      const matchesQ = !q || e.name.toLowerCase().includes(q.toLowerCase()) || e.slug.includes(q.toLowerCase());
      const matchesStatus = status === 'all' || e.status === status;
      return matchesQ && matchesStatus;
    });
  }, [events, q, status]);

  if (error) return <Alert>{error}</Alert>;
  if (!events) return <PageLoader />;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Events</h1>
          <p className="mt-1 text-sm text-slate-500">{events.length} event{events.length === 1 ? '' : 's'} in your workspace.</p>
        </div>
        <Link to="/app/events/new" className="btn-primary">+ Create event</Link>
      </div>

      <div className="flex flex-wrap gap-3">
        <input className="input max-w-xs" placeholder="Search events…" value={q} onChange={(e) => setQ(e.target.value)} />
        <select className="input max-w-[180px]" value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="all">All statuses</option>
          <option value="draft">Draft</option>
          <option value="published">Published</option>
          <option value="unpublished">Unpublished</option>
          <option value="closed">Closed</option>
          <option value="cancelled">Cancelled</option>
        </select>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon="🔍"
          title="No events found"
          description={events.length ? 'Try a different search or filter.' : 'Create your first event to get started.'}
          action={<Link to="/app/events/new" className="btn-primary">Create event</Link>}
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((e) => (
            <div key={e._id} className="card overflow-hidden transition hover:shadow-md">
              <div className="h-28 bg-gradient-to-br from-brand-500 to-purple-600">
                {e.banner && <img src={e.banner} alt="" className="h-full w-full object-cover" />}
              </div>
              <div className="p-5">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="font-semibold text-slate-900">{e.name}</h3>
                  {statusBadge(e.status)}
                </div>
                <p className="mt-1 text-sm text-slate-500">
                  {formatDate(e.date)} · {e.locationType === 'online' ? 'Online' : e.venue || 'Venue TBD'}
                </p>
                <p className="mt-1 truncate text-xs text-slate-400">/{e.slug}</p>
                <div className="mt-4 flex items-center gap-2">
                  <Link to={`/app/events/${e._id}`} className="btn-secondary flex-1">Manage</Link>
                  {['published', 'closed'].includes(e.status) && (
                    <a href={publicUrl(e.slug)} target="_blank" rel="noreferrer" className="btn-ghost">View</a>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
