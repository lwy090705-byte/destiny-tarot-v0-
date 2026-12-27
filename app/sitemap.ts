import type { MetadataRoute } from 'next'
import { dreamEntries } from '@/lib/dreams/data'
import { allTarotGuideCards } from '@/lib/tarot-guide'
import { PUBLIC_SITE_ORIGIN } from '@/lib/seo'

// Pi 빌드는 본진(www.destiny-tarot.kr), Play 빌드는 Play 웹 주소를 쓴다.
const SITE_URL = PUBLIC_SITE_ORIGIN

type PublicRoute = {
  path: string
  changeFrequency: 'daily' | 'weekly' | 'monthly'
  priority: number
}

/** Public informational / feature routes (private screens are excluded). */
const PUBLIC_ROUTES: PublicRoute[] = [
  { path: '/', changeFrequency: 'daily', priority: 1 },
  { path: '/guide', changeFrequency: 'weekly', priority: 0.8 },
  { path: '/zodiac-guide', changeFrequency: 'weekly', priority: 0.8 },
  { path: '/tarot-guide', changeFrequency: 'weekly', priority: 0.9 },
  { path: '/dreams', changeFrequency: 'weekly', priority: 0.9 },
  { path: '/community', changeFrequency: 'daily', priority: 0.8 },
  { path: '/announcements', changeFrequency: 'weekly', priority: 0.6 },
  { path: '/business', changeFrequency: 'monthly', priority: 0.5 },
  { path: '/partner', changeFrequency: 'monthly', priority: 0.5 },
  { path: '/support', changeFrequency: 'monthly', priority: 0.5 },
  { path: '/privacy', changeFrequency: 'monthly', priority: 0.4 },
  { path: '/terms', changeFrequency: 'monthly', priority: 0.4 },
  { path: '/copyright', changeFrequency: 'monthly', priority: 0.3 },
]

/**
 * sitemap.xml — https://www.destiny-tarot.kr
 *
 * AdSense re-review needs the whole public content library listed:
 * 12 fixed routes + 156 dream pages + 78 tarot card pages = 246 URLs.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date()

  const fixedRoutes: MetadataRoute.Sitemap = PUBLIC_ROUTES.map((route) => ({
    url: `${SITE_URL}${route.path}`,
    lastModified,
    changeFrequency: route.changeFrequency,
    priority: route.priority,
  }))

  const dreamRoutes: MetadataRoute.Sitemap = dreamEntries.map((entry) => ({
    url: `${SITE_URL}/dreams/${entry.id}`,
    lastModified,
    changeFrequency: 'monthly',
    priority: 0.6,
  }))

  const tarotCardRoutes: MetadataRoute.Sitemap = allTarotGuideCards.map((card) => ({
    url: `${SITE_URL}/tarot-guide/${card.slug}`,
    lastModified,
    changeFrequency: 'monthly',
    priority: 0.6,
  }))

  return [...fixedRoutes, ...dreamRoutes, ...tarotCardRoutes]
}
