import type { Metadata, Viewport } from 'next';
import { Inter } from 'next/font/google';
import HealthtechPage from '@/components/healthtech/HealthtechPage';
import './healthtech.css';

/**
 * Inter only on this page: the content section speaks the AirMed product's own
 * design language (Kumo), so the reader sees the same type the clinic staff use.
 * The site chrome (header, footer labels) keeps its own families.
 */
const inter = Inter({
  subsets: ['latin', 'latin-ext'],
  weight: ['400', '500', '600'],
  variable: '--font-inter',
  display: 'swap',
});

const TITLE = 'Health tech';
const DESCRIPTION =
  'Hospital software and an AI patient assistant I build, both running every day at an eye hospital.';

// The share image comes from opengraph-image.tsx / twitter-image.tsx next to this file.

// Light page, light browser chrome; most readers arrive from a chat app on a phone.
export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  // lets env(safe-area-inset-*) report the notch, so the bar and gutters can clear it
  viewportFit: 'cover',
  themeColor: '#fbfbfb',
};

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: '/healthtech' },
  openGraph: {
    type: 'article',
    url: '/healthtech',
    title: 'Health tech I build — Ali Dereyurt',
    description: DESCRIPTION,
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Health tech I build — Ali Dereyurt',
    description: DESCRIPTION,
  },
};

export default function Page() {
  return <HealthtechPage fontClass={inter.variable} />;
}
