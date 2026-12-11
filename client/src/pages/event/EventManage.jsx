import { useEffect, useState, useCallback } from 'react';
import { useParams, Link, useSearchParams } from 'react-router-dom';
import api from '../../lib/api';
import { PageLoader, Alert, statusBadge } from '../../components/ui';
import { publicUrl } from '../../lib/format';
import OverviewTab from './OverviewTab';
import LandingBuilder from './LandingBuilder';
import FormBuilder from './FormBuilder';
import TicketsTab from './TicketsTab';
import ParticipantsTab from './ParticipantsTab';
import SettingsTab from './SettingsTab';

const TABS = [
  { key: 'overview', label: 'Overview' },
  { key: 'landing', label: 'Landing page' },
  { key: 'form', label: 'Registration form' },
  { key: 'tickets', label: 'Tickets' },
  { key: 'participants', label: 'Participants' },
  { key: 'settings', label: 'Settings' },
];

export default function EventManage() {
  const { id } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const tab = searchParams.get('tab') || 'overview';
  const [event, setEvent] = useState(null);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);

  const load = useCallback(() => {
    api
      .get(`/events/${id}`)
      .then(({ data }) => setEvent(data.event))
      .catch((e) => setError(e.friendlyMessage));
  }, [id]);

  useEffect(() => { load(); }, [load]);

  if (error) return <Alert>{error}</Alert>;
  if (!event) return <PageLoader />;

  const url = publicUrl(event.slug);

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      window.prompt('Copy this link', url);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <Link to="/app/events" className="text-sm text-slate-500 hover:text-brand-600">← All events</Link>
          <div className="mt-1 flex flex-wrap items-center gap-3">
            <h1 className="truncate text-2xl font-bold text-slate-900">{event.name}</h1>
            {statusBadge(event.status)}
          </div>
          <p className="mt-1 text-sm text-slate-500">Public link: <span className="text-slate-700">/event/{event.slug}</span></p>
        </div>
        <div className="flex flex-wrap gap-2">
          {['published', 'closed'].includes(event.status) && (
            <a href={url} target="_blank" rel="noreferrer" className="btn-secondary">View public page ↗</a>
          )}
          <button onClick={copyLink} className="btn-primary">{copied ? 'Copied!' : 'Copy public link'}</button>
        </div>
      </div>

      <div className="flex gap-1 overflow-x-auto border-b border-slate-200 pb-px">
        {TABS.map((t) => (
          <button
            key={t.key}
            onClick={() => setSearchParams({ tab: t.key })}
            className={`whitespace-nowrap border-b-2 px-4 py-2.5 text-sm font-medium transition ${
              tab === t.key
                ? 'border-brand-600 text-brand-700'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'overview' && <OverviewTab event={event} onSaved={load} />}
      {tab === 'landing' && <LandingBuilder event={event} onSaved={load} />}
      {tab === 'form' && <FormBuilder event={event} onSaved={load} />}
      {tab === 'tickets' && <TicketsTab event={event} onSaved={load} />}
      {tab === 'participants' && <ParticipantsTab event={event} />}
      {tab === 'settings' && <SettingsTab event={event} onSaved={load} />}
    </div>
  );
}
