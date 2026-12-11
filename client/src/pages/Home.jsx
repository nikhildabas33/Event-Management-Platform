import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const features = [
  { icon: '🎨', title: 'No-code landing pages', desc: 'Hero, schedule, speakers, sponsors, FAQs and more — reorder sections in seconds.' },
  { icon: '🧾', title: 'Dynamic registration forms', desc: 'Choose exactly what to collect with 10 field types and server-side validation.' },
  { icon: '🎟️', title: 'Tickets & capacity', desc: 'Multiple free ticket categories with live seat counts and automatic cut-off.' },
  { icon: '📊', title: 'Organizer dashboard', desc: 'Track registrations, search participants and export everything to CSV.' },
];

export default function Home() {
  const { user } = useAuth();
  return (
    <div className="min-h-screen bg-white">
      <header className="mx-auto flex max-w-7xl items-center justify-between px-4 py-5 sm:px-6 lg:px-8">
        <Link to="/" className="flex items-center gap-2">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-600 text-lg font-black text-white">E</span>
          <span className="text-lg font-bold tracking-tight">Eventra</span>
        </Link>
        <nav className="flex items-center gap-2">
          {user ? (
            <Link to={user.role === 'admin' ? '/admin' : '/app'} className="btn-primary">
              Go to dashboard
            </Link>
          ) : (
            <>
              <Link to="/login" className="btn-ghost">Log in</Link>
              <Link to="/register" className="btn-primary">Get started free</Link>
            </>
          )}
        </nav>
      </header>

      <section className="relative overflow-hidden">
        <div className="absolute inset-0 -z-10 bg-gradient-to-br from-brand-50 via-white to-purple-50" />
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-28">
          <div className="mx-auto max-w-3xl text-center">
            <span className="badge bg-brand-100 text-brand-700">Event management, simplified</span>
            <h1 className="mt-5 text-4xl font-extrabold tracking-tight text-slate-900 sm:text-6xl">
              Create events people <span className="text-brand-600">love</span> to attend.
            </h1>
            <p className="mx-auto mt-6 max-w-2xl text-lg text-slate-600">
              Build a stunning public landing page, design a custom registration form, manage ticket
              categories and collect registrations — all from one clean dashboard.
            </p>
            <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
              <Link to="/register" className="btn-primary px-6 py-3 text-base">Start building</Link>
              <Link to="/event/techfest-2027" className="btn-secondary px-6 py-3 text-base">View live demo</Link>
            </div>
            <p className="mt-4 text-sm text-slate-400">
              Demo org: <code className="rounded bg-slate-100 px-1.5 py-0.5">demo@eventra.app</code> /{' '}
              <code className="rounded bg-slate-100 px-1.5 py-0.5">Demo@12345</code>
            </p>
          </div>

          <div className="mx-auto mt-16 grid max-w-5xl gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {features.map((f) => (
              <div key={f.title} className="card p-6 transition hover:shadow-md">
                <div className="text-3xl">{f.icon}</div>
                <h3 className="mt-3 text-base font-semibold text-slate-900">{f.title}</h3>
                <p className="mt-1.5 text-sm text-slate-500">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="border-t border-slate-100 bg-slate-50">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 py-16 sm:px-6 md:grid-cols-3 lg:px-8">
          {[
            ['1. Create', 'Add event details, banner and media in a guided wizard.'],
            ['2. Design', 'Build the landing page and registration form with live preview.'],
            ['3. Publish', 'Share one clean public link and watch registrations come in.'],
          ].map(([title, desc]) => (
            <div key={title}>
              <p className="text-sm font-bold uppercase tracking-wide text-brand-600">{title}</p>
              <p className="mt-2 text-slate-600">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      <footer className="border-t border-slate-200 bg-white py-8 text-center text-sm text-slate-400">
        Built for the Addon Shareware hiring assignment · Eventra
      </footer>
    </div>
  );
}
