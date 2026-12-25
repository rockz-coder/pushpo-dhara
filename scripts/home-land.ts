/**
 * Pushpodhara: the page "Home 2" (/home-2 and /bn/home-2) with the home design "Survey map".
 * It copies the sections, texts and photos of the Home page, so nothing has to be typed again.
 *
 *   npm run home:land                 save the page as a DRAFT
 *   npm run home:land -- --publish    publish it
 *
 * The Home page and all other pages are not changed. Run again: a page that is there is left alone.
 */
import config from '@payload-config'
import { getPayload } from 'payload'

import type { Page } from '@/payload-types'

const publish = process.argv.includes('--publish')
const context = { disableRevalidate: true }

/** The way of a buyer: find it, see how big it is, check it, pay for it, visit it. */
const ORDER = ['geHomeHero', 'geProjects', 'geFlatSizes', 'geSteps', 'geEmi', 'geTracker', 'geCtaBand']
type Texts = Record<string, { heading?: string; text?: string }>
const TEXTS: Record<'en' | 'bn', Texts> = {
  en: {
    geHomeHero: { heading: 'A plot of\n*your own* land.' },
    geProjects: { heading: 'Three places\n*around Dhaka.*' },
    geFlatSizes: { heading: 'How big is\n*a katha,* really?' },
    geEmi: {
      heading: 'Every month, more of it *is paid.*',
      text: 'Choose your plot and how long you want to pay. No interest from us.',
    },
  },
  bn: {
    geHomeHero: { heading: '*নিজের*\nএক টুকরো জমি।' },
    geProjects: { heading: 'ঢাকার চারপাশে\n*তিনটি জায়গা।*' },
    geFlatSizes: { heading: '*এক কাঠা*\nআসলে কত বড়?' },
    geEmi: {
      heading: 'প্রতি মাসে জমির *আরও একটু* পরিশোধ।',
      text: 'প্লট আর সময় বেছে নিন। আমাদের কোনো সুদ নেই।',
    },
  },
}

/** Without the ids of the copied sections, so the new page gets its own. */
const copy = (v: unknown): unknown =>
  Array.isArray(v)
    ? v.map(copy)
    : v && typeof v === 'object'
      ? Object.fromEntries(
          Object.entries(v)
            .filter(([k]) => k !== 'id')
            .map(([k, x]) => [k, copy(x)]),
        )
      : v

const run = async () => {
  const payload = await getPayload({ config })
  const find = async (slug: string, locale: 'en' | 'bn' = 'en') =>
    (
      await payload.find({
        collection: 'pages',
        where: { slug: { equals: slug } },
        depth: 0,
        limit: 1,
        draft: true,
        locale,
      })
    ).docs[0]

  const old = await find('home-2')
  if (old) {
    if (publish && old._status !== 'published') {
      await payload.update({ collection: 'pages', id: old.id, context, data: { _status: 'published' } })
      console.log('Home 2 was a draft, now it is published.')
    } else console.log('Home 2 is already there, nothing changed.')
    process.exit(0)
  }

  const home = await find('home')
  if (!home) throw new Error('The Home page was not found.')
  const inOrder = (page: Page, texts: Texts) =>
    ORDER.flatMap((type) => {
      const block = page.layout.find((x) => x.blockType === type)
      return block ? [{ ...(copy(block) as object), ...texts[type] }] : []
    }) as Page['layout']

  const page = await payload.create({
    collection: 'pages',
    context,
    draft: !publish,
    data: {
      title: 'Home 2',
      slug: 'home-2',
      hero: { type: 'none' },
      homeDesign: 'land',
      layout: inOrder(home, TEXTS.en),
      meta: {
        title: 'Pushpodhara: land and plots around Dhaka',
        description:
          'Ready plots at Purbachal, Keraniganj and Savar. See the map, the size, the papers and the installments.',
      },
      _status: publish ? 'published' : 'draft',
    },
  })
  // The same sections in Bangla: Bangla words, with the ids of the new page
  const bangla = await find('home', 'bn')
  const withIds = (text: unknown, ids: unknown): unknown => {
    if (Array.isArray(text) && Array.isArray(ids)) return text.map((x, i) => withIds(x, ids[i]))
    if (text && typeof text === 'object' && ids && typeof ids === 'object') {
      const old = ids as Record<string, unknown>
      const next = Object.fromEntries(Object.entries(text).map(([k, x]) => [k, withIds(x, old[k])]))
      return 'id' in old ? { ...next, id: old.id } : next
    }
    return text
  }
  const made = await payload.findByID({ collection: 'pages', id: page.id, depth: 0, draft: true })
  await payload.update({
    collection: 'pages',
    id: page.id,
    context,
    draft: !publish,
    locale: 'bn',
    data: {
      title: 'হোম ২',
      layout: withIds(inOrder(bangla, TEXTS.bn), made.layout) as Page['layout'],
      meta: {
        title: 'পুষ্পধারা: ঢাকার আশপাশে জমি ও প্লট',
        description:
          'পূর্বাচল, কেরানীগঞ্জ ও সাভারে রেডি প্লট। দেখুন ম্যাপ, মাপ, কাগজ আর কিস্তি।',
      },
      _status: publish ? 'published' : 'draft',
    },
  })
  console.log(`Home 2 is saved as a ${publish ? 'published page' : 'draft'}: /home-2`)
  process.exit(0)
}

run().catch((e) => {
  console.error(e)
  process.exit(1)
})
