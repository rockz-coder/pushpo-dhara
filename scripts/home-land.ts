/**
 * Pushpodhara: the page "Home 2" (/home-2 and /bn/home-2) with the home design "Survey map".
 * It copies the sections, texts and photos of the Home page, so nothing has to be typed again.
 *
 *   npm run home:land                 save the page as a DRAFT
 *   npm run home:land -- --publish    publish it
 *
 * It also adds the drawn pictures of scripts/home-land-pictures to the Media library and sets them:
 *   projects → "Picture for the Survey map home page" (only when that field is empty)
 *   Home 2   → the picture of the 360° section (only when it still has the photo of the Home page)
 *
 * The Home page and all other pages are not changed. Run again: what is there is left alone.
 */
import path from 'path'

import config from '@payload-config'
import { head } from '@vercel/blob'
import { getPayload } from 'payload'

import type { Page } from '@/payload-types'

const publish = process.argv.includes('--publish')
const context = { disableRevalidate: true }

/** The way of a buyer: find it, see how big it is, check it, pay for it, visit it. */
const ORDER = [
  'geHomeHero',
  'geProjects',
  'geFlatSizes',
  'geSteps',
  'geEmi',
  'geTracker',
  'geCtaBand',
]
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

/** Uploads to Vercel Blob go on in the background: wait until every file is really there. */
const uploaded = async (names: (string | null | undefined)[]) => {
  const token = process.env.BLOB_READ_WRITE_TOKEN
  if (!token) return
  const missing = new Set(names.filter((n): n is string => Boolean(n)))
  for (let i = 0; i < 120 && missing.size; i++) {
    for (const name of missing) {
      const there = await head(name, { token }).then(
        () => true,
        () => false,
      )
      if (there) missing.delete(name)
    }
    if (missing.size) await new Promise((r) => setTimeout(r, 2000))
  }
  if (missing.size) throw new Error(`Not in Blob: ${[...missing].join(', ')}`)
}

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

  /** A picture from scripts/home-land-pictures, uploaded once */
  const picture = async (file: string, alt: string, altBn: string) => {
    const found = await payload.find({
      collection: 'media',
      where: { alt: { equals: alt } },
      limit: 1,
      depth: 0,
    })
    if (found.docs[0]) return found.docs[0].id
    const made = await payload.create({
      collection: 'media',
      data: { alt },
      filePath: path.resolve('scripts/home-land-pictures', file),
      context,
    })
    await payload.update({
      collection: 'media',
      id: made.id,
      data: { alt: altBn },
      locale: 'bn',
      context,
    })
    await uploaded([made.filename, ...Object.values(made.sizes || {}).map((s) => s?.filename)])
    console.log(`Picture added: ${alt}`)
    return made.id
  }
  const pictures = {
    'green-valley': await picture(
      'home-green-valley.jpg',
      'Drawing: ready plots with the first houses',
      'ছবি: রেডি প্লট ও প্রথম বাড়িগুলো',
    ),
    'lake-view': await picture(
      'home-lake-view.jpg',
      'Drawing: plots around a lake with a walking track',
      'ছবি: লেকের চারপাশে প্লট ও হাঁটার পথ',
    ),
    riverside: await picture(
      'home-riverside.jpg',
      'Drawing: plots measured beside the river',
      'ছবি: নদীর পাশে মাপা প্লট',
    ),
  }
  const gate = await picture(
    'home-main-gate.jpg',
    'Drawing: the main road and the gate',
    'ছবি: প্রধান সড়ক ও ফটক',
  )
  for (const [slug, id] of Object.entries(pictures)) {
    const { docs } = await payload.find({
      collection: 'projects',
      where: { slug: { equals: slug } },
      limit: 1,
      depth: 0,
    })
    if (!docs[0] || docs[0].homePicture) continue
    await payload.update({
      collection: 'projects',
      id: docs[0].id,
      data: { homePicture: id },
      context,
    })
    console.log(`Picture set: ${docs[0].title}`)
  }
  const homeNow = await find('home')
  const photo = homeNow?.layout.find((b) => b.blockType === 'geTracker')?.tourImage
  /** the 360° section: the drawing instead of the photo */
  const drawn = (layout: Page['layout']): Page['layout'] =>
    layout.map((b) =>
      b.blockType === 'geTracker' && (!b.tourImage || b.tourImage === photo)
        ? { ...b, tourImage: gate }
        : b,
    )

  // after `npm run home:switch` this page is the Home page itself
  if ((await find('home'))?.homeDesign === 'land') {
    console.log('This page is the Home page now, nothing to add.')
    process.exit(0)
  }
  const old = await find('home-2')
  if (old && drawn(old.layout).some((b, i) => b !== old.layout[i])) {
    await payload.update({
      collection: 'pages',
      id: old.id,
      context,
      draft: old._status !== 'published',
      data: { layout: drawn(old.layout) },
    })
    console.log('Home 2: the 360° section has the drawing now.')
  }
  if (old) {
    if (publish && old._status !== 'published') {
      await payload.update({
        collection: 'pages',
        id: old.id,
        context,
        data: { _status: 'published' },
      })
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
      layout: drawn(inOrder(home, TEXTS.en)),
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
      layout: drawn(withIds(inOrder(bangla, TEXTS.bn), made.layout) as Page['layout']),
      meta: {
        title: 'পুষ্পধারা: ঢাকার আশপাশে জমি ও প্লট',
        description: 'পূর্বাচল, কেরানীগঞ্জ ও সাভারে রেডি প্লট। দেখুন ম্যাপ, মাপ, কাগজ আর কিস্তি।',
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
