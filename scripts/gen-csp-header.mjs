// Postbuild: promote Astro's auto-hashed CSP from the <meta http-equiv> tag in
// dist/index.html into a real Content-Security-Policy HTTP header in dist/_headers.
//
// Why: Astro's native CSP is delivered only via a <meta> tag (so it can auto-hash
// the inline script/style every build). But a meta CSP is invisible to header
// scanners (securityheaders.com) and ignores `frame-ancestors`/`report-*`. By
// copying the exact, freshly-built CSP into an HTTP header here, we get a real
// header CSP that self-heals on every build — no hand-maintained hashes.
// Only the Cloudflare preview reads dist/_headers; GitHub Pages ignores it (README "Response headers").
import { readFileSync, writeFileSync } from 'node:fs';

const htmlPath = new URL('../dist/index.html', import.meta.url);
const headersPath = new URL('../dist/_headers', import.meta.url);

const html = readFileSync(htmlPath, 'utf8');
const m = html.match(/<meta http-equiv="content-security-policy" content="([^"]*)"/i);
if (!m) {
  console.error(
    'gen-csp-header FAILED: no CSP <meta> in dist/index.html. Is security.csp enabled in astro.config.mjs?',
  );
  process.exit(1);
}

// HTML-attribute decode (defensive — Astro emits literal quotes today).
const csp = m[1]
  .replace(/&#39;/g, "'")
  .replace(/&quot;/g, '"')
  .replace(/&amp;/g, '&')
  .trim();

let headers = readFileSync(headersPath, 'utf8');
const line = `  Content-Security-Policy: ${csp}`;

if (/^[ \t]*Content-Security-Policy:/im.test(headers)) {
  headers = headers.replace(/^[ \t]*Content-Security-Policy:.*$/im, line);
} else {
  // Insert as the first header under the "/*" rule.
  headers = headers.replace(/^(\/\*\r?\n)/m, `$1${line}\n`);
}

writeFileSync(headersPath, headers);
console.log(`gen-csp-header OK — CSP header written to dist/_headers (${csp.length} chars).`);
