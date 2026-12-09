'use client';

import { useEffect, useLayoutEffect, useRef, type MouseEvent } from 'react';
import { useGSAP } from '@gsap/react';
import { gsap, ScrollTrigger } from '@/lib/animation';

type LinkItem = { readonly id: string; readonly label: string };

/**
 * The /healthtech page's own bar: wordmark, in-page section links, Contact.
 * Every target is on this page, so a reader never lands on a page in another design.
 * Scroll work is limited to one ScrollTrigger toggle (the denser background) and a
 * scrubbed transform on the progress line; the active pill moves only when the
 * active section changes.
 */
export default function TopBar({
  links,
  active,
  onJump,
}: {
  links: readonly LinkItem[];
  active: string;
  onJump: (e: MouseEvent<HTMLAnchorElement>, id: string | null) => void;
}) {
  const bar = useRef<HTMLElement>(null);
  const list = useRef<HTMLOListElement>(null);
  const pill = useRef<HTMLLIElement>(null);

  useGSAP(
    () => {
      const el = bar.current!;
      ScrollTrigger.create({
        start: 8,
        end: 'max',
        // Enter/leave-back only: reaching the very end must not clear the state.
        onEnter: () => el.classList.add('is-scrolled'),
        onLeaveBack: () => el.classList.remove('is-scrolled'),
      });
      gsap.fromTo(
        '.ht-bar-progress',
        { scaleX: 0 },
        { scaleX: 1, ease: 'none', scrollTrigger: { start: 0, end: 'max', scrub: true } }
      );
    },
    { scope: bar }
  );

  // Slide the pill under the active link, and keep that link in view on phones,
  // where the link row scrolls sideways.
  const place = () => {
    const ol = list.current;
    const p = pill.current;
    if (!ol || !p) return;
    // The <li> is the positioned box inside the list; its offsets are what the pill needs.
    const link = ol.querySelector<HTMLElement>(`a[data-id="${active}"]`)?.parentElement;
    if (!link) {
      p.style.opacity = '0';
      return;
    }
    p.style.opacity = '1';
    p.style.width = `${link.offsetWidth}px`;
    p.style.transform = `translateX(${link.offsetLeft}px)`;
    const left = link.offsetLeft - ol.clientWidth / 2 + link.offsetWidth / 2;
    if (ol.scrollWidth > ol.clientWidth) {
      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      ol.scrollTo({ left, behavior: reduce ? 'auto' : 'smooth' });
    }
  };

  useLayoutEffect(place);

  useEffect(() => {
    const onResize = () => place();
    window.addEventListener('resize', onResize);
    document.fonts.ready.then(onResize);
    return () => window.removeEventListener('resize', onResize);
  });

  return (
    <header ref={bar} className="ht-bar">
      <div className="ht-bar-row">
        <a className="ht-mark" href="#top" onClick={(e) => onJump(e, null)}>
          <span className="ht-mark-name">Ali Dereyurt</span>
          <span className="ht-mark-tag">Health tech</span>
        </a>

        <nav className="ht-bar-nav" aria-label="Sections">
          <ol ref={list}>
            <li ref={pill} className="ht-bar-pill" aria-hidden />
            {links.map(({ id, label }) => (
              <li key={id}>
                <a
                  href={`#${id}`}
                  data-id={id}
                  onClick={(e) => onJump(e, id)}
                  aria-current={active === id ? 'location' : undefined}
                >
                  {label}
                </a>
              </li>
            ))}
          </ol>
        </nav>

        <a
          className="ht-bar-cta"
          href="#contact"
          onClick={(e) => onJump(e, 'contact')}
          aria-current={active === 'contact' ? 'location' : undefined}
        >
          Contact
        </a>
      </div>
      <span className="ht-bar-progress" aria-hidden />
    </header>
  );
}
