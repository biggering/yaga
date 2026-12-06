export const ROUTES = {
  songbook: '/',
  song: (slug: string) => `/songs/${slug}`,
  about: '/about',
} as const;
