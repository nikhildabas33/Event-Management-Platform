import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Alert, Spinner } from '../components/ui';
import ImageUpload from '../components/ImageUpload';

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    confirm: '',
    logo: '',
    description: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    if (form.password.length < 6) return setError('Password must be at least 6 characters');
    if (form.password !== form.confirm) return setError('Passwords do not match');
    setLoading(true);
    try {
      await register({
        name: form.name,
        email: form.email,
        phone: form.phone,
        password: form.password,
        logo: form.logo,
        description: form.description,
      });
      navigate('/app');
    } catch (err) {
      const fieldErrors = err.response?.data?.errors;
      setError(fieldErrors ? Object.values(fieldErrors).join('\n') : err.friendlyMessage || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-brand-50 via-white to-purple-50 px-4 py-12">
      <div className="w-full max-w-xl">
        <Link to="/" className="mb-8 flex items-center justify-center gap-2">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-600 text-lg font-black text-white">E</span>
          <span className="text-xl font-bold tracking-tight">Eventra</span>
        </Link>
        <div className="card p-8">
          <h1 className="text-2xl font-bold text-slate-900">Create your organization account</h1>
          <p className="mt-1 text-sm text-slate-500">Start publishing events in minutes. Free forever for free events.</p>

          <form onSubmit={submit} className="mt-6 space-y-4">
            {error && <Alert>{error}</Alert>}
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="label">Organization name *</label>
                <input required className="input" value={form.name} onChange={set('name')} placeholder="Acme Events" />
              </div>
              <div>
                <label className="label">Phone *</label>
                <input required className="input" value={form.phone} onChange={set('phone')} placeholder="+91 98765 43210" />
              </div>
            </div>
            <div>
              <label className="label">Email *</label>
              <input type="email" required className="input" value={form.email} onChange={set('email')} placeholder="team@acme.com" />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="label">Password *</label>
                <input type="password" required className="input" value={form.password} onChange={set('password')} placeholder="Min. 6 characters" />
              </div>
              <div>
                <label className="label">Confirm password *</label>
                <input type="password" required className="input" value={form.confirm} onChange={set('confirm')} placeholder="Repeat password" />
              </div>
            </div>
            <div>
              <label className="label">Description</label>
              <textarea rows={2} className="input" value={form.description} onChange={set('description')} placeholder="Tell attendees who you are" />
            </div>
            <ImageUpload value={form.logo} onChange={(logo) => setForm({ ...form, logo })} label="Organization logo" />
            <button className="btn-primary w-full" disabled={loading}>
              {loading && <Spinner className="h-4 w-4" />}
              {loading ? 'Creating account…' : 'Create account'}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-slate-500">
            Already have an account?{' '}
            <Link to="/login" className="font-semibold text-brand-600 hover:underline">
              Log in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
