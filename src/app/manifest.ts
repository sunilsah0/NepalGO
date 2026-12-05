import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'NepalGo',
    short_name: 'NepalGo',
    description: 'Hotels, treks, tours, AI planner, translator, map and SOS for Nepal.',
    start_url: '/en',
    display: 'standalone',
    background_color: '#0b1118',
    theme_color: '#dc2626',
    icons: [
      { src: '/icon-192.png', sizes: '192x192', type: 'image/png' },
      { src: '/icon-512.png', sizes: '512x512', type: 'image/png' },
      { src: '/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
    shortcuts: [
      { name: 'SOS', url: '/en/sos' },
      { name: 'Map', url: '/en/map' },
    ],
  };
}