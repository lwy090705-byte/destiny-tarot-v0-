import type { MetadataRoute } from 'next'
import { PUBLIC_SITE_ORIGIN } from '@/lib/seo'

// Pi 빌드는 본진(www.destiny-tarot.kr), Play 빌드는 Play 웹 주소를 쓴다.
const SITE_URL = PUBLIC_SITE_ORIGIN

/**
 * robots.txt — allow public content, keep APIs and private screens out of the index.
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: ['/api/', '/user-profile', '/premium', '/points-shop'],
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  }
}
