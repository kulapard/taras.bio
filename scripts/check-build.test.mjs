import { test } from 'node:test';
import assert from 'node:assert/strict';
import { findProblems } from './check-build.mjs';

const content = {
  profile: { name: 'Ann Example', bio: 'Builds tools\nSecond line', photo: '/photo.png' },
  seo: { title: 'Ann Example', description: 'Builds tools. Second line.', image: '/photo.png' },
  socials: [{ platform: 'Telegram', icon: 'telegram', href: 'https://t.me/ann' }],
  links: [{ label: 'Message me on Telegram', href: 'https://t.me/ann', icon: 'telegram' }],
  projects: [{ label: 'Docs & validation', href: 'https://github.com/ann/docs', sub: 'Python · PyPI' }],
};

// Mirrors the markup Astro emits for the real page, including its `&` escaping.
const page = `<!doctype html><html><head>
<title>Ann Example</title>
<meta name="description" content="Builds tools. Second line.">
<meta property="og:image" content="https://example.com/photo.png">
<meta name="twitter:card" content="summary_large_image">
</head><body>
<img src="/photo.png"><h1>Ann Example</h1><p>Builds tools
Second line</p>
<a href="https://t.me/ann" aria-label="Telegram"></a>
<a href="https://t.me/ann">Message me on Telegram</a>
<a href="https://github.com/ann/docs">Docs &amp; validation<span>Python · PyPI</span></a>
</body></html>`;

test('a page that renders every item passes, labels with & included', () => {
  assert.deepEqual(findProblems(page, content), []);
});

test('a Link label missing from the page is reported', () => {
  const html = page.replace('>Message me on Telegram<', '><');
  assert.deepEqual(findProblems(html, content), [
    'Link "Message me on Telegram": label not rendered: "Message me on Telegram"',
  ]);
});

test('an href shared by a Social and a Link needs one anchor each', () => {
  const html = page.replace('<a href="https://t.me/ann">Message me on Telegram</a>', '<span>Message me on Telegram</span>');
  assert.deepEqual(findProblems(html, content), [
    'Social "Telegram", Link "Message me on Telegram": 2 anchor(s) to https://t.me/ann expected, 1 found',
  ]);
});

test('a missing Project Subtitle is reported', () => {
  const html = page.replace('<span>Python · PyPI</span>', '');
  assert.deepEqual(findProblems(html, content), ['Project "Docs & validation": Subtitle not rendered: "Python · PyPI"']);
});

test('an og:image pointing at another file is reported', () => {
  const html = page.replace('https://example.com/photo.png', 'https://example.com/other.png');
  assert.deepEqual(findProblems(html, content), ['SEO: image not rendered as og:image: "/photo.png"']);
});

test('a disallowed href scheme is reported', () => {
  const html = page.replace('</body>', '<a href="javascript:alert(1)">x</a></body>');
  assert.deepEqual(findProblems(html, content), ['page: disallowed href scheme: javascript:alert(1)']);
});
