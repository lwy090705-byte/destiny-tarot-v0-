import type { MetadataRoute } from 'next'

const SITE_URL = 'https://www.destiny-tarot.kr'

type PublicRoute = {
  path: string
  changeFrequency: 'daily' | 'weekly' | 'monthly'
  priority: number
}

/** Public informational / feature routes (private screens are excluded). */
const PUBLIC_ROUTES: PublicRoute[] = [
  { path: '/', changeFrequency: 'daily', priority: 1 },
  { path: '/guide', changeFrequency: 'weekly', priority: 0.7 },
  { path: '/tarot-guide', changeFrequency: 'weekly', priority: 0.7 },
  { path: '/community', changeFrequency: 'daily', priority: 0.8 },
  { path: '/announcements', changeFrequency: 'weekly', priority: 0.6 },
  { path: '/business', changeFrequency: 'monthly', priority: 0.5 },
  { path: '/partner', changeFrequency: 'monthly', priority: 0.5 },
  { path: '/support', changeFrequency: 'monthly', priority: 0.5 },
  { path: '/privacy', changeFrequency: 'monthly', priority: 0.3 },
  { path: '/terms', changeFrequency: 'monthly', priority: 0.3 },
  { path: '/copyright', changeFrequency: 'monthly', priority: 0.3 },
]

/**
 * sitemap.xml — https://www.destiny-tarot.kr
 */
export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date()

  return PUBLIC_ROUTES.map((route) => ({
    url: `${SITE_URL}${route.path}`,
    lastModified,
    changeFrequency: route.changeFrequency,
    priority: route.priority,
  }))
}
