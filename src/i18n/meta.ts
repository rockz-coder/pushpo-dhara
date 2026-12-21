import type { Metadata } from 'next'

import { getServerSideURL } from '@/utilities/getURL'

import { type Locale, localizeHref } from './index'

/**
 * Pushpodhara: tells search engines the page exists in English and Bangla.
 * `path` is the English path, e.g. "/projects/green-valley".
 */
export const languageAlternates = (path: string, locale: Locale): Metadata['alternates'] => {
  const base = getServerSideURL()
  return {
    canonical: base + localizeHref(path, locale),
    languages: { en: base + path, bn: base + localizeHref(path, 'bn') },
  }
}

/** " | Pushpodhara" in the page title, in both languages. */
export const siteTitle = (title: string | null | undefined, locale: Locale) => {
  const site = locale === 'bn' ? 'পুষ্পধারা' : 'Pushpodhara'
  return title ? `${title} | ${site}` : site
}
