import type { MetadataRoute } from 'next';

const SITE = 'https://ali.dereyurt.dev';

export default function sitemap(): MetadataRoute.Sitemap {
  const routes = [
    { path: '', priority: 1 },
    { path: '/research', priority: 0.9 },
    { path: '/healthtech', priority: 0.9 },
    { path: '/parameter', priority: 0.8 },
    { path: '/cv', priority: 0.8 },
    { path: '/turksat-muy-2022', priority: 0.7 },
    { path: '/turksat-muy-2021', priority: 0.6 },
    { path: '/cansat-stabilization', priority: 0.6 },
  ];

  // Every page was rebuilt in the AirMed Kumo language in December 2026.
  const updated: Record<string, string> = {
    '': '2026-12-09',
    '/healthtech': '2026-12-09',
    '/research': '2026-12-10',
    '/parameter': '2026-12-10',
    '/cansat-stabilization': '2026-12-10',
    '/turksat-muy-2021': '2026-12-10',
    '/turksat-muy-2022': '2026-12-10',
    '/cv': '2026-12-10',
  };

  return routes.map(({ path, priority }) => ({
    url: `${SITE}${path}`,
    lastModified: new Date(updated[path] ?? '2026-08-22'),
    changeFrequency: 'monthly' as const,
    priority,
  }));
}
