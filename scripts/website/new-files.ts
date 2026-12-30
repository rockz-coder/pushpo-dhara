/**
 * Pushpodhara: puts a new version of pictures into Media (same entry, so every page keeps its picture).
 * The entry is found by its text in photos.ts. Afterwards the website needs a new deploy.
 *
 *   node --import tsx --env-file=.env scripts/website/new-files.ts model-city model-homes
 */
import config from '@payload-config'
import path from 'path'
import { getPayload } from 'payload'

import { keyOf, PHOTOS } from './photos'
import { context, uploaded } from './tools'

const run = async () => {
  const names = process.argv.slice(2)
  const payload = await getPayload({ config })
  for (const name of names) {
    const file = Object.keys(PHOTOS).find((f) => keyOf(f) === name)
    if (!file) throw new Error(`Not in photos.ts: ${name}`)
    const { docs } = await payload.find({
      collection: 'media',
      where: { alt: { equals: PHOTOS[file] } },
      depth: 0,
      limit: 2,
    })
    if (docs.length !== 1) throw new Error(`${name}: ${docs.length} entries with this text`)
    const made = await payload.update({
      collection: 'media',
      id: docs[0].id,
      data: {},
      filePath: path.resolve('scripts/website/pictures', file),
      context: { ...context },
    })
    await uploaded([made.filename, ...Object.values(made.sizes || {}).map((s) => s?.filename)])
    console.log(`${docs[0].filename} -> ${made.filename} (${made.width} x ${made.height})`)
  }
  process.exit(0)
}
run().catch((err) => {
  console.error(err)
  process.exit(1)
})
