'use client';

import { useState } from 'react';

export default function LoginForm() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setError('');
    setLoading(true);
    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error ?? 'Unable to login');
      window.location.assign('/');
    } catch (loginError) {
      setError(loginError instanceof Error ? loginError.message : 'Unable to login');
    } finally {
      setLoading(false);
    }
  }

  return (
    <form className="login-card" onSubmit={submit}>
      <div className="login-brand">FS</div>
      <p className="eyebrow">FoodSave Hostel</p>
      <h1>Sign in</h1>
      <p className="login-copy">Use your assigned hostel account.</p>
      {error && <div className="form-error" role="alert">{error}</div>}
      <label htmlFor="email">Email</label>
      <input id="email" type="email" autoComplete="email" required value={email} onChange={(event) => setEmail(event.target.value)} />
      <label htmlFor="password">Password</label>
      <input id="password" type="password" autoComplete="current-password" required minLength={8} value={password} onChange={(event) => setPassword(event.target.value)} />
      <button className="login-submit" disabled={loading}>{loading ? 'Signing in…' : 'Sign in'}</button>
    </form>
  );
}
