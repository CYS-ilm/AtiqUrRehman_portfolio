import { useEffect, useMemo, useRef, useState } from 'react';
import ThreeHero from './ThreeHero.jsx';
import { PERSON, MODES, SKILL_GROUPS, EXPERIENCE, CERTS, EDUCATION } from './data.js';

const NAV = [
  ['home', 'Home'],
  ['about', 'About'],
  ['skills', 'Skills'],
  ['experience', 'Experience'],
  ['certifications', 'Certifications'],
  ['contact', 'Contact'],
];

function initialMode() {
  const hash = window.location.hash;
  if (hash.includes('network')) return 'network';
  if (hash.includes('cyber')) return 'cyber';
  return localStorage.getItem('atiq-mode') === 'network' ? 'network' : 'cyber';
}

function useCounter(target, decimals, run) {
  const [value, setValue] = useState(0);
  useEffect(() => {
    if (!run) { setValue(target); return undefined; }
    let raf;
    const start = performance.now();
    const tick = (now) => {
      const p = Math.min((now - start) / 1100, 1);
      setValue(target * (1 - Math.pow(1 - p, 3)));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, run]);
  return value.toFixed(decimals);
}

export default function App() {
  const [mode, setMode] = useState(initialMode);
  const [theme, setTheme] = useState(() => localStorage.getItem('atiq-theme') || 'dark');
  const [motionOn, setMotionOn] = useState(
    () => !window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  );
  const [activeSection, setActiveSection] = useState('home');
  const [scrollPct, setScrollPct] = useState(0);
  const [copied, setCopied] = useState(false);
  const [skillQuery, setSkillQuery] = useState('');
  const [skillFilter, setSkillFilter] = useState('all');
  const [announcement, setAnnouncement] = useState('');

  const m = MODES[mode];

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem('atiq-theme', theme);
  }, [theme]);

  useEffect(() => {
    document.documentElement.dataset.mode = mode;
    localStorage.setItem('atiq-mode', mode);
    window.history.replaceState(null, '', m.hash);
    setAnnouncement(
      mode === 'cyber'
        ? 'Cyber Security view: Red Team and VAPT skills, CEH and security internships first.'
        : 'Network Operations view: CCNA, routing, monitoring and NOC skills first.',
    );
  }, [mode, m.hash]);

  useEffect(() => {
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setScrollPct(max > 0 ? Math.min(window.scrollY / max, 1) : 0);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    const obs = new IntersectionObserver(
      (entries) => entries.forEach((e) => { if (e.isIntersecting) setActiveSection(e.target.id); }),
      { rootMargin: '-40% 0px -55% 0px' },
    );
    NAV.forEach(([id]) => { const el = document.getElementById(id); if (el) obs.observe(el); });
    return () => { window.removeEventListener('scroll', onScroll); obs.disconnect(); };
  }, []);

  // Scroll-reveal (transform/opacity only, disabled when motion is off).
  useEffect(() => {
    const els = document.querySelectorAll('.reveal');
    if (!motionOn) { els.forEach((el) => el.classList.add('shown')); return undefined; }
    const obs = new IntersectionObserver(
      (entries) => entries.forEach((e) => { if (e.isIntersecting) e.target.classList.add('shown'); }),
      { threshold: 0.12 },
    );
    els.forEach((el) => obs.observe(el));
    return () => obs.disconnect();
  }, [motionOn, mode]);

  const cgpa = useCounter(3.78, 2, motionOn);
  const internships = useCounter(2, 0, motionOn);
  const certCount = useCounter(5, 0, motionOn);

  const orderedGroups = useMemo(() => {
    const rank = (g) => (g.mode === mode ? 0 : g.mode === 'both' ? 1 : 2);
    return [...SKILL_GROUPS].sort((a, b) => rank(a) - rank(b));
  }, [mode]);

  const visibleGroups = orderedGroups
    .filter((g) => skillFilter === 'all' || g.id === skillFilter)
    .map((g) => ({
      ...g,
      skills: g.skills.filter((s) => s.toLowerCase().includes(skillQuery.trim().toLowerCase())),
    }))
    .filter((g) => g.skills.length > 0);
  const visibleSkillCount = visibleGroups.reduce((n, g) => n + g.skills.length, 0);
  const totalSkillCount = SKILL_GROUPS.reduce((n, g) => n + g.skills.length, 0);

  const orderedCerts = useMemo(() => {
    const rank = (c) => (c.mode === mode ? 0 : c.mode === 'both' ? 1 : 2);
    return [...CERTS].sort((a, b) => rank(a) - rank(b));
  }, [mode]);

  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(PERSON.email);
      setCopied(true);
      setAnnouncement('Email address copied.');
      setTimeout(() => setCopied(false), 2500);
    } catch {
      setAnnouncement(`Copy failed. The email address is ${PERSON.email}`);
    }
  }

  return (
    <>
      <a className="skip-link" href="#main">Skip to content</a>
      <div className="scroll-progress" style={{ transform: `scaleX(${scrollPct})` }} aria-hidden="true" />
      <p className="visually-hidden" role="status" aria-live="polite">{announcement}</p>

      <header className="site-header">
        <a className="brand" href="#home" aria-label="Atiq Ur Rehman — home">
          <span className="brand-mark" aria-hidden="true">AR</span>
          <span className="brand-text">Atiq Ur Rehman<small>{m.role}</small></span>
        </a>
        <nav className="main-nav" aria-label="Main navigation">
          {NAV.map(([id, label]) => (
            <a key={id} href={`#${id}`} className={activeSection === id ? 'active' : ''} aria-current={activeSection === id ? 'true' : undefined}>
              {label}
            </a>
          ))}
        </nav>
        <div className="header-controls">
          <button type="button" className="icon-btn" onClick={() => setMotionOn((v) => !v)} aria-pressed={!motionOn} title="Toggle animation">
            {motionOn ? 'Motion: On' : 'Motion: Off'}
          </button>
          <button type="button" className="icon-btn" onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')} aria-pressed={theme === 'light'} title="Toggle theme">
            {theme === 'dark' ? 'Light' : 'Dark'}
          </button>
        </div>
      </header>

      <main id="main">
        <section id="home" className="hero">
          <div className="hero-copy">
            <p className="eyebrow"><span className="status-dot" aria-hidden="true" /> Open to opportunities · {PERSON.location}</p>
            <h1>Atiq Ur Rehman</h1>
            <p className="hero-role">{m.role}</p>
            <p className="hero-headline">{m.headline}</p>

            <div className="mode-switch" role="group" aria-label="View portfolio as">
              <span className="mode-switch-label" id="mode-label">View as:</span>
              {Object.values(MODES).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  className={mode === opt.id ? 'mode-btn selected' : 'mode-btn'}
                  aria-pressed={mode === opt.id}
                  aria-describedby="mode-label"
                  onClick={() => setMode(opt.id)}
                >
                  {opt.label}
                </button>
              ))}
            </div>
            <p className="mode-note">
              One portfolio, two CVs. Switch the view and the whole page re-prioritises — share the
              {' '}<strong>{m.hash}</strong> link with employers for this version.
            </p>

            <div className="hero-actions">
              <a className="btn primary" href="#contact">{m.cta}</a>
              <a className="btn" href={m.cv} download>{m.cvLabel} (PDF)</a>
              <button type="button" className="btn ghost" onClick={copyEmail}>
                {copied ? 'Email copied ✓' : 'Copy email'}
              </button>
            </div>

            <dl className="stats">
              <div><dt>CGPA</dt><dd>{cgpa}</dd></div>
              <div><dt>Internships</dt><dd>{internships}</dd></div>
              <div><dt>Certifications &amp; training</dt><dd>{certCount}</dd></div>
              <div><dt>Degree</dt><dd className="stat-small">BS Cyber Security, final year</dd></div>
            </dl>
          </div>

          <ThreeHero mode={mode} motionOn={motionOn} labels={m.nodes} title={m.sceneTitle} />
        </section>

        <section id="about" className="section reveal">
          <h2><span className="section-no">01</span> About</h2>
          <div className="about-grid">
            <p className="lead">{m.objective}</p>
            <div className="card education-card">
              <h3>Education</h3>
              <p><strong>{EDUCATION.school}</strong></p>
              <p>{EDUCATION.degree}</p>
              <p className="muted">{EDUCATION.period} · CGPA {EDUCATION.cgpa}</p>
              <h3>Direct contact</h3>
              <ul className="contact-list">
                <li><a href={`mailto:${PERSON.email}`}>{PERSON.email}</a></li>
                <li><a href={PERSON.phoneHref}>{PERSON.phoneDisplay}</a></li>
                <li><a href={PERSON.linkedin} target="_blank" rel="noreferrer">LinkedIn profile</a></li>
                <li>{PERSON.location}</li>
              </ul>
            </div>
          </div>
        </section>

        <section id="skills" className="section reveal">
          <h2><span className="section-no">02</span> Skills</h2>
          <p className="section-intro">
            {mode === 'cyber'
              ? 'Security testing first in this view — networking depth underneath.'
              : 'Networking and operations first in this view — security awareness underneath.'}
          </p>
          <div className="skill-tools">
            <div className="field grow">
              <label htmlFor="skill-search">Search skills</label>
              <input
                id="skill-search"
                type="search"
                placeholder="Try OSPF, Nmap, pfSense…"
                value={skillQuery}
                onChange={(e) => setSkillQuery(e.target.value)}
              />
            </div>
            <div className="filter-row" role="group" aria-label="Filter skills by category">
              <button type="button" className={skillFilter === 'all' ? 'chip selected' : 'chip'} aria-pressed={skillFilter === 'all'} onClick={() => setSkillFilter('all')}>
                All
              </button>
              {orderedGroups.map((g) => (
                <button key={g.id} type="button" className={skillFilter === g.id ? 'chip selected' : 'chip'} aria-pressed={skillFilter === g.id} onClick={() => setSkillFilter(g.id)}>
                  {g.label}
                </button>
              ))}
            </div>
          </div>
          <p className="muted" role="status">Showing {visibleSkillCount} of {totalSkillCount} skills</p>
          {visibleGroups.length === 0 ? (
            <div className="card empty">
              <p>No skills match “{skillQuery}”.</p>
              <button type="button" className="btn" onClick={() => { setSkillQuery(''); setSkillFilter('all'); }}>
                Clear search and filters
              </button>
            </div>
          ) : (
            <div className="skill-grid">
              {visibleGroups.map((g) => (
                <article key={g.id} className={g.mode === mode ? 'card skill-card featured' : 'card skill-card'}>
                  <h3>{g.label}{g.mode === mode && <span className="badge">Featured in this view</span>}</h3>
                  <ul className="tag-list">
                    {g.skills.map((s) => <li key={s}>{s}</li>)}
                  </ul>
                </article>
              ))}
            </div>
          )}
        </section>

        <section id="experience" className="section reveal">
          <h2><span className="section-no">03</span> Experience</h2>
          <ol className="timeline">
            {EXPERIENCE.map((job) => (
              <li key={job.org} className="timeline-item">
                <div className="timeline-marker" aria-hidden="true" />
                <article className="card">
                  <p className="muted mono">{job.period} · {job.place}</p>
                  <h3>{job.role}</h3>
                  <p className="org">{job.org}</p>
                  <ul>
                    {job.points.map((p) => <li key={p}>{p}</li>)}
                  </ul>
                </article>
              </li>
            ))}
          </ol>
        </section>

        <section id="certifications" className="section reveal">
          <h2><span className="section-no">04</span> Certifications &amp; Training</h2>
          <div className="cert-grid">
            {orderedCerts.map((cert) => (
              <article key={cert.name} className={cert.mode === mode ? 'card cert-card featured' : 'card cert-card'}>
                <p className="muted mono">{cert.issuer}</p>
                <h3>{cert.name}</h3>
                <p>{cert.detail}</p>
                {cert.mode === mode && <span className="badge">Featured in this view</span>}
              </article>
            ))}
          </div>
          <div className="cv-downloads card">
            <h3>Both CVs</h3>
            <p>Download the version that matches the role:</p>
            <div className="hero-actions">
              <a className="btn" href={MODES.cyber.cv} download>Cyber Security CV (PDF)</a>
              <a className="btn" href={MODES.network.cv} download>Network Operations CV (PDF)</a>
            </div>
          </div>
        </section>

        <section id="contact" className="section reveal">
          <h2><span className="section-no">05</span> Contact</h2>
          <div className="contact-grid">
            <div>
              <p className="lead">{m.contactHint}</p>
              <p>
                Messages go straight to Atiq by email alert, and he can reply directly to your
                address. Prefer your own mail app? Write to{' '}
                <a href={`mailto:${PERSON.email}`}>{PERSON.email}</a> or call{' '}
                <a href={PERSON.phoneHref}>{PERSON.phoneDisplay}</a>.
              </p>
              <ul className="contact-list">
                <li><strong>Email:</strong> <a href={`mailto:${PERSON.email}`}>{PERSON.email}</a></li>
                <li><strong>Phone:</strong> <a href={PERSON.phoneHref}>{PERSON.phoneDisplay}</a></li>
                <li><strong>LinkedIn:</strong> <a href={PERSON.linkedin} target="_blank" rel="noreferrer">atiq-ur-rehman-86b1b8334</a></li>
                <li><strong>Location:</strong> {PERSON.location}</li>
              </ul>
            </div>
            <ContactForm key={mode} defaultTopic={m.contactTopic} hint={m.contactHint} />
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <p>
          © {new Date().getFullYear()} Atiq Ur Rehman · {PERSON.location} ·{' '}
          <a href={`mailto:${PERSON.email}`}>{PERSON.email}</a>
        </p>
        <p className="muted small">
          Designed with HCI principles: visible system status, user control (theme, motion, view
          switch), error prevention and recovery in the form, recognition over recall, and a
          consistent, minimalist layout. Ethical hacking only in authorized environments.
        </p>
        <a className="btn ghost" href="#home">Back to top ↑</a>
      </footer>
    </>
  );
}

