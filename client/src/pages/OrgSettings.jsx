import { useState } from 'react';
import api from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { Alert, Spinner } from '../components/ui';
import ImageUpload from '../components/ImageUpload';

export default function OrgSettings() {
  const { user, updateUser } = useAuth();
  const [form, setForm] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    logo: user?.logo || '',
    description: user?.description || '',
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [pw, setPw] = useState({ currentPassword: '', newPassword: '', confirm: '' });
  const [pwState, setPwState] = useState({ saving: false, error: '', success: '' });

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const saveProfile = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setSaving(true);
    try {
      const { data } = await api.put('/auth/profile', form);
      updateUser(data.user);
      setSuccess('Profile updated');
    } catch (err) {
      setError(err.friendlyMessage);
    } finally {
      setSaving(false);
    }
  };

  const savePassword = async (e) => {
    e.preventDefault();
    setPwState({ saving: false, error: '', success: '' });
    if (pw.newPassword.length < 6) return setPwState({ saving: false, error: 'New password must be at least 6 characters', success: '' });
    if (pw.newPassword !== pw.confirm) return setPwState({ saving: false, error: 'Passwords do not match', success: '' });
    setPwState({ saving: true, error: '', success: '' });
    try {
      await api.put('/auth/password', { currentPassword: pw.currentPassword, newPassword: pw.newPassword });
      setPw({ currentPassword: '', newPassword: '', confirm: '' });
      setPwState({ saving: false, error: '', success: 'Password updated' });
    } catch (err) {
      setPwState({ saving: false, error: err.friendlyMessage, success: '' });
    }
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Organization settings</h1>
        <p className="mt-1 text-sm text-slate-500">Manage your public organization profile.</p>
      </div>

      <form onSubmit={saveProfile} className="card space-y-4 p-6">
        {error && <Alert onClose={() => setError('')}>{error}</Alert>}
        {success && <Alert type="success" onClose={() => setSuccess('')}>{success}</Alert>}
        <div>
          <label className="label">Organization name</label>
          <input className="input" value={form.name} onChange={set('name')} />
        </div>
        <div>
          <label className="label">Email</label>
          <input className="input bg-slate-50" value={user?.email} disabled />
        </div>
        <div>
          <label className="label">Phone</label>
          <input className="input" value={form.phone} onChange={set('phone')} />
        </div>
        <div>
          <label className="label">Description</label>
          <textarea rows={3} className="input" value={form.description} onChange={set('description')} />
        </div>
        <ImageUpload value={form.logo} onChange={(logo) => setForm({ ...form, logo })} label="Logo" />
        <div className="flex justify-end">
          <button className="btn-primary" disabled={saving}>
            {saving && <Spinner className="h-4 w-4" />}
            {saving ? 'Saving…' : 'Save profile'}
          </button>
        </div>
      </form>

      <form onSubmit={savePassword} className="card space-y-4 p-6">
        <h2 className="text-lg font-semibold text-slate-900">Change password</h2>
        {pwState.error && <Alert>{pwState.error}</Alert>}
        {pwState.success && <Alert type="success">{pwState.success}</Alert>}
        <div>
          <label className="label">Current password</label>
          <input type="password" className="input" value={pw.currentPassword} onChange={(e) => setPw({ ...pw, currentPassword: e.target.value })} required />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label">New password</label>
            <input type="password" className="input" value={pw.newPassword} onChange={(e) => setPw({ ...pw, newPassword: e.target.value })} required />
          </div>
          <div>
            <label className="label">Confirm new password</label>
            <input type="password" className="input" value={pw.confirm} onChange={(e) => setPw({ ...pw, confirm: e.target.value })} required />
          </div>
        </div>
        <div className="flex justify-end">
          <button className="btn-secondary" disabled={pwState.saving}>
            {pwState.saving && <Spinner className="h-4 w-4" />}
            {pwState.saving ? 'Updating…' : 'Update password'}
          </button>
        </div>
      </form>
    </div>
  );
}
