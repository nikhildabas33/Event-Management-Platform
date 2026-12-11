import { useEffect, useState, useCallback } from 'react';
import api from '../../lib/api';
import { Alert, PageLoader, Spinner, Modal, EmptyState } from '../../components/ui';
import { formatDateTime, formatDate } from '../../lib/format';

export default function ParticipantsTab({ event }) {
  const [participants, setParticipants] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selected, setSelected] = useState(null);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [filters, setFilters] = useState({ search: '', category: '', from: '', to: '' });
  const [query, setQuery] = useState({ search: '', category: '', from: '', to: '' });

  useEffect(() => {
    api.get(`/events/${event._id}/stats`).then(({ data }) => setStats(data)).catch(() => {});
  }, [event._id]);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = { page, limit: 15 };
      Object.entries(query).forEach(([k, v]) => v && (params[k] = v));
      const { data } = await api.get(`/events/${event._id}/participants`, { params });
      setParticipants(data.participants);
      setTotal(data.total);
      setPages(Math.max(data.pages, 1));
    } catch (e) {
      setError(e.friendlyMessage);
    } finally {
      setLoading(false);
    }
  }, [event._id, page, query]);

  useEffect(() => { load(); }, [load]);

  const applyFilters = (e) => {
    e?.preventDefault();
    setPage(1);
    setQuery({ ...filters });
  };

  const reset = () => {
    const blank = { search: '', category: '', from: '', to: '' };
    setFilters(blank);
    setQuery(blank);
    setPage(1);
  };

  const exportCsv = async () => {
    try {
      const res = await api.get(`/events/${event._id}/participants/export`, { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const a = document.createElement('a');
      a.href = url;
      a.download = `${event.slug}-participants.csv`;
      a.click();
      window.URL.revokeObjectURL(url);
    } catch (e) {
      setError(e.friendlyMessage || 'Export failed');
    }
  };

  return (
    <div className="space-y-6">
      {error && <Alert onClose={() => setError('')}>{error}</Alert>}

      {stats && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="card p-4"><p className="text-sm text-slate-500">Total registrations</p><p className="mt-1 text-2xl font-bold">{stats.totalRegistrations}</p></div>
          <div className="card p-4"><p className="text-sm text-slate-500">Seats remaining</p><p className="mt-1 text-2xl font-bold">{stats.seatsRemaining ?? '∞'}</p></div>
          {stats.perCategory.slice(0, 2).map((c) => (
            <div key={c.id} className="card p-4">
              <p className="text-sm text-slate-500">{c.name}</p>
              <p className="mt-1 text-2xl font-bold">{c.sold}<span className="text-sm font-normal text-slate-400"> / {c.quantity}</span></p>
            </div>
          ))}
        </div>
      )}

      {stats?.overTime?.length > 0 && (
        <div className="card p-5">
          <h3 className="mb-4 text-sm font-semibold text-slate-800">Registrations over time</h3>
          <div className="flex h-32 items-end gap-1.5">
            {(() => {
              const max = Math.max(...stats.overTime.map((d) => d.count), 1);
              return stats.overTime.map((d) => (
                <div key={d.date} className="group relative flex flex-1 flex-col items-center justify-end">
                  <div className="w-full rounded-t bg-brand-500 transition hover:bg-brand-600" style={{ height: `${(d.count / max) * 100}%`, minHeight: 4 }} />
                  <span className="pointer-events-none absolute -top-7 hidden whitespace-nowrap rounded bg-slate-800 px-2 py-1 text-xs text-white group-hover:block">
                    {d.count} · {formatDate(d.date)}
                  </span>
                </div>
              ));
            })()}
          </div>
        </div>
      )}

      <form onSubmit={applyFilters} className="card flex flex-wrap items-end gap-3 p-4">
        <div className="min-w-[180px] flex-1">
          <label className="label">Search</label>
          <input className="input" placeholder="Name, email, phone or ID" value={filters.search}
            onChange={(e) => setFilters({ ...filters, search: e.target.value })} />
        </div>
        <div>
          <label className="label">Category</label>
          <select className="input" value={filters.category} onChange={(e) => setFilters({ ...filters, category: e.target.value })}>
            <option value="">All</option>
            {event.ticketCategories.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
          </select>
        </div>
        <div>
          <label className="label">From</label>
          <input type="date" className="input" value={filters.from} onChange={(e) => setFilters({ ...filters, from: e.target.value })} />
        </div>
        <div>
          <label className="label">To</label>
          <input type="date" className="input" value={filters.to} onChange={(e) => setFilters({ ...filters, to: e.target.value })} />
        </div>
        <button className="btn-primary">Apply</button>
        <button type="button" className="btn-secondary" onClick={reset}>Reset</button>
        <button type="button" className="btn-secondary ml-auto" onClick={exportCsv}>⬇ Export CSV</button>
      </form>

      {loading ? (
        <PageLoader label="Loading participants…" />
      ) : participants.length === 0 ? (
        <EmptyState icon="🧾" title="No participants found" description="Registrations will appear here once people sign up." />
      ) : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-sm">
              <thead className="bg-slate-50 text-left text-xs uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-4 py-3">Participant</th>
                  <th className="px-4 py-3">Email</th>
                  <th className="px-4 py-3">Phone</th>
                  <th className="px-4 py-3">Ticket</th>
                  <th className="px-4 py-3">Registered</th>
                  <th className="px-4 py-3"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {participants.map((p) => (
                  <tr key={p._id} className="hover:bg-slate-50">
                    <td className="px-4 py-3">
                      <p className="font-medium text-slate-800">{p.name || '—'}</p>
                      <p className="text-xs text-slate-400">{p.registrationId}</p>
                    </td>
                    <td className="px-4 py-3 text-slate-600">{p.email || '—'}</td>
                    <td className="px-4 py-3 text-slate-600">{p.phone || '—'}</td>
                    <td className="px-4 py-3">{p.ticketCategory?.name || '—'}</td>
                    <td className="px-4 py-3 text-slate-500">{formatDateTime(p.createdAt)}</td>
                    <td className="px-4 py-3 text-right">
                      <button className="text-sm font-medium text-brand-600 hover:underline" onClick={() => setSelected(p)}>View</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="flex items-center justify-between border-t border-slate-200 px-4 py-3 text-sm text-slate-500">
            <span>{total} participant{total === 1 ? '' : 's'}</span>
            <div className="flex items-center gap-2">
              <button className="btn-secondary" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>Prev</button>
              <span>Page {page} of {pages}</span>
              <button className="btn-secondary" disabled={page >= pages} onClick={() => setPage((p) => p + 1)}>Next</button>
            </div>
          </div>
        </div>
      )}

      <Modal open={!!selected} onClose={() => setSelected(null)} title="Participant details" wide>
        {selected && (
          <div className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-2">
              <div><p className="text-xs text-slate-400">Registration ID</p><p className="font-medium">{selected.registrationId}</p></div>
              <div><p className="text-xs text-slate-400">Ticket category</p><p className="font-medium">{selected.ticketCategory?.name || '—'}</p></div>
              <div><p className="text-xs text-slate-400">Registered at</p><p className="font-medium">{formatDateTime(selected.createdAt)}</p></div>
              <div><p className="text-xs text-slate-400">Status</p><p className="font-medium capitalize">{selected.status?.replace('_', ' ')}</p></div>
            </div>
            <div className="rounded-xl border border-slate-200">
              <p className="border-b border-slate-100 px-4 py-2 text-xs font-semibold uppercase text-slate-500">Submitted fields</p>
              <dl className="divide-y divide-slate-100">
                {Object.entries(selected.fieldValues || {}).map(([k, v]) => (
                  <div key={k} className="flex justify-between gap-4 px-4 py-2.5 text-sm">
                    <dt className="text-slate-500">{k}</dt>
                    <dd className="text-right font-medium text-slate-800">{String(v)}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
