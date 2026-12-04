import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router';
import { getBlog } from '../api/blogs';

export default function BlogPage() {
  const { blogId } = useParams();
  const [blog, setBlog] = useState(null);
  const [status, setStatus] = useState('loading');
  const [error, setError] = useState('');

  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      setStatus('loading');
      try {
        const data = await getBlog(blogId, controller.signal);
        if (controller.signal.aborted) return;
        setBlog(data);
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
  }, [blogId]);

  return <section>
    <Link to="/blogs">Terug naar blogposts</Link>
    {status === 'loading' && <p role="status">Blogpost laden...</p>}
    {status === 'error' && <p className="error" role="alert">{error}</p>}
    {status === 'notfound' && <h2>Blogpost niet gevonden</h2>}
    {status === 'success' && <article>
      <h2>{blog.titel}</h2>
      <p className="muted">{new Date(blog.publicatiedatum).toLocaleDateString('nl-NL')}</p>
      <p className="content">{blog.inhoud}</p>
    </article>}
  </section>;
}
