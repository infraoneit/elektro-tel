import type { NextConfig } from "next";

/**
 * Sicherheits-Header fuer alle Seiten ausser Keystatic-Admin und API.
 * Netlify-Header aus netlify.toml/_headers gelten nicht fuer Antworten der Next-Funktion, darum hier.
 * CSP nur in Produktion: `next dev` braucht 'unsafe-eval'. HSTS setzt Netlify.
 * Externe Quellen: keine (Google Maps, Social Media usw. sind nur Links). Schriften kommen ueber
 * next/font aus dem eigenen Hosting, Bilder lokal, das Kontaktformular sendet an Netlify Forms auf
 * derselben Domain. Neue externe Dienste (Analytics, Karten-iframe, Videos) muessen hier freigegeben werden.
 */
const CONTENT_SECURITY_POLICY = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self' data:",
  "connect-src 'self'",
  "frame-src 'self'",
  "media-src 'self' blob:",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'self'",
  "upgrade-insecure-requests",
].join("; ");

const BASIS_HEADER = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=()" },
];

const nextConfig: NextConfig = {
  reactCompiler: true,
  async headers() {
    const istProduktion = process.env.NODE_ENV === "production";
    return [
      {
        source: "/(.*)",
        headers: BASIS_HEADER,
      },
      ...(istProduktion
        ? [
            {
              source: "/((?!keystatic|api/).*)",
              headers: [{ key: "Content-Security-Policy", value: CONTENT_SECURITY_POLICY }],
            },
          ]
        : []),
      {
        source: '/api/keystatic/(.*)',
        headers: [
          {
            key: 'Cache-Control',
            value: 'no-store',
          },
          {
            key: 'Pragma',
            value: 'no-cache',
          },
        ],
      },
      {
        // CMS-Admin: keine CSP (braucht GitHub-API), aber nicht einbettbar und nicht indexierbar
        source: '/keystatic/:path*',
        headers: [
          {
            key: 'X-Robots-Tag',
            value: 'noindex, nofollow, noarchive',
          },
          {
            key: 'X-Frame-Options',
            value: 'DENY',
          },
        ],
      }
    ];
  },
};

export default nextConfig;
