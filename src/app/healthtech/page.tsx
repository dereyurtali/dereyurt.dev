import type { Metadata, Viewport } from 'next';
import HealthtechPage from '@/components/healthtech/HealthtechPage';
import { inter } from '@/lib/inter';
import '../kumo-tokens.css';
import './healthtech.css';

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
