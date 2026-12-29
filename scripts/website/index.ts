/**
 * Pushpodhara: writes the complete website into the database, in English and Bangla:
 * pictures, forms, all pages, the first blog articles, header and footer.
 *
 *   npm run website                 only looks and says what it would do
 *   npm run website -- --write      creates what is missing. Pages and articles that exist are left alone.
 *   npm run website -- --write --replace=about,contact   writes these pages again (or --replace=all)
 *
 * Texts: scripts/website/{home,pages,posts}.ts. Afterwards edit everything in the admin.
 */
import path from 'path'

import config from '@payload-config'
import { getPayload } from 'payload'

import type { Form, Page, Post } from '@/payload-types'

import { PAGES, PHONE, OFFICES, visitForm } from './pages'
import { keyOf, PHOTOS } from './photos'
import { POSTS } from './posts'
import { b, context, type Kit, say, uploaded, withIds } from './tools'

const write = process.argv.includes('--write')
const replace = (process.argv.find((a) => a.startsWith('--replace='))?.slice(10) || '').split(',')
const again = (slug: string) => replace.includes('all') || replace.includes(slug)
const only = { context: { ...context } }

/* ---------------- forms ---------------- */
const field = (blockType: string, name: string, label: unknown, more: object = {}) => ({
  blockType,
  name,
  label,
  width: 100,
  ...more,
})
const PERSON = [
  field('text', 'name', b('Your name', 'আপনার নাম'), { required: true }),
  field('text', 'phone', b('Mobile number', 'মোবাইল নম্বর'), { required: true }),
  field('email', 'email', b('Email (optional)', 'ইমেইল (না দিলেও চলবে)')),
  field('text', 'property', b('Sector', 'সেক্টর')),
]
const thanks = {
  root: {
    type: 'root',
    direction: 'ltr',
    format: '',
    indent: 0,
    version: 1,
    children: [
      {
        type: 'paragraph',
        direction: 'ltr',
        format: '',
        indent: 0,
        version: 1,
        children: [
          {
            type: 'text',
            detail: 0,
            format: 0,
            mode: 'normal',
            style: '',
            text: 'Thank you.',
            version: 1,
          },
        ],
      },
    ],
  },
}
const FORMS = {
  visit: {
    title: 'Site visit request',
    fields: [
      ...PERSON,
      field('text', 'date', b('Which day?', 'কোন দিন?')),
      field('select', 'time', b('What time?', 'কখন?'), {
        options: [
          { label: b('Morning', 'সকাল'), value: 'Morning' },
          { label: b('Afternoon', 'বিকেল'), value: 'Afternoon' },
          { label: b('Any time', 'যেকোনো সময়'), value: 'Any time' },
        ],
      }),
    ],
  },
  message: {
    title: 'Contact message',
    fields: [
      ...PERSON,
      field('textarea', 'message', b('Your message', 'আপনার বার্তা'), { required: true }),
    ],
  },
}

