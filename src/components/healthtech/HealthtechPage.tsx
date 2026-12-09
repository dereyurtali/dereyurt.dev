'use client';

import { useRef, useState, type MouseEvent, type ReactNode } from 'react';
import Link from 'next/link';
import { useGSAP } from '@gsap/react';
import { gsap, ScrollTrigger } from '@/lib/animation';
import { lenisScrollTo } from '@/components/SmoothScroll';
import TopBar from '@/components/healthtech/TopBar';

gsap.registerPlugin(useGSAP);

/* ------------------------------------------------------------------ content */

const TOC = [
  { id: 'timeline', label: 'Timeline' },
  { id: 'airmed', label: 'AirMed' },
  { id: 'assistant', label: 'AI assistant' },
  { id: 'trust', label: 'Privacy' },
  { id: 'delivery', label: 'Delivery' },
  { id: 'onboarding', label: 'New clinic' },
  { id: 'operations', label: 'Operations' },
  { id: 'engineering', label: 'Engineering' },
] as const;

const JOURNEY = [
  ['Appointment', 'Reception, phone or chat.'],
  ['Visit', 'Each visit tracked on its own.'],
  ['Measurements', 'Ordered by the doctor.'],
  ['Doctor', 'Diagnosis, prescriptions, surgery plan.'],
  ['Payment', 'Tied to the visit.'],
  ['Surgery', 'Starts only when ready.'],
  ['Follow-up', 'Check-ups and recall.'],
] as const;

const MODULES = ['Reception', 'Doctor', 'Measurements', 'Pharmacy', 'Surgery', 'Billing', 'Stock & purchasing'] as const;

const TOOLS = ['Doctors', 'Availability', 'Find or add patient', 'Book', 'Prices', 'Hand to a person'] as const;

const RELEASE = [
  ['Tested', 'Every change, before it merges.'],
  ['Tried on staging', 'Installed and run through a real clinical flow.'],
  ['Same-version gate', 'All tests green on that exact version.'],
  ['Released daily', 'Published only after the gate passes.'],
  ['Installed overnight', 'After a verified backup and a trial migration.'],
  ['Health check', 'On failure it rolls back if safe, or stops and alerts.'],
] as const;

const ONBOARD = [
  ['Issue a code', 'Single-use and expiring: an invitation, not a key.'],
  ['Run one command', 'On the hospital server. The installer holds no secrets.'],
  ['A person approves', 'Until then, the server receives nothing.'],
  ['Keys made on site', 'Generated on the server. We never see them.'],
  ['Check and go live', 'Self-test, address and certificate. No backup, no go-live.'],
] as const;

const COUNTERS: { to?: number; text?: string; suffix?: string; label: string; dark?: boolean; group?: boolean }[] = [
  { to: 9000, suffix: '+', label: 'automated tests: unit, API, browser', dark: true, group: true },
  { to: 190, label: 'database access rules' },
  { to: 188, label: 'data models' },
  { to: 17, label: 'CI pipelines on our own runners' },
  { to: 1700, suffix: '+', label: 'commits', group: true },
  { to: 400, suffix: '+', label: 'recorded product decisions' },
  { text: '6:01 → 3:16', label: 'PR check time, minutes' },
  { text: '91 s → 9 s', label: 'test setup time' },
];

/* ------------------------------------------------------------------ helpers */

/**
 * Connector between diagram boxes. Wide screens show the sideways arrow; where the
 * boxes stack, CSS swaps in a short vertical line on the cards' inner left edge.
 */
function ArrowRight() {
  return (
    <>
      <svg className="ht-arrow-h" viewBox="0 0 20 20" fill="none" aria-hidden>
        <path d="M3 10h13M11 5l5 5-5 5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <svg className="ht-conn-v" viewBox="0 0 14 40" preserveAspectRatio="none" aria-hidden>
        <path className="ht-conn-line" d="M7 0V31" />
        <path className="ht-conn-head" d="M2 30l5 8 5-8z" />
      </svg>
    </>
  );
}

