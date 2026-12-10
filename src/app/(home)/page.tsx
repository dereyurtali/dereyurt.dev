import type { Metadata, Viewport } from 'next';
import HomePage from '@/components/home/HomePage';
import { inter } from '@/lib/inter';
import '../kumo-tokens.css';
import './home.css';

const TITLE = 'Ali Dereyurt — Computer Engineer';
const DESCRIPTION =
  'I build AI systems and take them to production: a hospital system with an AI agent, machine learning research, and embedded and aerospace R&D.';

// Light page, light browser chrome; env(safe-area-inset-*) needs viewport-fit=cover.
export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: '#fbfbfb',
};

// The share image comes from opengraph-image.tsx / twitter-image.tsx next to this file.
export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: '/' },
  openGraph: {
    type: 'website',
    url: '/',
    siteName: 'Ali Dereyurt',
    title: TITLE,
    description: DESCRIPTION,
  },
  twitter: {
    card: 'summary_large_image',
    title: TITLE,
    description: DESCRIPTION,
  },
};

/*
 * Hides reveal targets before first paint so they can rise in, but only when motion
 * is allowed. It lives in <head> (outside React's tree, so hydration is untouched);
 * HomePage removes it on mount, and it removes itself after 4 s if JS never runs.
 */
const REVEAL_GUARD = `(function(){try{if(!matchMedia('(prefers-reduced-motion: no-preference)').matches)return;var s=document.createElement('style');s.id='hm-reveal-hide';s.textContent='.hm [data-reveal]{opacity:0;transform:translate3d(0,20px,0)}';document.head.appendChild(s);setTimeout(function(){if(!window.__hmReveal){var e=document.getElementById('hm-reveal-hide');e&&e.remove();}},4000);}catch(e){}})();`;

export default function Page() {
  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: REVEAL_GUARD }} />
      <HomePage fontClass={inter.variable} />
    </>
  );
}
