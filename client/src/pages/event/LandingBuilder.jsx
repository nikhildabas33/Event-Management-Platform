import { useState } from 'react';
import api from '../../lib/api';
import { Alert, Spinner } from '../../components/ui';
import ImageUpload from '../../components/ImageUpload';
import LandingRenderer from '../../components/LandingRenderer';

const SECTION_TYPES = [
  { type: 'about', label: 'About the Event' },
  { type: 'highlights', label: 'Highlights' },
  { type: 'schedule', label: 'Schedule' },
  { type: 'speakers', label: 'Speakers / Guests' },
  { type: 'sponsors', label: 'Sponsors' },
  { type: 'venue', label: 'Venue Details' },
  { type: 'faqs', label: 'FAQs' },
  { type: 'contact', label: 'Contact' },
  { type: 'custom', label: 'Custom text block' },
];

const rid = () => `sec_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;

function makeSection(type) {
  const labels = Object.fromEntries(SECTION_TYPES.map((s) => [s.type, s.label]));
  const base = { id: rid(), type, title: labels[type] || 'New section', enabled: true, text: '', items: [] };
  if (type === 'highlights') base.items = ['New highlight'];
  if (type === 'schedule') base.items = [{ time: '10:00', title: 'Session title', description: '' }];
  if (type === 'speakers') base.items = [{ name: 'Speaker name', role: 'Title', bio: '', image: '' }];
  if (type === 'sponsors') base.items = [{ name: 'Sponsor name', logo: '' }];
  if (type === 'faqs') base.items = [{ question: 'Question?', answer: 'Answer.' }];
  if (type === 'contact') base.items = [{ email: '', phone: '', address: '' }];
  return base;
}

function ListItemRow({ children, onRemove }) {
  return (
    <div className="flex items-start gap-2 rounded-lg border border-slate-200 p-2">
      <div className="flex-1 space-y-2">{children}</div>
      <button type="button" onClick={onRemove} className="text-lg leading-none text-red-500 hover:text-red-700">×</button>
    </div>
  );
}

function SectionEditor({ section, onChange }) {
  const { type, items = [] } = section;
  const setItems = (next) => onChange({ items: next });
  const updateItem = (i, patch) =>
    setItems(
      items.map((it, idx) => {
        if (idx !== i) return it;
        if (typeof it === 'string' || typeof patch === 'string') return patch;
        return { ...it, ...patch };
      })
    );

  if (['about', 'custom', 'venue'].includes(type)) {
    return (
      <textarea
        rows={4}
        className="input"
        value={section.text || ''}
        onChange={(e) => onChange({ text: e.target.value })}
        placeholder="Write the content for this section…"
      />
    );
  }

  if (type === 'contact') {
    const c = items[0] || {};
    return (
      <div className="grid gap-2 sm:grid-cols-3">
        {['email', 'phone', 'address'].map((k) => (
          <input key={k} className="input" placeholder={k} value={c[k] || ''}
            onChange={(e) => setItems([{ ...c, [k]: e.target.value }])} />
        ))}
      </div>
    );
  }

  const add = () => {
    const blank = {
      highlights: '',
      schedule: { time: '', title: '', description: '' },
      speakers: { name: '', role: '', bio: '', image: '' },
      sponsors: { name: '', logo: '' },
      faqs: { question: '', answer: '' },
    }[type];
    setItems([...items, blank]);
  };

  return (
    <div className="space-y-2">
      {items.map((it, i) => {
        if (type === 'highlights')
          return (
            <ListItemRow key={i} onRemove={() => setItems(items.filter((_, idx) => idx !== i))}>
              <input className="input" value={it} onChange={(e) => updateItem(i, e.target.value)} placeholder="Highlight" />
            </ListItemRow>
          );
        if (type === 'schedule')
          return (
            <ListItemRow key={i} onRemove={() => setItems(items.filter((_, idx) => idx !== i))}>
              <div className="grid gap-2 sm:grid-cols-[110px_1fr]">
                <input className="input" value={it.time || ''} onChange={(e) => updateItem(i, { time: e.target.value })} placeholder="09:00" />
                <input className="input" value={it.title || ''} onChange={(e) => updateItem(i, { title: e.target.value })} placeholder="Session title" />
                <input className="input sm:col-span-2" value={it.description || ''} onChange={(e) => updateItem(i, { description: e.target.value })} placeholder="Description (optional)" />
              </div>
            </ListItemRow>
          );
        if (type === 'speakers')
          return (
            <ListItemRow key={i} onRemove={() => setItems(items.filter((_, idx) => idx !== i))}>
              <div className="grid gap-2 sm:grid-cols-2">
                <input className="input" value={it.name || ''} onChange={(e) => updateItem(i, { name: e.target.value })} placeholder="Name" />
                <input className="input" value={it.role || ''} onChange={(e) => updateItem(i, { role: e.target.value })} placeholder="Role / title" />
                <input className="input sm:col-span-2" value={it.bio || ''} onChange={(e) => updateItem(i, { bio: e.target.value })} placeholder="Short bio" />
                <input className="input sm:col-span-2" value={it.image || ''} onChange={(e) => updateItem(i, { image: e.target.value })} placeholder="Image URL (optional)" />
              </div>
            </ListItemRow>
          );
        if (type === 'sponsors')
          return (
            <ListItemRow key={i} onRemove={() => setItems(items.filter((_, idx) => idx !== i))}>
              <div className="grid gap-2 sm:grid-cols-2">
                <input className="input" value={it.name || ''} onChange={(e) => updateItem(i, { name: e.target.value })} placeholder="Sponsor name" />
                <input className="input" value={it.logo || ''} onChange={(e) => updateItem(i, { logo: e.target.value })} placeholder="Logo URL (optional)" />
              </div>
            </ListItemRow>
          );
        if (type === 'faqs')
          return (
            <ListItemRow key={i} onRemove={() => setItems(items.filter((_, idx) => idx !== i))}>
              <input className="input" value={it.question || ''} onChange={(e) => updateItem(i, { question: e.target.value })} placeholder="Question" />
              <textarea className="input" rows={2} value={it.answer || ''} onChange={(e) => updateItem(i, { answer: e.target.value })} placeholder="Answer" />
            </ListItemRow>
          );
        return null;
      })}
      <button type="button" onClick={add} className="btn-secondary text-xs">+ Add item</button>
    </div>
  );
}

export default function LandingBuilder({ event, onSaved }) {
  const [lp, setLp] = useState(() => JSON.parse(JSON.stringify(event.landingPage || {})));
  const [openId, setOpenId] = useState(null);
  const [addType, setAddType] = useState('about');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [showPreview, setShowPreview] = useState(false);

  const sections = lp.sections || [];
  const theme = lp.theme || {};

  const update = (patch) => setLp({ ...lp, ...patch });
  const updateTheme = (patch) => setLp({ ...lp, theme: { ...theme, ...patch } });
  const updateSection = (id, patch) =>
    setLp({ ...lp, sections: sections.map((s) => (s.id === id ? { ...s, ...patch } : s)) });
  const removeSection = (id) => setLp({ ...lp, sections: sections.filter((s) => s.id !== id) });
  const move = (idx, dir) => {
    const next = [...sections];
    const target = idx + dir;
    if (target < 0 || target >= next.length) return;
    [next[idx], next[target]] = [next[target], next[idx]];
    setLp({ ...lp, sections: next });
  };
  const addSection = () => {
    const sec = makeSection(addType);
    setLp({ ...lp, sections: [...sections, sec] });
    setOpenId(sec.id);
  };

  const save = async () => {
    setError('');
    setSuccess('');
    setSaving(true);
    try {
      await api.put(`/events/${event._id}/landing`, { landingPage: lp });
      setSuccess('Landing page saved');
      onSaved();
    } catch (err) {
      setError(err.friendlyMessage);
    } finally {
      setSaving(false);
    }
  };

  const previewEvent = { ...event, landingPage: lp };

  return (
    <div className="space-y-4">
      {error && <Alert onClose={() => setError('')}>{error}</Alert>}
      {success && <Alert type="success" onClose={() => setSuccess('')}>{success}</Alert>}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-slate-500">Design your event page. Changes are visible in the live preview.</p>
        <div className="flex gap-2">
          <button className="btn-secondary lg:hidden" onClick={() => setShowPreview((v) => !v)}>
            {showPreview ? 'Edit' : 'Preview'}
          </button>
          <button className="btn-primary" onClick={save} disabled={saving}>
            {saving && <Spinner className="h-4 w-4" />}
            {saving ? 'Saving…' : 'Save page'}
          </button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className={`space-y-4 ${showPreview ? 'hidden lg:block' : ''}`}>
          <div className="card space-y-4 p-5">
            <h3 className="font-semibold text-slate-900">Template & appearance</h3>
            <div>
              <label className="label">Layout template</label>
              <div className="flex gap-2">
                {[
                  ['classic', 'Classic'],
                  ['modern', 'Modern'],
                ].map(([val, label]) => (
                  <button key={val} type="button" onClick={() => update({ template: val })}
                    className={`btn flex-1 ${lp.template === val ? 'bg-brand-600 text-white' : 'border border-slate-300 bg-white text-slate-600'}`}>
                    {label}
                  </button>
                ))}
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              {[
                ['primaryColor', 'Primary color'],
                ['secondaryColor', 'Secondary color'],
                ['backgroundColor', 'Background'],
              ].map(([k, label]) => (
                <div key={k}>
                  <label className="label">{label}</label>
                  <div className="flex items-center gap-2">
                    <input type="color" value={theme[k] || '#ffffff'} onChange={(e) => updateTheme({ [k]: e.target.value })}
                      className="h-10 w-12 cursor-pointer rounded border border-slate-300" />
                    <input className="input" value={theme[k] || ''} onChange={(e) => updateTheme({ [k]: e.target.value })} />
                  </div>
                </div>
              ))}
              <div>
                <label className="label">Font</label>
                <select className="input" value={theme.font || 'sans'} onChange={(e) => updateTheme({ font: e.target.value })}>
                  <option value="sans">Sans-serif</option>
                  <option value="serif">Serif</option>
                  <option value="mono">Monospace</option>
                </select>
              </div>
            </div>
          </div>

          <div className="card space-y-4 p-5">
            <h3 className="font-semibold text-slate-900">Hero section</h3>
            <div>
              <label className="label">Heading</label>
              <input className="input" value={lp.heroHeading || ''} onChange={(e) => update({ heroHeading: e.target.value })} />
            </div>
            <div>
              <label className="label">Subheading</label>
              <textarea rows={2} className="input" value={lp.heroSubheading || ''} onChange={(e) => update({ heroSubheading: e.target.value })} />
            </div>
            <ImageUpload value={lp.heroImage || ''} onChange={(heroImage) => update({ heroImage })} label="Hero background image" />
          </div>

          <div className="card p-5">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="font-semibold text-slate-900">Sections</h3>
              <span className="text-xs text-slate-400">{sections.length} sections</span>
            </div>
            <div className="space-y-2">
              {sections.map((s, idx) => (
                <div key={s.id} className="rounded-xl border border-slate-200">
                  <div className="flex items-center gap-2 px-3 py-2">
                    <span className="flex gap-1">
                      <button type="button" onClick={() => move(idx, -1)} disabled={idx === 0}
                        className="rounded px-1.5 text-slate-400 hover:bg-slate-100 disabled:opacity-30">↑</button>
                      <button type="button" onClick={() => move(idx, 1)} disabled={idx === sections.length - 1}
                        className="rounded px-1.5 text-slate-400 hover:bg-slate-100 disabled:opacity-30">↓</button>
                    </span>
                    <button type="button" className="flex-1 truncate text-left text-sm font-medium text-slate-800"
                      onClick={() => setOpenId(openId === s.id ? null : s.id)}>
                      {s.title || SECTION_TYPES.find((t) => t.type === s.type)?.label}
                    </button>
                    <label className="flex items-center gap-1 text-xs text-slate-500">
                      <input type="checkbox" checked={s.enabled !== false}
                        onChange={(e) => updateSection(s.id, { enabled: e.target.checked })} />
                      Show
                    </label>
                    <button type="button" onClick={() => removeSection(s.id)} className="text-red-500 hover:text-red-700">×</button>
                  </div>
                  {openId === s.id && (
                    <div className="space-y-3 border-t border-slate-100 p-3">
                      <div>
                        <label className="label">Section title</label>
                        <input className="input" value={s.title || ''} onChange={(e) => updateSection(s.id, { title: e.target.value })} />
                      </div>
                      <SectionEditor section={s} onChange={(patch) => updateSection(s.id, patch)} />
                    </div>
                  )}
                </div>
              ))}
            </div>
            <div className="mt-3 flex gap-2">
              <select className="input" value={addType} onChange={(e) => setAddType(e.target.value)}>
                {SECTION_TYPES.map((t) => <option key={t.type} value={t.type}>{t.label}</option>)}
              </select>
              <button type="button" className="btn-secondary shrink-0" onClick={addSection}>+ Add</button>
            </div>
          </div>
        </div>

        <div className={`${showPreview ? '' : 'hidden lg:block'}`}>
          <div className="sticky top-20 overflow-hidden rounded-2xl border border-slate-200 shadow-sm">
            <div className="flex items-center justify-between border-b border-slate-200 bg-slate-100 px-4 py-2 text-xs text-slate-500">
              <span>Live preview</span>
              <span className="rounded bg-white px-2 py-0.5">/event/{event.slug}</span>
            </div>
            <div className="max-h-[calc(100vh-9rem)] overflow-y-auto bg-white">
              <LandingRenderer event={previewEvent} />
              <div className="mx-auto max-w-4xl px-6 pb-12">
                <div className="rounded-2xl border-2 border-dashed border-slate-300 p-8 text-center text-sm text-slate-400">
                  Registration form appears here automatically
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
