import { Link } from 'react-router';

export default function ProjectCard({ project, canEdit, busy, onEdit, onDelete }) {
  return <article className="card">
    <p className="muted">{project.category}{project.datum && ` · ${new Date(project.datum).toLocaleDateString('nl-NL')}`}</p>
    <h3>{project.title}</h3>
    <p className="content">{project.description}</p>
    <p><strong>Technologieën:</strong> {project.technologies.join(', ')}</p>
    {project.gitHubUrl && <p><a href={project.gitHubUrl}>Bekijk op GitHub</a></p>}
    <Link to={`/projects/${project.id}`}>Lees meer</Link>
    {canEdit && <div className="actions">
      <button disabled={busy} onClick={onEdit}>Wijzigen</button>
      <button className="danger" disabled={busy} onClick={onDelete}>Verwijderen</button>
    </div>}
  </article>;
}
