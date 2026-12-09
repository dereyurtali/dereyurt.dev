'use client';

import { useEffect, useRef, useState, type MouseEvent } from 'react';
import { useGSAP } from '@gsap/react';
import { gsap, ScrollTrigger } from '@/lib/animation';
import { lenisScrollTo } from '@/components/SmoothScroll';
import { AssistantVisual, CanVisual, FitVisual, RoughnessVisual, TeamVisual } from '@/components/home/CaseVisuals';

gsap.registerPlugin(useGSAP);

// Sections the nav tracks, in page order. "what" has no desktop link, so the pill fades there.
const SECTIONS = ['what', 'work', 'experience', 'research', 'skills', 'contact'] as const;

/**
 * Home page, ported from the OpenDesign reference (Opus + AirMed Kumo).
 * Server HTML is the finished page: no JS, or reduced motion, shows everything at rest.
 * Motion: fade-and-rise reveals, two count-ups, a scroll-drawn timeline, a sliding
 * nav pill and a slow ambient light behind the hero (CSS). Scroll work is limited to
 * ScrollTrigger callbacks that write one transform or toggle a class.
 */
export default function HomePage({ fontClass }: { fontClass: string }) {
  const root = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState<string | null>(null);
  const [motion, setMotion] = useState(false);

  useGSAP(
    () => {
      const el = root.current!;
      const bar = el.querySelector<HTMLElement>('.hm-bar')!;

      // Bar hairline once the page moves.
      ScrollTrigger.create({
        start: 8,
        end: 'max',
        onEnter: () => bar.classList.add('hm-is-scrolled'),
        onLeaveBack: () => bar.classList.remove('hm-is-scrolled'),
      });

      // Active section for the nav pill and the mobile menu.
      SECTIONS.forEach((id) => {
        const s = el.querySelector<HTMLElement>(`#${id}`);
        if (!s) return;
        ScrollTrigger.create({
          trigger: s,
          start: 'top 45%',
          end: 'bottom 45%',
          onToggle: (self) => setActive((cur) => (self.isActive ? id : cur === id ? null : cur)),
        });
      });

      const mm = gsap.matchMedia();
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        setMotion(true);
        const reveals = gsap.utils.toArray<HTMLElement>('[data-reveal]', el);
        gsap.set(reveals, { autoAlpha: 0, y: 20 });
        // The pre-paint style that hid these is no longer needed once GSAP owns them.
        document.getElementById('hm-reveal-hide')?.remove();
        (window as unknown as { __hmReveal?: boolean }).__hmReveal = true;

        ScrollTrigger.batch(reveals, {
          start: 'top 92%',
          once: true,
          onEnter: (batch) =>
            gsap.to(batch, {
              autoAlpha: 1,
              y: 0,
              duration: 0.48,
              ease: 'expo.out',
              stagger: 0.05,
              overwrite: true,
              clearProps: 'transform',
            }),
        });

        // Count-ups: 0 → final, en-US grouping, suffix kept.
        gsap.utils.toArray<HTMLElement>('[data-count]', el).forEach((node) => {
          const target = Number(node.dataset.count);
          const suffix = node.dataset.suffix ?? '';
          const state = { v: 0 };
          node.textContent = `0${suffix}`;
          gsap.to(state, {
            v: target,
            duration: 1.2,
            delay: 0.18,
            ease: 'power4.out',
            scrollTrigger: { trigger: node, start: 'top 80%', once: true },
            onUpdate: () => {
              node.textContent = Math.round(state.v).toLocaleString('en-US') + suffix;
            },
          });
        });

        // Timeline: the accent line draws with scroll and each dot fills as the line reaches it.
        const tl = el.querySelector<HTMLElement>('.hm-timeline');
        const line = el.querySelector<HTMLElement>('.hm-tl-line');
        const items = gsap.utils.toArray<HTMLElement>('.hm-tl-item', el);
        if (tl && line) {
          let marks: number[] = [];
          const measure = () => {
            const h = tl.offsetHeight || 1;
            marks = items.map((it) => (it.offsetTop + 22) / h);
          };
          measure();
          ScrollTrigger.create({
            trigger: tl,
            start: 'top 65%',
            end: 'bottom 65%',
            onRefresh: measure,
            onUpdate: (self) => {
              line.style.setProperty('--tl', self.progress.toFixed(4));
              items.forEach((it, i) => it.classList.toggle('hm-is-passed', self.progress >= marks[i]));
            },
          });
          line.style.setProperty('--tl', '0');
        }

        return () => {
          setMotion(false);
          line?.style.removeProperty('--tl');
          items.forEach((it) => it.classList.remove('hm-is-passed'));
        };
      });

      document.fonts.ready.then(() => ScrollTrigger.refresh());
      return () => mm.revert();
    },
    { scope: root }
  );

  // Slide the pill under the active desktop link (CSS does the spring transition).
  useEffect(() => {
    const nav = root.current?.querySelector<HTMLElement>('.hm-nav');
    const pill = nav?.querySelector<HTMLElement>('.hm-nav-pill');
    if (!nav || !pill) return;
    const place = () => {
      const link = active ? nav.querySelector<HTMLElement>(`a[data-nav="${active}"]`) : null;
      if (!link || link.offsetParent === null) {
        pill.classList.remove('hm-is-on');
        return;
      }
      pill.style.setProperty('--pill-x', `${link.offsetLeft}px`);
      pill.style.setProperty('--pill-s', (link.offsetWidth / 100).toFixed(4));
      pill.classList.add('hm-is-on');
    };
    place();
    window.addEventListener('resize', place);
    document.fonts.ready.then(place);
    return () => window.removeEventListener('resize', place);
  }, [active]);

  // Mobile menu: close on Escape and return focus to the button.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const d = root.current?.querySelector<HTMLDetailsElement>('.hm-m-nav');
      if (e.key === 'Escape' && d?.open) {
        d.open = false;
        d.querySelector('summary')?.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);

  // In-page links scroll through Lenis (a native hash jump would be lerped back) and
  // land each heading just under the bar. offsetTop ignores the reveal's translateY.
  const onClick = (e: MouseEvent<HTMLDivElement>) => {
    const a = (e.target as HTMLElement).closest<HTMLAnchorElement>('a[href^="#"]');
    if (!a || !root.current) return;
    const id = a.getAttribute('href')!.slice(1);
    const target = id === 'top' ? null : document.getElementById(id);
    if (id !== 'top' && !target) return;
    e.preventDefault();
    const d = root.current.querySelector<HTMLDetailsElement>('.hm-m-nav');
    if (d) d.open = false;
    let y = 0;
    if (target) {
      let top = 0;
      let n: HTMLElement | null = target;
      while (n && n !== root.current) {
        top += n.offsetTop;
        n = n.offsetParent as HTMLElement | null;
      }
      const bar = root.current.querySelector<HTMLElement>('.hm-bar')?.offsetHeight ?? 56;
      y = root.current.getBoundingClientRect().top + window.scrollY + top - bar - 16;
    }
    lenisScrollTo(Math.max(0, y));
    history.replaceState(null, '', id === 'top' ? window.location.pathname : `#${id}`);
    if (id === 'main') target?.focus({ preventScroll: true });
  };

  return (
    <div ref={root} className={`hm ${fontClass}${motion ? ' hm-motion' : ''}`} onClick={onClick}>
      <a className="hm-skip" href="#main">Skip to content</a>

      {/* icon sprite: one outline family, 1.75 stroke, round caps */}
      <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden>
        <symbol id="i-arrow" viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"/></symbol>
        <symbol id="i-download" viewBox="0 0 24 24"><path d="M12 4v11M7 10l5 5 5-5M5 20h14" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"/></symbol>
        <symbol id="i-menu" viewBox="0 0 24 24"><path d="M4 8h16M4 16h16" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round"/></symbol>
        <symbol id="i-close" viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round"/></symbol>
        <symbol id="i-mail" viewBox="0 0 24 24"><path d="M4 6h16v12H4zM4 7l8 6 8-6" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinejoin="round"/></symbol>
        <symbol id="i-external" viewBox="0 0 24 24"><path d="M14 5h5v5M19 5l-8 8M18 14v5H5V6h5" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"/></symbol>
      </svg>

      <header className="hm-bar" id="top">
        <div className="hm-wrap hm-bar-inner">
          <a className="hm-wordmark" href="#top">Ali Dereyurt</a>
          <nav className="hm-nav" aria-label="Sections">
            <span className="hm-nav-pill" aria-hidden></span>
            <a href="#work" data-nav="work" aria-current={active === 'work' ? 'true' : undefined}>Work</a>
            <a href="#experience" data-nav="experience" aria-current={active === 'experience' ? 'true' : undefined}>Experience</a>
            <a href="#research" data-nav="research" aria-current={active === 'research' ? 'true' : undefined}>Research</a>
            <a href="#skills" data-nav="skills" aria-current={active === 'skills' ? 'true' : undefined}>Skills</a>
          </nav>
          <div className="hm-bar-actions">
            <details className="hm-m-nav">
              <summary aria-label="Sections">
                <svg className="hm-od-icon hm-icon-open" aria-hidden><use href="#i-menu"/></svg>
                <svg className="hm-od-icon hm-icon-close" aria-hidden><use href="#i-close"/></svg>
              </summary>
              <nav className="hm-m-panel" aria-label="Sections">
                <a href="#what" data-nav="what" aria-current={active === 'what' ? 'true' : undefined}>What I Do</a>
                <a href="#work" data-nav="work" aria-current={active === 'work' ? 'true' : undefined}>Work</a>
                <a href="#experience" data-nav="experience" aria-current={active === 'experience' ? 'true' : undefined}>Experience</a>
                <a href="#research" data-nav="research" aria-current={active === 'research' ? 'true' : undefined}>Research</a>
                <a href="#skills" data-nav="skills" aria-current={active === 'skills' ? 'true' : undefined}>Skills</a>
              </nav>
            </details>
            <a className="hm-btn hm-btn-ink hm-btn-contact" href="#contact">Contact</a>
          </div>
        </div>
      </header>

      <main id="main" tabIndex={-1}>

        {/* ============ HERO ============ */}
        <section className="hm-hero" aria-labelledby="hero-title">
          <div className="hm-hero-light" aria-hidden></div>
          <div className="hm-wrap">
            <div className="hm-hero-inner">
              <p className="hm-hero-kicker" data-reveal>AI Engineer · Istanbul</p>
              <h1 id="hero-title" data-reveal>I build AI systems and take them to production.</h1>
              <p className="hm-hero-sub" data-reveal>Today that is a hospital system with an AI agent, live around the clock at a Central Asian hospital chain, built on machine learning research, embedded and aerospace R&amp;D, and years of leading teams.</p>
              <div className="hm-hero-actions" data-reveal>
                <a className="hm-btn hm-btn-ink" href="/healthtech">See the health tech work <svg className="hm-od-icon" aria-hidden><use href="#i-arrow"/></svg></a>
                <a className="hm-btn hm-btn-ghost" href="/Ali-Dereyurt-CV.pdf" download>Download CV <svg className="hm-od-icon" aria-hidden><use href="#i-download"/></svg></a>
                <a className="hm-btn hm-btn-text" href="#contact">Contact</a>
              </div>
            </div>

            <ul className="hm-proof" aria-label="Evidence">
              <li className="hm-tile hm-is-ink" data-reveal>
                <span className="hm-tile-label"><span className="hm-status-dot" aria-hidden></span>In production</span>
                <div className="hm-od-stat">
                  <span className="hm-tile-value hm-num">24/7</span>
                  <span className="hm-tile-caption">Live at a hospital, with an AI agent talking to patients</span>
                </div>
              </li>
              <li className="hm-tile" data-reveal>
                <span className="hm-tile-label">Release gate</span>
                <div className="hm-od-stat">
                  <span className="hm-tile-value hm-num" data-count="9000" data-suffix="+">9,000+</span>
                  <span className="hm-tile-caption">Automated tests that must pass before every release</span>
                </div>
              </li>
              <li className="hm-tile" data-reveal>
                <span className="hm-tile-label">Research</span>
                <div className="hm-od-stat">
                  <span className="hm-tile-value hm-num">IAC 2026</span>
                  <span className="hm-tile-caption">Conference paper, first and corresponding author</span>
                </div>
              </li>
              <li className="hm-tile" data-reveal>
                <span className="hm-tile-label">Leadership</span>
                <div className="hm-od-stat">
                  <span className="hm-tile-value hm-num" data-count="30" data-suffix="+">30+</span>
                  <span className="hm-tile-caption">Engineers led for four years in a model-satellite team</span>
                </div>
              </li>
            </ul>
          </div>
        </section>

        {/* ============ WHAT I DO ============ */}
        <section className="hm-section" id="what" aria-labelledby="what-title">
          <div className="hm-wrap">
            <header className="hm-section-head" data-reveal>
              <p className="hm-eyebrow">What I Do</p>
              <h2 className="hm-h2" id="what-title">One engineer for the whole path.</h2>
              <p className="hm-intro">From the first conversation with the people who will use it to the server it runs on.</p>
            </header>
            <div className="hm-caps">
              <article className="hm-card hm-is-lift hm-cap" data-reveal>
                <p className="hm-cap-index">01</p>
                <h3>AI agents in production</h3>
                <p>An LLM agent that books appointments, sends reminders, follows up after surgery and checks payments, with human handoff and a full audit log.</p>
                <ul className="hm-chips" aria-label="Keywords"><li className="hm-chip">Tool use</li><li className="hm-chip">Human in the loop</li><li className="hm-chip">MCP</li></ul>
              </article>
              <article className="hm-card hm-is-lift hm-cap" data-reveal>
                <p className="hm-cap-index">02</p>
                <h3>Platform and on-premise delivery</h3>
                <p>Patient data stays on the hospital's own server. Releases ship with a backup, a health check and a rehearsed rollback.</p>
                <ul className="hm-chips" aria-label="Keywords"><li className="hm-chip">On-premise</li><li className="hm-chip">CI/CD</li><li className="hm-chip">Data privacy</li></ul>
              </article>
              <article className="hm-card hm-is-lift hm-cap" data-reveal>
                <p className="hm-cap-index">03</p>
                <h3>Business problem to working solution</h3>
                <p>I work on site with the people who use the system, turn their daily problems into software, and train them to run it.</p>
                <ul className="hm-chips" aria-label="Keywords"><li className="hm-chip">Process analysis</li><li className="hm-chip">Prototyping</li><li className="hm-chip">Training</li></ul>
              </article>
              <article className="hm-card hm-is-lift hm-cap" data-reveal>
                <p className="hm-cap-index">04</p>
                <h3>Data science and ML research</h3>
                <p>Designed experiments, measured 324 surface profiles and trained models that predict part quality from process parameters.</p>
                <ul className="hm-chips" aria-label="Keywords"><li className="hm-chip">Design of experiments</li><li className="hm-chip">Gradient boosting</li><li className="hm-chip">Bayesian optimisation</li></ul>
              </article>
              <article className="hm-card hm-is-lift hm-cap" data-reveal>
                <p className="hm-cap-index">05</p>
                <h3>Embedded and aerospace systems</h3>
                <p>Real-time CAN bus analysis for battery systems, satellite ground software, and four years leading a model-satellite team.</p>
                <ul className="hm-chips" aria-label="Keywords"><li className="hm-chip">C++17</li><li className="hm-chip">Qt 6</li><li className="hm-chip">Telemetry</li></ul>
              </article>
            </div>
          </div>
        </section>

        {/* ============ SELECTED WORK ============ */}
        <section className="hm-section" id="work" aria-labelledby="work-title">
          <div className="hm-wrap">
            <header className="hm-section-head" data-reveal>
              <p className="hm-eyebrow">Selected Work</p>
              <h2 className="hm-h2" id="work-title">Shipped systems and measured results.</h2>
            </header>

            <div className="hm-work">
              <article className="hm-card hm-case hm-is-feature" data-reveal>
                <div className="hm-case-body">
                  <p className="hm-case-kicker">Health tech · 2026 to now</p>
                  <h3>AirMed: a hospital system with an AI agent</h3>
                  <p className="hm-case-outcome"><strong>Live 24/7</strong> at the first hospital of a Central Asian chain. A second hospital is signed.</p>
                  <ul className="hm-facts">
                    <li>Full patient journey and ERP for 10 staff roles in 3 languages</li>
                    <li>AI agent with tool use, human handoff and a full audit log</li>
                    <li>9,000+ automated tests; patient data never leaves the hospital</li>
                  </ul>
                  <div className="hm-case-links">
                    <a className="hm-link-arrow" href="/healthtech">See the health tech work <svg className="hm-od-icon" aria-hidden><use href="#i-arrow"/></svg></a>
                    <a className="hm-link-arrow" href="/healthtech#delivery">How it is built <svg className="hm-od-icon" aria-hidden><use href="#i-arrow"/></svg></a>
                  </div>
                </div>
                <figure className="hm-media hm-media-viz" style={{ ['--ratio' as string]: '16 / 9' }}>
                  <AssistantVisual />
                </figure>
              </article>

              <article className="hm-card hm-is-lift hm-case" data-reveal>
                <figure className="hm-media" style={{ ['--ratio' as string]: '1440 / 800' }}>
                  <img src="/clinic/flow-responder-static.svg" width="1440" height="800" alt="Flow diagram of the automated patient-message responder" loading="lazy" />
                </figure>
                <div className="hm-case-body">
                  <p className="hm-case-kicker">AI automation · an international eye hospital</p>
                  <h3>AI automation for patient communication</h3>
                  <p className="hm-case-outcome"><strong>90%+ less manual work</strong> and support around the clock.</p>
                  <p className="hm-case-detail">LLM agents for multi-turn dialogue and appointment booking, connected to CRM, Google Workspace and the EHR over REST APIs.</p>
                </div>
              </article>

              <article className="hm-card hm-is-lift hm-case" data-reveal>
                <figure className="hm-media hm-media-viz" style={{ ['--ratio' as string]: '16 / 9' }}>
                  <FitVisual />
                </figure>
                <div className="hm-case-body">
                  <p className="hm-case-kicker">Machine learning · graduation project</p>
                  <h3>Printimize: ML platform for 3D printing</h3>
                  <p className="hm-case-outcome">Predicts surface roughness with <strong className="hm-od-nowrap">R² = 0.989</strong> from 324 measured profiles.</p>
                  <p className="hm-case-detail">A vision LLM reads the part and warm-starts Bayesian optimisation. FastAPI and React on AWS.</p>
                  <div className="hm-case-links"><a className="hm-link-arrow" href="/parameter">Read the project <svg className="hm-od-icon" aria-hidden><use href="#i-arrow"/></svg></a></div>
                </div>
              </article>

              <article className="hm-card hm-is-lift hm-case" data-reveal>
                <figure className="hm-media hm-media-viz" style={{ ['--ratio' as string]: '16 / 9' }}>
                  <RoughnessVisual />
                </figure>
                <div className="hm-case-body">
                  <p className="hm-case-kicker">Research · IAC 2026</p>
                  <h3>Vibration compensation for printing in microgravity</h3>
                  <p className="hm-case-outcome"><strong>29% lower surface roughness</strong>, measured, using vibration data from the International Space Station.</p>
                  <p className="hm-case-detail">Adaptive control (FxLMS) on time-series vibration data. Presented at the 77th International Astronautical Congress.</p>
                  <div className="hm-case-links"><a className="hm-link-arrow" href="/research">Read the study <svg className="hm-od-icon" aria-hidden><use href="#i-arrow"/></svg></a></div>
                </div>
              </article>

              <article className="hm-card hm-is-lift hm-case" data-reveal>
                <figure className="hm-media hm-media-viz" style={{ ['--ratio' as string]: '16 / 9' }}>
                  <CanVisual />
                </figure>
                <div className="hm-case-body">
                  <p className="hm-case-kicker">Embedded R&amp;D · ASPİLSAN Enerji</p>
                  <h3>Real-time CAN bus analysis tool</h3>
                  <p className="hm-case-outcome"><strong>Delivered to the R&amp;D team</strong> for battery management systems.</p>
                  <p className="hm-case-detail">Real-time decoding and analysis of CAN bus data, built in C++17 and Qt 6.</p>
                </div>
              </article>

              <article className="hm-card hm-case hm-is-feature" data-reveal>
                <div className="hm-case-body">
                  <p className="hm-case-kicker">Aerospace · Türksat and TALIA Aerospace</p>
                  <h3>Satellite ground station and a model-satellite team</h3>
                  <p className="hm-case-outcome">Led a <strong>30+ member team for four years</strong> in the Türksat Model Satellite Competition, with two national finals.</p>
                  <ul className="hm-facts">
                    <li>Real-time telemetry monitoring software at Türksat, in Java with MySQL logging</li>
                    <li>Planning and coordination across hardware, software and mission teams</li>
                  </ul>
                  <div className="hm-case-links">
                    <a className="hm-link-arrow" href="/turksat-muy-2022">Model satellite 2022 <svg className="hm-od-icon" aria-hidden><use href="#i-arrow"/></svg></a>
                    <a className="hm-link-arrow" href="/turksat-muy-2021">Model satellite 2021 <svg className="hm-od-icon" aria-hidden><use href="#i-arrow"/></svg></a>
                    <a className="hm-link-arrow" href="/cansat-stabilization">CanSat stabilisation <svg className="hm-od-icon" aria-hidden><use href="#i-arrow"/></svg></a>
                  </div>
                </div>
                <figure className="hm-media hm-media-viz" style={{ ['--ratio' as string]: '16 / 9' }}>
                  <TeamVisual />
                </figure>
              </article>
            </div>
          </div>
        </section>

        {/* ============ EXPERIENCE ============ */}
        <section className="hm-section" id="experience" aria-labelledby="xp-title">
          <div className="hm-wrap hm-xp">
            <header className="hm-section-head" data-reveal>
              <p className="hm-eyebrow">Experience</p>
              <h2 className="hm-h2" id="xp-title">From satellites to hospitals.</h2>
            </header>
            <div className="hm-timeline">
              <span className="hm-tl-line" aria-hidden></span>
              <ol className="hm-tl-list" aria-label="Experience, newest first">
              <li className="hm-tl-item" data-reveal>
                <span className="hm-tl-date">Jan 2026 – Present</span>
                <span className="hm-tl-role">Founder and AI Engineer</span>
                <span className="hm-tl-org">DNA Software Solutions · Istanbul</span>
                <p className="hm-tl-line-text">Built AirMed and its AI agent, took it live at a Central Asian hospital chain and owned the full lifecycle.</p>
              </li>
              <li className="hm-tl-item" data-reveal>
                <span className="hm-tl-date">Feb 2026 – Mar 2026</span>
                <span className="hm-tl-role">Embedded Software Intern, R&amp;D</span>
                <span className="hm-tl-org">ASPİLSAN Enerji · Ankara</span>
                <p className="hm-tl-line-text">Built a real-time CAN bus analysis tool for battery management systems in C++17 and Qt 6.</p>
              </li>
              <li className="hm-tl-item" data-reveal>
                <span className="hm-tl-date">Oct 2025 – Jan 2026</span>
                <span className="hm-tl-role">Software Developer, AI Automation</span>
                <span className="hm-tl-org">An international eye hospital · Remote contract</span>
                <p className="hm-tl-line-text">Automated patient communication with LLM agents: 90%+ less manual work and 24/7 support.</p>
              </li>
              <li className="hm-tl-item" data-reveal>
                <span className="hm-tl-date">Aug 2024 – Feb 2025</span>
                <span className="hm-tl-role">Junior Additive Manufacturing Engineer</span>
                <span className="hm-tl-org">3DOIT Additive Manufacturing · Istanbul</span>
                <p className="hm-tl-line-text">Process optimisation and quality control on aerospace and industrial parts. This data became my ML research.</p>
              </li>
              <li className="hm-tl-item" data-reveal>
                <span className="hm-tl-date">Jun 2022 – Aug 2022</span>
                <span className="hm-tl-role">R&amp;D Intern, Ground Systems Software</span>
                <span className="hm-tl-org">Türksat Satellite Communications · Ankara</span>
                <p className="hm-tl-line-text">Built real-time telemetry monitoring software in Java with MySQL logging.</p>
              </li>
              <li className="hm-tl-item" data-reveal>
                <span className="hm-tl-date">2021 – 2022</span>
                <span className="hm-tl-role">Technical Instructor, Python, IoT and Aviation</span>
                <span className="hm-tl-org">Türkiye Technology Team Foundation (T3) · Istanbul</span>
                <p className="hm-tl-line-text">Designed and taught hands-on courses and mentored student teams for national competitions.</p>
              </li>
              <li className="hm-tl-item" data-reveal>
                <span className="hm-tl-date">Four years</span>
                <span className="hm-tl-role">Founder and Team Lead</span>
                <span className="hm-tl-org">TALIA Aerospace</span>
                <p className="hm-tl-line-text">Led a 30+ member multidisciplinary team in the Türksat Model Satellite Competition; two national finals.</p>
              </li>
              <li className="hm-tl-item" data-reveal>
                <span className="hm-tl-date">2018 – 2026</span>
                <span className="hm-tl-role">B.Sc. in Computer Engineering, Full Scholarship</span>
                <span className="hm-tl-org">Fatih Sultan Mehmet Vakıf University · Istanbul</span>
              </li>
            </ol>
            </div>
          </div>
        </section>

        {/* ============ RESEARCH ============ */}
        <section className="hm-section" id="research" aria-labelledby="research-title">
          <div className="hm-wrap">
            <header className="hm-section-head" data-reveal>
              <p className="hm-eyebrow">Research and Publications</p>
              <h2 className="hm-h2" id="research-title">Built on real measurements.</h2>
              <p className="hm-intro">Control and machine learning work, tested against measured data.</p>
            </header>
            <ol className="hm-card hm-pubs" data-reveal>
              <li className="hm-pub">
                <div className="hm-pub-meta"><span className="hm-badge hm-suc">Presented</span><span className="hm-pub-year">2026 · Antalya</span></div>
                <div className="hm-pub-main">
                  <p className="hm-pub-title">Real-Time Active Vibration Compensation in Microgravity Additive Manufacturing via Kinematic Speed Modulation</p>
                  <p className="hm-pub-venue">77th International Astronautical Congress (IAC 2026)</p>
                  <p className="hm-pub-authors">First and corresponding author</p>
                  <a className="hm-link-arrow" href="/research">Read the study <svg className="hm-od-icon" aria-hidden><use href="#i-arrow"/></svg></a>
                </div>
              </li>
              <li className="hm-pub">
                <div className="hm-pub-meta"><span className="hm-badge hm-neu">In Progress</span><span className="hm-pub-year">Journal manuscript</span></div>
                <div className="hm-pub-main">
                  <p className="hm-pub-title">Effects of process parameters on surface roughness in fused deposition modelling after cusp filtering</p>
                </div>
              </li>
              <li className="hm-pub">
                <div className="hm-pub-meta"><span className="hm-badge hm-neu">In Progress</span><span className="hm-pub-year">Journal manuscript</span></div>
                <div className="hm-pub-main">
                  <p className="hm-pub-title">Multi-objective parameter optimisation in fused deposition modelling using machine learning and Bayesian optimisation</p>
                </div>
              </li>
            </ol>
          </div>
        </section>

        {/* ============ SKILLS ============ */}
        <section className="hm-section" id="skills" aria-labelledby="skills-title">
          <div className="hm-wrap">
            <header className="hm-section-head" data-reveal>
              <p className="hm-eyebrow">Skills</p>
              <h2 className="hm-h2" id="skills-title">What I work with.</h2>
            </header>
            <div className="hm-card hm-skills" data-reveal>
              <div className="hm-skill-row">
                <h3>AI agents and LLMs</h3>
                <ul className="hm-chips"><li className="hm-chip">AI agents</li><li className="hm-chip">Tool use</li><li className="hm-chip">MCP</li><li className="hm-chip">Multi-agent workflows</li><li className="hm-chip">Prompt and context engineering</li><li className="hm-chip">RAG</li><li className="hm-chip">Claude API</li><li className="hm-chip">OpenAI API</li><li className="hm-chip">OpenRouter</li><li className="hm-chip">n8n</li></ul>
              </div>
              <div className="hm-skill-row">
                <h3>Data science and ML</h3>
                <ul className="hm-chips"><li className="hm-chip">Python</li><li className="hm-chip">scikit-learn</li><li className="hm-chip">pandas</li><li className="hm-chip">NumPy</li><li className="hm-chip">Gradient boosting</li><li className="hm-chip">Design of experiments</li><li className="hm-chip">ANOVA</li><li className="hm-chip">Bayesian optimisation</li><li className="hm-chip">Computer vision</li></ul>
              </div>
              <div className="hm-skill-row">
                <h3>Platform and delivery</h3>
                <ul className="hm-chips"><li className="hm-chip">On-premise deployment</li><li className="hm-chip">Docker</li><li className="hm-chip">CI/CD</li><li className="hm-chip">GitHub Actions</li><li className="hm-chip">PostgreSQL</li><li className="hm-chip">FastAPI</li><li className="hm-chip">TypeScript</li><li className="hm-chip">React</li><li className="hm-chip">AWS</li><li className="hm-chip">Monitoring</li></ul>
              </div>
              <div className="hm-skill-row">
                <h3>Embedded and systems</h3>
                <ul className="hm-chips"><li className="hm-chip">C++17</li><li className="hm-chip">Qt 6</li><li className="hm-chip">CAN bus</li><li className="hm-chip">Java</li><li className="hm-chip">MySQL</li><li className="hm-chip">Telemetry</li></ul>
              </div>
              <div className="hm-skill-row">
                <h3>Working with the business</h3>
                <ul className="hm-chips"><li className="hm-chip">Problem analysis</li><li className="hm-chip">Prototyping</li><li className="hm-chip">KPI reporting</li><li className="hm-chip">Training and workshops</li><li className="hm-chip">Public speaking</li></ul>
              </div>
            </div>
            <p className="hm-langs" data-reveal><strong>Languages:</strong> Turkish (native), English (C1)</p>
          </div>
        </section>

        {/* ============ CONTACT ============ */}
        <section className="hm-section" id="contact" aria-labelledby="contact-title">
          <div className="hm-wrap">
            <div className="hm-card hm-contact" data-reveal>
              <div className="hm-hero-light" aria-hidden></div>
              <p className="hm-eyebrow" style={{ position: 'relative' }}>Contact</p>
              <h2 className="hm-h2" id="contact-title" style={{ position: 'relative' }}>Have a problem AI should solve?</h2>
              <p style={{ position: 'relative' }}>I will help you find the part worth building, then build it and keep it running.</p>
              <div className="hm-contact-links" style={{ position: 'relative' }}>
                <a className="hm-btn hm-btn-ink" href="mailto:ali@dereyurt.dev"><svg className="hm-od-icon" aria-hidden><use href="#i-mail"/></svg>ali@dereyurt.dev</a>
                <a className="hm-btn hm-btn-ghost" href="https://www.linkedin.com/in/alidereyurt" rel="noopener">LinkedIn <svg className="hm-od-icon" aria-hidden><use href="#i-external"/></svg></a>
                <a className="hm-btn hm-btn-ghost" href="https://github.com/dereyurtali" rel="noopener">GitHub <svg className="hm-od-icon" aria-hidden><use href="#i-external"/></svg></a>
              </div>
              <p className="hm-contact-note" style={{ position: 'relative' }}>Based in Istanbul, Türkiye.</p>
            </div>
          </div>
        </section>
      </main>

      <footer className="hm-footer">
        <div className="hm-wrap hm-footer-inner">
          <p>© 2026 Ali Dereyurt</p>
          <nav aria-label="Site">
            <a href="/healthtech">Health Tech</a>
            <a href="/research">Research</a>
            <a href="/cv">CV</a>
            <a href="#top">Back to Top</a>
          </nav>
        </div>
      </footer>
    </div>
  );
}
