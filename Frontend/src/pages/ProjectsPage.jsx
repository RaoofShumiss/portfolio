import { useEffect, useState } from 'react';
import { getProjects, createProject, updateProject, deleteProject } from '../api/projects';
import { useAuth } from '../auth/AuthContext';
import ProjectCard from '../components/ProjectCard';
import ProjectForm from '../components/ProjectForm';

export default function ProjectsPage() {
  const [projects, setProjects] = useState([]);
  const [status, setStatus] = useState('loading');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  // Net als MovieLab: undefined = gesloten, null = nieuw, object = wijzigen.
  const [editing, setEditing] = useState(undefined);
  const [busy, setBusy] = useState(false);
  const { canEdit } = useAuth();

  async function loadProjects(signal) {
    const data = await getProjects(signal);
    if (signal?.aborted) return;
    setProjects(data);
    setStatus(data.length ? 'success' : 'empty');
  }

  useEffect(() => {
    const controller = new AbortController();
    loadProjects(controller.signal).catch(error => {
      if (!controller.signal.aborted) {
        setError(error.message);
        setStatus('error');
      }
    });
    return () => controller.abort();
  }, []);

  async function saveProject(project) {
    setBusy(true); setError(''); setMessage('');
    try {
      if (editing) await updateProject(editing.id, project);
      else await createProject(project);
      setEditing(undefined);
      await loadProjects();
      setMessage('Project opgeslagen.');
    } catch (error) {
      setError(error.message);
    } finally {
      setBusy(false);
    }
  }

  async function removeProject(project) {
    if (!window.confirm(`Project '${project.title}' verwijderen?`)) return;
    setBusy(true); setError(''); setMessage('');
    try {
      await deleteProject(project.id);
      setEditing(undefined);
      await loadProjects();
      setMessage('Project verwijderd.');
    } catch (error) {
      setError(error.message);
    } finally {
      setBusy(false);
    }
  }

  return <section>
    <h2>Projecten</h2>
    <p>Een overzicht van mijn projecten en gebruikte technologieën.</p>
    {canEdit && <button disabled={busy} onClick={() => { setEditing(null); setError(''); setMessage(''); }}>Nieuw project</button>}
    {error && <p className="error" role="alert">{error}</p>}
    {message && <p className="success" role="status">{message}</p>}
    {canEdit && editing === null && <ProjectForm project={null} onSave={saveProject} onCancel={() => setEditing(undefined)} busy={busy} />}
    {status === 'loading' && <p role="status">Projecten laden...</p>}
    {status === 'empty' && <p>Er zijn nog geen projecten.</p>}
    <div className="cards">
      {projects.map(project => <div key={project.id}>
        <ProjectCard project={project} canEdit={canEdit} busy={busy}
          onEdit={() => { setEditing(project); setError(''); setMessage(''); }}
          onDelete={() => removeProject(project)} />
        {canEdit && editing?.id === project.id && <ProjectForm project={editing} onSave={saveProject} onCancel={() => setEditing(undefined)} busy={busy} />}
      </div>)}
    </div>
  </section>;
}
