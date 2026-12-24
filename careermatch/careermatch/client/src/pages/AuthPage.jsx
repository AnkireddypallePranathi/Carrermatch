import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../api';

export default function AuthPage({ mode }) {
  const isRegister = mode === 'register';
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();
  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      const data = await api(`/auth/${mode}`, 'POST', form);
      localStorage.setItem('token', data.token);
      localStorage.setItem('name', data.name);
      navigate('/app');
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }

  return (
    <div className="welcome">
      <div className="hero">
        <Link to="/" className="home">← CareerMatch home</Link>
        <h2>Match your skills.<br />Track every job.</h2>
        <div className="scene" aria-hidden="true">
          <div className="cube">
            {['Applied', 'Interview', 'Offer', 'Dream job', 'Resume', 'Follow up'].map((t) => <div key={t}>{t}</div>)}
          </div>
        </div>
      </div>
    <form className="modal auth" onSubmit={submit}>
      <h1>{isRegister ? 'Sign up' : 'Log in'}</h1>
      {isRegister && <input name="name" placeholder="Name" value={form.name} onChange={change} required />}
      <input name="email" type="email" placeholder="Email" value={form.email} onChange={change} required />
      <input name="password" type="password" placeholder="Password" value={form.password}
        onChange={change} minLength={isRegister ? 8 : undefined} required />
      {error && <p className="error">{error}</p>}
      <button disabled={busy}>{busy ? 'Please wait...' : isRegister ? 'Create account' : 'Log in'}</button>
      <Link to={isRegister ? '/login' : '/register'}>
        {isRegister ? 'I already have an account' : 'Create an account'}
      </Link>
    </form>
    </div>
  );
}