/* ---------------- header and footer ---------------- */
const link = (label: unknown, url: string) => ({ link: { type: 'custom', url, label } })
const header = (photo: Kit['photo']) => ({
  topBar: { enabled: false },
  contact: { phone: PHONE, email: 'info@pushpodhara.com', whatsapp: '' },
  navItems: [
    {
      ...link(b('Pushpo Eco City', 'পুষ্প ইকো সিটি'), '/pushpo-eco-city'),
      panelText: b(
        '3,500 acres beside the Dhaka–Mawa Highway, in three sectors.',
        'ঢাকা–মাওয়া মহাসড়কের পাশে ৩,৫০০ একর, তিনটি সেক্টরে।',
      ),
      subItems: [
        {
          label: b('Sector 1', 'সেক্টর ১'),
          url: '/pushpo-eco-city-sector-1',
          text: b('Developed, next to the highway', 'প্রস্তুত, মহাসড়কের পাশে'),
          image: photo['model-sector-1'],
        },
        {
          label: b('Sector 2', 'সেক্টর ২'),
          url: '/pushpo-eco-city-sector-2',
          text: b('Around the Central Park', 'সেন্ট্রাল পার্ক ঘিরে'),
          image: photo['model-sector-2'],
        },
        {
          label: b('Sector 3', 'সেক্টর ৩'),
          url: '/pushpo-eco-city-sector-3',
          text: b('Lowest price a katha', 'কাঠাপ্রতি সবচেয়ে কম দাম'),
          image: photo['model-sector-3'],
        },
      ],
    },
    link(b('Plots and prices', 'প্লট ও দাম'), '/plots-and-prices'),
    {
      ...link(b('Company', 'কোম্পানি'), '/about'),
      panelText: b(
        'Pushpodhara Properties Ltd., since 2015.',
        'পুষ্পধারা প্রপার্টিজ লিমিটেড, ২০১৫ সাল থেকে।',
      ),
      subItems: [
        {
          label: b('About us', 'আমাদের সম্পর্কে'),
          url: '/about',
          text: b('Vision, values, registrations', 'লক্ষ্য, মূল্যবোধ, নিবন্ধন'),
        },
        {
          label: b('Why choose us', 'কেন আমরা'),
          url: '/why-choose-us',
          text: b('Location and facilities', 'অবস্থান ও সুযোগ-সুবিধা'),
        },
        {
          label: b('Leadership', 'নেতৃত্ব'),
          url: '/leadership',
          text: b('The executive body', 'পরিচালনা পর্ষদ'),
        },
        {
          label: b('Authorized agents', 'অনুমোদিত এজেন্ট'),
          url: '/agents',
          text: b('Companies that work with us', 'যারা আমাদের সঙ্গে কাজ করে'),
        },
        {
          label: b('Questions and answers', 'প্রশ্ন ও উত্তর'),
          url: '/faq',
          text: b('Place, money, papers, handover', 'অবস্থান, টাকা, কাগজ, হস্তান্তর'),
        },
        {
          label: b('Brochure and maps', 'ব্রোশিওর ও ম্যাপ'),
          url: '/brochure',
          text: b('Open or download', 'দেখুন বা ডাউনলোড করুন'),
        },
      ],
    },
    link(b('Blog', 'ব্লগ'), '/blog'),
    link(b('Contact', 'যোগাযোগ'), '/contact'),
  ],
  cta: { label: b('Book a site visit', 'সাইট ভিজিট বুক করুন'), url: '/contact#visit' },
})
const footer = {
  newsletter: { enabled: false },
  about: b(
    'Residential and commercial plots in Pushpo Eco City, a planned city of 3,500 acres beside the Dhaka–Mawa Highway.',
    'ঢাকা–মাওয়া মহাসড়কের পাশে ৩,৫০০ একরের পরিকল্পিত শহর পুষ্প ইকো সিটিতে আবাসিক ও বাণিজ্যিক প্লট।',
  ),
  social: [],
  columns: [
    {
      title: b('The city', 'শহর'),
      links: [
        link(b('Pushpo Eco City', 'পুষ্প ইকো সিটি'), '/pushpo-eco-city'),
        link(b('Sector 1', 'সেক্টর ১'), '/pushpo-eco-city-sector-1'),
        link(b('Sector 2', 'সেক্টর ২'), '/pushpo-eco-city-sector-2'),
        link(b('Sector 3', 'সেক্টর ৩'), '/pushpo-eco-city-sector-3'),
        link(b('Plots and prices', 'প্লট ও দাম'), '/plots-and-prices'),
        link(b('Brochure and maps', 'ব্রোশিওর ও ম্যাপ'), '/brochure'),
      ],
    },
    {
      title: b('Company', 'কোম্পানি'),
      links: [
        link(b('About us', 'আমাদের সম্পর্কে'), '/about'),
        link(b('Why choose us', 'কেন আমরা'), '/why-choose-us'),
        link(b('Leadership', 'নেতৃত্ব'), '/leadership'),
        link(b('Authorized agents', 'অনুমোদিত এজেন্ট'), '/agents'),
        link(b('Questions and answers', 'প্রশ্ন ও উত্তর'), '/faq'),
        link(b('Blog', 'ব্লগ'), '/blog'),
        link(b('Contact', 'যোগাযোগ'), '/contact'),
      ],
    },
  ],
  headOffice: {
    title: b('Head office', 'প্রধান কার্যালয়'),
    address: OFFICES.head,
    phone: PHONE,
    email: 'info@pushpodhara.com',
    hours: '',
  },
  copyright: b('© 2026 Pushpodhara Properties Ltd.', '© ২০২৬ পুষ্পধারা প্রপার্টিজ লিমিটেড'),
  wordmark: 'স্বপ্ন সত্যি হবেই…',
  navItems: [
    link(b('Privacy policy', 'গোপনীয়তা নীতি'), '/privacy-policy'),
    link(b('Terms of use', 'ব্যবহারের শর্ত'), '/terms'),
  ],
}