/** Dashed link between two boxes; the label says which way traffic is allowed to go. */
function FlowLink({ label, reverse }: { label: ReactNode; reverse?: boolean }) {
  return (
    <div className="ht-link" data-ht-reveal>
      <svg className="ht-link-h" viewBox="0 0 116 18" aria-hidden style={reverse ? { scale: '-1 1' } : undefined}>
        <path className="ht-flowline" d="M2 9h104" />
        <path className="ht-flowhead" d="M106 4l8 5-8 5z" />
      </svg>
      <svg className="ht-conn-v" viewBox="0 0 14 56" preserveAspectRatio="none" aria-hidden>
        {reverse ? (
          <>
            <path className="ht-flowline" d="M7 10V56" />
            <path className="ht-flowhead" d="M2 10l5-8 5 8z" />
          </>
        ) : (
          <>
            <path className="ht-flowline" d="M7 0V46" />
            <path className="ht-flowhead" d="M2 46l5 8 5-8z" />
          </>
        )}
      </svg>
      <span>{label}</span>
    </div>
  );
}

function Head({ id, eyebrow, title, lede }: { id: string; eyebrow: string; title: string; lede?: string }) {
  return (
    <header className="ht-head" data-ht-reveal>
      <p className="ht-eyebrow">{eyebrow}</p>
      <h2 id={id} className="ht-h2">
        {title}
      </h2>
      {lede && <p className="ht-lede">{lede}</p>}
    </header>
  );
}

function Step({ title, body }: { title: string; body: string }) {
  return (
    <li className="ht-step" data-ht-step>
      <span className="ht-step-conn" aria-hidden />
      <span className="ht-step-dot" aria-hidden />
      <div className="ht-step-body">
        <strong>{title}</strong>
        <span>{body}</span>
      </div>
    </li>
  );
}

function Card({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="ht-card ht-card-flat" data-ht-reveal>
      <h3>{title}</h3>
      <p>{children}</p>
    </div>
  );
}

function format(n: number, group?: boolean) {
  return group ? n.toLocaleString('en-US') : String(n);
}

/* ------------------------------------------------------------------ page */

