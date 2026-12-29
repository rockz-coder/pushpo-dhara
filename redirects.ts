import type { NextConfig } from 'next'

/** Pushpodhara: addresses of the old WordPress website and of the first demo → the new pages. */
const MOVED: Record<string, string> = {
  // old website pushpodhara.com
  '/about-us': '/about',
  '/company-profile': '/about',
  '/our-leadership-team': '/leadership',
  '/contact-us': '/contact',
  '/blog-list-no-sidebar': '/blog',
  '/terms-of-user': '/terms',
  '/terms-and-coditions': '/terms',
  '/legal': '/terms',
  // first demo of this website
  '/projects/:path*': '/pushpo-eco-city',
  '/posts/:path*': '/blog',
  '/search': '/',
  '/book-a-visit': '/contact#visit',
  '/installment-calculator': '/plots-and-prices',
  '/buyers-guide': '/blog',
  '/after-sales': '/contact',
  '/plot-owner-stories': '/',
  '/home': '/',
  '/home-2': '/',
  '/home-3': '/',
}

export const redirects: NextConfig['redirects'] = async () => {
  const internetExplorerRedirect = {
    destination: '/ie-incompatible.html',
    has: [
      {
        type: 'header' as const,
        key: 'user-agent',
        value: '(.*Trident.*)', // all ie browsers
      },
    ],
    permanent: false,
    source: '/:path((?!ie-incompatible.html$).*)', // all pages except the incompatibility page
  }

  return [
    internetExplorerRedirect,
    ...Object.entries(MOVED).flatMap(([source, destination]) => [
      { source, destination, permanent: true },
      {
        source: `/bn${source}`,
        destination: destination === '/' ? '/bn' : `/bn${destination}`,
        permanent: true,
      },
    ]),
  ]
}
