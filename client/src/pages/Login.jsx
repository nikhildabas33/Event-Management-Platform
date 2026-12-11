import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Alert, Spinner } from '../components/ui';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const user = await login(form.email, form.password);
      const redirect = location.state?.from || (user.role === 'admin' ? '/admin' : '/app');
      navigate(redirect, { replace: true });
    } catch (err) {
      setError(err.friendlyMessage || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  const fill = (email, password) => setForm({ email, password });

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-brand-50 via-white to-purple-50 px-4 py-12">
      <div className="w-full max-w-md">
        <Link to="/" className="mb-8 flex items-center justify-center gap-2">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-600 text-lg font-black text-white">E</span>
          <span className="text-xl font-bold tracking-tight">Eventra</span>
        </Link>
        <div className="card p-8">
          <h1 className="text-2xl font-bold text-slate-900">Welcome back</h1>
          <p className="mt-1 text-sm text-slate-500">Log in to manage your events and registrations.</p>

          <form onSubmit={submit} className="mt-6 space-y-4">
            {error && <Alert>{error}</Alert>}
            <div>
              <label className="label">Email</label>
              <input
                type="email"
                required
                className="input"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="you@organization.com"
              />
            </div>
            <div>
              <label className="label">Password</label>
              <input
                type="password"
                required
                className="input"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                placeholder="••••••••"
              />
            </div>
            <button className="btn-primary w-full" disabled={loading}>
              {loading && <Spinner className="h-4 w-4" />}
              {loading ? 'Logging in…' : 'Log in'}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-slate-500">
            New here?{' '}
            <Link to="/register" className="font-semibold text-brand-600 hover:underline">
              Create an account
            </Link>
          </p>
        </div>

        <div className="mt-5 rounded-xl border border-slate-200 bg-white/70 p-4 text-xs text-slate-500">
          <p className="font-semibold text-slate-600">Demo credentials</p>
          <div className="mt-2 flex flex-col gap-2">
            <button onClick={() => fill('demo@eventra.app', 'Demo@12345')} className="text-left hover:text-brand-600">
              Organization — demo@eventra.app / Demo@12345
            </button>
            <button onClick={() => fill('admin@eventra.app', 'Admin@12345')} className="text-left hover:text-brand-600">
              Admin — admin@eventra.app / Admin@12345
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
