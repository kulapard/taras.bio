# taras.bio Static Site — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a self-owned static clone of the current bio.link `taras.bio` page with Astro, deploy free on Cloudflare Pages, manage in private repo `kulapard/taras.bio`.

**Architecture:** Data-driven single Astro page. All content lives in `src/data/site.ts`; `index.astro` maps it onto small, reusable components (`ProfileHeader`, `SocialBar`, `LinkButton`, `Icon`, `ShareButton`). Brand icons come from the `simple-icons` package (no external requests). Static output to `dist/`.

**Tech Stack:** Astro (static), TypeScript, plain CSS (custom properties + `prefers-color-scheme` dark mode), `simple-icons`, Cloudflare Pages, GitHub (`gh`), Wrangler.

> **Note on "tests":** This is a static content site. Verification per task = the project builds and the rendered output / dev preview is correct. Task 11 adds a real automated check (`scripts/check-build.mjs`) asserting every captured URL appears in the built HTML — that is the regression test for content.

> **Refinement vs spec:** `simple-icons` ships a HackerNoon icon (`siHackernoon`), so HackerNoon renders as inline SVG too — only the **profile photo** is downloaded. This removes the spec's "download HackerNoon logo" risk item.

---

## Task 1: Scaffold Astro project

**Files:**
- Create: `package.json`
- Create: `astro.config.mjs`
- Create: `tsconfig.json`
- Create: `src/pages/index.astro` (temporary placeholder)
- Note: `.gitignore` already exists (covers `node_modules/`, `dist/`, `.astro/`, `_archive_old/`)

- [ ] **Step 1: Create `package.json`**

```json
{
  "name": "taras-bio",
  "type": "module",
  "version": "1.0.0",
  "private": true,
  "scripts": {
    "dev": "astro dev",
    "build": "astro build",
    "preview": "astro preview",
    "check": "node scripts/check-build.mjs"
  },
  "dependencies": {
    "astro": "^4.16.0",
    "simple-icons": "^13.0.0"
  }
}
```

- [ ] **Step 2: Create `astro.config.mjs`**

```js
import { defineConfig } from 'astro/config';

// Static output (default). `site` is used for canonical + OG absolute URLs.
export default defineConfig({
  site: 'https://taras.bio',
});
```

- [ ] **Step 3: Create `tsconfig.json`**

```json
{
  "extends": "astro/tsconfigs/strict",
  "compilerOptions": {
    "verbatimModuleSyntax": false
  }
}
```

- [ ] **Step 4: Create temporary `src/pages/index.astro`**

```astro
---
---
<!doctype html>
<html lang="en">
  <head><meta charset="utf-8" /><title>taras.bio</title></head>
  <body><p>scaffold ok</p></body>
</html>
```

- [ ] **Step 5: Install deps and build**

Run: `npm install && npm run build`
Expected: build succeeds, `dist/index.html` created containing `scaffold ok`.

- [ ] **Step 6: Commit**

```bash
git add package.json package-lock.json astro.config.mjs tsconfig.json src/pages/index.astro
git commit -m "chore: scaffold Astro static project"
```

---

## Task 2: Download profile photo + favicon

**Files:**
- Create: `public/profile.png` (downloaded)
- Create: `public/favicon.svg`

- [ ] **Step 1: Download the profile photo**

Run:
```bash
mkdir -p public
curl -fsSL "https://cdn.bio.link/uploads/profile_pictures/2024-01-09/m7qItPxNo5BWxvQpPx3lcpFlfhefnT74.png" -o public/profile.png
```
Expected: `public/profile.png` exists, non-empty (~PNG, 300×300).

- [ ] **Step 2: Verify it is a real image**

Run: `file public/profile.png`
Expected: output contains `PNG image data, 300 x 300`.

- [ ] **Step 3: Create `public/favicon.svg` (monogram "T")**

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">
  <rect width="32" height="32" rx="7" fill="#111"/>
  <text x="16" y="22" font-family="-apple-system,Segoe UI,Roboto,Helvetica,Arial,sans-serif"
        font-size="18" font-weight="700" fill="#fff" text-anchor="middle">T</text>
