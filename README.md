# taras.bio

Self-hosted static version of my links page (formerly on [bio.link](https://bio.link/)). Built with [Astro](https://astro.build/), deployed on Cloudflare Pages.

## Edit content

All content lives in [`src/data/site.ts`](src/data/site.ts) — profile, socials, links, projects. Edit that file, commit, push; Cloudflare Pages rebuilds automatically.

- Profile photo: replace [`public/profile.png`](public/profile.png).
- Icons: brand icons (GitHub, social networks, Buy Me a Coffee, HackerNoon) render as inline SVG from the [`simple-icons`](https://simpleicons.org/) package, resolved by name in [`src/components/Icon.astro`](src/components/Icon.astro). To add a link with an icon, set its `icon` field to a key present in that component's `BRAND` map.

## Develop

```bash
npm install
npm run dev      # local dev server
npm run build    # static output -> dist/
npm run preview  # serve the built dist/
npm run check    # assert all links/meta present in dist/index.html
```

## Deploy (Cloudflare Pages, free tier)

Free tier covers this site: unlimited bandwidth/requests, free SSL, free custom domains, 500 builds/month.

**Auto-deploy (current setup).** The `taras-bio` Pages project is connected to this GitHub repo. Every push to `main` builds (`npm run build`) and publishes `dist/` to `https://taras-bio.pages.dev`; pull requests get preview deployments. Nothing to run — just `git push`.

Build settings (Cloudflare dashboard → Workers & Pages → `taras-bio` → Settings → Builds & deployments):

- Production branch: `main`
- Framework preset: Astro
- Build command: `npm run build`
- Build output directory: `dist`

**Manual deploy (fallback).**

```bash
npx wrangler login                 # opens browser; authorize Cloudflare
npm run build
npx wrangler pages deploy dist --project-name=taras-bio
```

## Custom domain (taras.bio) — follow-up

1. Cloudflare dashboard → Pages → `taras-bio` → Custom domains → add `taras.bio`.
2. Move `taras.bio` DNS to Cloudflare: add the domain as a Cloudflare zone, then update the nameservers at your registrar to the ones Cloudflare assigns.
3. Cloudflare auto-creates the records pointing the apex at the Pages project; SSL is issued automatically.
4. This replaces the live bio.link page — do it once the `pages.dev` site is verified.

## Project structure

```
src/
  data/site.ts          # all content (edit here)
  pages/index.astro      # page shell + SEO/OG meta
  components/            # ProfileHeader, SocialBar, LinkButton, Icon, ShareButton
  styles/global.css      # theme tokens, light + dark, layout
public/                  # profile.png, favicon.svg (served as-is)
scripts/check-build.mjs  # post-build content assertion (npm run check)
```

## License

Personal site — content © Taras Drapalyuk.
