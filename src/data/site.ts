// scripts/check-build.mjs imports this file with Node's built-in type stripping,
// so keep it to erasable TypeScript: no enums or namespaces, and only `import type`
// from .astro files.

export interface SocialLink {
  platform: string;
  icon: string; // Icon name resolved in Icon.astro
  href: string;
}

export interface LinkItem {
  label: string;
  href: string;
  icon?: string; // omitted for project links
  sub?: string; // optional muted second line (used by project pills)
}

export const profile = {
  name: 'Taras Drapalyuk',
  bio: 'I design systems, build AI agents, and code with them.\nSenior dev @ ANNA Money',
  photo: '/profile.png',
} as const;

export const seo = {
  title: 'Taras Drapalyuk',
  description:
    'I design systems, build AI agents, and code with them. Senior dev @ ANNA Money.',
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
  { label: 'Message me on Telegram', href: 'https://t.me/kulapard', icon: 'telegram' },
  { label: 'Review my code', href: 'https://github.com/kulapard', icon: 'github' },
  { label: 'Read my HackerNoon articles', href: 'https://hackernoon.com/u/kulapard', icon: 'hackernoon' },
  { label: 'Buy me a coffee', href: 'https://www.buymeacoffee.com/kulapard', icon: 'buymeacoffee' },
];

export const projects: LinkItem[] = [
  { label: 'MCP servers on aiohttp', href: 'https://github.com/kulapard/aiohttp-mcp', sub: 'Native Model Context Protocol toolkit · Python · PyPI' },
  { label: 'OpenAPI/Swagger docs & validation for aiohttp', href: 'https://github.com/kulapard/aiohttp-apigami', sub: 'Typed, actively maintained · Python · PyPI' },
  { label: 'Day One to Obsidian converter', href: 'https://github.com/kulapard/dayone-to-obsidian', sub: 'CLI for migrating journals · Python · PyPI' },
  { label: 'Run git/hg across many repos at once', href: 'https://github.com/kulapard/go-eatme', sub: 'Go CLI · Homebrew' },
];
