import type { NextConfig } from "next";

// Deliberately NOT nonce-based (Next.js's own docs' recommended strict
// option). A nonce requires every page touched by it to render dynamically
// on every request — that would undo Slice 3's verified 36/36-static-page
// build, the whole point of the route-class decisions in ADR-001. GTM/GA4/
// Meta Pixel/Clarity all inject their own inline scripts at runtime anyway,
// so 'unsafe-inline' plus an explicit vendor allowlist is the same tradeoff
// Next.js's docs present as the default "without nonces" path — logged here,
// not hidden, per BUILD-NOTES Slice 5.
// React's dev-mode debugger wants eval() to reconstruct stack traces
// ("React will never use eval() in production mode" — its own console
// message). Next's CSP docs recommend the same isDev-gated allowance.
const isDev = process.env.NODE_ENV === "development";
const CSP = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""} https://www.googletagmanager.com https://www.google-analytics.com https://connect.facebook.net https://www.clarity.ms https://*.clarity.ms`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: https:",
  "font-src 'self' data:",
  // /work/velani-house scrubs its film from a same-origin Blob URL (instant seeking).
  "media-src 'self' blob:",
  "connect-src 'self' https://www.google-analytics.com https://analytics.google.com https://www.googletagmanager.com https://connect.facebook.net https://www.facebook.com https://www.clarity.ms https://*.clarity.ms",
  "frame-src https://www.googletagmanager.com",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'self'",
  "upgrade-insecure-requests",
].join("; ");

const SECURITY_HEADERS = [
  { key: "Content-Security-Policy", value: CSP },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
];

const nextConfig: NextConfig = {
  async headers() {
    return [
      { source: "/(.*)", headers: SECURITY_HEADERS },
      // Velani House demo media never changes in place (new film = new file name).
      {
        source: "/work/velani-house/assets/:path*",
        headers: [{ key: "Cache-Control", value: "public, max-age=2592000, immutable" }],
      },
      {
        source: "/work/velani-house/fonts/:path*",
        headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }],
      },
      // Mistfold Estate Bungalow concept: media and fonts never change in place.
      {
        source: "/work/mistfold-estate-bungalow/assets/:path*",
        headers: [{ key: "Cache-Control", value: "public, max-age=2592000, immutable" }],
      },
      {
        source: "/work/mistfold-estate-bungalow/fonts/:path*",
        headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }],
      },
      // Kora Linen fashion concept: images and fonts never change in place.
      {
        source: "/work/kora-linen/img/:path*",
        headers: [{ key: "Cache-Control", value: "public, max-age=2592000, immutable" }],
      },
      {
        source: "/work/kora-linen/fonts/:path*",
        headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }],
      },
      // Nilolu skincare concept: images, film, fonts and the 3D library never change in place.
      {
        source: "/work/nilolu-skincare/:dir(img|film|fonts|vendor)/:path*",
        headers: [{ key: "Cache-Control", value: "public, max-age=2592000, immutable" }],
      },
      // Uppu Kadal restaurant + Nelumpath real estate concepts: media, fonts and GSAP never change in place.
      {
        source: "/work/uppu-kadal/:dir(assets|fonts|vendor)/:path*",
        headers: [{ key: "Cache-Control", value: "public, max-age=2592000, immutable" }],
      },
      {
        source: "/work/nelumpath-residences/:dir(img|fonts)/:path*",
        headers: [{ key: "Cache-Control", value: "public, max-age=2592000, immutable" }],
      },
      // Ranpol F&B concept: images, film, fonts and the 3D library never change in place.
      {
        source: "/work/ranpol-king-coconut/:dir(img|film|fonts|vendor)/:path*",
        headers: [{ key: "Cache-Control", value: "public, max-age=2592000, immutable" }],
      },
      // Concept demos: keep them out of search (the pages also carry a noindex meta).
      {
        source: "/work/:slug(kora-linen|uppu-kadal|nelumpath-residences|ranpol-king-coconut)",
        headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }],
      },
    ];
  },
  // The Velani House villa website demo is a self-contained static page in
  // public/work/velani-house/ (its scroll-film engine is plain JS). Serve it at
  // the clean URL; the static file itself is the rewrite target.
  async rewrites() {
    return [
      { source: "/work/velani-house", destination: "/work/velani-house/index.html" },
      { source: "/work/mistfold-estate-bungalow", destination: "/work/mistfold-estate-bungalow/index.html" },
      { source: "/work/kora-linen", destination: "/work/kora-linen/index.html" },
      { source: "/work/nilolu-skincare", destination: "/work/nilolu-skincare/index.html" },
      { source: "/work/uppu-kadal", destination: "/work/uppu-kadal/index.html" },
      { source: "/work/nelumpath-residences", destination: "/work/nelumpath-residences/index.html" },
      { source: "/work/ranpol-king-coconut", destination: "/work/ranpol-king-coconut/index.html" },
    ];
  },
  // Ported verbatim from the live .htaccess (SLICE-0-CONTRACTS.md "Redirects to
  // port"). Retired-page redirects are listed before any generic rule would
  // exist, matching the .htaccess comment's own reasoning — there is no
  // generic .html-stripping rule needed here since Next.js already serves
  // clean, extensionless URLs by route folder name.
  async redirects() {
    return [
      { source: "/results", destination: "/portfolio", permanent: true },
      { source: "/results.html", destination: "/portfolio", permanent: true },
      { source: "/case-streetwear", destination: "/case-sportswear", permanent: true },
      { source: "/case-streetwear.html", destination: "/case-sportswear", permanent: true },
      { source: "/index.html", destination: "/", permanent: true },
      // Any other stray .html URL from the old static site collapses to its
      // clean equivalent, mirroring .htaccess rule 3a.
      { source: "/:slug.html", destination: "/:slug", permanent: true },
    ];
  },
};

export default nextConfig;
