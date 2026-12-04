import { useEffect, useState } from 'react';
import { getBlogs, createBlog, updateBlog, deleteBlog } from '../api/blogs';
import { useAuth } from '../auth/AuthContext';
import BlogCard from '../components/BlogCard';
import BlogForm from '../components/BlogForm';

export default function BlogsPage() {
  const [blogs, setBlogs] = useState([]);
  const [status, setStatus] = useState('loading');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [editing, setEditing] = useState(undefined);
  const [busy, setBusy] = useState(false);
  const { canEdit } = useAuth();

  async function loadBlogs(signal) {
    const data = await getBlogs(signal);
    if (signal?.aborted) return;
    setBlogs(data);
    setStatus(data.length ? 'success' : 'empty');
  }

  useEffect(() => {
    const controller = new AbortController();
    loadBlogs(controller.signal).catch(error => {
      if (!controller.signal.aborted) {
        setError(error.message);
        setStatus('error');
      }
    });
    return () => controller.abort();
  }, []);

  async function saveBlog(blog) {
    setBusy(true); setError(''); setMessage('');
    try {
      if (editing) await updateBlog(editing.id, blog);
      else await createBlog(blog);
      setEditing(undefined);
      await loadBlogs();
      setMessage('Blogpost opgeslagen.');
    } catch (error) {
      setError(error.message);
    } finally {
      setBusy(false);
    }
  }

  async function removeBlog(blog) {
    if (!window.confirm(`Blogpost '${blog.titel}' verwijderen?`)) return;
    setBusy(true); setError(''); setMessage('');
    try {
      await deleteBlog(blog.id);
      setEditing(undefined);
      await loadBlogs();
      setMessage('Blogpost verwijderd.');
    } catch (error) {
      setError(error.message);
    } finally {
      setBusy(false);
    }
  }

  return <section>
    <h2>Blogposts</h2>
    <p>Berichten over mijn werk en wat ik leer.</p>
    {canEdit && <button disabled={busy} onClick={() => { setEditing(null); setError(''); setMessage(''); }}>Nieuwe blogpost</button>}
    {error && <p className="error" role="alert">{error}</p>}
    {message && <p className="success" role="status">{message}</p>}
    {canEdit && editing === null && <BlogForm blog={null} onSave={saveBlog} onCancel={() => setEditing(undefined)} busy={busy} />}
    {status === 'loading' && <p role="status">Blogposts laden...</p>}
    {status === 'empty' && <p>Er zijn nog geen blogposts.</p>}
    <div className="cards">
      {blogs.map(blog => <div key={blog.id}>
        <BlogCard blog={blog} canEdit={canEdit} busy={busy}
          onEdit={() => { setEditing(blog); setError(''); setMessage(''); }}
          onDelete={() => removeBlog(blog)} />
        {canEdit && editing?.id === blog.id && <BlogForm blog={editing} onSave={saveBlog} onCancel={() => setEditing(undefined)} busy={busy} />}
      </div>)}
    </div>
  </section>;
}
