import { Routes, Route, useLocation } from 'react-router-dom';
import { Header, Footer, HomePage, AboutPage } from './pages.jsx';
import ProjectsPage from './ProjectsPage.jsx';
import AdminProjectsPage from './AdminProjectsPage.jsx';
import ContactPage from './ContactPage.jsx';
import { useEffect } from 'react';

function ScrollToTop() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (hash) requestAnimationFrame(() => document.querySelector(hash)?.scrollIntoView());
    else window.scrollTo(0, 0);
  }, [pathname, hash]);
  return null;
}

export default function App() {
  return <><ScrollToTop /><Header /><Routes><Route path="/" element={<HomePage />} /><Route path="/about" element={<AboutPage />} /><Route path="/projects" element={<ProjectsPage kind="major" />} /><Route path="/assignments" element={<ProjectsPage kind="assignment" />} /><Route path="/admin/projects" element={<AdminProjectsPage kind="major" />} /><Route path="/admin/assignments" element={<AdminProjectsPage kind="assignment" />} /><Route path="/contact" element={<ContactPage />} /><Route path="*" element={<main className="page-shell"><section className="inner-page"><h1>Page not found<span className="accent">.</span></h1></section></main>} /></Routes><Footer /></>;
}
