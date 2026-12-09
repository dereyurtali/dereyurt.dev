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
  ['Appointment', 'Booked at reception, by phone or from chat.'],
  ['Visit', 'One patient, many visits; each keeps its own services and payments.'],
  ['Measurements', 'The nurse records what the doctor asked for.'],
  ['Doctor', 'Examination, diagnosis, prescriptions, surgery proposal.'],
  ['Payment', 'Cash desk, packages and receipts tied to the visit.'],
  ['Surgery', 'Starts only when its preconditions are met.'],
  ['Follow-up', 'Post-op appointments and recall.'],
] as const;

const MODULES = [
  'Reception',
  'Doctor',
  'Measurements nurse',
  'Pharmacy',
  'Surgery',
  'Billing & cash desk',
  'Stock & purchasing',
] as const;

const TOOLS = [
  'Doctor list',
  'Availability',
  'Find or create patient',
  'Book appointment',
  'Service price',
  'Hand off to a human',
] as const;

const RELEASE_CI = [
  ['Pull request checks', 'Lint, strict types, build and unit tests for what changed.'],
  ['Merge to main', 'Small squash-merged changes; nothing else reaches the clinic.'],
  ['Staging updates itself', 'Smoke test confirms the installed commit, then a real clinical flow runs.'],
  ['Same-commit gate', 'Unit, API end-to-end and browser tests must all be green on that exact commit.'],
  ['Release image', 'Only then does the production image tag move forward.'],
] as const;

const RELEASE_CLINIC = [
  ['Pull, nightly', 'The clinic server fetches the verified release itself.'],
  ['Backup, verified', 'Snapshot taken and checked before anything changes.'],
  ['Migration rehearsal', 'The migration is tried first, on the server, before the real one.'],
  ['Migrate and start', 'Schema migrated, services started.'],
  ['Health check, safe rollback', 'If it fails, the previous version comes back when the schema allows it; otherwise it stops and alerts.'],
] as const;

const ONBOARD: { title: string; body: string; note: string }[] = [
  {
    title: 'Create the clinic in the central panel',
    body: 'An installation code is issued with it and shared with the clinic.',
    note: 'The code is an invitation, not an identity: single-use, expiring, revocable.',
  },
  {
    title: 'Run one command on the clinic server',
    body: 'macOS or Linux. It checks prerequisites and fingerprints the machine.',
    note: 'The public installer carries no secrets.',
  },
  {
    title: 'The server enrols and waits',
    body: 'It appears in the panel as “awaiting approval”.',
    note: 'Until a person approves it, the server receives nothing.',
  },
  {
    title: 'A person approves it',
    body: 'Only now does the server get its own token for telemetry and instructions.',
    note: 'One token per server, revocable from one place.',
  },
  {
    title: 'Secrets are generated on the server',
    body: 'Database password, signing and encryption keys are created there and stay there.',
    note: 'The central platform never sees them; compromising it does not unlock clinic data.',
  },
  {
    title: 'Pull, start, self-test',
    body: 'Images pulled, services started, health checked. Nightly update and backup jobs are installed and verified.',
    note: 'A failed step stops loudly. No backup target, no go-live.',
  },
  {
    title: 'An address and a certificate, by proxy',
    body: 'The server asks the central platform to keep its name pointed at it and to answer the certificate challenge.',
    note: 'The server holds no DNS credentials; each server may only change its own names.',
  },
];

const COUNTERS: { to: number; prefix?: string; suffix?: string; label: string; dark?: boolean; group?: boolean }[] = [
  { to: 9000, suffix: '+', label: 'automated tests', dark: true, group: true },
  { to: 188, label: 'data models' },
  { to: 269, label: 'migrations' },
  { to: 190, label: 'row-level security policies' },
  { to: 17, label: 'CI workflows, self-hosted runners' },
  { to: 1700, suffix: '+', label: 'commits', group: true },
  { to: 400, suffix: '+', label: 'recorded product decisions' },
  { to: 2, label: 'hospitals: one live, one signed' },
];

/* ------------------------------------------------------------------ helpers */

