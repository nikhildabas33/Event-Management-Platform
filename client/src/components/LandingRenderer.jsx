import { formatDate } from '../lib/format';

const fontMap = { sans: 'font-sans', serif: 'font-serif', mono: 'font-mono' };

function SectionHeading({ title, primary, modern }) {
  if (!title) return null;
  return (
    <div className="mb-6">
      {modern ? (
        <>
          <p className="text-xs font-bold uppercase tracking-[0.2em]" style={{ color: primary }}>{title}</p>
          <div className="mt-3 h-px w-full bg-slate-200" />
        </>
      ) : (
        <>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">{title}</h2>
          <div className="mt-2 h-1 w-14 rounded-full" style={{ background: primary }} />
        </>
      )}
    </div>
  );
}

function Section({ section, primary, modern }) {
  if (section.enabled === false) return null;
  const { type, title, text, items = [] } = section;

  if (type === 'about') {
    return (
      <section className="py-10">
        <SectionHeading title={title} primary={primary} modern={modern} />
        <p className="whitespace-pre-line text-slate-600">{text}</p>
      </section>
    );
  }

  if (type === 'highlights') {
    return (
      <section className="py-10">
        <SectionHeading title={title} primary={primary} modern={modern} />
        <div className="grid gap-3 sm:grid-cols-2">
          {items.map((h, i) => (
            <div key={i} className="flex items-start gap-3 rounded-xl border border-slate-200 bg-white p-4">
              <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white" style={{ background: primary }}>✓</span>
              <span className="text-sm text-slate-700">{typeof h === 'string' ? h : h.text}</span>
            </div>
          ))}
        </div>
      </section>
    );
  }

  if (type === 'schedule') {
    return (
      <section className="py-10">
        <SectionHeading title={title} primary={primary} modern={modern} />
        <div className="space-y-3">
          {items.map((it, i) => (
            <div key={i} className="flex gap-4 rounded-xl border border-slate-200 bg-white p-4">
              <div className="w-20 shrink-0 text-sm font-bold" style={{ color: primary }}>{it.time}</div>
              <div>
                <p className="font-semibold text-slate-800">{it.title}</p>
                {it.description && <p className="mt-0.5 text-sm text-slate-500">{it.description}</p>}
              </div>
            </div>
          ))}
        </div>
      </section>
    );
  }

  if (type === 'speakers') {
    return (
      <section className="py-10">
        <SectionHeading title={title} primary={primary} modern={modern} />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((s, i) => (
            <div key={i} className="rounded-xl border border-slate-200 bg-white p-5 text-center">
              <div className="mx-auto mb-3 flex h-16 w-16 items-center justify-center overflow-hidden rounded-full bg-slate-100 text-xl font-bold text-slate-400">
                {s.image ? <img src={s.image} alt={s.name} className="h-full w-full object-cover" /> : (s.name?.[0] || '?')}
              </div>
              <p className="font-semibold text-slate-900">{s.name}</p>
              <p className="text-sm" style={{ color: primary }}>{s.role}</p>
              {s.bio && <p className="mt-2 text-sm text-slate-500">{s.bio}</p>}
            </div>
          ))}
        </div>
      </section>
    );
  }

  if (type === 'sponsors') {
    return (
      <section className="py-10">
        <SectionHeading title={title} primary={primary} modern={modern} />
        <div className="flex flex-wrap items-center gap-6">
          {items.map((s, i) => (
            <div key={i} className="flex h-20 w-40 items-center justify-center rounded-xl border border-slate-200 bg-white p-3 text-sm font-semibold text-slate-600">
              {s.logo ? <img src={s.logo} alt={s.name} className="max-h-full max-w-full object-contain" /> : s.name}
            </div>
          ))}
        </div>
      </section>
    );
  }

  if (type === 'venue') {
    return (
      <section className="py-10">
        <SectionHeading title={title} primary={primary} modern={modern} />
        <div className="rounded-xl border border-slate-200 bg-white p-6">
          <p className="whitespace-pre-line text-slate-600">{text || 'Venue details will be announced soon.'}</p>
        </div>
      </section>
    );
  }

  if (type === 'faqs') {
    return (
      <section className="py-10">
        <SectionHeading title={title} primary={primary} modern={modern} />
        <div className="space-y-3">
          {items.map((f, i) => (
            <details key={i} className="group rounded-xl border border-slate-200 bg-white p-4">
              <summary className="cursor-pointer list-none font-semibold text-slate-800">
                <span className="flex items-center justify-between">
                  {f.question}
                  <span className="text-slate-400 transition group-open:rotate-45">+</span>
                </span>
              </summary>
              <p className="mt-2 text-sm text-slate-600">{f.answer}</p>
            </details>
          ))}
        </div>
      </section>
    );
  }

  if (type === 'contact') {
    const c = items[0] || {};
    return (
      <section className="py-10">
        <SectionHeading title={title} primary={primary} modern={modern} />
        <div className="grid gap-3 sm:grid-cols-3">
          {[['✉️', 'Email', c.email], ['📞', 'Phone', c.phone], ['📍', 'Address', c.address]].map(
            ([icon, label, value]) =>
              value && (
                <div key={label} className="rounded-xl border border-slate-200 bg-white p-4">
                  <p className="text-sm text-slate-400">{icon} {label}</p>
                  <p className="mt-1 font-medium text-slate-800">{value}</p>
                </div>
              )
          )}
        </div>
      </section>
    );
  }

  return (
    <section className="py-10">
      <SectionHeading title={title} primary={primary} modern={modern} />
      <p className="whitespace-pre-line text-slate-600">{text}</p>
    </section>
  );
}

