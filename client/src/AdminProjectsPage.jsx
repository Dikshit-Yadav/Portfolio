import { useEffect, useState } from 'react';
import { ArrowLeft, ImagePlus, Pencil, Plus, Save, Trash2, X } from 'lucide-react';
import { Link } from 'react-router-dom';

const emptyForm = { name: '', description: '', githubLink: '', liveDemo: '', technologies: '' };
const tokenKey = 'portfolio-admin-token';

async function apiRequest(url, options = {}, token) {
  const response = await fetch(url, {
    ...options,
    headers: { ...(options.headers || {}), 'x-admin-token': token },
  });
  if (!response.ok) {
    const result = await response.json().catch(() => ({}));
    throw new Error(result.error || 'The request could not be completed.');
  }
  return response.status === 204 ? null : response.json();
}

export default function AdminProjectsPage({ kind = 'major' }) {
  const assignment = kind === 'assignment';
  const apiPath = assignment ? '/api/assignments' : '/api/projects';
  const publicPath = assignment ? '/assignments' : '/projects';
  const [token, setToken] = useState(() => sessionStorage.getItem(tokenKey) || '');
  const [tokenDraft, setTokenDraft] = useState(() => sessionStorage.getItem(tokenKey) || '');
  const [projects, setProjects] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [image, setImage] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  async function loadProjects(activeToken) {
    setLoading(true);
    setError('');
    try {
      const data = await apiRequest(apiPath, {}, activeToken);
      setProjects(data);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (token) loadProjects(token);
    // load only when the user has supplied an admin token
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [apiPath, token]);

  function connect(event) {
    event.preventDefault();
    const candidate = tokenDraft.trim();
    if (!candidate) return;
    sessionStorage.setItem(tokenKey, candidate);
    setToken(candidate);
    setNotice('');
  }

  function disconnect() {
    sessionStorage.removeItem(tokenKey);
    setToken('');
    setTokenDraft('');
    setProjects([]);
    cancelEdit();
    setError('');
    setNotice('');
  }

  function cancelEdit() {
    setEditingId(null);
    setForm(emptyForm);
    setImage(null);
  }

  function editProject(project) {
    setEditingId(project._id);
    setForm({
      name: project.name || '',
      description: project.description || '',
      githubLink: project.githubLink || '',
      liveDemo: project.liveDemo || '',
      technologies: (project.technologies || []).join(', '),
    });
    setImage(null);
    setError('');
    setNotice('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  async function saveProject(event) {
    event.preventDefault();
    if (!token) return;
    setSaving(true);
    setError('');
    setNotice('');
    const payload = new FormData();
    Object.entries(form).forEach(([key, value]) => payload.append(key, value));
    if (image) payload.append('image', image);
    try {
      const url = editingId ? `${apiPath}/${editingId}` : apiPath;
      await apiRequest(url, { method: editingId ? 'PUT' : 'POST', body: payload }, token);
      await loadProjects(token);
      setNotice(editingId ? 'Project updated.' : 'Project created.');
      cancelEdit();
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSaving(false);
    }
  }

  async function deleteProject(project) {
    if (!window.confirm(`Delete “${project.name}”? This cannot be undone.`)) return;
    setError('');
    setNotice('');
    try {
      await apiRequest(`${apiPath}/${project._id}`, { method: 'DELETE' }, token);
      setProjects((current) => current.filter((entry) => entry._id !== project._id));
      if (editingId === project._id) cancelEdit();
      setNotice('Project deleted.');
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  return (
    <main className="page-shell">
      <section className="inner-page admin-page">
        <Link className="text-link admin-back" to={publicPath}><ArrowLeft size={15} /> Back to {assignment ? 'assignments' : 'projects'}</Link>
        <span className="eyebrow">ADMIN / CONTENT MANAGEMENT</span>
        <div className="page-title-row"><h1>Manage {assignment ? 'assignments' : 'projects'}<span className="accent">.</span></h1>{token && <button className="admin-logout" type="button" onClick={disconnect}>Disconnect</button>}</div>

        {!token ? (
          <form className="admin-token-form" onSubmit={connect}>
            <p>Enter the server-configured admin token to manage portfolio content. It is kept in this browser session only.</p>
            <label htmlFor="admin-token">Admin token</label>
            <input id="admin-token" type="password" autoComplete="current-password" value={tokenDraft} onChange={(event) => setTokenDraft(event.target.value)} required />
            <button className="button button-primary" type="submit">Connect <ArrowLeft size={15} /></button>
          </form>
        ) : (
          <div className="admin-layout">
            <form className="admin-project-form" onSubmit={saveProject}>
              <h2>{editingId ? <><Pencil size={17} /> Edit project</> : <><Plus size={18} /> Add a project</>}</h2>
              <label>Project name<input value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} required maxLength={120} /></label>
              <label>Description<textarea value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} required rows={5} maxLength={5000} /></label>
              <label>GitHub URL<input type="url" value={form.githubLink} onChange={(event) => setForm({ ...form, githubLink: event.target.value })} /></label>
              <label>Live demo URL<input type="url" value={form.liveDemo} onChange={(event) => setForm({ ...form, liveDemo: event.target.value })} /></label>
              <label>Technologies, comma separated<input value={form.technologies} onChange={(event) => setForm({ ...form, technologies: event.target.value })} placeholder="React, Node.js, MongoDB" /></label>
              <label className="admin-file-label"><ImagePlus size={16} /> Project image (optional, max 5 MB)<input type="file" accept="image/*" onChange={(event) => setImage(event.target.files?.[0] || null)} /></label>
              {image && <p className="selected-image">Selected: {image.name}</p>}
              <div className="admin-form-actions"><button className="button button-primary" type="submit" disabled={saving}>{saving ? 'Saving...' : <>{editingId ? 'Save changes' : 'Create project'} <Save size={15} /></>}</button>{editingId && <button className="admin-cancel" type="button" onClick={cancelEdit}><X size={15} /> Cancel</button>}</div>
            </form>
            <section className="admin-list" aria-label="Existing content">
              <h2>Existing {assignment ? 'assignments' : 'projects'} <span>{projects.length}</span></h2>
              {loading && <p className="page-status" role="status">Loading...</p>}
              {!loading && projects.length === 0 && !error && <p className="page-status">Nothing here yet. Add the first item with the form.</p>}
              {projects.map((project) => <article className="admin-list-item" key={project._id}><div><strong>{project.name}</strong><p>{project.description}</p></div><div className="admin-item-actions"><button type="button" aria-label={`Edit ${project.name}`} onClick={() => editProject(project)}><Pencil size={15} /></button><button type="button" aria-label={`Delete ${project.name}`} onClick={() => deleteProject(project)}><Trash2 size={15} /></button></div></article>)}
            </section>
          </div>
        )}
        {error && <p className="form-status error-status" role="alert">{error}</p>}
        {notice && <p className="form-status success-status" role="status">{notice}</p>}
      </section>
    </main>
  );
}