function ArrowRight() {
  return (
    <svg viewBox="0 0 20 20" fill="none" aria-hidden>
      <path d="M3 10h13M11 5l5 5-5 5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** Dashed link between two boxes; the label says which way traffic is allowed to go. */
function FlowLink({ label, reverse }: { label: ReactNode; reverse?: boolean }) {
  return (
    <div className="ht-link" data-ht-reveal>
      <svg viewBox="0 0 116 18" aria-hidden style={reverse ? { scale: '-1 1' } : undefined}>
        <path className="ht-flowline" d="M2 9h104" />
        <path className="ht-flowhead" d="M106 4l8 5-8 5z" />
      </svg>
      <span>{label}</span>
    </div>
  );
}

function SectionHead({ eyebrow, title, lede }: { eyebrow: string; title: string; lede: ReactNode }) {
  return (
    <header className="ht-head" data-ht-reveal>
      <p className="ht-eyebrow">{eyebrow}</p>
      <h2 className="ht-h2">{title}</h2>
      <p className="ht-lede">{lede}</p>
    </header>
  );
}

function Step({ title, body, note }: { title: string; body: string; note?: string }) {
  return (
    <li className="ht-step" data-ht-step>
      <span className="ht-step-conn" aria-hidden />
      <span className="ht-step-dot" aria-hidden />
      <div className="ht-step-body">
        <strong>{title}</strong>
        <span>{body}</span>
        {note && <span className="ht-step-note">{note}</span>}
      </div>
    </li>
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
          start: id === 'contact' ? 'top 85%' : 'top 40%',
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
                  In production at an international eye hospital
                </span>
              </p>
              <h1 id="ht-title" data-hero>
                Health tech I build
              </h1>
              <p className="ht-lede" data-hero>
                Software that runs a real eye hospital every day, and an AI assistant that talks to its patients and
                books real appointments.
              </p>

              <div className="ht-stats" data-hero>
                <div className="ht-stat is-dark">
                  <b>90%+</b>
                  <span>less manual patient-communication work</span>
                </div>
                <div className="ht-stat">
                  <b>24/7</b>
                  <span>patient support over chat</span>
                </div>
                <div className="ht-stat">
                  <b>10 roles</b>
                  <span>one hospital information system</span>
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
              <header className="ht-head" data-ht-reveal>
                <p className="ht-eyebrow">Timeline</p>
                <h2 id="h-timeline" className="ht-h2">
                  From patient chat to the whole hospital
                </h2>
                <p className="ht-lede">
                  First the hospital&rsquo;s patient communication, then the system the hospital runs on.
                </p>
              </header>

              <div className="ht-tl">
                <article className="ht-card" data-ht-reveal>
                  <p className="ht-tl-date">
                    <span>Oct 2025 – Jan 2026</span>
                    <span className="ht-badge">Contract</span>
                  </p>
                  <h3>AI automation for patient communication</h3>
                  <ul>
                    <li>
                      An LLM conversation agent in production: multi-turn dialogue, intent classification, context across
                      sessions, appointment booking.
                    </li>
                    <li>CRM, Google Workspace and the EHR connected with n8n over REST, OAuth 2.0 and webhooks.</li>
                    <li>A computer-vision pipeline for patient documents.</li>
                  </ul>
                  <p className="ht-result">90%+ less manual workload · 24/7 patient support</p>
                </article>

                <article className="ht-card" data-ht-reveal>
                  <p className="ht-tl-date">
                    <span>Jan 2026 – now</span>
                    <span className="ht-badge" data-tone="info">
                      Two-engineer team
                    </span>
                  </p>
                  <h3>AirMed, a hospital information system</h3>
                  <ul>
                    <li>Built with one other engineer at DNA Software Solutions.</li>
                    <li>In production at one eye hospital; a second hospital is signed.</li>
                    <li>Runs on the clinic&rsquo;s own server, operated remotely from a central platform.</li>
                  </ul>
                  <p className="ht-result">1 hospital live · 1 signed</p>
                </article>
              </div>
            </div>
          </section>

          {/* ---------------------------------------------------------- airmed */}
          <section id="airmed" className="ht-section" aria-labelledby="h-airmed">
            <div className="ht-wrap">
              <header className="ht-head" data-ht-reveal>
                <p className="ht-eyebrow">AirMed HBYS</p>
                <h2 id="h-airmed" className="ht-h2">
                  One system for the whole patient journey
                </h2>
                <p className="ht-lede">
                  Patient, appointment and visit are separate things, so care, payments and services stay attached to the
                  visit they belong to.
                </p>
              </header>

              <div className="ht-card" data-ht-reveal>
                <p className="ht-sub">Patient journey</p>
                <ol className="ht-seq ht-seq--row" data-ht-seq>
                  {JOURNEY.map(([t, b]) => (
                    <Step key={t} title={t} body={b} />
                  ))}
                </ol>
              </div>

              <div className="ht-grid-2" style={{ marginTop: 20 }}>
                <div className="ht-card" data-ht-reveal>
                  <p className="ht-sub">Modules</p>
                  <div className="ht-chips">
                    {MODULES.map((m) => (
                      <span key={m} className="ht-chip">
                        {m}
                      </span>
                    ))}
                  </div>
                </div>
                <div className="ht-stats" data-ht-reveal style={{ gridTemplateColumns: 'repeat(2, minmax(0, 1fr))' }}>
                  <div className="ht-stat">
                    <b className="ht-num" data-count="10">
                      10
                    </b>
                    <span>staff roles, permissions checked on the server</span>
                  </div>
                  <div className="ht-stat">
                    <b className="ht-num" data-count="3">
                      3
                    </b>
                    <span>languages: Turkish, Russian, Tajik</span>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* ---------------------------------------------------------- assistant */}
          <section id="assistant" className="ht-section" aria-labelledby="h-assistant">
            <div className="ht-wrap">
              <header className="ht-head" data-ht-reveal>
                <p className="ht-eyebrow">AI patient assistant</p>
                <h2 id="h-assistant" className="ht-h2">
                  An assistant that books real appointments
                </h2>
                <p className="ht-lede">
                  In production: it answers patients over messaging channels and books into the live schedule, from chat.
                </p>
              </header>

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
                <figcaption>From first message to a booked appointment, played at 2× speed. A demo: names and amounts are illustrative.</figcaption>
              </figure>

              <div className="ht-arch" data-ht-chain aria-label="Assistant architecture">
                <div className="ht-card ht-lit" data-ht-reveal>
                  <p className="ht-arch-label">1 · Channel</p>
                  <h3>Messaging channels</h3>
                  <p>A swappable channel layer brings each patient message in.</p>
                </div>
                <div className="ht-arrow" aria-hidden>
                  <ArrowRight />
                </div>

                <div className="ht-card ht-lit" data-ht-reveal>
                  <p className="ht-arch-label">2 · Orchestrator</p>
                  <h3>Three phases per turn</h3>
                  <ol className="ht-phases">
                    <li className="ht-phase">
                      <b>Read transaction</b>
                      <span>Load conversation, patient and settings.</span>
                    </li>
                    <li className="ht-phase is-model">
                      <b>Model loop, no open transaction</b>
                      <span>Provider-agnostic: Anthropic or OpenRouter. The model calls tools.</span>
                    </li>
                    <li className="ht-phase">
                      <b>Write transaction</b>
                      <span>Persist the reply and every action together.</span>
                    </li>
                  </ol>
                </div>
                <div className="ht-arrow" aria-hidden>
                  <ArrowRight />
                </div>

                <div className="ht-card ht-lit" data-ht-reveal>
                  <p className="ht-arch-label">3 · Tools</p>
                  <h3>Six tools</h3>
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
                  <p className="ht-arch-label">4 · Governance</p>
                  <h3>Audit and handoff</h3>
                  <ul className="ht-list">
                    <li>Every action audited, 7 action types.</li>
                    <li>Staff take a conversation over and give it back.</li>
                    <li>On error, the patient goes to a human.</li>
                  </ul>
                </div>
              </div>

              <div className="ht-grid-2" style={{ marginTop: 20 }}>
                <div className="ht-card" data-ht-reveal>
                  <h3>Prompt and knowledge base in the database</h3>
                  <p style={{ marginTop: 6 }}>
                    Versioned with revisions and edited from an admin screen. A change needs no deploy.
                  </p>
                </div>
                <div className="ht-card" data-ht-reveal>
                  <h3>Provider keys are write-only</h3>
                  <p style={{ marginTop: 6 }}>Encrypted with AES-256-GCM. The API accepts a key but never returns it.</p>
                </div>
              </div>
            </div>
          </section>

          {/* ---------------------------------------------------------- trust */}
          <section id="trust" className="ht-section" aria-labelledby="h-trust">
            <div className="ht-wrap">
              <header className="ht-head" data-ht-reveal>
                <p className="ht-eyebrow">Trust &amp; privacy</p>
                <h2 id="h-trust" className="ht-h2">
                  Patient data stays in the clinic
                </h2>
                <p className="ht-lede">
                  Isolation is enforced by the database, and what may leave the clinic is written down and tested.
                </p>
              </header>

              <div className="ht-stats" data-ht-reveal style={{ marginBottom: 20 }}>
                <div className="ht-stat is-dark">
                  <b className="ht-num" data-count="190">
                    190
                  </b>
                  <span>row-level security policies</span>
                </div>
                <div className="ht-stat">
                  <b className="ht-num" data-count="188">
                    188
                  </b>
                  <span>data models</span>
                </div>
                <div className="ht-stat">
                  <b className="ht-num" data-count="269">
                    269
                  </b>
                  <span>migrations</span>
                </div>
                <div className="ht-stat">
                  <b>2 realms</b>
                  <span>clinic and platform sign-in, separate secrets</span>
                </div>
              </div>

              <div className="ht-grid-3">
                <div className="ht-card" data-ht-reveal>
                  <h3>Tenant isolation in PostgreSQL</h3>
                  <p style={{ marginTop: 6 }}>Row-level security decides what each request can read, not application code alone.</p>
                </div>
                <div className="ht-card" data-ht-reveal>
                  <h3>Allowlist PII scrubber</h3>
                  <p style={{ marginTop: 6 }}>
                    Logs, error reports and telemetry pass through it, so patient data cannot leave the clinic.
                  </p>
                </div>
                <div className="ht-card" data-ht-reveal>
                  <h3>A written egress contract</h3>
                  <p style={{ marginTop: 6 }}>Everything the clinic may send out is listed, and tests hold the code to the list.</p>
                </div>
                <div className="ht-card" data-ht-reveal>
                  <h3>Admin behind VPN, with TOTP</h3>
                  <p style={{ marginTop: 6 }}>
                    The central platform has its own sign-in, mandatory TOTP and step-up for critical actions.
                  </p>
                </div>
                <div className="ht-card" data-ht-reveal>
                  <h3>Secrets stay where they are made</h3>
                  <p style={{ marginTop: 6 }}>
                    Generated on the clinic server and kept on an encrypted volume. Commits are scanned for leaked secrets.
                  </p>
                </div>
                <div className="ht-card" data-ht-reveal>
                  <h3>No silent failures</h3>
                  <p style={{ marginTop: 6 }}>
                    Background jobs never swallow errors; each failure leaves one visible log line, without secrets.
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* ---------------------------------------------------------- delivery */}
          <section id="delivery" className="ht-section" aria-labelledby="h-delivery">
            <div className="ht-wrap">
              <header className="ht-head" data-ht-reveal>
                <p className="ht-eyebrow">On-premise by design</p>
                <h2 id="h-delivery" className="ht-h2">
                  From laptop to clinic
                </h2>
                <p className="ht-lede">
                  The hospital runs on its own server and keeps working without internet. Releases travel one way, through
                  three environments, and data never travels back.
                </p>
              </header>

              <div className="ht-envs" data-ht-chain>
                <div className="ht-card ht-env ht-lit" data-ht-reveal>
                  <header>
                    <h3>Development</h3>
                    <span className="ht-badge">Synthetic data</span>
                  </header>
                  <ul>
                    <li>Each change in its own branch and worktree.</li>
                    <li>Tests run on isolated databases.</li>
                  </ul>
                </div>
                <div className="ht-arrow" aria-hidden>
                  <ArrowRight />
                </div>
                <div className="ht-card ht-env ht-lit" data-ht-reveal>
                  <header>
                    <h3>Staging</h3>
                    <span className="ht-badge" data-tone="info">
                      Our own server
                    </span>
                  </header>
                  <ul>
                    <li>Same machine as the self-hosted CI runners.</li>
                    <li>Updates itself on every merge to main.</li>
                    <li>A smoke test checks the installed commit.</li>
                  </ul>
                </div>
                <div className="ht-arrow" aria-hidden>
                  <ArrowRight />
                </div>
                <div className="ht-card ht-env ht-lit" data-ht-reveal>
                  <header>
                    <h3>Production</h3>
                    <span className="ht-badge" data-tone="suc">
                      Clinic server
                    </span>
                  </header>
                  <ul>
                    <li>Only real patient data, only code from main.</li>
                    <li>Pulls a verified release nightly.</li>
                    <li>Nothing is copied back to staging, not even masked.</li>
                  </ul>
                </div>
              </div>

              <div className="ht-seq-cols">
                <div className="ht-card" data-ht-reveal>
                  <p className="ht-sub">Before a release · CI and staging</p>
                  <ol className="ht-seq" data-ht-seq>
                    {RELEASE_CI.map(([t, b]) => (
                      <Step key={t} title={t} body={b} />
                    ))}
                  </ol>
                </div>
                <div className="ht-card" data-ht-reveal>
                  <p className="ht-sub">At the clinic · overnight</p>
                  <ol className="ht-seq" data-ht-seq data-start="6">
                    {RELEASE_CLINIC.map(([t, b]) => (
                      <Step key={t} title={t} body={b} />
                    ))}
                  </ol>
                </div>
              </div>

              <div className="ht-grid-3" style={{ marginTop: 20 }}>
                <div className="ht-card" data-ht-reveal>
                  <h3>A daily release</h3>
                  <p style={{ marginTop: 6 }}>
                    Once a day the pipeline pins main, runs the full gate on that commit, verifies staging and publishes.
                  </p>
                </div>
                <div className="ht-card" data-ht-reveal>
                  <h3>Restore is rehearsed</h3>
                  <p style={{ marginTop: 6 }}>
                    Restore and rollback are rehearsed in CI on an isolated database, and restore again on the clinic server.
                  </p>
                </div>
                <div className="ht-card" data-ht-reveal>
                  <h3>An emergency stop</h3>
                  <p style={{ marginTop: 6 }}>One switch halts clinic releases; the clinic keeps running its current version.</p>
                </div>
              </div>
            </div>
          </section>

          {/* ---------------------------------------------------------- onboarding */}
          <section id="onboarding" className="ht-section" aria-labelledby="h-onboarding">
            <div className="ht-wrap">
              <header className="ht-head" data-ht-reveal>
                <p className="ht-eyebrow">Bringing a new clinic online</p>
                <h2 id="h-onboarding" className="ht-h2">
                  One code, one command, one approval
                </h2>
                <p className="ht-lede">
                  A new clinic&rsquo;s server installs and registers itself. People decide; automation does the rest.
                </p>
              </header>

              <div className="ht-card" data-ht-reveal>
                <ol className="ht-seq" data-ht-seq>
                  {ONBOARD.map((s) => (
                    <Step key={s.title} title={s.title} body={s.body} note={s.note} />
                  ))}
                </ol>
              </div>
            </div>
          </section>

          {/* ---------------------------------------------------------- operations */}
          <section id="operations" className="ht-section" aria-labelledby="h-operations">
            <div className="ht-wrap">
              <header className="ht-head" data-ht-reveal>
                <p className="ht-eyebrow">Operating it remotely</p>
                <h2 id="h-operations" className="ht-h2">
                  The clinic only ever calls out
                </h2>
                <p className="ht-lede">
                  No inbound port on the clinic network. The central platform never connects to a clinic; clinics push
                  their status and pull their instructions.
                </p>
              </header>

              <div className="ht-map" data-ht-chain>
                <div className="ht-card ht-lit" data-ht-reveal>
                  <span className="ht-badge" data-tone="suc">
                    Clinic server
                  </span>
                  <h3>Runs the hospital</h3>
                  <ul className="ht-list">
                    <li>Patient data and raw logs stay here.</li>
                    <li>Pushes health, version and backup status.</li>
                    <li>Pulls releases and instructions.</li>
                  </ul>
                </div>

                <FlowLink label="outbound only · numbers, no patient data" />

                <div className="ht-card ht-lit" data-ht-reveal>
                  <span className="ht-badge" data-tone="info">
                    DNA Admin
                  </span>
                  <h3>The central platform</h3>
                  <ul className="ht-list">
                    <li>Separate from the clinic app, with its own sign-in.</li>
                    <li>Clinic onboarding, fleet view, maintenance and notices.</li>
                    <li>Feature requests: triaged here, status returned to the clinic.</li>
                  </ul>
                </div>

                <FlowLink label="VPN only · TOTP" reverse />

                <div className="ht-card ht-lit" data-ht-reveal>
                  <span className="ht-badge">Engineers</span>
                  <h3>A VPN hub we run</h3>
                  <ul className="ht-list">
                    <li>WireGuard, and AmneziaWG where networks block plain WireGuard.</li>
                    <li>SSH with keys and a separate user per machine.</li>
                    <li>The key list is signed outside the platform.</li>
                  </ul>
                </div>
              </div>

              <div className="ht-grid-3" style={{ marginTop: 20 }}>
                <div className="ht-card" data-ht-reveal>
                  <h3>Fleet telemetry</h3>
                  <p style={{ marginTop: 6 }}>
                    Each clinic server reports health, version, database and backup state as counts and numbers only.
                  </p>
                </div>
                <div className="ht-card" data-ht-reveal>
                  <h3>Feature requests loop</h3>
                  <p style={{ marginTop: 6 }}>
                    A request leaves the clinic scrubbed, without the requester&rsquo;s identity; the answer &ldquo;shipped in
                    vX&rdquo; comes back as a notification.
                  </p>
                </div>
                <div className="ht-card" data-ht-reveal>
                  <h3>Error tracking</h3>
                  <p style={{ marginTop: 6 }}>Crashes go to self-hosted GlitchTip, after the PII scrubber.</p>
                </div>
                <div className="ht-card" data-ht-reveal>
                  <h3>Staging status page</h3>
                  <p style={{ marginTop: 6 }}>
                    Runners, queue and deploys at a glance. The server pushes its status out; the page is a single file with
                    no libraries.{' '}
                    <a
                      href="https://github.com/dereyurtali/airmed-monitor"
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{ color: 'var(--info-tx)', fontWeight: 500 }}
                    >
                      Source on GitHub
                    </a>
                  </p>
                </div>
                <div className="ht-card" data-ht-reveal>
                  <h3>Backups you can trust</h3>
                  <p style={{ marginTop: 6 }}>
                    Nightly, encrypted, to a disk the clinic controls. Each run is verified, and restore is rehearsed.
                  </p>
                </div>
                <div className="ht-card" data-ht-reveal>
                  <h3>Security scans</h3>
                  <p style={{ marginTop: 6 }}>Secret scanning on every commit, plus nightly dependency audit and static analysis.</p>
                </div>
              </div>
            </div>
          </section>

          {/* ---------------------------------------------------------- engineering */}
          <section id="engineering" className="ht-section" aria-labelledby="h-engineering">
            <div className="ht-wrap">
              <header className="ht-head" data-ht-reveal>
                <p className="ht-eyebrow">Engineering behind it</p>
                <h2 id="h-engineering" className="ht-h2">
                  Measured, gated, repeatable
                </h2>
                <p className="ht-lede">
                  A release needs every suite green on the same commit. Development runs as one orchestrator with three to
                  five parallel coding agents.
                </p>
              </header>

              <div className="ht-stats" data-ht-reveal>
                {COUNTERS.map((c) => (
                  <div key={c.label} className={`ht-stat${c.dark ? ' is-dark' : ''}`}>
                    <b className="ht-num">
                      <span data-count={c.to} data-group={c.group ? '1' : undefined}>
                        {format(c.to, c.group)}
                      </span>
                      {c.suffix}
                    </b>
                    <span>{c.label}</span>
                  </div>
                ))}
              </div>

              <div className="ht-grid-2" style={{ marginTop: 20 }}>
                <div className="ht-card" data-ht-reveal>
                  <p className="ht-meta">PR checks for a web-only change</p>
                  <p style={{ fontSize: 24, fontWeight: 600, letterSpacing: '-0.02em', color: 'var(--fg)', marginTop: 4 }}>
                    <span className="ht-num">6:01 → 3:16</span>
                  </p>
                  <p style={{ marginTop: 4 }}>Only the affected workspaces run; main always runs everything.</p>
                </div>
                <div className="ht-card" data-ht-reveal>
                  <p className="ht-meta">End-to-end test setup</p>
                  <p style={{ fontSize: 24, fontWeight: 600, letterSpacing: '-0.02em', color: 'var(--fg)', marginTop: 4 }}>
                    <span className="ht-num">91 s → 9 s</span>
                  </p>
                  <p style={{ marginTop: 4 }}>Unit, API end-to-end on real PostgreSQL, and browser tests.</p>
                </div>
              </div>
            </div>
          </section>

          {/* ---------------------------------------------------------- contact */}
          <section id="contact" className="ht-section" aria-labelledby="h-contact">
            <div className="ht-wrap ht-close" data-ht-reveal>
              <p className="ht-eyebrow">Contact</p>
              <h2 id="h-contact" className="ht-h2">
                Happy to walk through any of it
              </h2>
              <p className="ht-lede">The architecture, the agent, or how it is run day to day.</p>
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