const run = async () => {
  const payload = await getPayload({ config })
  const log = (s: string) => console.log(`${write ? '' : '(would) '}${s}`)

  /* pictures: the same file is not uploaded twice */
  const photo: Kit['photo'] = {}
  for (const [file, alt] of Object.entries(PHOTOS)) {
    const { docs } = await payload.find({
      collection: 'media',
      where: { alt: { equals: alt } },
      limit: 1,
      depth: 0,
    })
    if (docs[0]) photo[keyOf(file)] = docs[0].id
    else {
      log(`add picture ${file}`)
      if (!write) continue
      const made = await payload.create({
        collection: 'media',
        data: { alt },
        filePath: path.resolve('scripts/website/pictures', file),
        ...only,
        context: { ...context },
      })
      await uploaded([made.filename, ...Object.values(made.sizes || {}).map((s) => s?.filename)])
      photo[keyOf(file)] = made.id
    }
  }

  /* forms: the two forms of the website, kept when they are there (with their messages) */
  const forms = { visit: 0, message: 0 }
  for (const [key, form] of Object.entries(FORMS) as [
    keyof typeof FORMS,
    (typeof FORMS)['visit'],
  ][]) {
    const { docs } = await payload.find({
      collection: 'forms',
      where: { title: { equals: form.title } },
      limit: 1,
      depth: 0,
    })
    const same =
      docs[0] &&
      docs[0].fields?.map((f) => ('name' in f ? f.name : '')).join() ===
        form.fields.map((f) => f.name).join()
    if (same) {
      forms[key] = docs[0].id
      continue
    }
    log(`${docs[0] ? 'renew' : 'add'} form "${form.title}"`)
    if (!write) continue
    const data = {
      title: form.title,
      confirmationType: 'message' as const,
      confirmationMessage: thanks as unknown as Form['confirmationMessage'],
      submitButtonLabel: 'Send',
      fields: say(form.fields, 'en') as Form['fields'],
    }
    const made = docs[0]
      ? await payload.update({ collection: 'forms', id: docs[0].id, data, ...only })
      : await payload.create({ collection: 'forms', data, ...only })
    const saved = await payload.findByID({ collection: 'forms', id: made.id, depth: 0 })
    await payload.update({
      collection: 'forms',
      id: made.id,
      locale: 'bn',
      data: { fields: withIds(say(form.fields, 'bn'), saved.fields) as Form['fields'] },
      ...only,
    })
    forms[key] = made.id
  }

  /* pages */
  const kit: Kit = { photo, forms, visit: visitForm(forms.visit) }
  for (const def of PAGES) {
    const { docs } = await payload.find({
      collection: 'pages',
      where: { slug: { equals: def.slug } },
      limit: 1,
      depth: 0,
      draft: true,
    })
    if (docs[0] && !again(def.slug)) {
      console.log(`page /${def.slug} is there, left alone`)
      continue
    }
    log(`${docs[0] ? 'write again' : 'add'} page /${def.slug}`)
    if (!write) continue
    const blocks = def.layout(kit)
    const data = (l: 'en' | 'bn', layout: unknown) => ({
      title: say(def.title, 'en') as string, // the name in the admin, the same in both languages
      layout: layout as Page['layout'],
      meta: say(def.meta, l) as Page['meta'],
      _status: 'published' as const,
    })
    const fixed = {
      slug: def.slug,
      hero: { type: 'none' as const },
      homeDesign: 'city' as const,
      demo: false,
    }
    const first = { ...data('en', say(blocks, 'en')), ...fixed }
    const page = docs[0]
      ? await payload.update({ collection: 'pages', id: docs[0].id, data: first, ...only })
      : await payload.create({ collection: 'pages', data: first, ...only })
    const saved = await payload.findByID({ collection: 'pages', id: page.id, depth: 0 })
    await payload.update({
      collection: 'pages',
      id: page.id,
      locale: 'bn',
      data: data('bn', withIds(say(blocks, 'bn'), saved.layout)),
      ...only,
    })
  }

  /* articles */
  for (const [i, def] of POSTS.entries()) {
    const { docs } = await payload.find({
      collection: 'posts',
      where: { slug: { equals: def.slug } },
      limit: 1,
      depth: 0,
      draft: true,
    })
    if (docs[0] && !again(def.slug)) {
      console.log(`article ${def.slug} is there, left alone`)
      continue
    }
    log(`${docs[0] ? 'write again' : 'add'} article ${def.slug}`)
    if (!write) continue
    const data = (l: 'en' | 'bn') => ({
      title: say(def.title, l) as string,
      content: say(def.content, l) as Post['content'],
      meta: { ...(say(def.meta, l) as object), image: photo[def.photo] } as Post['meta'],
      _status: 'published' as const,
    })
    const first = {
      ...data('en'),
      slug: def.slug,
      heroImage: photo[def.photo],
      // one after the other, so that the list keeps this order
      publishedAt: new Date(Date.UTC(2026, 11, 30, 6, 30 - i * 10)).toISOString(),
    }
    const post = docs[0]
      ? await payload.update({ collection: 'posts', id: docs[0].id, data: first, ...only })
      : await payload.create({ collection: 'posts', data: first, ...only })
    await payload.update({
      collection: 'posts',
      id: post.id,
      locale: 'bn',
      data: data('bn'),
      ...only,
    })
  }

  /* header and footer */
  for (const [slug, content] of [
    ['header', header(photo)],
    ['footer', footer],
  ] as const) {
    const now = await payload.findGlobal({ slug, depth: 0 })
    if (JSON.stringify(now).includes('/plots-and-prices') && !again(slug)) {
      console.log(`${slug} is there, left alone`)
      continue
    }
    log(`write ${slug}`)
    if (!write) continue
    const saved = await payload.updateGlobal({
      slug,
      data: say(content, 'en') as never,
      depth: 0,
      ...only,
    })
    await payload.updateGlobal({
      slug,
      locale: 'bn',
      data: withIds(say(content, 'bn'), saved) as never,
      ...only,
    })
  }
  console.log(write ? 'Done.' : 'Nothing was changed. Add "-- --write" to do it.')
  process.exit(0)
}

run().catch((e) => {
  console.error(e)
  process.exit(1)
})
