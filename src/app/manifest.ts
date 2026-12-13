import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'VH Uomo',
    short_name: 'VH Uomo',
    description: 'A Cairo maison for menswear: tailoring, made-to-measure and VH Prive.',
    start_url: '/',
    display: 'standalone',
    background_color: '#0b0a09',
    theme_color: '#0b0a09',
    icons: [
      { src: '/brand/vh-uomo-icon-192.png', sizes: '192x192', type: 'image/png' },
      { src: '/brand/vh-uomo-icon-512.png', sizes: '512x512', type: 'image/png' },
    ],
  };
}
