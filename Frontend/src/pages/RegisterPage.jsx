import { useState } from 'react';
import { Link } from 'react-router';
import { register } from '../api/auth';
import AccountIcon from '../components/AccountIcon';

export default function RegisterPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [busy, setBusy] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setBusy(true); setError('');
    try {
      await register({ email: email.trim(), password });
      setPassword('');
      setSuccess(true);
    } catch (error) {
      setError(error.message);
    } finally {
      setBusy(false);
    }
  }

  return <section className="account">
    <div className="account-heading">
      <div className="account-symbol"><AccountIcon /></div>
      <h2>Account aanmaken</h2>
      {!success && <p className="muted">Vul je gegevens in om je te registreren.</p>}
    </div>
    {success ? <>
      <p className="success" role="status">Je account is aangemaakt met de rol Gast. Je kunt nu inloggen.</p>
      <Link to="/login">Naar inloggen</Link>
    </> : <form onSubmit={submit}>
      <label htmlFor="email">E-mailadres</label>
      <input id="email" type="email" autoComplete="username" value={email} onChange={event => setEmail(event.target.value)} required />
      <label htmlFor="password">Wachtwoord</label>
      <p id="password-help" className="muted">Minimaal 6 tekens, met een hoofdletter, kleine letter, cijfer en speciaal teken.</p>
      <input id="password" type="password" autoComplete="new-password" aria-describedby="password-help" minLength={6} value={password} onChange={event => setPassword(event.target.value)} required />
      {error && <p className="error" role="alert">{error}</p>}
      <button disabled={busy}>{busy ? 'Registreren...' : 'Registreren'}</button>
      <p className="account-switch">Al een account? <Link to="/login">Inloggen</Link></p>
    </form>}
  </section>;
}
