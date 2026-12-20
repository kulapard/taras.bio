# taras.bio

Self-hosted static version of my links page (formerly on [bio.link](https://bio.link/)). Built with [Astro](https://astro.build/), deployed on GitHub Pages.

## Edit content

All content lives in [`src/data/site.ts`](src/data/site.ts) — profile, socials, links, projects. Edit that file, open a PR, merge; CI rebuilds and deploys `main` automatically.

- Profile photo: replace [`public/profile.png`](public/profile.png).
- Icons: brand icons (GitHub, social networks, Buy Me a Coffee, HackerNoon) render as inline SVG from the [`simple-icons`](https://simpleicons.org/) package, resolved by name in [`src/components/Icon.astro`](src/components/Icon.astro). To add a link with an icon, set its `icon` field to a name in that module's `ICONS` table; an unknown name fails the build.

## Develop

```bash
npm install
npm run dev      # local dev server
npm run build    # static output -> dist/
npm run preview  # serve the built dist/
npm run check    # assert every item in src/data/site.ts renders in dist/index.html
npm test         # test the check itself (scripts/check-build.test.mjs)
```

## Deploy (GitHub Pages)

**Why not Cloudflare.** Spanish ISPs block Cloudflare's shared IPs during LaLiga matches by court order, so a Cloudflare-proxied `taras.bio` showed a block page with a self-signed certificate to visitors in Spain. GitHub Pages serves from GitHub's own IPs.

**Auto-deploy.** [`.github/workflows/ci.yml`](.github/workflows/ci.yml) builds and checks every push and PR; on a push to `main` it uploads `dist/` and the `deploy` job publishes it with `actions/deploy-pages`. Nothing to run — merge to `main`.

Repository settings (Settings → Pages):

- Source: GitHub Actions
- Custom domain: `taras.bio`, Enforce HTTPS on. With an Actions source the domain lives in these settings; a `CNAME` file is ignored.

Keep `taras.bio` verified for the `kulapard` account (GitHub profile → Settings → Pages → Verified domains, TXT record below), so no other GitHub account can claim it.

**Response headers.** GitHub Pages does not let a site set its own headers, so `public/_headers` (and the CSP line that `scripts/gen-csp-header.mjs` adds to `dist/_headers`) applies only to the Cloudflare preview below. On production the CSP comes from the `<meta>` tag Astro generates; `frame-ancestors` and the other `_headers` entries are not sent.

## DNS (Cloudflare, DNS only)

The `taras.bio` zone stays on Cloudflare nameservers, but every record must be **DNS only (grey cloud)**: a proxied record puts the site back on Cloudflare IPs.

| Type | Name | Value |
|---|---|---|
| A | `taras.bio` | `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153` |
| AAAA | `taras.bio` | `2606:50c0:8000::153`, `2606:50c0:8001::153`, `2606:50c0:8002::153`, `2606:50c0:8003::153` |
| CNAME | `www` | `kulapard.github.io` |
| TXT | `_github-pages-challenge-kulapard` | value from GitHub profile → Settings → Pages |

## Preview deployments (Cloudflare Pages)

The `taras-bio` Cloudflare Pages project stays connected to this repo for PR previews and `https://taras-bio.pages.dev`; it no longer serves the custom domain. Build settings: production branch `main`, preset Astro, build command `npm run build`, output `dist`.

## Project structure

```
src/
  data/site.ts          # all content (edit here)
  pages/index.astro      # page shell + SEO/OG meta
  components/            # ProfileHeader, SocialBar, LinkButton, Icon, ShareButton
  styles/global.css      # theme tokens, light + dark, layout
public/                  # profile.png, favicon.svg (served as-is)
scripts/check-build.mjs  # post-build check: every content item renders (npm run check)
scripts/check-build.test.mjs  # tests for the check (npm test)
GLOSSARY.md              # domain terms: Profile, Social, Link, Project, Subtitle
```

## License

Personal site — content © Taras Drapalyuk.