</svg>
```

- [ ] **Step 4: Commit**

```bash
git add public/profile.png public/favicon.svg
git commit -m "assets: add profile photo and favicon"
```

---

## Task 3: Content data model

**Files:**
- Create: `src/data/site.ts`

- [ ] **Step 1: Create `src/data/site.ts` with all captured content**

```ts
export interface SocialLink {
  platform: string;
  icon: string; // Icon name resolved in Icon.astro
  href: string;
}

export interface LinkItem {
  label: string;
  href: string;
  icon?: string; // omitted for project links
}

export const profile = {
  name: 'Taras Drapalyuk',
  bio: 'Passionate software developer with 10+ years of experience @ ANNA Money',
  verified: true,
  photo: '/profile.png',
} as const;

export const seo = {
  title: 'Taras Drapalyuk',
  description:
    'Passionate software developer with 10+ years of experience @ ANNA Money',
  image: '/profile.png',
} as const;

export const socials: SocialLink[] = [
  { platform: 'Instagram', icon: 'instagram', href: 'https://instagram.com/kulapard' },
  { platform: 'Telegram', icon: 'telegram', href: 'https://t.me/kulapard' },
  { platform: 'X', icon: 'x', href: 'https://twitter.com/kulapard' },
  { platform: 'Facebook', icon: 'facebook', href: 'https://www.facebook.com/kulapard' },
  { platform: 'LinkedIn', icon: 'linkedin', href: 'https://www.linkedin.com/in/kulapard/' },
];

export const links: LinkItem[] = [
  { label: 'My Code', href: 'https://github.com/kulapard', icon: 'github' },
  { label: 'My Articles on HackerNoon', href: 'https://hackernoon.com/u/taras', icon: 'hackernoon' },
  { label: 'Buy Me a Coffee', href: 'https://www.buymeacoffee.com/kulapard', icon: 'buymeacoffee' },
];

export const projects: LinkItem[] = [
  { label: 'API documentation and validation for aiohttp', href: 'https://github.com/kulapard/aiohttp-apigami' },
  { label: "Conway's Game of Life in Go", href: 'https://github.com/kulapard/gol' },
  { label: 'DayOne -> Obsidian Converter', href: 'https://github.com/kulapard/dayone-to-obsidian' },
];
```

- [ ] **Step 2: Type-check**

Run: `npx astro check --minimumSeverity error || npx tsc --noEmit`
Expected: no type errors in `site.ts`. (If `astro check` is not yet wired, `tsc --noEmit` passes.)

- [ ] **Step 3: Commit**

```bash
git add src/data/site.ts
git commit -m "feat: add site content data model"
```

---

## Task 4: Icon component (inline SVG)

**Files:**
- Create: `src/components/Icon.astro`

- [ ] **Step 1: Create `src/components/Icon.astro`**

```astro
---
import {
  siGithub,
  siBuymeacoffee,
  siHackernoon,
  siInstagram,
  siTelegram,
  siX,
  siFacebook,
  siLinkedin,
} from 'simple-icons';

type Brand = { path: string; title: string };

const BRAND: Record<string, Brand> = {
  github: siGithub,
  buymeacoffee: siBuymeacoffee,
  hackernoon: siHackernoon,
  instagram: siInstagram,
  telegram: siTelegram,
  x: siX,
  facebook: siFacebook,
  linkedin: siLinkedin,
};

interface Props {
  name: string;
  size?: number;
}

