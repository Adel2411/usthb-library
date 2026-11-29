// Content Security Policy, delivered as a <meta> tag (GitHub Pages can't set headers). docs/12-quality.md §6.
// 'unsafe-inline' scripts: Next.js inline bootstrap + theme/redirect scripts. frame-ancestors can't be set via <meta>.
const production = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data:",
  "font-src 'self'",
  "connect-src 'self' https://docs.google.com",
  "manifest-src 'self'",
  "worker-src 'self'",
  "base-uri 'self'",
  "form-action 'none'",
  "object-src 'none'",
].join("; ");

/** Only in production builds: the dev server needs eval and websockets (HMR). */
export const contentSecurityPolicy = process.env.NODE_ENV === "production" ? production : null;
