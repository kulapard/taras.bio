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
  { label: 'My Articles on HackerNoon', href: 'https://hackernoon.com/u/taras_n4git', icon: 'hackernoon' },
  { label: 'Buy Me a Coffee', href: 'https://www.buymeacoffee.com/kulapard', icon: 'buymeacoffee' },
];

export const projects: LinkItem[] = [
  { label: 'API documentation and validation for aiohttp', href: 'https://github.com/kulapard/aiohttp-apigami' },
  { label: "Conway's Game of Life in Go", href: 'https://github.com/kulapard/gol' },
  { label: 'DayOne -> Obsidian Converter', href: 'https://github.com/kulapard/dayone-to-obsidian' },
];
