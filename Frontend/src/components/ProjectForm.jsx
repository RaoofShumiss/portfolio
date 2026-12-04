import { useState } from 'react';

export default function ProjectForm({ project, onSave, onCancel, busy }) {
  const [title, setTitle] = useState(project?.title ?? '');
  const [description, setDescription] = useState(project?.description ?? '');
  const [category, setCategory] = useState(project?.category ?? '');
  const [technologies, setTechnologies] = useState(project?.technologies.join(', ') ?? '');
  const [gitHubUrl, setGitHubUrl] = useState(project?.gitHubUrl ?? '');
  const [datum, setDatum] = useState(project?.datum?.slice(0, 10) ?? '');
  const [error, setError] = useState('');

  async function submit(event) {
    event.preventDefault();
    setError('');
    if (!title.trim() || !description.trim() || !category.trim()) {
      setError('Vul de titel, beschrijving en categorie in.');
      return;
    }
    await onSave({
      title: title.trim(), description: description.trim(), category: category.trim(),
      technologies: technologies.split(',').map(value => value.trim()).filter(value => value),
      gitHubUrl: gitHubUrl.trim(), datum: `${datum}T00:00:00`,
    });
  }

  return <form onSubmit={submit} className="editor">
    <h3>{project ? 'Project wijzigen' : 'Nieuw project'}</h3>
    <label htmlFor="title">Titel</label>
    <input id="title" value={title} onChange={event => setTitle(event.target.value)} required maxLength={200} />
    <label htmlFor="description">Beschrijving</label>
    <textarea id="description" value={description} onChange={event => setDescription(event.target.value)} required maxLength={5000} rows={5} />
    <label htmlFor="category">Categorie</label>
    <input id="category" value={category} onChange={event => setCategory(event.target.value)} required maxLength={100} />
    <label htmlFor="technologies">Technologieën (gescheiden met een komma)</label>
    <input id="technologies" value={technologies} onChange={event => setTechnologies(event.target.value)} />
    <label htmlFor="github">GitHub-URL</label>
    <input id="github" type="url" value={gitHubUrl} onChange={event => setGitHubUrl(event.target.value)} required maxLength={2048} />
    <label htmlFor="datum">Projectdatum</label>
    <input id="datum" type="date" min="0001-01-02" max="9999-12-31" value={datum} onChange={event => setDatum(event.target.value)} required />
    {error && <p className="error" role="alert">{error}</p>}
    <div className="actions">
      <button type="submit" disabled={busy}>{busy ? 'Opslaan...' : 'Opslaan'}</button>
      <button type="button" disabled={busy} onClick={onCancel}>Annuleren</button>
    </div>
  </form>;
}
