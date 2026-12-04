import { useState } from 'react';

export default function BlogForm({ blog, onSave, onCancel, busy }) {
  const [titel, setTitel] = useState(blog?.titel ?? '');
  const [inhoud, setInhoud] = useState(blog?.inhoud ?? '');
  const [publicatiedatum, setPublicatiedatum] = useState(blog?.publicatiedatum.slice(0, 10) ?? '');
  const [error, setError] = useState('');

  async function submit(event) {
    event.preventDefault();
    setError('');
    if (!titel.trim() || !inhoud.trim()) {
      setError('Vul de titel en inhoud in.');
      return;
    }
    await onSave({ titel: titel.trim(), inhoud: inhoud.trim(), publicatiedatum: `${publicatiedatum}T00:00:00` });
  }

  return <form onSubmit={submit} className="editor">
    <h3>{blog ? 'Blogpost wijzigen' : 'Nieuwe blogpost'}</h3>
    <label htmlFor="titel">Titel</label>
    <input id="titel" value={titel} onChange={event => setTitel(event.target.value)} required maxLength={200} />
    <label htmlFor="inhoud">Inhoud</label>
    <textarea id="inhoud" value={inhoud} onChange={event => setInhoud(event.target.value)} required rows={7} />
    <label htmlFor="publicatiedatum">Publicatiedatum</label>
    <input id="publicatiedatum" type="date" min="0001-01-02" max="9999-12-31" value={publicatiedatum} onChange={event => setPublicatiedatum(event.target.value)} required />
    {error && <p className="error" role="alert">{error}</p>}
    <div className="actions">
      <button type="submit" disabled={busy}>{busy ? 'Opslaan...' : 'Opslaan'}</button>
      <button type="button" disabled={busy} onClick={onCancel}>Annuleren</button>
    </div>
  </form>;
}
