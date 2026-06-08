// Asserts every captured URL and key content string is present in the built HTML.
// Run after `npm run build`. Exits non-zero on any missing item.
import { readFileSync } from 'node:fs';

const html = readFileSync(new URL('../dist/index.html', import.meta.url), 'utf8');

const required = [
  // profile
  'Taras Drapalyuk',
  'Senior dev @ ANNA Money',
  '/profile.png',
  // socials
  'https://instagram.com/kulapard',
  'https://t.me/kulapard',
  'https://twitter.com/kulapard',
  'https://www.facebook.com/kulapard',
  'https://www.linkedin.com/in/kulapard/',
  // links
  'https://github.com/kulapard',
  'https://hackernoon.com/u/taras_n4git',
  'https://www.buymeacoffee.com/kulapard',
  // projects
  'https://github.com/kulapard/aiohttp-mcp',
  'https://github.com/kulapard/aiohttp-apigami',
  'https://github.com/kulapard/dayone-to-obsidian',
  'https://github.com/kulapard/go-eatme',
  // project subtitle (proves sub rendering)
  'Native Model Context Protocol toolkit',
  // seo / og
  'og:image',
  'twitter:card',
];

const missing = required.filter((s) => !html.includes(s));

if (missing.length > 0) {
  console.error('check-build FAILED. Missing from dist/index.html:');
  for (const m of missing) console.error('  - ' + m);
  process.exit(1);
}

// Guard: every href must be https://, root-relative (/), or a fragment (#).
// Catches a careless future edit in site.ts introducing a dangerous URL scheme
// (javascript:, data:, vbscript:) that HTML-escaping would NOT neutralize.
const hrefs = [...html.matchAll(/href="([^"]*)"/g)].map((m) => m[1]);
const badHrefs = hrefs.filter((h) => !/^(https:\/\/|\/|#)/.test(h));

if (badHrefs.length > 0) {
  console.error('check-build FAILED. Disallowed href scheme(s) in dist/index.html:');
  for (const h of badHrefs) console.error('  - ' + h);
  process.exit(1);
}

console.log(
  `check-build OK — all ${required.length} required strings present; ${hrefs.length} hrefs scheme-safe.`,
);
