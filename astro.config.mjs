import { defineConfig } from 'astro/config';

// Static output (default). `site` is used for canonical + OG absolute URLs.
export default defineConfig({
  site: 'https://taras.bio',

  // Content-Security-Policy. Astro auto-computes sha256 hashes for the inline
  // ShareButton script + inline styles and injects them into script-src/style-src
  // of a generated <meta http-equiv="content-security-policy"> — so the CSP
  // self-heals on every build instead of breaking on each edit.
  // (frame-ancestors is ignored in a meta tag; on GitHub Pages nothing enforces it — see README "Response headers".)
  security: {
    csp: {
      algorithm: 'SHA-256',
      directives: [
        "default-src 'self'",
        "img-src 'self'",
        "object-src 'none'",
        "base-uri 'self'",
        "form-action 'none'",
        "frame-ancestors 'none'",
        'upgrade-insecure-requests',
      ],
    },
  },
});
