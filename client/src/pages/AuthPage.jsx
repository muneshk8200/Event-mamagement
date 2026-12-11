import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import http from '../api/http';

export default function AuthPage({ mode }) {
  const isRegister = mode === 'register';
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '', description: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const change = (event) => setForm({ ...form, [event.target.name]: event.target.value });
  const submit = async (event) => {
    event.preventDefault();
    setError('');
    setLoading(true);
    try {
      const { data } = await http.post(`/auth/${mode}`, form);
      localStorage.setItem('eventflow_token', data.token);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to continue. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center px-4 py-10">
      <form onSubmit={submit} className="card w-full max-w-md space-y-4 p-7">
        <div><p className="text-sm font-bold uppercase tracking-widest text-indigo-600">EventFlow</p>
          <h1 className="mt-2 text-2xl font-bold">{isRegister ? 'Create your organization' : 'Welcome back'}</h1>
          <p className="mt-1 text-sm text-slate-500">{isRegister ? 'Start managing your events in one place.' : 'Sign in to manage your events.'}</p>
        </div>
        {isRegister && <>
          <div><label className="label">Organization name</label><input className="field" name="name" required value={form.name} onChange={change} /></div>
          <div><label className="label">Phone</label><input className="field" name="phone" required value={form.phone} onChange={change} /></div>
          <div><label className="label">Description (optional)</label><textarea className="field" name="description" rows="2" value={form.description} onChange={change} /></div>
        </>}
        <div><label className="label">Email</label><input className="field" type="email" name="email" required value={form.email} onChange={change} /></div>
        <div><label className="label">Password</label><input className="field" type="password" minLength="8" name="password" required value={form.password} onChange={change} /></div>
        {error && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}
        <button disabled={loading} className="btn-primary w-full">{loading ? 'Please wait…' : isRegister ? 'Create account' : 'Sign in'}</button>
        <p className="text-center text-sm text-slate-600">
          {isRegister ? 'Already registered? ' : 'New organization? '}
          <Link className="font-semibold text-indigo-600" to={isRegister ? '/login' : '/register'}>{isRegister ? 'Login' : 'Create account'}</Link>
        </p>
      </form>
    </div>
  );
}
