import { useEffect, useState } from 'react';
import { ArrowDown, ArrowRight, ArrowUpRight, Github, Linkedin, Mail, Menu, X } from 'lucide-react';

const navigation = [
  ['About', '#about'],
  ['What I do', '#services'],
  ['Projects', '/projects'],
  ['Contact', '#contact'],
];

const skills = ['React', 'JavaScript', 'Node.js', 'Express', 'MongoDB', 'REST APIs'];

function SpotlightCard({ children, className = '' }) {
  const onPointerMove = (event) => {
    const bounds = event.currentTarget.getBoundingClientRect();
    event.currentTarget.style.setProperty('--pointer-x', `${event.clientX - bounds.left}px`);
    event.currentTarget.style.setProperty('--pointer-y', `${event.clientY - bounds.top}px`);
  };

  return <article className={`spotlight-card ${className}`} onPointerMove={onPointerMove}>{children}</article>;
}

function Reveal({ children, delay = 0, className = '' }) {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const node = document.querySelector(`[data-reveal="${delay}"]`);
    if (!node) return undefined;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setVisible(true);
        observer.disconnect();
      }
    }, { threshold: 0.12 });
    observer.observe(node);
    return () => observer.disconnect();
  }, [delay]);

  return <div data-reveal={delay} className={`reveal ${visible ? 'is-visible' : ''} ${className}`} style={{ '--reveal-delay': `${delay}ms` }}>{children}</div>;
}

function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  return (
    <header className="site-header">
      <a className="brand" href="#home" aria-label="Dikshit Yadav, home"><span className="brand-mark">D</span><span>dikshit<span className="brand-dot">.</span></span></a>
      <button className="menu-toggle" aria-label={menuOpen ? 'Close menu' : 'Open menu'} onClick={() => setMenuOpen(!menuOpen)}>{menuOpen ? <X /> : <Menu />}</button>
      <nav className={menuOpen ? 'nav-links nav-open' : 'nav-links'} aria-label="Main navigation">
        {navigation.map(([label, href]) => <a key={label} href={href} onClick={() => setMenuOpen(false)}>{label}</a>)}
      </nav>
      <a className="header-cta" href="#contact">Let's talk <ArrowUpRight size={15} /></a>
    </header>
  );
}

function App() {
  return (
    <>
      <Header />
      <main>
        <section className="hero section-wrap" id="home">
          <div className="hero-copy">
            <div className="eyebrow"><span className="status-dot" /> AVAILABLE FOR OPPORTUNITIES</div>
            <h1>Building for<br />the <span className="text-gradient">web,</span><br />with purpose<span className="accent">.</span></h1>
            <p className="hero-description">Hey, I'm Dikshit — a full-stack developer turning ideas into fast, thoughtful digital experiences.</p>
            <div className="hero-actions"><a className="button button-primary" href="/projects">Explore my work <ArrowRight size={16} /></a><a className="text-link" href="#about">A little about me <ArrowDown size={15} /></a></div>
          </div>
          <div className="hero-art" aria-label="Abstract animated portfolio artwork">
            <div className="orbit orbit-one" /><div className="orbit orbit-two" /><div className="orbit orbit-three" />
            <div className="art-core"><span className="core-symbol">&lt;/&gt;</span><span className="core-caption">CODE WITH INTENT</span></div>
            <span className="float-tag tag-react">React.js</span><span className="float-tag tag-node">Node.js</span><span className="float-tag tag-db">MongoDB</span>
            <span className="spark spark-one">✳</span><span className="spark spark-two">✳</span>
          </div>
          <a className="scroll-hint" href="#about"><span className="scroll-line" /> SCROLL TO EXPLORE</a>
        </section>

        <section className="about section-wrap section-space" id="about">
          <Reveal className="section-heading">
            <span className="eyebrow">01 / A BIT ABOUT ME</span>
            <h2>Curiosity meets<br /><span className="muted-heading">craft.</span></h2>
          </Reveal>
          <Reveal delay={120} className="about-copy">
            <p className="lead">I'm a Computer Science student focused on full-stack development and backend engineering.</p>
            <p>I build dynamic web applications, design RESTful APIs, and create responsive interfaces. I care about clean code, useful details, and making the experience feel effortless for the people using it.</p>
            <div className="skill-list">{skills.map((skill) => <span className="skill-pill" key={skill}>{skill}</span>)}</div>
            <a className="text-link" href="/about">More about me <ArrowUpRight size={15} /></a>
          </Reveal>
        </section>

        <section className="services section-wrap section-space" id="services">
          <Reveal className="section-heading services-heading"><span className="eyebrow">02 / WHAT I DO</span><h2>From first sketch<br />to <span className="text-gradient">final deploy.</span></h2><p>Thoughtful engineering across the stack, with the details in mind.</p></Reveal>
          <div className="service-grid">
            <Reveal delay={0}><SpotlightCard className="service-card"><span className="card-index">01</span><div className="service-icon">01</div><h3>Web experiences</h3><p>Responsive, accessible interfaces that feel considered on every screen and turn complex ideas into simple journeys.</p><span className="card-footer">REACT · JAVASCRIPT · CSS</span></SpotlightCard></Reveal>
            <Reveal delay={120}><SpotlightCard className="service-card"><span className="card-index">02</span><div className="service-icon service-icon-blue">02</div><h3>Backend systems</h3><p>Reliable server-side applications, practical data models, and REST APIs designed to grow with the product.</p><span className="card-footer">NODE · EXPRESS · MONGODB</span></SpotlightCard></Reveal>
            <Reveal delay={240}><SpotlightCard className="service-card"><span className="card-index">03</span><div className="service-icon service-icon-purple">03</div><h3>Product thinking</h3><p>From shaping the problem to polishing the last interaction, I build with the people on the other side of the screen in mind.</p><span className="card-footer">IDEATION · BUILD · ITERATE</span></SpotlightCard></Reveal>
          </div>
        </section>

        <section className="work-callout section-wrap">
          <Reveal className="work-panel"><div><span className="eyebrow">03 / SELECTED WORK</span><h2>Good work speaks<br />for <span className="text-gradient">itself.</span></h2><p>Explore projects and assignments from my portfolio.</p></div><a className="round-link" href="/projects" aria-label="View projects"><ArrowUpRight /></a><div className="panel-decoration">WORK<br />IN<br />PROGRESS</div></Reveal>
        </section>

        <section className="contact section-wrap section-space" id="contact">
          <Reveal className="contact-inner"><span className="eyebrow">04 / YOUR TURN</span><h2>Have an idea?<br /><span className="text-gradient">Let's make it real.</span></h2><p>Have a project in mind or want to collaborate? I'd love to hear what you're working on.</p><a className="button button-primary" href="mailto:2004dikshityadav@gmail.com">Say hello <Mail size={16} /></a></Reveal>
        </section>
      </main>
      <footer className="site-footer section-wrap"><a className="brand" href="#home"><span className="brand-mark">D</span><span>dikshit<span className="brand-dot">.</span></span></a><span>Designed & built with intention · © {new Date().getFullYear()} Dikshit Yadav</span><div className="social-links"><a href="https://github.com/Dikshit-Yadav" target="_blank" rel="noreferrer" aria-label="GitHub"><Github size={17} /></a><a href="https://www.linkedin.com" target="_blank" rel="noreferrer" aria-label="LinkedIn"><Linkedin size={17} /></a><a href="mailto:2004dikshityadav@gmail.com" aria-label="Email"><Mail size={17} /></a></div></footer>
    </>
  );
}

export default App;
