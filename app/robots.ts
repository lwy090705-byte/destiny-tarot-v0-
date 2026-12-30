import type { MetadataRoute } from 'next'

const SITE_URL = 'https://www.destiny-tarot.kr'

/**
 * robots.txt — allow public content, keep APIs and private screens out of the index.
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: ['/api/', '/admin', '/user-profile', '/premium', '/points-shop'],
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  }
}
