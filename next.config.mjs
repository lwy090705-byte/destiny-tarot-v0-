/** @type {import('next').NextConfig} */
const nextConfig = {
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    unoptimized: true,
  },
  generateBuildId: async () => {
    return `build-${Date.now()}`
  },
  /**
   * Pi App Studio 경량본이 외부에서 콘텐츠/미디어를 불러올 수 있도록 정적 자산에 CORS 헤더만 추가한다.
   * (페이지·API·결제 동작에는 영향이 없다.)
   */
  async headers() {
    const allowOriginOnly = [{ key: 'Access-Control-Allow-Origin', value: '*' }]
    const allowOriginGet = [
      { key: 'Access-Control-Allow-Origin', value: '*' },
      { key: 'Access-Control-Allow-Methods', value: 'GET,HEAD,OPTIONS' },
      { key: 'Access-Control-Allow-Headers', value: 'Content-Type' },
    ]
    return [
      {
        source: '/appstudio-data/:path*',
        headers: [
          ...allowOriginGet,
          { key: 'Cache-Control', value: 'public, max-age=86400, s-maxage=604800, stale-while-revalidate=604800' },
        ],
      },
      { source: '/tarot/:path*', headers: allowOriginOnly },
      { source: '/icons/:path*', headers: allowOriginOnly },
      { source: '/images/:path*', headers: allowOriginOnly },
      { source: '/videos/:path*', headers: allowOriginOnly },
      { source: '/levels/:path*', headers: allowOriginOnly },
      {
        source: '/audio/:path*',
        headers: [
          ...allowOriginGet,
          { key: 'Cache-Control', value: 'public, max-age=604800, s-maxage=2592000, stale-while-revalidate=2592000' },
        ],
      },
    ]
  },
}

export default nextConfig
