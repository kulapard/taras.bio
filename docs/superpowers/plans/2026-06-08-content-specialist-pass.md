# Content/Specialist Pass — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Enrich taras.bio for a reputation/networking audience within the existing minimal format: drop the fake verified badge, add stack/distribution subtitles to project pills, add a Telegram contact CTA, keep the bio.

**Architecture:** Pure content + small presentational change. Data stays in `src/data/site.ts`; `LinkButton.astro` gains an optional `sub` line; `ProfileHeader.astro`/`Icon.astro` lose the verified badge; `global.css` gains a subtitle style. Verification = `npm run build` + `npm run check` + visual preview.

**Tech Stack:** Astro 6, plain CSS, `scripts/check-build.mjs`.

---

## Task 1: Data changes in `src/data/site.ts`

**Files:**
- Modify: `src/data/site.ts`

- [ ] **Step 1: Add `sub?` to the `LinkItem` interface**

Replace:
```ts
export interface LinkItem {
  label: string;
  href: string;
  icon?: string; // omitted for project links
}
```
with:
```ts
export interface LinkItem {
  label: string;
  href: string;
  icon?: string; // omitted for project links
  sub?: string; // optional muted second line (used by project pills)
}
```

- [ ] **Step 2: Drop the `verified` field from `profile`**

In the `profile` object, remove the line `  verified: true,` entirely. (The badge rendering is removed in Task 3.)

- [ ] **Step 3: Add the Telegram CTA as the FIRST entry in `links[]`**

Change the `links` array so the first item is the Telegram CTA:
```ts
export const links: LinkItem[] = [
  { label: 'Message me on Telegram', href: 'https://t.me/kulapard', icon: 'telegram' },
  { label: 'My Code', href: 'https://github.com/kulapard', icon: 'github' },
  { label: 'My Articles on HackerNoon', href: 'https://hackernoon.com/u/taras_n4git', icon: 'hackernoon' },
  { label: 'Buy Me a Coffee', href: 'https://www.buymeacoffee.com/kulapard', icon: 'buymeacoffee' },
];
```

- [ ] **Step 4: Add subtitles to the 4 projects (and drop the now-redundant "(Go CLI)" from the go-eatme label)**

Replace the entire `projects` array with:
```ts
export const projects: LinkItem[] = [
  { label: 'MCP servers on aiohttp', href: 'https://github.com/kulapard/aiohttp-mcp', sub: 'Native Model Context Protocol toolkit · Python · PyPI' },
  { label: 'OpenAPI/Swagger docs & validation for aiohttp', href: 'https://github.com/kulapard/aiohttp-apigami', sub: 'Typed, actively maintained · Python · PyPI' },
  { label: 'Day One to Obsidian converter', href: 'https://github.com/kulapard/dayone-to-obsidian', sub: 'CLI for migrating journals · Python · PyPI' },
  { label: 'Run git/hg across many repos at once', href: 'https://github.com/kulapard/go-eatme', sub: 'Go CLI · Homebrew' },
];
```

- [ ] **Step 5: Type-check builds (sanity only — UI lands in later tasks)**