const { name, size = 24 } = Astro.props;
const brand = BRAND[name];
---
{
  brand ? (
    <svg width={size} height={size} viewBox="0 0 24 24" role="img" aria-label={brand.title} fill="currentColor">
      <path d={brand.path} />
    </svg>
  ) : name === 'verified' ? (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="10" fill="#1d9bf0" />
      <path d="M9.5 16.2 5.8 12.5l1.4-1.4 2.3 2.3 5.3-5.3 1.4 1.4z" fill="#fff" />
    </svg>
  ) : name === 'share' ? (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M4 12v7a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-7" />
      <path d="M12 3v13M8 7l4-4 4 4" />
    </svg>
  ) : null
}
```

- [ ] **Step 2: Verify icons resolve in a build**

Temporarily add to `src/pages/index.astro` body (above `scaffold ok`):
```astro
---
import Icon from '../components/Icon.astro';
---
```
and in body: `<Icon name="github" /><Icon name="hackernoon" /><Icon name="verified" /><Icon name="share" />`

Run: `npm run build`
Expected: build succeeds; `dist/index.html` contains `<svg` and an `aria-label="GitHub"`. Then revert the temporary edits to `index.astro` (Task 10 rewrites it fully).

- [ ] **Step 3: Commit**

```bash
git add src/components/Icon.astro
git commit -m "feat: add inline SVG Icon component"
```

---

## Task 5: Global styles (theme + layout + dark mode)

**Files:**
- Create: `src/styles/global.css`

- [ ] **Step 1: Create `src/styles/global.css`**

```css
:root {
  --bg: #ffffff;
  --fg: #111111;
  --muted: #6b6b6b;
  --card-bg: #ffffff;
  --border: #e2e2e2;
  --border-hover: #111111;
  --radius: 14px;
  --maxw: 600px;
  --font: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
}

@media (prefers-color-scheme: dark) {
  :root {
    --bg: #0d0d0d;
    --fg: #f2f2f2;
    --muted: #a0a0a0;
    --card-bg: #161616;
    --border: #2c2c2c;
    --border-hover: #f2f2f2;
  }
}

* { box-sizing: border-box; }

html { color-scheme: light dark; }

body {
  margin: 0;
  background: var(--bg);
  color: var(--fg);
  font-family: var(--font);
  line-height: 1.5;
  -webkit-font-smoothing: antialiased;
}

.container {
  max-width: var(--maxw);
  margin: 0 auto;
  padding: 56px 20px 64px;
  text-align: center;
}

/* Profile */
.profile__photo {
  width: 120px;
  height: 120px;
  border-radius: 50%;
  object-fit: cover;
  margin: 0 auto 16px;
  display: block;
}
.profile__name {
  font-size: 24px;
  font-weight: 700;
  margin: 0 0 8px;
  display: inline-flex;
  align-items: center;
  gap: 6px;
}
.profile__verified { display: inline-flex; }
.profile__bio {
  font-size: 16px;
  color: var(--muted);
  margin: 0 0 20px;
}

/* Social bar */
.social-bar {
  display: flex;
  justify-content: center;
  gap: 20px;
  margin: 0 0 28px;
}
.social-bar__link {
  color: var(--fg);
  display: inline-flex;
  opacity: 0.85;
  transition: opacity 0.15s ease;
}
.social-bar__link:hover { opacity: 1; }

/* Link / project buttons */
.links {
  display: flex;
  flex-direction: column;
  gap: 14px;
  margin: 0 0 28px;
}
.link-button {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 60px;
  padding: 14px 56px;
  background: var(--card-bg);
  color: var(--fg);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  text-decoration: none;
  font-size: 16px;
  transition: border-color 0.15s ease, transform 0.05s ease;
}
.link-button:hover { border-color: var(--border-hover); }
.link-button:active { transform: scale(0.99); }
.link-button__icon {
  position: absolute;
  left: 16px;
  display: inline-flex;
  width: 28px;
  height: 28px;
  align-items: center;
  justify-content: center;
}
.link-button__icon svg { width: 24px; height: 24px; }
.link-button__label { text-align: center; }

/* Section heading */
.section-title {
  font-size: 18px;
  font-weight: 700;
  margin: 8px 0 16px;
}

/* Share button (top-left) */
.share-button {
  position: fixed;
  top: 16px;
  left: 16px;
  width: 44px;
  height: 44px;
  border-radius: 50%;
  border: 1px solid var(--border);
  background: var(--card-bg);
  color: var(--fg);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
}
.share-button:hover { border-color: var(--border-hover); }
.share-button.is-copied::after {
  content: "Copied!";
  position: absolute;
  left: 52px;
  white-space: nowrap;
  font-size: 13px;
  background: var(--fg);
  color: var(--bg);
  padding: 4px 8px;
  border-radius: 6px;
}
```

- [ ] **Step 2: Commit**

```bash
git add src/styles/global.css
git commit -m "feat: add global styles with light/dark theme"
```

---

## Task 6: LinkButton component

**Files:**
- Create: `src/components/LinkButton.astro`

- [ ] **Step 1: Create `src/components/LinkButton.astro`**

```astro
---
import Icon from './Icon.astro';

