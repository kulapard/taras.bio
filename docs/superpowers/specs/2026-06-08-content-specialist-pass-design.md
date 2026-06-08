# Content pass: present taras.bio as a specialist (Design)

**Date:** 2026-06-08
**Goal:** Strengthen taras.bio as a reputation/networking page for a senior OSS developer — without leaving the minimal single-column link-in-bio format.

## Context

The page is a clean, fast, data-driven Astro static site (`src/data/site.ts` + components). Primary audience: peers, OSS community, conference/networking — not recruiters. Decision: **enriched minimal** — keep the format and look, sharpen the content.

## Scope (4 changes, content + minor component/CSS)

### 1. Remove the verified checkmark
A fake blue "verified" badge reads as naive to a technical/peer audience. Remove it.
- `src/data/site.ts`: set `profile.verified = false` (or drop the field).
- `src/components/ProfileHeader.astro`: remove the now-dead verified-badge rendering (and the `Icon name="verified"` usage). Keep `Icon.astro`'s `verified` case or drop it — drop it for cleanliness since nothing else uses it.

### 2. Project descriptions (subtitles)
Add a one-line muted subtitle under each project pill conveying stack + distribution (credibility signal for peers). Titles stay as today.
- `src/data/site.ts`: extend `LinkItem` with optional `sub?: string`; add `sub` to the 4 projects:
  - **MCP servers on aiohttp** — `Native Model Context Protocol toolkit · Python · PyPI`
  - **OpenAPI/Swagger docs & validation for aiohttp** — `Typed, actively maintained · Python · PyPI`
  - **Day One to Obsidian converter** — `CLI for migrating journals · Python · PyPI`
  - **Run git/hg across many repos at once** — `Go CLI · Homebrew`
- `src/components/LinkButton.astro`: when `sub` is set, render a second line (`.link-button__label` stays primary; add `.link-button__sub` muted/smaller). Stack the two lines; keep the optional left icon and centered text.
- `src/styles/global.css`: add `.link-button__sub` (smaller font, `var(--muted)`); adjust `.link-button` to allow a two-line stacked text column without breaking the single-line links.

> Note: subtitles are NOT mentioned in `aiohttp-apispec` — aiohttp-apigami is a standalone project.

### 3. Telegram contact CTA
Add a pill **"Message me on Telegram"** → `https://t.me/kulapard` with the Telegram icon, placed **first** in the links group (above "My Code") — makes the networking invite prominent.
- `src/data/site.ts`: add to the front of `links[]`: `{ label: 'Message me on Telegram', href: 'https://t.me/kulapard', icon: 'telegram' }`.
- Reuses the existing `telegram` icon and the already-asserted `t.me/kulapard` URL.

### 4. Bio — keep current
`10+ years turning coffee into Python, Go & open-source AI tools / Senior dev @ ANNA Money` already signals the niche; the project subtitles do the "sharpening". No change.

## Out of scope (deliberately)
About-section, /CV, project pages, talks list, analytics, social-link pruning — not for this enriched-minimal pass (revisit later if goal shifts to hiring).

## Verification
- `npm run build` + `npm run check` pass (check asserts stable substrings; new subtitle text avoids `&`/`<`).
- Visual check (preview screenshot): subtitles render as muted second lines; single-line links unaffected; Telegram CTA first; no verified badge; light + dark.
- Deploy (auto on push), confirm live.

## File touch list
- `src/data/site.ts` — verified:false, `LinkItem.sub`, 4 project subs, Telegram link.
- `src/components/LinkButton.astro` — render `sub`.
- `src/components/ProfileHeader.astro` — drop verified badge.
- `src/components/Icon.astro` — drop `verified` case (+ its guard) since unused.
- `src/styles/global.css` — `.link-button__sub` + two-line layout.
- `scripts/check-build.mjs` — optionally assert a project subtitle string (keep guard robust).
