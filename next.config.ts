import type { NextConfig } from 'next';

const config: NextConfig = {
  poweredByHeader: false,
  // L'aperçu de GitHub Codespaces, seulement pendant le développement
  // Cache le petit bouton de Next.js, qui couvrait le menu
  devIndicators: false,
  allowedDevOrigins: ['*.app.github.dev'],
  async headers() {
    return [{
      source: '/:path*',
      headers: [
        { key: 'X-Frame-Options', value: 'DENY' },
        { key: 'X-Content-Type-Options', value: 'nosniff' },
        { key: 'Referrer-Policy', value: 'same-origin' }
      ]
    }];
  }
};

export default config;