interface Props {
  href: string;
  label: string;
  icon?: string;
}

const { href, label, icon } = Astro.props;
---
<a class="link-button" href={href} target="_blank" rel="noopener noreferrer">
  {icon && (
    <span class="link-button__icon"><Icon name={icon} size={24} /></span>
  )}
  <span class="link-button__label">{label}</span>
</a>
```

- [ ] **Step 2: Commit**

```bash
git add src/components/LinkButton.astro
git commit -m "feat: add LinkButton component"
```

---

## Task 7: SocialBar component

**Files:**
- Create: `src/components/SocialBar.astro`

- [ ] **Step 1: Create `src/components/SocialBar.astro`**

```astro
---
import Icon from './Icon.astro';
import { socials } from '../data/site';
---
<nav class="social-bar" aria-label="Social links">
  {
    socials.map((s) => (
      <a
        class="social-bar__link"
        href={s.href}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={s.platform}
      >
        <Icon name={s.icon} size={22} />
      </a>
    ))
  }
</nav>
```

- [ ] **Step 2: Commit**

```bash
git add src/components/SocialBar.astro
git commit -m "feat: add SocialBar component"
```

---

## Task 8: ProfileHeader component

**Files:**
- Create: `src/components/ProfileHeader.astro`

- [ ] **Step 1: Create `src/components/ProfileHeader.astro`**

```astro
---
import Icon from './Icon.astro';
import { profile } from '../data/site';
---
<header class="profile">
  <img
    class="profile__photo"
    src={profile.photo}
    width="120"
    height="120"
    alt={profile.name}
  />
  <h1 class="profile__name">
    {profile.name}
    {profile.verified && (
      <span class="profile__verified"><Icon name="verified" size={20} /></span>
    )}
  </h1>
  <p class="profile__bio">{profile.bio}</p>
</header>
```

- [ ] **Step 2: Commit**

```bash
git add src/components/ProfileHeader.astro
git commit -m "feat: add ProfileHeader component"
```

---

## Task 9: ShareButton component

**Files:**
- Create: `src/components/ShareButton.astro`

- [ ] **Step 1: Create `src/components/ShareButton.astro`**

```astro
---
import Icon from './Icon.astro';
---
<button class="share-button" type="button" aria-label="Share this page" data-share>
  <Icon name="share" size={20} />
</button>

<script>
  const btn = document.querySelector<HTMLButtonElement>('[data-share]');
  btn?.addEventListener('click', async () => {
    const url = window.location.href;
    // Native share sheet where available.
    if (navigator.share) {
      try {
        await navigator.share({ title: document.title, url });
        return;
      } catch (err) {
        // User cancelled the share sheet — not an error worth surfacing.
        if (err instanceof DOMException && err.name === 'AbortError') return;
        // Otherwise fall through to clipboard.
      }
    }
    // Fallback: copy to clipboard, then a visible prompt if even that fails.
    try {
      await navigator.clipboard.writeText(url);
      btn.classList.add('is-copied');
      setTimeout(() => btn.classList.remove('is-copied'), 1500);
    } catch {
      window.prompt('Copy this link:', url);
    }
  });
</script>
```

- [ ] **Step 2: Commit**

```bash
git add src/components/ShareButton.astro
git commit -m "feat: add ShareButton with Web Share + clipboard fallback"
```

---

## Task 10: Assemble the page (index.astro + head/SEO/OG)

**Files:**
- Modify (full rewrite): `src/pages/index.astro`

- [ ] **Step 1: Replace `src/pages/index.astro` entirely**

```astro
---
import '../styles/global.css';
import { profile, seo, links, projects } from '../data/site';
import ProfileHeader from '../components/ProfileHeader.astro';
import SocialBar from '../components/SocialBar.astro';
import LinkButton from '../components/LinkButton.astro';
import ShareButton from '../components/ShareButton.astro';

