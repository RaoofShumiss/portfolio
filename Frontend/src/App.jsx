import { Link, Route, Routes } from 'react-router';
import { useAuth } from './auth/AuthContext';
import ProjectsPage from './pages/ProjectsPage';
import ProjectPage from './pages/ProjectPage';
import BlogsPage from './pages/BlogsPage';
import BlogPage from './pages/BlogPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import AccountIcon from './components/AccountIcon';
import './App.css';

export default function App() {
  const { user, loading, error } = useAuth();

  return <>
    <header>
      <div className="container">
        <h1>Raoof Portfolio</h1>
        <nav aria-label="Hoofdnavigatie">
          <Link to="/">Over mij</Link>
          <Link to="/projects">Projecten</Link>
          <Link to="/blogs">Blog</Link>
          <Link to="/login" className="account-link" aria-label={user ? 'Mijn account' : 'Inloggen'} title={user ? 'Mijn account' : 'Inloggen'}>
            <AccountIcon />
          </Link>
        </nav>
        {loading && <p role="status">Aanmeldstatus laden...</p>}
      </div>
    </header>
    <main className="container">
      {error && <p className="error" role="alert">{error}</p>}
      <Routes>
        <Route path="/" element={<section>
          <h2>Over mij</h2>
          <p>Ik ben Raoof, een student ICT aan De Haagse Hogeschool. Ik ben geïnteresseerd in webontwikkeling en programmeren.</p>
          <h3>Mijn vaardigheden</h3>
          <p>Ik heb ervaring met HTML, CSS en Java. In dit portfolio werk ik met React en ASP.NET Core.</p>
          <p>Bekijk mijn <Link to="/projects">projecten</Link> en lees mijn <Link to="/blogs">blogposts</Link>.</p>
        </section>} />
        <Route path="/projects" element={<ProjectsPage />} />
        <Route path="/projects/:projectId" element={<ProjectPage />} />
        <Route path="/blogs" element={<BlogsPage />} />
        <Route path="/blogs/:blogId" element={<BlogPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="*" element={<section><h2>Pagina niet gevonden</h2><Link to="/">Terug naar home</Link></section>} />
      </Routes>
    </main>
    <footer className="container">Raoof Portfolio · WPFW · Versie 2</footer>
  </>;
}
