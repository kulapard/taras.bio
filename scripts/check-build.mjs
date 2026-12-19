// Asserts that every content item in src/data/site.ts renders into the built page,
// plus the page-shell meta and an href scheme guard. Run after `npm run build`.
// Exits non-zero on any problem. findProblems() is exported for check-build.test.mjs.
import { readFileSync } from 'node:fs';
import * as content from '../src/data/site.ts';

// Astro escapes these characters in text and attribute values.
const ESCAPES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' };
const escapeHtml = (s) => s.replace(/[&<>'"]/g, (c) => ESCAPES[c]);

const occurrences = (haystack, needle) => haystack.split(needle).length - 1;

export function findProblems(html, { profile, seo, socials, links, projects }) {
  const problems = [];

  const expectText = (owner, field, value) => {
    if (!html.includes(escapeHtml(value))) problems.push(`${owner}: ${field} not rendered: ${JSON.stringify(value)}`);
  };

  // href -> owners. Several items may share one href (a Social and a Link both
  // point to Telegram), so each owner needs its own anchor.
  const anchors = new Map();
  const expectAnchor = (owner, href) => anchors.set(href, [...(anchors.get(href) ?? []), owner]);

  expectText('Profile', 'name', profile.name);
  expectText('Profile', 'bio', profile.bio);
  expectText('Profile', 'photo', profile.photo);

  expectText('SEO', 'title', seo.title);
  expectText('SEO', 'description', seo.description);
  const ogImage = html.match(/<meta property="og:image" content="([^"]*)"/)?.[1];
  if (!ogImage?.endsWith(escapeHtml(seo.image))) {
    problems.push(`SEO: image not rendered as og:image: ${JSON.stringify(seo.image)}`);
  }

  for (const s of socials) {
    const owner = `Social "${s.platform}"`;
    expectText(owner, 'platform', s.platform);
    expectAnchor(owner, s.href);
  }

  for (const [kind, items] of [['Link', links], ['Project', projects]]) {
    for (const item of items) {
      const owner = `${kind} "${item.label}"`;
      expectText(owner, 'label', item.label);
      if (item.sub) expectText(owner, 'Subtitle', item.sub);
      expectAnchor(owner, item.href);
    }
  }

  for (const [href, owners] of anchors) {
    const found = occurrences(html, `href="${escapeHtml(href)}"`);
    if (found < owners.length) {
      problems.push(`${owners.join(', ')}: ${owners.length} anchor(s) to ${href} expected, ${found} found`);
    }
  }

  // Page-shell meta that does not come from site.ts.
  for (const tag of ['og:image', 'twitter:card']) {
    if (!html.includes(tag)) problems.push(`page: ${tag} missing`);
  }

  // Guard: every href must be https://, root-relative (/), or a fragment (#).
  // Catches a careless future edit in site.ts introducing a dangerous URL scheme
  // (javascript:, data:, vbscript:) that HTML-escaping would NOT neutralize.
  for (const [, h] of html.matchAll(/href="([^"]*)"/g)) {
    if (!/^(https:\/\/|\/|#)/.test(h)) problems.push(`page: disallowed href scheme: ${h}`);
  }

  return problems;
}

if (import.meta.main) {
  const html = readFileSync(new URL('../dist/index.html', import.meta.url), 'utf8');
  const problems = findProblems(html, content);

  if (problems.length > 0) {
    console.error('check-build FAILED (dist/index.html):');
    for (const p of problems) console.error('  - ' + p);
    process.exit(1);
  }

  const items = content.socials.length + content.links.length + content.projects.length;
  console.log(`check-build OK — Profile, SEO and ${items} Socials/Links/Projects render; hrefs scheme-safe.`);
}
