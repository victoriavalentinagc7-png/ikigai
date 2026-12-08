import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'IKIGAI — K-Pop Dance Crew Maturín',
    short_name: 'IKIGAI',
    description:
      'Aplicación oficial del grupo de baile K-pop IKIGAI en Maturín, estado Monagas, Venezuela. Conoce a las integrantes, agenda shows, clases o audiciona.',
    start_url: '/',
    display: 'standalone',
    background_color: '#1B263B',
    theme_color: '#1B263B',
    orientation: 'portrait',
    categories: ['entertainment', 'music', 'lifestyle'],
    icons: [
      {
        src: '/icons/icon-192.svg',
        sizes: '192x192',
        type: 'image/svg+xml',
        purpose: 'any',
      },
      {
        src: '/icons/icon-512.svg',
        sizes: '512x512',
        type: 'image/svg+xml',
        purpose: 'maskable',
      },
    ],
  };
}
