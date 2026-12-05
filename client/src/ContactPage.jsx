import { useState } from 'react';
import { ArrowUpRight, Github, Linkedin, Mail } from 'lucide-react';

export default function ContactPage() {
  const [status, setStatus] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  async function submitContact(event) {
    event.preventDefault();
    setSubmitting(true);
    setStatus(null);
    const form = event.currentTarget;
    const payload = Object.fromEntries(new FormData(form));
    try {
      const response = await fetch('/contact', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || 'Could not send your message.');
      setStatus({ type: 'success', message: data.successMessage || 'Your message was sent successfully!' });
      form.reset();
    } catch (error) {
      setStatus({ type: 'error', message: error.message });
    } finally {
      setSubmitting(false);
    }
  }

  return <main className="page-shell"><section className="inner-page contact-page"><span className="eyebrow">CONTACT / START A CONVERSATION</span><h1>Let's make something<br /><span className="text-gradient">meaningful.</span></h1><div className="contact-layout"><form className="react-form" onSubmit={submitContact}>{status && <p className={status.type === 'success' ? 'form-status success-status' : 'form-status error-status'}>{status.message}</p>}<label>Name<input name="name" type="text" required placeholder="Your name" /></label><label>Email<input name="email" type="email" required placeholder="you@example.com" /></label><label>Message<textarea name="message" required rows="6" placeholder="Tell me about your idea..." /></label><button className="button button-primary" type="submit" disabled={submitting}>{submitting ? 'Sending...' : 'Send message'} <ArrowUpRight size={16} /></button></form><aside className="contact-details"><h2>Contact information</h2><a href="mailto:2004dikshityadav@gmail.com"><Mail size={17} /><span><small>Email</small>2004dikshityadav@gmail.com</span></a><a href="https://www.linkedin.com/in/dikshit-yadav-1b727a293/" target="_blank" rel="noreferrer"><Linkedin size={17} /><span><small>LinkedIn</small>View profile</span></a><a href="https://github.com/Dikshit-Yadav" target="_blank" rel="noreferrer"><Github size={17} /><span><small>GitHub</small>View repositories</span></a></aside></div></section></main>;
}
