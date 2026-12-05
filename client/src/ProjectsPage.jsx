import { useEffect, useState } from 'react';
import { ArrowUpRight, Github, Globe } from 'lucide-react';
import { useLocation } from 'react-router-dom';

function ProjectCard({ project }) {
  return (
    <article className="portfolio-card">
      {project.image ? <img className="portfolio-card-image" src={project.image} alt={project.name} /> : <div className="portfolio-card-placeholder"><span>&lt;/&gt;</span></div>}
      <div className="portfolio-card-body">
        <h2>{project.name}</h2>
        <p>{project.description}</p>
        <div className="tech-list">{project.technologies?.length ? project.technologies.map(tech => <span key={tech}>{tech}</span>) : <span>Not specified</span>}</div>
        <div className="card-actions">{project.liveDemo?.trim() && <a className="button button-primary" href={project.liveDemo} target="_blank" rel="noreferrer"><Globe size={15} /> Live demo</a>} {project.githubLink?.trim() && <a className="text-link" href={project.githubLink} target="_blank" rel="noreferrer"><Github size={15} /> GitHub</a>}</div>
      </div>
    </article>
  );
}

export default function ProjectsPage({ kind = 'major' }) {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const location = useLocation();

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    fetch(`/api/${kind === 'assignment' ? 'assignments' : 'projects'}`, { signal: controller.signal })
      .then(response => { if (!response.ok) throw new Error('Could not load projects'); return response.json(); })
      .then(setProjects)
      .catch(err => { if (err.name !== 'AbortError') setError(err.message); })
      .finally(() => setLoading(false));
    return () => controller.abort();
  }, [kind, location.search]);

  return (
    <main className="page-shell"><section className="inner-page"><span className="eyebrow">{kind === 'assignment' ? 'LEARNING / PRACTICE' : 'SELECTED / WORK'}</span><div className="page-title-row"><h1>{kind === 'assignment' ? 'My assignments' : 'Selected projects'}<span className="accent">.</span></h1>{location.search.includes('admin=true') && <a className="button button-primary" href={kind === 'assignment' ? '/assignments/new' : '/project/new'}>Add new <ArrowUpRight size={15} /></a>}</div>
      {loading && <p className="page-status">Loading {kind === 'assignment' ? 'assignments' : 'projects'}...</p>}{error && <p className="page-status error-status">{error}</p>}{!loading && !error && projects.length === 0 && <p className="page-status">No projects available yet.</p>}
      <div className="portfolio-grid">{projects.map(project => <ProjectCard key={project._id} project={project} />)}</div>
    </section></main>
  );
}
