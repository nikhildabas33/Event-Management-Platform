import { useEffect, useState, useCallback } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { PageLoader, Alert, StatCard, EmptyState, statusBadge, Badge } from '../components/ui';
import { formatDate } from '../lib/format';

export default function Admin() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [tab, setTab] = useState('organizations');
  const [data, setData] = useState({ stats: null, organizations: [], events: [] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState('');

  const load = useCallback(async () => {
    try {
      const [s, o, e] = await Promise.all([
        api.get('/admin/stats'),
        api.get('/admin/organizations'),
        api.get('/admin/events'),
      ]);
      setData({ stats: s.data.stats, organizations: o.data.organizations, events: e.data.events });
    } catch (err) {
      setError(err.friendlyMessage);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const toggleOrg = async (org) => {
    setBusy(org.id);
    try {
      await api.patch(`/admin/organizations/${org.id}`, { isActive: !org.isActive });
      await load();
    } catch (err) {
      setError(err.friendlyMessage);
    } finally {
      setBusy('');
    }
  };

  const toggleTakedown = async (event) => {
    setBusy(event._id);
    try {
      await api.patch(`/admin/events/${event._id}`, { isTakenDown: !event.isTakenDown });
      await load();
    } catch (err) {
      setError(err.friendlyMessage);
    } finally {
      setBusy('');
    }
  };

  const removeEvent = async (event) => {
    if (!window.confirm(`Permanently delete "${event.name}" and all its registrations?`)) return;
    setBusy(event._id);
    try {
      await api.delete(`/admin/events/${event._id}`);
      await load();
    } catch (err) {
      setError(err.friendlyMessage);
    } finally {
      setBusy('');
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  if (loading) return <PageLoader />;

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="border-b border-slate-200 bg-slate-900 text-white">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-600 text-lg font-black">E</span>
            <div>
              <p className="text-sm font-semibold leading-tight">Eventra</p>
              <p className="text-xs text-slate-400">Platform admin</p>
            </div>
          </div>
          <div className="flex items-center gap-3 text-sm">
            <span className="hidden text-slate-300 sm:inline">{user?.email}</span>
            <button className="rounded-lg bg-white/10 px-3 py-1.5 hover:bg-white/20" onClick={handleLogout}>Logout</button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
        {error && <Alert onClose={() => setError('')}>{error}</Alert>}

        <div>
          <h1 className="text-2xl font-bold text-slate-900">Admin overview</h1>
          <p className="mt-1 text-sm text-slate-500">Moderate organizations and events across the platform.</p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard label="Organizations" value={data.stats.totalOrganizations} accent="brand" />
          <StatCard label="Total events" value={data.stats.totalEvents} accent="purple" />
          <StatCard label="Published" value={data.stats.totalPublished} accent="green" />
          <StatCard label="Registrations" value={data.stats.totalRegistrations} accent="amber" />
        </div>

        <div className="flex gap-1 border-b border-slate-200">
          {[
            ['organizations', `Organizations (${data.organizations.length})`],
            ['events', `Events (${data.events.length})`],
          ].map(([key, label]) => (
            <button key={key} onClick={() => setTab(key)}
              className={`border-b-2 px-4 py-2.5 text-sm font-medium ${tab === key ? 'border-brand-600 text-brand-700' : 'border-transparent text-slate-500 hover:text-slate-800'}`}>
              {label}
            </button>
          ))}
        </div>

        {tab === 'organizations' && (
          data.organizations.length ? (
            <div className="card overflow-hidden">
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-slate-200 text-sm">
                  <thead className="bg-slate-50 text-left text-xs uppercase tracking-wide text-slate-500">
                    <tr>
                      <th className="px-4 py-3">Organization</th>
                      <th className="px-4 py-3">Contact</th>
                      <th className="px-4 py-3">Events</th>
                      <th className="px-4 py-3">Status</th>
                      <th className="px-4 py-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {data.organizations.map((o) => (
                      <tr key={o.id} className="hover:bg-slate-50">
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2">
                            {o.logo ? <img src={o.logo} alt="" className="h-8 w-8 rounded-full object-cover" /> : (
                              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-brand-100 text-xs font-bold text-brand-700">{o.name[0]}</span>
                            )}
                            <div>
                              <p className="font-medium text-slate-800">{o.name}</p>
                              <p className="text-xs text-slate-400">Joined {formatDate(o.createdAt)}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3 text-slate-600">{o.email}<br /><span className="text-xs text-slate-400">{o.phone}</span></td>
                        <td className="px-4 py-3">{o.eventCount}</td>
                        <td className="px-4 py-3">{o.isActive ? <Badge color="green">Active</Badge> : <Badge color="red">Deactivated</Badge>}</td>
                        <td className="px-4 py-3 text-right">
                          <button className={o.isActive ? 'text-sm text-red-600 hover:underline' : 'text-sm text-emerald-600 hover:underline'}
                            disabled={busy === o.id} onClick={() => toggleOrg(o)}>
                            {o.isActive ? 'Deactivate' : 'Activate'}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ) : <EmptyState icon="🏢" title="No organizations yet" />
        )}

        {tab === 'events' && (
          data.events.length ? (
            <div className="card overflow-hidden">
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-slate-200 text-sm">
                  <thead className="bg-slate-50 text-left text-xs uppercase tracking-wide text-slate-500">
                    <tr>
                      <th className="px-4 py-3">Event</th>
                      <th className="px-4 py-3">Organization</th>
                      <th className="px-4 py-3">Date</th>
                      <th className="px-4 py-3">Status</th>
                      <th className="px-4 py-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {data.events.map((e) => (
                      <tr key={e._id} className="hover:bg-slate-50">
                        <td className="px-4 py-3">
                          <p className="font-medium text-slate-800">{e.name}</p>
                          <p className="text-xs text-slate-400">/{e.slug}</p>
                        </td>
                        <td className="px-4 py-3 text-slate-600">{e.organization?.name || '—'}</td>
                        <td className="px-4 py-3 text-slate-600">{formatDate(e.date)}</td>
                        <td className="px-4 py-3">
                          <div className="flex flex-wrap gap-1">
                            {statusBadge(e.status)}
                            {e.isTakenDown && <Badge color="red">Taken down</Badge>}
                          </div>
                        </td>
                        <td className="px-4 py-3 text-right">
                          <div className="flex justify-end gap-3">
                            {['published', 'closed'].includes(e.status) && (
                              <a href={`/event/${e.slug}`} target="_blank" rel="noreferrer" className="text-sm text-brand-600 hover:underline">View</a>
                            )}
                            <button className="text-sm text-amber-600 hover:underline" disabled={busy === e._id} onClick={() => toggleTakedown(e)}>
                              {e.isTakenDown ? 'Restore' : 'Take down'}
                            </button>
                            <button className="text-sm text-red-600 hover:underline" disabled={busy === e._id} onClick={() => removeEvent(e)}>Delete</button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ) : <EmptyState icon="📅" title="No events yet" />
        )}
      </main>
    </div>
  );
}
