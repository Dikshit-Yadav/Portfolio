import { useEffect, useState } from 'react';
import { ArrowUpRight, Github, Globe } from 'lucide-react';
import { useLocation } from 'react-router-dom';

function ProjectCard({ project }) {
  return (
    <article className="portfolio-card">
      {project.image ? <img className="portfolio-card-image" src={project.image} alt={project.name} loading="lazy" /> : <div className="portfolio-card-placeholder" aria-hidden="true"><span>&lt;/&gt;</span></div>}
      <div className="portfolio-card-body">
        <h2>{project.name}</h2>
        <p>{project.description}</p>
        <div className="tech-list">{project.technologies?.length ? project.technologies.map((tech) => <span key={tech}>{tech}</span>) : <span>Not specified</span>}</div>
        <div className="card-actions">
          {project.liveDemo?.trim() && <a className="button button-primary" href={project.liveDemo} target="_blank" rel="noreferrer"><Globe size={15} /> Live demo</a>}
          {project.githubLink?.trim() && <a className="text-link" href={project.githubLink} target="_blank" rel="noreferrer"><Github size={15} /> GitHub</a>}
        </div>
      </div>
    </article>
  );
}

export default function ProjectsPage({ kind = 'major' }) {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const location = useLocation();
  const isAssignment = kind === 'assignment';
  const apiPath = isAssignment ? '/api/assignments' : '/api/projects';

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError('');
    fetch(apiPath, { signal: controller.signal })
      .then(async (response) => {
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || 'Could not load projects.');
        return data;
      })
      .then(setProjects)
      .catch((fetchError) => {
        if (fetchError.name !== 'AbortError') setError(fetchError.message);
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [apiPath, location.search]);

  const adminMode = new URLSearchParams(location.search).get('admin') === 'true';
  return (
    <main className="page-shell">
      <section className="inner-page">
        <span className="eyebrow">{isAssignment ? 'LEARNING / PRACTICE' : 'SELECTED / WORK'}</span>
        <div className="page-title-row">
          <h1>{isAssignment ? 'My assignments' : 'Selected projects'}<span className="accent">.</span></h1>
          {adminMode && <a className="button button-primary" href={isAssignment ? '/assignments/new' : '/project/new'}>Add new <ArrowUpRight size={15} /></a>}
        </div>
        {loading && <p className="page-status" role="status">Loading {isAssignment ? 'assignments' : 'projects'}...</p>}
        {error && <p className="page-status error-status" role="alert">{error}</p>}
        {!loading && !error && projects.length === 0 && <p className="page-status">No {isAssignment ? 'assignments' : 'projects'} available yet.</p>}
        <div className="portfolio-grid">{projects.map((project) => <ProjectCard key={project._id} project={project} />)}</div>
      </section>
    </main>
  );
}
