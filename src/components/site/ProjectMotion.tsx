'use client';

import { useEffect, useRef, type MouseEvent, type ReactNode } from 'react';
import { lenisScrollTo } from '@/components/SmoothScroll';

/**
 * Motion for the project pages, ported from the OpenDesign reference (site.js):
 * fade-and-rise reveals and diagram draw-in (CSS transitions keyed on sp-is-in),
 * count-ups, the section-nav indicator, scroll-drawn step lines, the mobile menu and
 * the CV print button. Server HTML is the finished page; this only adds motion.
 * Scroll work is one rAF-throttled pass that writes a CSS variable and toggles classes.
 */
export default function ProjectMotion({ className, children }: { className: string; children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = root.current!;
    const doc = document.documentElement;
    doc.classList.add('sp-js');
    (window as unknown as { __spReady?: boolean }).__spReady = true;

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    const cleanups: (() => void)[] = [];

    // 1. Reveal (+ figure draw-in, which keys on the same class).
    const reveals = el.querySelectorAll<HTMLElement>('[data-reveal]');
    const showAll = () => reveals.forEach((r) => r.classList.add('sp-is-in', 'sp-is-done'));
    if (reduce.matches || !('IntersectionObserver' in window)) {
      showAll();
    } else {
      const io = new IntersectionObserver(
        (entries) => {
          entries.forEach((e) => {
            if (!e.isIntersecting) return;
            const t = e.target as HTMLElement;
            t.classList.add('sp-is-in');
            io.unobserve(t);
            const done = (ev: TransitionEvent) => {
              if (ev.target !== t || ev.propertyName !== 'transform') return;
              t.classList.add('sp-is-done');
              t.removeEventListener('transitionend', done);
            };
            t.addEventListener('transitionend', done);
          });
        },
        { rootMargin: '0px 0px -8% 0px', threshold: 0.12 }
      );
      reveals.forEach((r) => io.observe(r));
      cleanups.push(() => io.disconnect());
    }

    // 2. Count-ups: data-count, optional data-decimals / data-prefix / data-suffix.
    const fmt = (c: HTMLElement, v: number) => {
      const dec = Number(c.dataset.decimals || 0);
      return (
        (c.dataset.prefix || '') +
        v.toLocaleString('en-US', { minimumFractionDigits: dec, maximumFractionDigits: dec }) +
        (c.dataset.suffix || '')
      );
    };
    const counters = el.querySelectorAll<HTMLElement>('[data-count]');
    if (!reduce.matches && 'IntersectionObserver' in window) {
      counters.forEach((c) => (c.textContent = fmt(c, 0)));
      const cio = new IntersectionObserver(
        (entries) => {
          entries.forEach((e) => {
            if (!e.isIntersecting) return;
            const c = e.target as HTMLElement;
            cio.unobserve(c);
            const target = Number(c.dataset.count);
            const dec = Number(c.dataset.decimals || 0);
            let start: number | null = null;
            window.setTimeout(() => {
              const frame = (t: number) => {
                if (start === null) start = t;
                const p = Math.min(1, (t - start) / 1200);
                const v = target * (1 - Math.pow(1 - p, 4));
                c.textContent = fmt(c, dec ? Math.round(v * 10 ** dec) / 10 ** dec : Math.round(v));
                if (p < 1) requestAnimationFrame(frame);
              };
              requestAnimationFrame(frame);
            }, 180);
          });
        },
        { threshold: 0.6 }
      );
      counters.forEach((c) => cio.observe(c));
      cleanups.push(() => cio.disconnect());
    }

    // 3. Section nav: active link and sliding indicator; keeps the chip in view on phones.
    const bar = el.querySelector<HTMLElement>('.sp-bar');
    const toc = el.querySelector<HTMLElement>('.sp-toc');
    const tocLinks = toc ? Array.from(toc.querySelectorAll<HTMLAnchorElement>('a[href^="#"]')) : [];
    const ind = toc?.querySelector<HTMLElement>('.sp-toc-ind') ?? null;
    let currentId: string | null = null;
    const moveInd = () => {
      if (!ind || !toc) return;
      const link = currentId ? toc.querySelector<HTMLElement>(`a[href="#${currentId}"]`) : null;
      if (!link || getComputedStyle(ind).display === 'none') {
        ind.classList.remove('sp-is-on');
        return;
      }
      const olBox = link.closest('ol')!.getBoundingClientRect();
      const box = link.getBoundingClientRect();
      ind.style.setProperty('--ind-y', `${box.top - olBox.top}px`);
      ind.style.height = `${box.height}px`;
      ind.classList.add('sp-is-on');
    };
    const setActive = (id: string) => {
      if (id === currentId) return;
      currentId = id;
      tocLinks.forEach((a) => {
        if (a.getAttribute('href') === `#${id}`) {
          a.setAttribute('aria-current', 'true');
          const ol = a.closest('ol');
          if (ol && ol.scrollWidth > ol.clientWidth) {
            ol.scrollTo({ left: a.offsetLeft - 24, behavior: reduce.matches ? 'auto' : 'smooth' });
          }
        } else a.removeAttribute('aria-current');
      });
      moveInd();
    };
    if (tocLinks.length && 'IntersectionObserver' in window) {
      const ids = tocLinks.map((a) => a.getAttribute('href')!.slice(1));
      const vis: Record<string, boolean> = {};
      const nio = new IntersectionObserver(
        (entries) => {
          entries.forEach((e) => (vis[e.target.id] = e.isIntersecting));
          for (const id of ids) if (vis[id]) return setActive(id);
        },
        { rootMargin: '-30% 0px -60% 0px' }
      );
      ids.forEach((id) => {
        const s = document.getElementById(id);
        if (s) nio.observe(s);
      });
      cleanups.push(() => nio.disconnect());
    }

    // 4. Step lines draw with scroll; numbers fill as the line passes them.
    const stepLists = Array.from(el.querySelectorAll<HTMLElement>('.sp-steps'));
    const updateSteps = () => {
      stepLists.forEach((list) => {
        const line = list.querySelector<HTMLElement>('.sp-steps-line');
        const items = list.querySelectorAll<HTMLElement>('.sp-step');
        if (reduce.matches) {
          line?.style.setProperty('--prog', '1');
          items.forEach((it) => it.classList.add('sp-is-passed'));
          return;
        }
        const r = list.getBoundingClientRect();
        const mark = window.innerHeight * 0.65;
        const p = Math.max(0, Math.min(1, (mark - r.top) / r.height));
        line?.style.setProperty('--prog', p.toFixed(4));
        const y = r.top + r.height * p;
        items.forEach((it) => it.classList.toggle('sp-is-passed', it.getBoundingClientRect().top + 18 <= y + 1));
      });
    };

    // 5. Mobile menu: close on Escape, focus back on the button.
    const mNav = el.querySelector<HTMLDetailsElement>('.sp-m-nav');
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && mNav?.open) {
        mNav.open = false;
        mNav.querySelector('summary')?.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    cleanups.push(() => document.removeEventListener('keydown', onKey));

    // 6. Print button (CV): only shown when JS can run it.
    el.querySelectorAll<HTMLButtonElement>('[data-print]').forEach((b) => {
      b.hidden = false;
      const go = () => window.print();
      b.addEventListener('click', go);
      cleanups.push(() => b.removeEventListener('click', go));
    });

    let ticking = false;
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        bar?.classList.toggle('sp-is-scrolled', window.scrollY > 8);
        if (stepLists.length) updateSteps();
        ticking = false;
      });
    };
    const onResize = () => {
      onScroll();
      moveInd();
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize);
    document.fonts?.ready.then(moveInd);
    onScroll();
    cleanups.push(() => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
    });

    return () => {
      cleanups.forEach((f) => f());
      doc.classList.remove('sp-js');
    };
  }, []);

  // In-page links scroll through Lenis (a native hash jump would be lerped back) and
  // land each heading just under the bar; the menu closes after a choice.
  const onClick = (e: MouseEvent<HTMLDivElement>) => {
    const a = (e.target as HTMLElement).closest<HTMLAnchorElement>('a[href]');
    if (!a || !root.current) return;
    const d = root.current.querySelector<HTMLDetailsElement>('.sp-m-nav');
    if (d?.open && a.closest('.sp-m-panel')) d.open = false;
    const href = a.getAttribute('href')!;
    if (!href.startsWith('#')) return;
    const id = href.slice(1);
    const target = id === 'top' ? null : document.getElementById(id);
    if (id !== 'top' && !target) return;
    e.preventDefault();
    let y = 0;
    if (target) {
      const barH = root.current.querySelector<HTMLElement>('.sp-bar')?.offsetHeight ?? 56;
      // offsetTop chain ignores the reveal's translateY
      let top = 0;
      let n: HTMLElement | null = target;
      while (n) {
        top += n.offsetTop;
        n = n.offsetParent as HTMLElement | null;
      }
      y = top - barH - 16;
    }
    lenisScrollTo(Math.max(0, y));
    history.replaceState(null, '', id === 'top' ? window.location.pathname : `#${id}`);
    if (id === 'main') target?.focus({ preventScroll: true });
  };

  return (
    <div ref={root} className={className} onClick={onClick}>
      {children}
    </div>
  );
}
