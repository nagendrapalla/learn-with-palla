// The rules a host must apply to this site, written once and independent of any host.
//
// The site is plain static files. Everything a host has to do on top of serving them is here:
//   - which headers go on every response (the security policy), and the cache lifetime of each kind of file
//   - the address rules: no trailing slash, and a real 404 status with 404.html for unknown addresses
//   - the old addresses that redirect (these are written by scripts/prerender.mjs into dist/_redirects)
//
// scripts/hosting.mjs turns this file into what each host reads:
//   Cloudflare (today)  dist/_headers, written on every `npm run build`. wrangler.jsonc carries the two address
//                       rules, and dist/_redirects the redirects.
//   AWS (for the move)  `npm run hosting:aws` writes the CloudFront pieces. See docs/archive/PLATFORM_PLAN.md, W10.
// scripts/smoke-test.mjs checks a running host against this file, so any host can be proved to match.
//
// Static assets plus same-origin /api (Worker). Third parties: Google Fonts, Analytics, and
// Google account avatars when signed in. See docs/CLOUDFLARE_DEPLOYMENT.md and docs/AUTH_AND_SYNC.md.

const GOOGLE_ANALYTICS = ["https://www.google-analytics.com", "https://*.google-analytics.com", "https://www.googletagmanager.com", "https://*.g.doubleclick.net"];

// Content-Security-Policy, one directive per line. A directive with no sources is written by name only.
const contentSecurityPolicy = {
  "default-src": ["'self'"],
  "script-src": ["'self'", "https://www.googletagmanager.com"],
  "style-src": ["'self'", "https://fonts.googleapis.com"],
  "style-src-attr": ["'unsafe-inline'"],
  "font-src": ["'self'", "https://fonts.gstatic.com"],
  "img-src": ["'self'", "data:", "https://*.googleusercontent.com", ...GOOGLE_ANALYTICS],
  "connect-src": ["'self'", "https://www.google-analytics.com", "https://*.google-analytics.com", "https://analytics.google.com", "https://*.analytics.google.com", "https://www.googletagmanager.com", "https://*.g.doubleclick.net"],
  "manifest-src": ["'self'"],
  "worker-src": ["'none'"],
  "frame-src": ["'none'"],
  "object-src": ["'none'"],
  "base-uri": ["'self'"],
  "form-action": ["'self'"],
  "frame-ancestors": ["'none'"],
  "upgrade-insecure-requests": [],
};

export const cspString = () =>
  Object.entries(contentSecurityPolicy)
    .map(([directive, sources]) => [directive, ...sources].join(" "))
    .join("; ");

// Sent on every response.
export const securityHeaders = {
  "Content-Security-Policy": cspString(),
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "Permissions-Policy": "camera=(), microphone=(), geolocation=(), payment=(), usb=(), serial=(), accelerometer=(), gyroscope=(), magnetometer=()",
  "X-Frame-Options": "DENY",
  "Strict-Transport-Security": "max-age=31536000",
};

// Cache lifetimes by path. Pages are not listed: they are always revalidated, so a new deploy shows at once.
// Built files have a content hash in their name, so they can be cached for a year. Images and icons keep
// their names, so they are cached for a day.
export const cacheRules = [
  { path: "/assets/*", cacheControl: "public, max-age=31536000, immutable" },
  { path: "/og/*", cacheControl: "public, max-age=86400" },
  { path: "/brand/*", cacheControl: "public, max-age=86400" },
  { path: "/practice/*", cacheControl: "public, max-age=3600" },
  { path: "/favicon.ico", cacheControl: "public, max-age=86400" },
  { path: "/favicon-48x48.png", cacheControl: "public, max-age=86400" },
  { path: "/apple-touch-icon.png", cacheControl: "public, max-age=86400" },
  { path: "/icon-192.png", cacheControl: "public, max-age=86400" },
  { path: "/icon-512.png", cacheControl: "public, max-age=86400" },
];

// Address rules. Every page is a file at <path>/index.html. The canonical address has no trailing slash, so
// /about is served directly and /about/ redirects to it. An unknown address gets 404.html with status 404.
// Never answer an unknown address with the home page and a 200: search engines treat that as a soft 404.
export const addressRules = {
  trailingSlash: "drop",
  notFoundFile: "/404.html",
  notFoundStatus: 404,
};