const site = Astro.site ?? new URL('https://taras.bio');
const canonical = new URL('/', site).href;
const ogImage = new URL(seo.image, site).href;
---
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>{seo.title}</title>
    <meta name="description" content={seo.description} />
    <link rel="canonical" href={canonical} />
    <link rel="icon" href="/favicon.svg" type="image/svg+xml" />

    <meta property="og:type" content="profile" />
    <meta property="og:title" content={seo.title} />
    <meta property="og:description" content={seo.description} />
    <meta property="og:url" content={canonical} />
    <meta property="og:image" content={ogImage} />

    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content={seo.title} />
    <meta name="twitter:description" content={seo.description} />
    <meta name="twitter:image" content={ogImage} />
  </head>
  <body>
    <ShareButton />
    <main class="container">
      <ProfileHeader />
      <SocialBar />

      <section class="links">
        {links.map((l) => <LinkButton href={l.href} label={l.label} icon={l.icon} />)}
      </section>

      <h2 class="section-title">My projects:</h2>
      <section class="links">
        {projects.map((p) => <LinkButton href={p.href} label={p.label} />)}
      </section>
    </main>
  </body>
</html>
```

- [ ] **Step 2: Build**

Run: `npm run build`
Expected: build succeeds; `dist/index.html` exists and contains `Taras Drapalyuk`, `My projects:`, and `og:image`.

- [ ] **Step 3: Visual verification against original**

Run: `npm run preview` (serves `dist/` on a local port).
Open the URL, compare against the captured original (white bg, circular photo, name + blue check, 5 social icons, 3 link pills with left icons, "My projects:" heading, 3 project pills). Toggle OS dark mode and confirm dark theme renders.

- [ ] **Step 4: Commit**

```bash
git add src/pages/index.astro
git commit -m "feat: assemble bio page with SEO and OG meta"
```

---

## Task 11: Automated build-content check

**Files:**
- Create: `scripts/check-build.mjs`

- [ ] **Step 1: Create `scripts/check-build.mjs`**

```js
// Asserts every captured URL and key content string is present in the built HTML.
// Run after `npm run build`. Exits non-zero on any missing item.
import { readFileSync } from 'node:fs';

const html = readFileSync(new URL('../dist/index.html', import.meta.url), 'utf8');

