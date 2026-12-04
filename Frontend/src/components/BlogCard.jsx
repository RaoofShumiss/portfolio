import { Link } from 'react-router';

export default function BlogCard({ blog, canEdit, busy, onEdit, onDelete }) {
  return <article className="card">
    <p className="muted">{new Date(blog.publicatiedatum).toLocaleDateString('nl-NL')}</p>
    <h3>{blog.titel}</h3>
    <p className="preview">{blog.inhoud}</p>
    <Link to={`/blogs/${blog.id}`}>Lees meer</Link>
    {canEdit && <div className="actions">
      <button disabled={busy} onClick={onEdit}>Wijzigen</button>
      <button className="danger" disabled={busy} onClick={onDelete}>Verwijderen</button>
    </div>}
  </article>;
}