function ContactForm({ defaultTopic, hint }) {
  const [values, setValues] = useState({ name: '', email: '', topic: defaultTopic, message: '', company: '' });
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState({ kind: 'idle', text: '' });
  const formRef = useRef(null);

  function validate(v) {
    const e = {};
    if (v.name.trim().length < 2) e.name = 'Please enter your name (at least 2 characters).';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.email.trim())) e.email = 'Please enter a valid email address, like name@example.com.';
    if (!v.topic) e.topic = 'Please choose a topic.';
    if (v.message.trim().length < 10) e.message = 'Please write a little more (at least 10 characters).';
    return e;
  }

  function fieldProps(id) {
    return {
      id,
      name: id,
      value: values[id],
      'aria-invalid': errors[id] ? 'true' : undefined,
      'aria-describedby': errors[id] ? `${id}-error` : `${id}-hint`,
      onChange: (e) => {
        const next = { ...values, [id]: e.target.value };
        setValues(next);
        if (errors[id]) setErrors({ ...errors, [id]: validate(next)[id] });
      },
      onBlur: () => setErrors({ ...errors, [id]: validate(values)[id] }),
    };
  }

  async function onSubmit(e) {
    e.preventDefault();
    const errs = validate(values);
    setErrors(errs);
    const firstBad = ['name', 'email', 'topic', 'message'].find((f) => errs[f]);
    if (firstBad) {
      setStatus({ kind: 'error', text: 'Please fix the highlighted fields and try again. Nothing you typed was lost.' });
      formRef.current?.querySelector(`#${firstBad}`)?.focus();
      return;
    }
    setStatus({ kind: 'sending', text: 'Sending your message…' });
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(values),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        if (data.errors) setErrors(data.errors);
        throw new Error(data.error || 'The server could not accept the message.');
      }
      setStatus({
        kind: 'success',
        text: `Message sent ✓ Reference #${data.reference}. Atiq will reply to ${values.email}.`,
      });
      setValues({ name: '', email: '', topic: defaultTopic, message: '', company: '' });
      setErrors({});
    } catch (err) {
      setStatus({
        kind: 'error',
        text: `${err.message} Your text is still here — try again, or email ${PERSON.email} directly.`,
      });
    }
  }

  return (
    <form ref={formRef} className="card contact-form" onSubmit={onSubmit} noValidate aria-describedby="form-hint">
      <p id="form-hint" className="muted">{hint} Fields marked * are required.</p>

      <div className="field">
        <label htmlFor="name">Your name *</label>
        <input type="text" autoComplete="name" placeholder="e.g. Sara Khan" {...fieldProps('name')} />
        <p className="hint" id="name-hint">So Atiq knows who is writing.</p>
        {errors.name && <p className="error" id="name-error" role="alert">{errors.name}</p>}
      </div>

      <div className="field">
        <label htmlFor="email">Your email *</label>
        <input type="email" autoComplete="email" placeholder="name@example.com" {...fieldProps('email')} />
        <p className="hint" id="email-hint">Atiq replies directly to this address.</p>
        {errors.email && <p className="error" id="email-error" role="alert">{errors.email}</p>}
      </div>

      <div className="field">
        <label htmlFor="topic">Topic *</label>
        <select {...fieldProps('topic')}>
          <option value="Job opportunity">Job opportunity</option>
          <option value="Internship">Internship</option>
          <option value="Collaboration">Collaboration</option>
          <option value="Other">Other</option>
        </select>
        <p className="hint" id="topic-hint">Pre-selected for the view you are browsing — change it if needed.</p>
        {errors.topic && <p className="error" id="topic-error" role="alert">{errors.topic}</p>}
      </div>

      <div className="field">
        <label htmlFor="message">Message *</label>
        <textarea rows="6" maxLength="2000" placeholder="Role, company, timeline, and anything Atiq should know…" {...fieldProps('message')} />
        <p className="hint" id="message-hint">{values.message.length} / 2000 characters</p>
        {errors.message && <p className="error" id="message-error" role="alert">{errors.message}</p>}
      </div>

      {/* Honeypot: hidden from people, filled by spam bots. */}
      <div className="honeypot" aria-hidden="true">
        <label htmlFor="company">Company (leave blank)</label>
        <input id="company" name="company" type="text" tabIndex="-1" autoComplete="off"
          value={values.company} onChange={(e) => setValues({ ...values, company: e.target.value })} />
      </div>

      <div className="form-actions">
        <button type="submit" className="btn primary" disabled={status.kind === 'sending'}>
          {status.kind === 'sending' ? 'Sending…' : 'Send message'}
        </button>
        <button
          type="button"
          className="btn ghost"
          onClick={() => {
            setValues({ name: '', email: '', topic: defaultTopic, message: '', company: '' });
            setErrors({});
            setStatus({ kind: 'idle', text: '' });
          }}
        >
          Clear form
        </button>
      </div>

      <p className={`form-status ${status.kind}`} role="status" aria-live="polite">
        {status.text}
      </p>
    </form>
  );
}
