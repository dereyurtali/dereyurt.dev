import type { SiteArea } from '@/components/site/SiteChrome';
import { SiteBar, SiteFooter } from '@/components/site/SiteChrome';
import ProjectMotion from '@/components/site/ProjectMotion';
import { SPRITE } from '@/components/site/sprite';
import { inter } from '@/lib/inter';
import '@/app/kumo-tokens.css';
import '@/styles/subpage.css';

/*
 * Marks <html> before first paint so the reveal and draw-in start states apply
 * (subpage.css gates them on html.sp-js). ProjectMotion confirms within 4 s; if the
 * page script never runs, the class is removed again and everything shows at rest.
 */
const GATE = `(function(){try{var d=document.documentElement;d.classList.add('sp-js');setTimeout(function(){if(!window.__spReady)d.classList.remove('sp-js');},4000);}catch(e){}})();`;

/**
 * Shell for the project pages: shared bar and footer, the page's content blocks
 * (static HTML from the OpenDesign reference) and the motion layer.
 */
export default function ProjectPage({ current, html }: { current: SiteArea; html: string }) {
  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: GATE }} />
      <ProjectMotion className={`sp ${inter.variable}`}>
        <a className="sp-skip" href="#main">
          Skip to content
        </a>
        <div className="sp-sprite" aria-hidden dangerouslySetInnerHTML={{ __html: SPRITE }} />
        <SiteBar prefix="sp" current={current} />
        <main id="main" tabIndex={-1} dangerouslySetInnerHTML={{ __html: html }} />
        <SiteFooter prefix="sp" label="Footer" />
      </ProjectMotion>
    </>
  );
}
