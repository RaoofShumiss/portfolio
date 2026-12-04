import { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { useAuth } from '../auth/AuthContext';
import AccountIcon from '../components/AccountIcon';

export default function LoginPage() {
  const { user, loading, login, logout } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');

  async function submit(event) {
    event.preventDefault();
    setBusy(true); setError(''); setMessage('');
    try {
      await login({ email: email.trim(), password });
      setPassword('');
      navigate('/');
    } catch (error) {
      setError(error.status === 401 ? 'E-mailadres of wachtwoord is onjuist.' : error.message);
    } finally {
      setBusy(false);
    }
  }

  async function handleLogout() {
    setBusy(true); setError(''); setMessage('');
    try {
      await logout();
      setMessage('Je bent uitgelogd.');
    } catch (error) {
      setError(error.message);
    } finally {
      setBusy(false);
    }
  }

  return <section className="account">
    <div className="account-heading">
      <div className="account-symbol"><AccountIcon /></div>
      <h2>{user ? 'Mijn account' : 'Inloggen'}</h2>
      {!loading && !user && <p className="muted">Welkom terug. Log in op je account.</p>}
    </div>
    {error && <p className="error" role="alert">{error}</p>}
    {message && <p className="success" role="status">{message}</p>}
    {loading ? <p role="status">Account laden...</p> : user ? <>
      <div className="account-details">
        <p><span className="muted">E-mailadres</span><strong>{user.email}</strong></p>
        <p><span className="muted">Gebruikerstype</span><strong>{user.roles.join(', ')}</strong></p>
      </div>
      <button type="button" className="account-logout" disabled={busy} onClick={handleLogout}>
        {busy ? 'Uitloggen...' : 'Uitloggen'}
      </button>
    </> : <form onSubmit={submit}>
      <label htmlFor="email">E-mailadres</label>
      <input id="email" type="email" autoComplete="username" value={email} onChange={event => setEmail(event.target.value)} required />
      <label htmlFor="password">Wachtwoord</label>
      <input id="password" type="password" autoComplete="current-password" value={password} onChange={event => setPassword(event.target.value)} required />
      <button disabled={busy}>{busy ? 'Inloggen...' : 'Inloggen'}</button>
      <p className="account-switch">Nog geen account? <Link to="/register">Maak een account aan</Link></p>
    </form>}
  </section>;
}
