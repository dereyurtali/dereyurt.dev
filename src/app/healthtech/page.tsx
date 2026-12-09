import type { Metadata } from 'next';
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

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: '/healthtech' },
  openGraph: {
    type: 'article',
    url: '/healthtech',
    title: 'Health tech I build — Ali Dereyurt',
    description: DESCRIPTION,
    images: [
      {
        url: '/videos/fig-satellite-poster.jpg',
        width: 1280,
        height: 720,
        alt: 'Ali Dereyurt — computer engineer',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Health tech I build — Ali Dereyurt',
    description: DESCRIPTION,
    images: ['/videos/fig-satellite-poster.jpg'],
  },
};

export default function Page() {
  return <HealthtechPage fontClass={inter.variable} />;
}
