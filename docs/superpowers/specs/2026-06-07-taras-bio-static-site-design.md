# taras.bio — Static Astro Site (Design)

**Date:** 2026-06-07
**Owner:** Taras Drapalyuk (kulapard)
**Goal:** Replace the bio.link-hosted `taras.bio` page with a self-owned, static, version-controlled clone. Build from scratch, host free on Cloudflare Pages, manage in a private GitHub repo.

## Background

`https://taras.bio/` is currently a [bio.link](https://bio.link/) profile. The page content was captured from the live site (bot-blocked to headless fetch; scraped via authenticated browser session). The new site reproduces the look and content as static HTML/CSS, owned end to end.

## Goals

- Static site, zero runtime/server. Deployable to Cloudflare Pages free tier.
- Source-controlled in a **private** GitHub repo `kulapard/taras.bio`.
- Faithful to the current bio.link layout, plus: SEO/Open Graph meta, favicon, automatic dark mode.
- Easy to maintain: all content (links, bio, socials) lives in one data file.

## Non-Goals

- No CMS, no backend, no analytics (can be added later).
- No custom-domain cutover in this iteration — deploy to `*.pages.dev` first; DNS move documented for a follow-up.
- No reuse of existing files in the working directory.

## Tech Stack

- **Astro** — static output (`dist/`). No UI framework; Astro components + plain CSS.
- Inline SVG icons sourced from simple-icons paths (no icon runtime, no external requests).
- Node toolchain only at build time; output is pure static assets.

## Captured Content (source of truth for `src/data/site.ts`)

**Profile**
- Name: `Taras Drapalyuk` (with blue verified checkmark — decorative)
- Bio: `Passionate software developer with 10+ years of experience @ ANNA Money`
- Photo: `https://cdn.bio.link/uploads/profile_pictures/2024-01-09/m7qItPxNo5BWxvQpPx3lcpFlfhefnT74.png` (300×300 PNG) → download to `public/profile.png`

**Socials** (outlined icons, in order)
| Platform  | URL |
|-----------|-----|
| Instagram | https://instagram.com/kulapard |
| Telegram  | https://t.me/kulapard |
| X/Twitter | https://twitter.com/kulapard |
| Facebook  | https://www.facebook.com/kulapard |
| LinkedIn  | https://www.linkedin.com/in/kulapard/ |

**Links** (pill buttons with left icon)
| Label | URL | Icon |
|-------|-----|------|
| My Code | https://github.com/kulapard | GitHub (simple-icons SVG) |
| My Articles on HackerNoon | https://hackernoon.com/u/taras | HackerNoon logo (download → `src/assets/hackernoon.svg`/png) |
| Buy Me a Coffee | https://www.buymeacoffee.com/kulapard | Buy Me a Coffee (simple-icons SVG) |

**Projects** (pill buttons, no icon, under bold "My projects:" heading)
| Label | URL |
|-------|-----|
| API documentation and validation for aiohttp | https://github.com/kulapard/aiohttp-apigami |
| Conway's Game of Life in Go | https://github.com/kulapard/gol |
| DayOne -> Obsidian Converter | https://github.com/kulapard/dayone-to-obsidian |

**Share button:** top-left circular button with up-arrow icon → Web Share API with clipboard-copy fallback.

## Architecture

Data-driven single page. `src/data/site.ts` holds all content as typed arrays; `index.astro` maps over them into reusable components. Editing the site = editing the data file.

```
taras.bio/
  astro.config.mjs        # static output (default)
  package.json
  tsconfig.json
  .gitignore              # node_modules, dist, .astro, _archive_old
  README.md               # dev + deploy + custom-domain steps
  public/
    profile.png           # downloaded profile photo
    favicon.svg
  src/
    data/site.ts          # profile, socials[], links[], projects[] + SEO meta
    pages/index.astro      # <head> SEO/OG + page assembly
    components/
      ProfileHeader.astro  # photo + name + verified check + bio
      SocialBar.astro      # row of social icon links
      LinkButton.astro     # pill: optional icon + label + href (used for links AND projects)
      Icon.astro           # inline SVG by name (simple-icons paths)
      ShareButton.astro    # Web Share API + clipboard fallback (tiny inline script)
    styles/global.css      # CSS custom properties, light + dark, layout
    assets/hackernoon.svg  # downloaded HackerNoon logo
```

### Components (each single-purpose, testable in isolation)

- **Icon.astro** — takes a `name` prop, renders the matching inline `<svg>`. Holds path data for: github, buymeacoffee, instagram, telegram, x, facebook, linkedin, share, verified.
- **LinkButton.astro** — props `{ href, label, icon? }`. Renders a bordered pill; left icon when `icon` set, label centered. Reused for both links and projects (projects pass no icon).
- **SocialBar.astro** — maps `socials[]` to icon-only links.
- **ProfileHeader.astro** — photo (circular), name + verified check, bio paragraph.
- **ShareButton.astro** — fixed top-left; on click uses `navigator.share` if available, else copies URL to clipboard.

### Styling

CSS custom properties define theme tokens. Light theme (default): white bg, near-black text, 1px-bordered white pills, rounded ~12px — matches current look. Dark theme via `@media (prefers-color-scheme: dark)`: dark bg, light text, inverted pill borders. Centered column, max-width ~600px, mobile-first.

### SEO / Head

`index.astro` `<head>`: `<title>`, meta description, canonical, Open Graph (`og:title`, `og:description`, `og:image`=profile, `og:url`, `og:type=profile`), Twitter card (`summary_large_image`), favicon link, viewport, charset.

## Assets Plan

- **Download** (authorized): profile photo → `public/profile.png`; HackerNoon logo → `src/assets/hackernoon.svg` (or png if SVG unavailable).
- **Inline SVG** (simple-icons): GitHub, Buy Me a Coffee, Instagram, Telegram, X, Facebook, LinkedIn, plus a verified-check and share glyph.
- **Favicon:** simple SVG (initial/monogram) at `public/favicon.svg`.

## Build & Deploy

- Local: `npm install`, `npm run dev` (preview), `npm run build` → `dist/`, `npm run preview`.
- **Cloudflare Pages (free tier):** connect the GitHub repo; framework preset **Astro**; build command `npm run build`; output dir `dist`. Free tier: unlimited bandwidth/requests, free SSL, 500 builds/month, free custom domains — comfortably covers this site.
- First deploy target: `taras-bio.pages.dev` — verify before any domain change.
- **Custom domain (follow-up, documented in README):** add `taras.bio` as a custom domain in the Pages project; move `taras.bio` DNS/nameservers to Cloudflare; point apex at the Pages project. This replaces the live bio.link page — done deliberately later, not in this iteration.

## Repo / Git

- Archive existing working-dir files (`index.html`, `2023.jpg`, `my-app/`, root `node_modules/`) into `_archive_old/` (gitignored) so the fresh project is clean.
- `git init` at project root, commit the new Astro project.
- Create **private** repo `kulapard/taras.bio` via `gh repo create`, push `main`.

## Verification

- `npm run build` succeeds with no errors.
- `astro preview` served; screenshot compared against the captured original screenshot for layout/content fidelity.
- All links in `site.ts` resolve to the captured URLs (manual diff against this spec's tables).
- Dark mode renders correctly (toggle system preference).

## Risks / Open Items

- HackerNoon logo may not be a clean SVG on the CDN; fall back to downloading the PNG thumbnail.
- Verified checkmark is cosmetic (no real verification) — kept as a visual match.
- Custom-domain cutover requires registrar/DNS access (Taras) and is intentionally deferred.