const required = [
  // profile
  'Taras Drapalyuk',
  'Passionate software developer with 10+ years of experience @ ANNA Money',
  '/profile.png',
  // socials
  'https://instagram.com/kulapard',
  'https://t.me/kulapard',
  'https://twitter.com/kulapard',
  'https://www.facebook.com/kulapard',
  'https://www.linkedin.com/in/kulapard/',
  // links
  'https://github.com/kulapard',
  'https://hackernoon.com/u/taras',
  'https://www.buymeacoffee.com/kulapard',
  // projects
  'https://github.com/kulapard/aiohttp-apigami',
  'https://github.com/kulapard/gol',
  'https://github.com/kulapard/dayone-to-obsidian',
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
console.log(`check-build OK — all ${required.length} required strings present.`);
```

- [ ] **Step 2: Run the check against a fresh build**

Run: `npm run build && npm run check`
Expected: `check-build OK — all 16 required strings present.`

- [ ] **Step 3: Commit**

```bash
git add scripts/check-build.mjs
git commit -m "test: add build-content check for all links and meta"
```

---

## Task 12: README (dev + deploy + custom domain)

**Files:**
- Create: `README.md`

- [ ] **Step 1: Create `README.md`**

````markdown
# taras.bio

Self-hosted static version of my links page (formerly on bio.link). Built with Astro, deployed on Cloudflare Pages.

## Edit content

All content lives in [`src/data/site.ts`](src/data/site.ts) — profile, socials, links, projects. Edit that file, commit, push; Cloudflare Pages rebuilds automatically.

Profile photo: replace `public/profile.png`.

## Develop

```bash
npm install
npm run dev      # local dev server
npm run build    # static output -> dist/
npm run preview  # serve the built dist/
npm run check    # assert all links/meta present in dist/index.html
```

## Deploy (Cloudflare Pages, free tier)

First deploy via Wrangler:

```bash
npx wrangler login                 # opens browser; authorize Cloudflare
npm run build
npx wrangler pages deploy dist --project-name=taras-bio
```

This publishes to `https://taras-bio.pages.dev`.

For auto-deploy on push: in the Cloudflare dashboard → Pages → connect the `kulapard/taras.bio` GitHub repo. Build command `npm run build`, output directory `dist`.

## Custom domain (taras.bio) — follow-up

1. Cloudflare dashboard → Pages → `taras-bio` → Custom domains → add `taras.bio`.
2. Move `taras.bio` DNS to Cloudflare: add the domain as a Cloudflare zone, update nameservers at the registrar to Cloudflare's.
3. Cloudflare auto-creates the CNAME/records pointing the apex at the Pages project; SSL is issued automatically.
4. This replaces the live bio.link page — do it once the `pages.dev` site is verified.
````

- [ ] **Step 2: Commit**

```bash
git add README.md
git commit -m "docs: add README with dev and deploy instructions"
```

---

## Task 13: Create private GitHub repo and push

**Files:** none (git/remote operations)

- [ ] **Step 1: Confirm `gh` is authenticated**

Run: `gh auth status`
Expected: logged in as `kulapard` (or appropriate account). If not, STOP and ask the user to run `gh auth login` themselves.

- [ ] **Step 2: Create the private repo and push**

Run:
```bash
gh repo create kulapard/taras.bio --private --source=. --remote=origin --push
```
Expected: repo created private; `main` pushed; `origin` remote set.

- [ ] **Step 3: Verify**

Run: `git remote -v && gh repo view kulapard/taras.bio --json visibility,name`
Expected: `origin` points at `kulapard/taras.bio`; `"visibility": "PRIVATE"`.

---

## Task 14: Deploy to Cloudflare Pages and verify

**Files:** none (deploy)

> Cloudflare login is the user's action (browser OAuth). Do not enter credentials on their behalf. Publishing is an external, outward-facing action — confirm with the user before the deploy command.

- [ ] **Step 1: User authenticates Wrangler**

Ask the user to run: `npx wrangler login` and authorize in the browser. Confirm before proceeding.

- [ ] **Step 2: Build and deploy**

Run:
```bash
npm run build
npx wrangler pages deploy dist --project-name=taras-bio
```
Expected: Wrangler prints a deployment URL like `https://taras-bio.pages.dev`.

- [ ] **Step 3: Verify the live pages.dev site**

Open `https://taras-bio.pages.dev` in the browser; confirm layout/content match the original and `npm run check` passed against the same build. Screenshot for the record.

- [ ] **Step 4 (optional): Connect Git for auto-deploy**

Guide the user through Cloudflare dashboard → Pages → connect `kulapard/taras.bio` (build `npm run build`, output `dist`) so future pushes deploy automatically.

> Custom domain `taras.bio` cutover is documented in the README and intentionally deferred — it requires registrar/DNS access and replaces the live page.

---

## Self-Review

**Spec coverage:**
- Astro static stack → Task 1. ✓
- All captured content (profile, 5 socials, 3 links, 3 projects) → Task 3 + verified Task 11. ✓
- Data-driven, single edit point → `src/data/site.ts` (Task 3), README documents it (Task 12). ✓
- Components (ProfileHeader, SocialBar, LinkButton, Icon, ShareButton) → Tasks 4–9. ✓
- SVG icons, profile photo download → Tasks 2, 4 (HackerNoon now SVG via simple-icons — noted at top). ✓
- Light + dark theme → Task 5. ✓
- SEO/OG/favicon → Tasks 2 (favicon), 10 (meta). ✓
- Build + verify → Tasks 10 (visual), 11 (automated). ✓
- Private repo `kulapard/taras.bio` → Task 13. ✓
- Cloudflare Pages free tier, pages.dev first, domain deferred → Task 14 + README. ✓

**Placeholder scan:** No TBD/TODO; every code step contains complete content. ✓

**Type consistency:** `profile`, `seo`, `socials`, `links`, `projects` defined in Task 3 are imported with matching names/shape in Tasks 7, 8, 10. `Icon` prop `name`/`size` consistent across Tasks 4, 6, 7, 8, 9. Icon names in `site.ts` (`github`, `hackernoon`, `buymeacoffee`, `instagram`, `telegram`, `x`, `facebook`, `linkedin`) all exist in `Icon.astro`'s `BRAND` map. ✓
