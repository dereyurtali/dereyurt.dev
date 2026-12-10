import type { Metadata, Viewport } from 'next';
import ProjectPage from '@/components/site/ProjectPage';
import { current, description, html, title } from './content';

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: '#fbfbfb',
};

// The share image comes from opengraph-image.tsx / twitter-image.tsx next to this file.
export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: '/cansat-stabilization' },
  openGraph: { type: 'article', url: '/cansat-stabilization', title: `${title} — Ali Dereyurt`, description },
  twitter: { card: 'summary_large_image', title: `${title} — Ali Dereyurt`, description },
};

export default function Page() {
  return <ProjectPage current={current} html={html} />;
}
