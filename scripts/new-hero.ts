/**
 * Pushpodhara: puts the new hero design on the Home page.
 *
 *   npm run hero:new                 save as a DRAFT (the live page does not change)
 *   npm run hero:new -- --publish    publish it
 *
 * The page as it was stays in Admin → Pages → Home → Versions: open the older version and
 * click "Restore this version" to get the classic hero with its own text and photo back.
 */
import config from '@payload-config'
import { getPayload } from 'payload'

import type { Page } from '@/payload-types'

const publish = process.argv.includes('--publish')
const context = { disableRevalidate: true }

type Hero = Extract<Page['layout'][number], { blockType: 'geHomeHero' }>

const run = async () => {
  const payload = await getPayload({ config })

  const save = async (locale: 'en' | 'bn', change: (hero: Hero) => Hero) => {
    const found = await payload.find({
      collection: 'pages',
      where: { slug: { equals: 'home' } },
      depth: 0,
      limit: 1,
      locale,
      draft: locale === 'bn', // the Bangla save builds on the English one just saved
    })
    const page = found.docs[0]
    if (!page) throw new Error('No Home page')
    await payload.update({
      collection: 'pages',
      id: page.id,
      locale,
      draft: !publish,
      context,
      data: {
        _status: publish ? 'published' : 'draft',
        layout: page.layout.map((b) => (b.blockType === 'geHomeHero' ? change(b) : b)),
      },
    })
  }

  // First button: straight to the plots of the project on the photo (both languages)
  const plots = '/projects/green-valley#plots'
  const first = (hero: Hero, label: string): Hero => ({
    ...hero,
    newDesign: true,
    buttons: hero.buttons?.map((b, i) => (i === 0 ? { ...b, label, url: plots } : b)),
  })
  await save('en', (hero) => first(hero, 'Pick your plot'))
  await save('bn', (hero) => first(hero, 'আপনার প্লট বেছে নিন'))

  console.log(publish ? 'Published.' : 'Saved as a draft. Add "-- --publish" to publish.')
  process.exit(0)
}

run().catch((err) => {
  console.error(err)
  process.exit(1)
})
