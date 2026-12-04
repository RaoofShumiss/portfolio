import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router';
import { getProject } from '../api/projects';

export default function ProjectPage() {
  const { projectId } = useParams();
  const [project, setProject] = useState(null);
  const [status, setStatus] = useState('loading');
  const [error, setError] = useState('');

  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      setStatus('loading');
      try {
        const data = await getProject(projectId, controller.signal);
        if (controller.signal.aborted) return;
        setProject(data);
        setStatus('success');
      } catch (error) {
        if (!controller.signal.aborted) {
          setError(error.message);
          setStatus(error.status === 404 ? 'notfound' : 'error');
        }
      }
    }
    load();
    return () => controller.abort();
  }, [projectId]);

  return <section>
    <Link to="/projects">Terug naar projecten</Link>
    {status === 'loading' && <p role="status">Project laden...</p>}
    {status === 'error' && <p className="error" role="alert">{error}</p>}
    {status === 'notfound' && <h2>Project niet gevonden</h2>}
    {status === 'success' && <article>
      <h2>{project.title}</h2>
      <p className="muted">{project.category}{project.datum && ` · ${new Date(project.datum).toLocaleDateString('nl-NL')}`}</p>
      <p className="content">{project.description}</p>
      <h3>Technologieën</h3>
      <p>{project.technologies.join(', ') || 'Geen technologieën opgegeven.'}</p>
      {project.gitHubUrl && <a href={project.gitHubUrl}>Bekijk op GitHub</a>}
    </article>}
  </section>;
}
