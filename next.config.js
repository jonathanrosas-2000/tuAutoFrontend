/** @type {import('next').NextConfig} */

const nextConfig = {
  env: {
    API: process.env.API,
    DEFAULT_MONTHS: process.env.DEFAULT_MONTHS,
    SITE_URL: process.env.SITE_URL,
  },
  async rewrites() {
    // Sitemap dinámico generado con los autos del API
    return [{ source: '/sitemap.xml', destination: '/api/sitemap.xml' }];
  },
  images: {
    // WebP (AVIF tarda mucho más en generarse en el servidor la primera vez)
    formats: ['image/webp'],
    // Mantiene en caché las imágenes optimizadas (por defecto solo 60 s)
    minimumCacheTTL: 60 * 60 * 24 * 30,
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'res.cloudinary.com',
        pathname: '**',
      },
      {
        protocol: 'https',
        hostname: '*.s3.amazonaws.com',
        pathname: '**',
      },
      {
        protocol: 'https',
        hostname: '*.s3.*.amazonaws.com',
        pathname: '**',
      },
      {
        protocol: 'http',
        hostname: 'localhost',
        pathname: '**',
      },
    ],
  },
};

module.exports = nextConfig