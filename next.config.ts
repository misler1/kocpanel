import type { NextConfig } from "next";

// Güvenlik başlıkları (bütün sayfalar):
// - Site başka bir sitenin içine gömülemez (tıklama tuzağı / clickjacking)
// - Tarayıcı yalnızca HTTPS kullanır (HSTS, 2 yıl)
// - Dosya türü tahmini kapalı; başka sitelere giden bağlantılarda yalnızca alan adı gönderilir
// - Kamera ve mikrofon yalnızca bu sitede (defter fotoğrafı, sesli dikte), konum hiç kullanılmaz
const securityHeaders = [
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'Content-Security-Policy', value: "frame-ancestors 'none'; base-uri 'self'; object-src 'none'" },
  { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains; preload' },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'Permissions-Policy', value: 'camera=(self), microphone=(self), geolocation=(), payment=(), usb=()' },
];

const nextConfig: NextConfig = {
  allowedDevOrigins: ['recess-upstage-kindness.ngrok-free.dev'],
  poweredByHeader: false,
  images: {
    localPatterns: [
      { pathname: '/**', search: '' },
      { pathname: '/brand/kocdefterim-logo.png', search: '?v=2' },
      { pathname: '/brand/kocdefterim-mark-beyaz-k-v2.png', search: '?v=2' },
      { pathname: '/icon-192.png', search: '?v=2' },
    ],
  },
  async headers() {
    return [{ source: '/:path*', headers: securityHeaders }];
  },
  async redirects() {
    return [
      {
        source: '/:path*',
        has: [
          {
            type: 'host',
            value: 'kocpanell.vercel.app',
          },
        ],
        destination: 'https://www.kocdefterim.com.tr/:path*',
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