export default function HealthtechPage({ fontClass }: { fontClass: string }) {
  const root = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState<string>('');

  useGSAP(
    () => {
      const el = root.current!;

      // Active anchor in the section nav. Cheap: fires only on boundary crossings.
      [...TOC.map((t) => t.id), 'contact'].forEach((id) => {
        const section = el.querySelector<HTMLElement>(`#${id}`);
        if (!section) return;
        ScrollTrigger.create({
          trigger: section,
          // The last section is short and can never reach 40% of the viewport.
          start: id === 'contact' ? 'top 60%' : 'top 40%',
          end: 'bottom 40%',
          onToggle: (self) => setActive((cur) => (self.isActive ? id : cur === id ? '' : cur)),
        });
      });

      const mm = gsap.matchMedia();

      // Everything below is entrance motion only. The CSS default is the final,
      // static state, so reduced motion simply never runs this branch.
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.from('.ht-hero [data-hero]', {
          autoAlpha: 0,
          y: 24,
          filter: 'blur(8px)',
          duration: 0.9,
          ease: 'power3.out',
          stagger: 0.12,
          clearProps: 'filter',
        });

        el.querySelectorAll<HTMLElement>('[data-ht-reveal]').forEach((node) => {
          gsap.from(node, {
            autoAlpha: 0,
            y: 24,
            duration: 0.8,
            ease: 'power3.out',
            scrollTrigger: { trigger: node, start: 'top 92%', once: true },
          });
        });

        // Flows: steps light up in order and the connector fills behind them.
        el.querySelectorAll<HTMLElement>('[data-ht-seq]').forEach((seq) => {
          const steps = seq.querySelectorAll<HTMLElement>('[data-ht-step]');
          gsap.set(steps, { '--fill': 0 });
          const tl = gsap.timeline({ scrollTrigger: { trigger: seq, start: 'top 80%', once: true } });
          steps.forEach((step) => {
            tl.from(step, { autoAlpha: 0.25, duration: 0.35, ease: 'power2.out' }).to(
              step,
              { '--fill': 1, duration: 0.35, ease: 'power1.inOut' },
              '>-0.1'
            );
          });
        });

        // Diagrams: each box is outlined in turn, then everything settles.
        el.querySelectorAll<HTMLElement>('[data-ht-chain]').forEach((chain) => {
          const boxes = chain.querySelectorAll<HTMLElement>('.ht-lit');
          const tl = gsap.timeline({ scrollTrigger: { trigger: chain, start: 'top 75%', once: true } });
          boxes.forEach((box, i) => {
            tl.call(() => box.classList.add('is-on'), undefined, i * 0.55);
            tl.call(() => box.classList.remove('is-on'), undefined, i * 0.55 + 0.9);
          });
        });

        // Counters run once, when the tiles first come into view.
        el.querySelectorAll<HTMLElement>('[data-count]').forEach((node) => {
          const to = Number(node.dataset.count);
          const group = node.dataset.group === '1';
          const state = { v: 0 };
          node.textContent = format(0, group);
          gsap.to(state, {
            v: to,
            duration: 1.6,
            ease: 'power2.out',
            scrollTrigger: { trigger: node, start: 'top 90%', once: true },
            onUpdate: () => {
              node.textContent = format(Math.round(state.v), group);
            },
          });
        });
      });

      const refresh = () => ScrollTrigger.refresh();
      document.fonts.ready.then(refresh);
      return () => mm.revert();
    },
    { scope: root }
  );

  // Lenis would lerp a native hash jump straight back, so anchors scroll through it.
  // The offset is the bar's real height, which differs between one and two rows.
  const jump = (e: MouseEvent<HTMLAnchorElement>, id: string | null) => {
    e.preventDefault();
    const bar = root.current?.querySelector<HTMLElement>('.ht-bar')?.offsetHeight ?? 64;
    const target = id ? document.getElementById(id) : null;
    // Land on the section's heading, not its top padding, so the title sits just under the bar.
    const anchor = target?.querySelector<HTMLElement>('.ht-head, .ht-close') ?? target;
    // offsetTop, not getBoundingClientRect: a heading that has not revealed yet is still
    // translated down by its entrance tween, which would land the jump short.
    let y = 0;
    if (anchor && root.current) {
      let top = 0;
      let n: HTMLElement | null = anchor;
      while (n && n !== root.current) {
        top += n.offsetTop;
        n = n.offsetParent as HTMLElement | null;
      }
      y = root.current.getBoundingClientRect().top + window.scrollY + top - bar - 32;
    }
    lenisScrollTo(Math.max(0, y));
    history.replaceState(null, '', id ? `#${id}` : window.location.pathname);
    if (target) target.focus({ preventScroll: true });
  };

  return (
    <div ref={root} className={`ht ${fontClass}`}>
      <a className="ht-skip" href="#ht-main" onClick={(e) => jump(e, 'ht-main')}>
        Skip to content
      </a>
      <TopBar links={TOC} active={active} onJump={jump} />

      <div>
        <main id="ht-main" tabIndex={-1}>
          {/* ---------------------------------------------------------- hero */}
          <section className="ht-hero" aria-labelledby="ht-title">
            <div className="ht-fields" aria-hidden>
              <i className="f1" />
              <i className="f2" />
              <i className="f3" />
            </div>
            <div className="ht-wrap">
              <p data-hero>
                <span className="ht-badge" data-tone="suc">
                  <span className="ht-dot-live" aria-hidden />
                  Live at an international eye hospital
                </span>
              </p>
              {/* non-breaking spaces leave one break point, so narrow phones get
                  "Health tech / I build" and never a one-word line */}
              <h1 id="ht-title" data-hero>
                Health{'\u00a0'}tech I{'\u00a0'}build
              </h1>
              <p className="ht-lede" data-hero>
                Software that runs an eye hospital every day, and an AI assistant that books its patients&rsquo;
                appointments.
              </p>

              <div className="ht-stats" data-hero>
                <div className="ht-stat is-dark">
                  <b>90%+</b>
                  <span>less manual work in patient messaging</span>
                </div>
                <div className="ht-stat">
                  <b>24/7</b>
                  <span>patient support</span>
                </div>
                <div className="ht-stat">
                  <b>10 roles</b>
                  <span>in one hospital system</span>
                </div>
                <div className="ht-stat">
                  <b>3 languages</b>
                  <span>Turkish, Russian, Tajik</span>
                </div>
              </div>
            </div>
          </section>

          {/* ---------------------------------------------------------- timeline */}
          <section id="timeline" className="ht-section" aria-labelledby="h-timeline">
            <div className="ht-wrap">
              <Head id="h-timeline" eyebrow="Timeline" title="Two projects, one hospital" />

              <div className="ht-tl">
                <article className="ht-card" data-ht-reveal>
                  <p className="ht-tl-date">
                    <span>Oct 2025 – Jan 2026</span>
                    <span className="ht-badge">Contract</span>
                  </p>
                  <h3>AI for patient messaging</h3>
                  <ul>
                    <li>A chat agent that answers patients and books appointments.</li>
                    <li>Linked to the CRM, Google Workspace and patient records with n8n.</li>
                    <li>Computer vision reads patient documents.</li>
                  </ul>
                  <p className="ht-result">90%+ less manual work · 24/7 support</p>
                </article>

                <article className="ht-card" data-ht-reveal>
                  <p className="ht-tl-date">
                    <span>Jan 2026 – now</span>
                    <span className="ht-badge" data-tone="info">
                      Two engineers
                    </span>
                  </p>
                  <h3>AirMed hospital system</h3>
                  <ul>
                    <li>Built with one other engineer at DNA Software Solutions.</li>
                    <li>Runs on the hospital&rsquo;s own server.</li>
                  </ul>
                  <p className="ht-result">1 hospital live · 1 signed</p>
                </article>
              </div>
            </div>
          </section>

          {/* ---------------------------------------------------------- airmed */}
          <section id="airmed" className="ht-section" aria-labelledby="h-airmed">
            <div className="ht-wrap">
              <Head
                id="h-airmed"
                eyebrow="AirMed"
                title="One system, the whole patient journey"
                lede="Every visit keeps its own care, payments and services."
              />

              <div className="ht-card" data-ht-reveal>
                <ol className="ht-seq ht-seq--row" data-ht-seq>
                  {JOURNEY.map(([t, b]) => (
                    <Step key={t} title={t} body={b} />
                  ))}
                </ol>
                <div className="ht-modules">
                  <p className="ht-sub">Modules</p>
                  <div className="ht-chips">
                    {MODULES.map((m) => (
                      <span key={m} className="ht-chip">
                        {m}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* ---------------------------------------------------------- assistant */}
          <section id="assistant" className="ht-section" aria-labelledby="h-assistant">
            <div className="ht-wrap">
              <Head
                id="h-assistant"
                eyebrow="AI assistant"
                title="An assistant that books real appointments"
                lede="It answers patients in chat and books straight into the live schedule."
              />

              <figure className="ht-video" data-ht-reveal>
                <video
                  controls
                  muted
                  playsInline
                  preload="metadata"
                  poster="/healthtech/ai-assistant-poster.jpg"
                  width={1920}
                  height={1080}
                  aria-label="Screen recording: a patient asks for an appointment in chat and the assistant books it"
                >
                  <source src="/healthtech/ai-assistant-2x.mp4" type="video/mp4" />
                </video>
                <figcaption>First message to confirmed booking, at 2× speed. Names are illustrative.</figcaption>
              </figure>

              <div className="ht-arch" data-ht-chain aria-label="How the assistant works">
                <div className="ht-card ht-lit" data-ht-reveal>
                  <p className="ht-arch-label">1 · Channel</p>
                  <h3>Messaging apps</h3>
                  <p>Channels can be swapped.</p>
                </div>
                <div className="ht-arrow" aria-hidden>
                  <ArrowRight />
                </div>

                <div className="ht-card ht-lit" data-ht-reveal>
                  <p className="ht-arch-label">2 · Core</p>
                  <h3>AI never blocks the hospital</h3>
                  <ol className="ht-phases">
                    <li className="ht-phase">
                      <b>Read</b>
                      <span>Patient and schedule.</span>
                    </li>
                    <li className="ht-phase is-model">
                      <b>Think</b>
                      <span>Anthropic or OpenRouter; no database lock held.</span>
                    </li>
                    <li className="ht-phase">
                      <b>Save</b>
                      <span>Reply and actions together.</span>
                    </li>
                  </ol>
                </div>
                <div className="ht-arrow" aria-hidden>
                  <ArrowRight />
                </div>

                <div className="ht-card ht-lit" data-ht-reveal>
                  <p className="ht-arch-label">3 · Actions</p>
                  <h3>Six allowed actions</h3>
                  <div className="ht-chips">
                    {TOOLS.map((t) => (
                      <span key={t} className="ht-chip">
                        {t}
                      </span>
                    ))}
                  </div>
                </div>
                <div className="ht-arrow" aria-hidden>
                  <ArrowRight />
                </div>

                <div className="ht-card ht-lit" data-ht-reveal>
                  <p className="ht-arch-label">4 · Oversight</p>
                  <h3>Every action logged</h3>
                  <ul className="ht-list">
                    <li>Staff can take over any chat.</li>
                    <li>Errors go to a person.</li>
                  </ul>
                </div>
              </div>

              <div className="ht-grid-2" style={{ marginTop: 20 }}>
                <Card title="Edited without a release">Staff update its instructions and knowledge, with history.</Card>
                <Card title="Keys stay locked">AI provider keys are encrypted (AES-256-GCM) and never shown again.</Card>
              </div>
            </div>
          </section>

          {/* ---------------------------------------------------------- trust */}
          <section id="trust" className="ht-section" aria-labelledby="h-trust">
            <div className="ht-wrap">
              <Head id="h-trust" eyebrow="Privacy" title="Patient data stays in the hospital" />

              <div className="ht-grid-4">
                <Card title="Separated by the database">PostgreSQL row-level security keeps each hospital&rsquo;s data apart.</Card>
                <Card title="Nothing personal leaves">Logs are filtered; what may leave is listed and tested.</Card>
                <Card title="Locked-down admin">Separate login, VPN only, two-factor codes required.</Card>
                <Card title="Keys stay on site">Created on the hospital server; code is scanned for leaks.</Card>
              </div>
            </div>
          </section>

          {/* ---------------------------------------------------------- delivery */}
          <section id="delivery" className="ht-section" aria-labelledby="h-delivery">
            <div className="ht-wrap">
              <Head
                id="h-delivery"
                eyebrow="Delivery"
                title="From laptop to hospital, safely"
                lede="Changes move one way; patient data never moves back."
              />

              <div className="ht-envs" data-ht-chain>
                <div className="ht-card ht-env ht-lit" data-ht-reveal>
                  <header>
                    <h3>Development</h3>
                    <span className="ht-badge">Test data</span>
                  </header>
                  <p>Every change isolated and tested.</p>
                </div>
                <div className="ht-arrow" aria-hidden>
                  <ArrowRight />
                </div>
                <div className="ht-card ht-env ht-lit" data-ht-reveal>
                  <header>
                    <h3>Staging</h3>
                    <span className="ht-badge" data-tone="info">
                      Our server
                    </span>
                  </header>
                  <p>Updates on every merge and confirms the installed version.</p>
                </div>
                <div className="ht-arrow" aria-hidden>
                  <ArrowRight />
                </div>
                <div className="ht-card ht-env ht-lit" data-ht-reveal>
                  <header>
                    <h3>Production</h3>
                    <span className="ht-badge" data-tone="suc">
                      Hospital server
                    </span>
                  </header>
                  <p>Real data only. Keeps working without internet.</p>
                </div>
              </div>

              <div className="ht-card" data-ht-reveal>
                <ol className="ht-seq ht-seq--row" data-ht-seq>
                  {RELEASE.map(([t, b]) => (
                    <Step key={t} title={t} body={b} />
                  ))}
                </ol>
              </div>

              <div className="ht-grid-2" style={{ marginTop: 20 }}>
                <Card title="Restore is practised">Restore and rollback are rehearsed regularly, away from live data.</Card>
                <Card title="One switch stops releases">The hospital keeps running its current version.</Card>
              </div>
            </div>
          </section>

          {/* ---------------------------------------------------------- onboarding */}
          <section id="onboarding" className="ht-section" aria-labelledby="h-onboarding">
            <div className="ht-wrap">
              <Head
                id="h-onboarding"
                eyebrow="New clinic"
                title="One code brings a hospital online"
                lede="People approve; the server sets itself up."
              />

              <div className="ht-card" data-ht-reveal>
                <ol className="ht-seq ht-seq--row" data-ht-seq>
                  {ONBOARD.map(([t, b]) => (
                    <Step key={t} title={t} body={b} />
                  ))}
                </ol>
              </div>
            </div>
          </section>

          {/* ---------------------------------------------------------- operations */}
          <section id="operations" className="ht-section" aria-labelledby="h-operations">
            <div className="ht-wrap">
              <Head
                id="h-operations"
                eyebrow="Operations"
                title="The hospital only connects outward"
                lede="No incoming connections. Our platform never reaches in."
              />

              <div className="ht-map" data-ht-chain>
                <div className="ht-card ht-lit" data-ht-reveal>
                  <span className="ht-badge" data-tone="suc">
                    Hospital server
                  </span>
                  <h3>Runs the hospital</h3>
                  <ul className="ht-list">
                    <li>Patient data stays here.</li>
                    <li>Sends status, fetches updates.</li>
                  </ul>
                </div>

                <FlowLink label="outbound only · no patient data" />

                <div className="ht-card ht-lit" data-ht-reveal>
                  <span className="ht-badge" data-tone="info">
                    DNA Admin
                  </span>
                  <h3>Central platform</h3>
                  <ul className="ht-list">
                    <li>Onboarding, fleet status, staff requests.</li>
                    <li>Separate from the hospital app.</li>
                  </ul>
                </div>

                <FlowLink label="VPN · two-factor" reverse />

                <div className="ht-card ht-lit" data-ht-reveal>
                  <span className="ht-badge">Engineers</span>
                  <h3>Our own VPN</h3>
                  <ul className="ht-list">
                    <li>WireGuard; AmneziaWG where it is blocked.</li>
                    <li>Signed SSH keys, one user per machine.</li>
                  </ul>
                </div>
              </div>

              <div className="ht-grid-4" style={{ marginTop: 20 }}>
                <Card title="Fleet status">Health, version and backups, sent as numbers only.</Card>
                <Card title="Staff requests">Sent without names; staff hear back when it ships.</Card>
                <Card title="No silent failures">Every failure is logged; crash reports carry no personal data.</Card>
                <Card title="Public status page">
                  Live view of our test server and deploys.{' '}
                  <a
                    href="https://github.com/dereyurtali/airmed-monitor"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="ht-inline-link"
                  >
                    Source
                  </a>
                </Card>
              </div>
            </div>
          </section>

          {/* ---------------------------------------------------------- engineering */}
          <section id="engineering" className="ht-section" aria-labelledby="h-engineering">
            <div className="ht-wrap">
              <Head
                id="h-engineering"
                eyebrow="Engineering"
                title="Measured and repeatable"
                lede="Two engineers, working with 3–5 AI coding agents in parallel."
              />

              <div className="ht-stats" data-ht-reveal>
                {COUNTERS.map((c) => (
                  <div key={c.label} className={`ht-stat${c.dark ? ' is-dark' : ''}${c.text ? ' is-wide' : ''}`}>
                    <b className="ht-num">
                      {c.to !== undefined ? (
                        <>
                          <span data-count={c.to} data-group={c.group ? '1' : undefined}>
                            {format(c.to, c.group)}
                          </span>
                          {c.suffix}
                        </>
                      ) : (
                        c.text
                      )}
                    </b>
                    <span>{c.label}</span>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* ---------------------------------------------------------- contact */}
          <section id="contact" className="ht-section" aria-labelledby="h-contact">
            <div className="ht-wrap ht-close" data-ht-reveal>
              <p className="ht-eyebrow">Contact</p>
              <h2 id="h-contact" className="ht-h2">
                Happy to walk you through it
              </h2>
              <div className="ht-actions">
                <a className="ht-btn ht-btn-pri" href="mailto:ali@dereyurt.dev">
                  ali@dereyurt.dev
                </a>
                <a
                  className="ht-btn ht-btn-sec"
                  href="https://www.linkedin.com/in/alidereyurt/"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  LinkedIn
                </a>
                <a className="ht-btn ht-btn-sec" href="https://github.com/dereyurtali" target="_blank" rel="noopener noreferrer">
                  GitHub
                </a>
                <a
                  className="ht-btn ht-btn-sec"
                  href="https://github.com/dereyurtali/airmed-hbys-showcase"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  AirMed showcase repo
                </a>
              </div>
            </div>
          </section>
        </main>
      </div>

      <footer className="ht-foot">
        <div className="ht-wrap ht-foot-row">
          <p>
            © <span suppressHydrationWarning>{new Date().getFullYear()}</span> Ali Dereyurt
          </p>
          <ul>
            <li>
              <a href="mailto:ali@dereyurt.dev">ali@dereyurt.dev</a>
            </li>
            <li>
              <a href="https://www.linkedin.com/in/alidereyurt/" target="_blank" rel="noopener noreferrer">
                LinkedIn
              </a>
            </li>
            <li>
              <a href="https://github.com/dereyurtali" target="_blank" rel="noopener noreferrer">
                GitHub
              </a>
            </li>
            <li>
              <Link href="/" className="ht-foot-home">
                ali.dereyurt.dev
              </Link>
            </li>
          </ul>
        </div>
      </footer>
    </div>
  );
}
