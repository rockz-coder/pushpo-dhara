import configPromise from '@payload-config'
import { getPayload } from 'payload'
import { cache } from 'react'

import type { Locale } from '@/i18n'
import type { Page } from '@/payload-types'

import type { Sector } from './money'

export type LayoutBlock = Page['layout'][number]
export type Block<T extends LayoutBlock['blockType']> = Extract<LayoutBlock, { blockType: T }>

export const sectorsOf = (block?: Block<'geSectors'> | null): Sector[] =>
  (block?.sectors || []).map((s) => ({
    name: s.name,
    state: s.state || '',
    text: s.text || '',
    price: {
      corner: s.corner ?? null,
      south: s.south ?? null,
      other: s.other ?? null,
      commercial: s.commercial ?? null,
    },
    years: (s.years || '')
      .split(/[^\d.]+/)
      .map(Number)
      .filter((y) => y > 0),
    priceNote: s.priceNote || '',
  }))

/**
 * Pushpodhara: prices are written once, on the Home page in "Sectors and plot prices".
 * Every other page reads them here.
 */
export const homePrices = cache(async (locale: Locale): Promise<Block<'geSectors'> | null> => {
  const payload = await getPayload({ config: configPromise })
  const { docs } = await payload.find({
    collection: 'pages',
    where: { slug: { equals: 'home' } },
    limit: 1,
    pagination: false,
    overrideAccess: false,
    locale,
    depth: 0,
    select: { layout: true },
  })
  return (
    (docs[0]?.layout || []).find((b): b is Block<'geSectors'> => b.blockType === 'geSectors') ||
    null
  )
})