export default function LandingRenderer({ event }) {
  const lp = event.landingPage || {};
  const modern = lp.template === 'modern';
  const theme = lp.theme || {};
  const primary = theme.primaryColor || '#4f46e5';
  const background = theme.backgroundColor || '#ffffff';
  const fontClass = fontMap[theme.font] || 'font-sans';
  const sections = lp.sections || [];

  return (
    <div className={fontClass} style={{ background }}>
      <div
        className="relative overflow-hidden"
        style={{
          background: modern
            ? `linear-gradient(135deg, ${theme.secondaryColor || '#0f172a'}, ${primary})`
            : `linear-gradient(135deg, ${primary}18, ${theme.secondaryColor || '#0f172a'}0d)`,
        }}
      >
        {lp.heroImage && (
          <div className="absolute inset-0">
            <img src={lp.heroImage} alt="" className={`h-full w-full object-cover ${modern ? 'opacity-25' : 'opacity-20'}`} />
          </div>
        )}
        <div className={`relative mx-auto px-6 py-16 text-center sm:py-24 ${modern ? 'max-w-5xl' : 'max-w-4xl'}`}>
          {event.logo && (
            <img
              src={event.logo}
              alt=""
              className={`mx-auto mb-5 h-16 w-16 rounded-2xl object-cover shadow ${modern ? 'ring-4 ring-white/20' : ''}`}
            />
          )}
          <span
            className="badge"
            style={modern ? { background: 'rgba(255,255,255,0.16)', color: '#fff' } : { background: `${primary}1a`, color: primary }}
          >
            {event.category || 'Event'}
          </span>
          <h1 className={`mt-4 text-4xl font-extrabold tracking-tight sm:text-5xl ${modern ? 'text-white' : 'text-slate-900'}`}>
            {lp.heroHeading || event.name}
          </h1>
          {lp.heroSubheading && (
            <p className={`mx-auto mt-4 max-w-2xl text-lg ${modern ? 'text-white/80' : 'text-slate-600'}`}>
              {lp.heroSubheading}
            </p>
          )}
          <div className={`mt-7 flex flex-wrap items-center justify-center gap-3 text-sm ${modern ? 'text-white' : 'text-slate-600'}`}>
            {event.date && (
              <span className={`rounded-full px-4 py-1.5 shadow-sm ${modern ? 'bg-white/15' : 'bg-white/80'}`}>
                📅 {formatDate(event.date)}
              </span>
            )}
            {event.startTime && (
              <span className={`rounded-full px-4 py-1.5 shadow-sm ${modern ? 'bg-white/15' : 'bg-white/80'}`}>
                🕒 {event.startTime}{event.endTime ? `–${event.endTime}` : ''}
              </span>
            )}
            {event.locationType === 'online' ? (
              <span className={`rounded-full px-4 py-1.5 shadow-sm ${modern ? 'bg-white/15' : 'bg-white/80'}`}>💻 Online</span>
            ) : (
              event.venue && (
                <span className={`rounded-full px-4 py-1.5 shadow-sm ${modern ? 'bg-white/15' : 'bg-white/80'}`}>
                  📍 {event.venue}
                </span>
              )
            )}
          </div>
        </div>
      </div>

      <div className={`mx-auto max-w-4xl px-6 ${modern ? '' : 'divide-y divide-slate-100'}`}>
        {sections.map((s) => <Section key={s.id} section={s} primary={primary} modern={modern} />)}
      </div>

      {event.images?.length > 0 && (
        <div className="mx-auto max-w-4xl px-6 pb-10">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {event.images.map((img, i) => (
              <img key={i} src={img} alt="" className="h-40 w-full rounded-xl object-cover" />
            ))}
          </div>
        </div>
      )}

      {event.videoUrl && (
        <div className="mx-auto max-w-4xl px-6 pb-12">
          <a href={event.videoUrl} target="_blank" rel="noreferrer" className="btn-secondary">▶ Watch promotional video</a>
        </div>
      )}
    </div>
  );
}