Run: `npm run build`
Expected: build succeeds (subtitles not yet rendered until Task 2; that's fine).

- [ ] **Step 6: Commit**

```bash
git add src/data/site.ts
git commit -m "content: add project subtitles + Telegram CTA, drop verified flag

Co-Authored-By: Claude Opus 4.8 <noreply@anthropic.com>"
```

---

## Task 2: Render `sub` in `LinkButton.astro` + style it

**Files:**
- Modify: `src/components/LinkButton.astro`
- Modify: `src/styles/global.css`

- [ ] **Step 1: Replace `src/components/LinkButton.astro` entirely**

```astro
---
import Icon from './Icon.astro';

interface Props {
  href: string;
  label: string;
  icon?: string;
  sub?: string;
}

const { href, label, icon, sub } = Astro.props;
---
<a class="link-button" href={href} target="_blank" rel="noopener noreferrer">
  {icon && (
    <span class="link-button__icon"><Icon name={icon} size={24} /></span>
  )}
  <span class="link-button__text">
    <span class="link-button__label">{label}</span>
    {sub && <span class="link-button__sub">{sub}</span>}
  </span>
</a>
```

- [ ] **Step 2: Update `.link-button` text styles in `src/styles/global.css`**

Find the `.link-button__label` rule:
```css
.link-button__label { text-align: center; }
```
Replace it with:
```css
.link-button__text {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 3px;
  min-width: 0;
}
.link-button__label { text-align: center; }
.link-button__sub {
  font-size: 13px;
  line-height: 1.3;
  color: var(--muted);
  text-align: center;
}
```

- [ ] **Step 3: Build and verify subtitles render**

Run: `npm run build`
Then: `grep -c 'link-button__sub' dist/index.html`
Expected: `4` (one per project). Build succeeds.

- [ ] **Step 4: Commit**

```bash
git add src/components/LinkButton.astro src/styles/global.css
git commit -m "feat: LinkButton optional subtitle line

Co-Authored-By: Claude Opus 4.8 <noreply@anthropic.com>"
```

---

## Task 3: Remove the verified badge

**Files:**
- Modify: `src/components/ProfileHeader.astro`
- Modify: `src/components/Icon.astro`
- Modify: `src/styles/global.css`

- [ ] **Step 1: Replace `src/components/ProfileHeader.astro` entirely (drops badge + unused Icon import)**

```astro
---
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
  <h1 class="profile__name">{profile.name}</h1>
  <p class="profile__bio">{profile.bio}</p>
</header>
```

- [ ] **Step 2: Remove the `verified` case from `src/components/Icon.astro`**

(a) In the warn guard, change:
```ts
if (!brand && name !== 'verified' && name !== 'share' && name !== 'linkedin') {
```
to:
```ts
if (!brand && name !== 'share' && name !== 'linkedin') {
```

(b) Remove the verified branch from the render ternary — delete exactly:
```astro
  ) : name === 'verified' ? (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="10" fill="#1d9bf0" />
      <path d="M9.5 16.2 5.8 12.5l1.4-1.4 2.3 2.3 5.3-5.3 1.4 1.4z" fill="#fff" />
    </svg>
```
so that the `) : name === 'share' ? (` branch follows the brand branch directly.

- [ ] **Step 3: Remove the now-unused `.profile__verified` rule from `src/styles/global.css`**

Delete:
```css
.profile__verified { display: inline-flex; }
```

- [ ] **Step 4: Build and verify the badge is gone**

Run: `npm run build`
Then: `grep -c '1d9bf0' dist/index.html`
Expected: `0` (the blue badge color no longer appears). Build succeeds.

- [ ] **Step 5: Commit**

```bash
git add src/components/ProfileHeader.astro src/components/Icon.astro src/styles/global.css
git commit -m "content: remove fake verified badge

Co-Authored-By: Claude Opus 4.8 <noreply@anthropic.com>"
```

---

## Task 4: Update content check + final verification

**Files:**
- Modify: `scripts/check-build.mjs`

- [ ] **Step 1: Add a project-subtitle assertion to `scripts/check-build.mjs`**

In the `required` array, after the projects URL block, add:
```js
  // project subtitle (proves sub rendering)
  'Native Model Context Protocol toolkit',
```

- [ ] **Step 2: Build + run the content check**

Run: `npm run build && npm run check`
Expected final line: `check-build OK — all 18 required strings present; N hrefs scheme-safe.` (N is whatever count; all hrefs must be scheme-safe — the new `t.me` CTA is https/`/`-safe? `https://t.me/...` is https, OK).

- [ ] **Step 3: Visual check (preview)**

Run: `npm run preview` (or use the preview tooling). Confirm: no blue verified badge; "Message me on Telegram" pill is first; each project shows a muted subtitle line; single-line links (My Code etc.) unchanged; layout intact in light + dark.

- [ ] **Step 4: Commit**

```bash
git add scripts/check-build.mjs
git commit -m "test: assert a project subtitle in build check

Co-Authored-By: Claude Opus 4.8 <noreply@anthropic.com>"
```

- [ ] **Step 5: Push (auto-deploys via Cloudflare Pages)**

```bash
git push origin main
```
Then confirm the live site reflects the changes.

---

## Self-Review

**Spec coverage:**
- Remove verified badge → Task 3 (+ data flag drop in Task 1). ✓
- Project subtitles → Task 1 (data) + Task 2 (render/CSS). ✓ (go-eatme "(Go CLI)" de-duplicated into the sub.)
- Telegram CTA first → Task 1 Step 3. ✓
- Bio unchanged → not touched. ✓
- Verification (build/check/visual) → Task 4. ✓

**Placeholder scan:** No TBD/TODO; every code step has exact content. ✓

**Type consistency:** `LinkItem.sub?` defined in Task 1 Step 1; consumed by `LinkButton` Props in Task 2 Step 1 (same name `sub`). `links[]`/`projects[]` shapes match the `LinkItem` interface. `ProfileHeader` no longer imports `Icon` (Task 3 Step 1) — consistent with removing its only `Icon` usage. `Icon.astro` still exports the same `name`/`size` API minus the `verified` case (no other consumer used `verified` after ProfileHeader change). ✓
