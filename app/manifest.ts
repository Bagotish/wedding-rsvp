import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Aimi & Zul Wedding',
    short_name: 'Aimi & Zul',
    description: 'Official wedding invitation of Aimi & Zulhilmi',
    start_url: '/',
    display: 'standalone',
    orientation: 'any',
    background_color: '#FCFAF7',
    theme_color: '#141414',
    icons: [
      { src: '/image/52.png', sizes: '496x421', type: 'image/png', purpose: 'any' },
    ],
  };
}
