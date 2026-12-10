/**
 * The site's top bar and footer, shared by the home page and the project pages.
 *
 * One markup, two class prefixes: `hm` on the home page (home.css) and `sp` on the
 * project pages (subpage.css). Each stylesheet is scoped to its own prefix, so a page
 * that stays loaded after a client-side navigation never restyles the other.
 *
 * - Home: links are in-page anchors, the desktop nav has a sliding pill, and the
 *   current section comes from the page (`active`).
 * - Project pages: links point back to home sections, the current area is static
 *   (`current`, marked aria-current="page"), and the mobile menu adds Home and CV.
 */

type Prefix = 'hm' | 'sp';

const SECTIONS = [
  ['work', 'Work'],
  ['experience', 'Experience'],
  ['research', 'Research'],
  ['skills', 'Skills'],
] as const;

export type SiteArea = (typeof SECTIONS)[number][0] | 'cv' | null;

function cx(p: Prefix, ...names: string[]) {
  return names.map((n) => `${p}-${n}`).join(' ');
}

export function SiteBar(
  props:
    | { prefix: 'hm'; home: true; active: string | null }
    | { prefix: 'sp'; home?: false; current: SiteArea }
) {
  const p = props.prefix;

  if (props.home) {
    const on = (id: string) => (props.active === id ? 'true' : undefined);
    return (
      <header className={cx(p, 'bar')} id="top">
        <div className={cx(p, 'wrap', 'bar-inner')}>
          <a className={cx(p, 'wordmark')} href="#top">
            Ali Dereyurt
          </a>
          <nav className={cx(p, 'nav')} aria-label="Sections">
            <span className={cx(p, 'nav-pill')} aria-hidden></span>
            {SECTIONS.map(([id, label]) => (
              <a key={id} href={`#${id}`} data-nav={id} aria-current={on(id)}>
                {label}
              </a>
            ))}
          </nav>
          <div className={cx(p, 'bar-actions')}>
            <details className={cx(p, 'm-nav')}>
              <summary aria-label="Sections">
                <svg className={cx(p, 'od-icon', 'icon-open')} aria-hidden>
                  <use href="#i-menu" />
                </svg>
                <svg className={cx(p, 'od-icon', 'icon-close')} aria-hidden>
                  <use href="#i-close" />
                </svg>
              </summary>
              <nav className={cx(p, 'm-panel')} aria-label="Sections">
                <a href="#what" data-nav="what" aria-current={on('what')}>
                  What I Do
                </a>
                {SECTIONS.map(([id, label]) => (
                  <a key={id} href={`#${id}`} data-nav={id} aria-current={on(id)}>
                    {label}
                  </a>
                ))}
              </nav>
            </details>
            <a className={cx(p, 'btn', 'btn-ink', 'btn-contact')} href="#contact">
              Contact
            </a>
          </div>
        </div>
      </header>
    );
  }

  const cur = (id: string) => (props.current === id ? 'page' : undefined);
  return (
    <header className={cx(p, 'bar')} id="top">
      <div className={cx(p, 'wrap', 'bar-inner')}>
        <a className={cx(p, 'wordmark')} href="/">
          Ali Dereyurt
        </a>
        <nav className={cx(p, 'nav')} aria-label="Site">
          {SECTIONS.map(([id, label]) => (
            <a key={id} href={`/#${id}`} aria-current={cur(id)}>
              {label}
            </a>
          ))}
        </nav>
        <div className={cx(p, 'bar-actions')}>
          <details className={cx(p, 'm-nav')}>
            <summary aria-label="Menu">
              <svg className={cx(p, 'od-icon', 'icon-open')} aria-hidden>
                <use href="#i-menu" />
              </svg>
              <svg className={cx(p, 'od-icon', 'icon-close')} aria-hidden>
                <use href="#i-close" />
              </svg>
            </summary>
            <nav className={cx(p, 'm-panel')} aria-label="Site">
              <a href="/">Home</a>
              {SECTIONS.map(([id, label]) => (
                <a key={id} href={`/#${id}`} aria-current={cur(id)}>
                  {label}
                </a>
              ))}
              <a href="/cv" aria-current={cur('cv')}>
                CV
              </a>
            </nav>
          </details>
          <a className={cx(p, 'btn', 'btn-ink', 'btn-contact')} href="/#contact">
            Contact
          </a>
        </div>
      </div>
    </header>
  );
}

export function SiteFooter({ prefix, label }: { prefix: Prefix; label: 'Site' | 'Footer' }) {
  const p = prefix;
  return (
    <footer className={cx(p, 'footer')}>
      <div className={cx(p, 'wrap', 'footer-inner')}>
        <p>© 2026 Ali Dereyurt</p>
        <nav aria-label={label}>
          <a href="/healthtech">Health Tech</a>
          <a href="/research">Research</a>
          <a href="/cv">CV</a>
          <a href="#top">Back to Top</a>
        </nav>
      </div>
    </footer>
  );
}
