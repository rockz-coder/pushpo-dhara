/**
 * Pushpodhara: the page "Home 3" (/home-3 and /bn/home-3) with the home design "City model".
 *
 *   npm run home:city                 save the page as a DRAFT
 *   npm run home:city -- --publish    publish it
 *
 * Facts, prices and photos are from the company's own website pushpodhara.com, the price list of
 * July 2026 and the Sector maps. It adds the photos of scripts/home-city-pictures to the Media
 * library. No other page is changed. If the page is already there, nothing is changed.
 */
import path from 'path'

import config from '@payload-config'
import { head } from '@vercel/blob'
import { getPayload } from 'payload'

import type { Page } from '@/payload-types'

const publish = process.argv.includes('--publish')
const context = { disableRevalidate: true }

/** One text in both languages */
class Both {
  constructor(
    readonly en: string,
    readonly bn: string,
  ) {}
}
const b = (en: string, bn: string) => new Both(en, bn)
const say = (v: unknown, locale: 'en' | 'bn'): unknown =>
  v instanceof Both
    ? v[locale]
    : Array.isArray(v)
      ? v.map((x) => say(x, locale))
      : v && typeof v === 'object'
        ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, say(x, locale)]))
        : v

/** The same sections in Bangla keep the ids of the English ones. */
const withIds = (text: unknown, ids: unknown): unknown => {
  if (Array.isArray(text) && Array.isArray(ids)) return text.map((x, i) => withIds(x, ids[i]))
  if (text && typeof text === 'object' && ids && typeof ids === 'object') {
    const old = ids as Record<string, unknown>
    const next = Object.fromEntries(Object.entries(text).map(([k, x]) => [k, withIds(x, old[k])]))
    return 'id' in old ? { ...next, id: old.id } : next
  }
  return text
}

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

const PHOTOS = {
  gate: b('Main gate of Pushpo Eco City', 'পুষ্প ইকো সিটির প্রধান ফটক'),
  highway: b(
    'Elevated highway over green fields on the way to the Padma',
    'পদ্মার পথে সবুজ মাঠের ওপর দিয়ে মহাসড়ক',
  ),
  lake: b('Wooden walkway beside a calm lake at dusk', 'সন্ধ্যায় শান্ত লেকের পাশে কাঠের হাঁটার পথ'),
  duplex: b('Idea for a duplex home with a garden', 'বাগানসহ ডুপ্লেক্স বাড়ির ধারণা'),
  triplex: b('Idea for a triplex home in the evening', 'সন্ধ্যায় ট্রিপ্লেক্স বাড়ির ধারণা'),
  villa: b('Idea for a villa beside the water', 'পানির পাশে ভিলার ধারণা'),
  condominium: b(
    'Idea for a condominium with planted balconies',
    'গাছে ভরা বারান্দার কন্ডোমিনিয়ামের ধারণা',
  ),
  'site-gate': b(
    'Main gate at the site of Pushpo Eco City, Sreenagar',
    'শ্রীনগরে পুষ্প ইকো সিটির সাইটের প্রধান ফটক',
  ),
  'entry-road': b(
    'Brick entry road with street lamps, Pushpo Eco City',
    'পুষ্প ইকো সিটির ইট বিছানো প্রবেশপথ ও সড়কবাতি',
  ),
  'garden-gate': b('Garden at the Pushpo Eco City site', 'পুষ্প ইকো সিটি সাইটের বাগান'),
  terrace: b('Garden path to the café at the site', 'সাইটের ক্যাফেতে যাওয়ার বাগানপথ'),
  'site-road': b('Road and site office, Pushpo Eco City', 'পুষ্প ইকো সিটির সড়ক ও সাইট অফিস'),
}
type Photos = Record<keyof typeof PHOTOS, number>

const layout = (photo: Photos, form: number) => [
  {
    blockType: 'geHomeHero',
    image: photo['site-gate'], // not shown in this design, the field must be filled
    heading: b('Your land, inside\na *planned city.*', 'আপনার জমি, একটি\n*পরিকল্পিত শহরে।*'),
    text: b(
      'Residential and commercial plots in Pushpo Eco City, 3,500 acres on the Dhaka–Mawa Highway. 22 km from Zero Point, 13 km from the Padma Bridge.',
      'পুষ্প ইকো সিটিতে আবাসিক ও বাণিজ্যিক প্লট। ঢাকা–মাওয়া মহাসড়কের পাশে ৩,৫০০ একর। জিরো পয়েন্ট থেকে ২২ কিমি, পদ্মা সেতু থেকে ১৩ কিমি।',
    ),
    buttons: [
      { label: b('Choose a plot', 'প্লট বাছুন'), url: '#plots', style: 'solid' },
      { label: b('Visit the site', 'সাইট দেখুন'), url: '#visit', style: 'outline' },
    ],
    tagline: 'স্বপ্ন সত্যি হবেই…',
  },
  {
    blockType: 'geImageText',
    image: photo.gate,
    imagePosition: 'right',
    heading: b('Building one city\nsince *2015.*', '*২০১৫* থেকে\nএকটি শহর গড়ছি।'),
    text: b(
      'Pushpodhara Properties Ltd. started in 2015. Pushpo Eco City stands beside the 300-ft Dhaka–Mawa Highway at Sreenagar, Munshiganj, and is planned as a complete city: homes, schools, hospitals, lakes, forest and work in one place.\n\nSector 1 is developed. Work is going on in Sectors 2 and 3.',
      'পুষ্পধারা প্রপার্টিজ লিমিটেডের শুরু ২০১৫ সালে। মুন্সিগঞ্জের শ্রীনগরে ৩০০ ফুট ঢাকা–মাওয়া মহাসড়কের পাশে পুষ্প ইকো সিটি। এটি একটি পূর্ণাঙ্গ শহরের পরিকল্পনা: বাড়ি, স্কুল, হাসপাতাল, লেক, বন আর কাজের জায়গা একসঙ্গে।\n\nসেক্টর ১ প্রস্তুত। সেক্টর ২ ও ৩-এ কাজ চলছে।',
    ),
    stats: [
      { value: b('3,500', '৩,৫০০'), label: b('acres planned', 'একরের পরিকল্পনা') },
      { value: b('3', '৩'), label: b('sectors', 'সেক্টর') },
      {
        value: b('30–100', '৩০–১০০'),
        label: b('feet wide roads', 'ফুট চওড়া রাস্তা'),
      },
      {
        value: b('100+', '১০০+'),
        label: b('sub-kabala deeds registered', 'সাব-কবলা রেজিস্ট্রি সম্পন্ন'),
      },
    ],
  },
  {
    blockType: 'geSectors',
    showHeading: b('The city,\n*sector by sector.*', 'পুরো শহর,\n*সেক্টর ধরে ধরে।*'),
    showText: b(
      'Look around each sector by day and in the evening. Prices, places and time to pay are next to the pictures.',
      'দিনে ও সন্ধ্যায় প্রতিটি সেক্টর ঘুরে দেখুন। ছবির পাশেই আছে দাম, জায়গা আর কিস্তির সময়।',
    ),
    heading: b('Find the plot\nthat *fits you.*', 'আপনার জন্য\n*মানানসই প্লট।*'),
    sectors: [
      {
        name: b('Sector 1', 'সেক্টর ১'),
        state: b('Developed', 'প্রস্তুত'),
        text: b(
          'Next to the highway, with the commercial zone, the medical college and the community park.',
          'মহাসড়কের পাশেই। এখানে বাণিজ্যিক এলাকা, মেডিকেল কলেজ ও কমিউনিটি পার্ক।',
        ),
        corner: 15,
        south: 14.5,
        other: 14,
        commercial: 20,
        years: '3, 5',
        priceNote: b('Not for blocks A, B, C and D.', 'এ, বি, সি ও ডি ব্লক ছাড়া।'),
      },
      {
        name: b('Sector 2', 'সেক্টর ২'),
        state: b('In progress', 'কাজ চলছে'),
        text: b(
          'The green middle of the city: the 154-bigha Central Park, the forest and the central mosque.',
          'শহরের সবুজ মাঝখান: ১৫৪ বিঘার সেন্ট্রাল পার্ক, বন আর কেন্দ্রীয় মসজিদ।',
        ),
        corner: 12,
        south: 11.5,
        other: 11,
        commercial: 15,
        years: '4, 6',
      },
      {
        name: b('Sector 3', 'সেক্টর ৩'),
        state: b('In progress', 'কাজ চলছে'),
        text: b(
          'The lowest price a katha and the longest time to pay. The stadium will be here.',
          'কাঠাপ্রতি সবচেয়ে কম দাম, কিস্তির সময় সবচেয়ে বেশি। স্টেডিয়াম হবে এখানেই।',
        ),
        corner: 9,
        south: 8.5,
        other: 8,
        commercial: 12,
        years: '6, 8',
      },
    ],
    downPercent: 20,
    buttonLabel: b('Ask about this plot', 'এই প্লট নিয়ে জানুন'),
    note: b(
      'Price list of July 2026. The monthly amount is an estimate, and the company can change prices.',
      'জুলাই ২০২৬-এর মূল্যতালিকা। মাসিক কিস্তি আনুমানিক, কোম্পানি দাম পরিবর্তন করতে পারে।',
    ),
  },
  {
    blockType: 'geRoad',
    heading: b('Zero Point to\nyour plot, *25 minutes.*', 'জিরো পয়েন্ট থেকে\nপ্লটে *২৫ মিনিট।*'),
    text: b(
      'The expressway passes the main gate. Dhaka is on one side, the Padma Bridge on the other.',
      'প্রধান ফটকের সামনেই এক্সপ্রেসওয়ে। এক দিকে ঢাকা, অন্য দিকে পদ্মা সেতু।',
    ),
    image: photo.highway,
    from: b('Dhaka Zero Point', 'ঢাকা জিরো পয়েন্ট'),
    fromKm: 22,
    project: b('Pushpo Eco City', 'পুষ্প ইকো সিটি'),
    toKm: 13,
    to: b('Padma Bridge', 'পদ্মা সেতু'),
    question: b('Where do you start from?', 'কোথা থেকে আসবেন?'),
    stops: [
      { place: b('Zero Point, Motijheel', 'জিরো পয়েন্ট, মতিঝিল'), minutes: 25 },
      { place: b('Farmgate', 'ফার্মগেট'), minutes: 40 },
      { place: b('Malibagh', 'মালিবাগ'), minutes: 30 },
      { place: b('Babubazar Bridge', 'বাবুবাজার ব্রিজ'), minutes: 15 },
      { place: b('Burigonga Bridge', 'বুড়িগঙ্গা ব্রিজ'), minutes: 15 },
    ],
  },
  {
    blockType: 'geScenes',
    look: 'panels',
    heading: b('Four zones for\n*four ways to live.*', '*চার রকম জীবনের*\nজন্য চারটি জোন।'),
    text: b(
      'Each kind of home has its own part of the city. The pictures show ideas, not finished homes.',
      'প্রতি ধরনের বাড়ির জন্য শহরে আলাদা জায়গা। ছবিগুলো ধারণা, তৈরি বাড়ি নয়।',
    ),
    items: [
      {
        title: b('Duplex zone', 'ডুপ্লেক্স জোন'),
        text: b(
          'A lake all around and a helipad. The company builds these homes and hands them over ready.',
          'চারপাশে লেক, আছে হেলিপ্যাড। কোম্পানি বাড়ি বানিয়ে প্রস্তুত অবস্থায় হস্তান্তর করবে।',
        ),
        image: photo.duplex,
      },
      {
        title: b('Triplex zone', 'ট্রিপ্লেক্স জোন'),
        text: b(
          'Three floors for one family, on wide, quiet residential roads.',
          'চওড়া, নিরিবিলি আবাসিক রাস্তায় এক পরিবারের জন্য তিনতলা বাড়ি।',
        ),
        image: photo.triplex,
      },
      {
        title: b('Villa zone', 'ভিলা জোন'),
        text: b(
          'Private homes with room for a garden, close to the water and the trees.',
          'বাগান করার জায়গাসহ নিজস্ব বাড়ি, পানি আর গাছের কাছে।',
        ),
        image: photo.villa,
      },
      {
        title: b('Condominium zone', 'কন্ডোমিনিয়াম জোন'),
        text: b(
          'Apartment buildings in Sector 1, near the shops, the hospital and the highway.',
          'সেক্টর ১-এ অ্যাপার্টমেন্ট ভবন, দোকান, হাসপাতাল আর মহাসড়কের কাছে।',
        ),
        image: photo.condominium,
      },
    ],
  },
  {
    blockType: 'geScenes',
    look: 'nature',
    image: photo.lake,
    heading: b('A lake to *walk around*\nafter work.', 'কাজ শেষে\n*লেকের পাড়ে হাঁটা।*'),
    text: b(
      'Water and trees are part of the master plan, not what is left over between the plots.',
      'পানি আর গাছ মাস্টারপ্ল্যানেরই অংশ, প্লটের ফাঁকে পড়ে থাকা জায়গা নয়।',
    ),
    items: [
      {
        title: b('150 bigha', '১৫০ বিঘা'),
        text: b('of lakes inside and around the city', 'লেক, শহরের ভেতরে ও চারপাশে'),
      },
      {
        title: b('32 bigha', '৩২ বিঘা'),
        text: b('of natural forest', 'প্রাকৃতিক বন'),
      },
      {
        title: b('3 km', '৩ কিমি'),
        text: b('of curved lake with walkways on both sides', 'আঁকাবাঁকা লেক, দুই পাশে হাঁটার পথ'),
      },
    ],
  },
  {
    blockType: 'geScenes',
    look: 'lists',
    heading: b('Daily life,\n*close to home.*', 'রোজকার সবকিছু\n*বাড়ির কাছেই।*'),
    text: b(
      'These places are in the plan of Pushpo Eco City.',
      'পুষ্প ইকো সিটির পরিকল্পনায় এই জায়গাগুলো আছে।',
    ),
    items: [
      {
        title: b('Learning', 'শিক্ষা'),
        text: b(
          'Bangla medium schools\nEnglish medium schools\nColleges\nUniversity\nCultural centre',
          'বাংলা মাধ্যম স্কুল\nইংরেজি মাধ্যম স্কুল\nকলেজ\nবিশ্ববিদ্যালয়\nসাংস্কৃতিক কেন্দ্র',
        ),
      },
      {
        title: b('Health and safety', 'স্বাস্থ্য ও নিরাপত্তা'),
        text: b(
          'Medical college and hospital\nPolice station\nFire station\n24/7 security\nCCTV',
          'মেডিকেল কলেজ ও হাসপাতাল\nপুলিশ স্টেশন\nফায়ার স্টেশন\n২৪ ঘণ্টা নিরাপত্তা\nসিসিটিভি',
        ),
      },
      {
        title: b('Free time', 'অবসর'),
        text: b(
          'Children’s park\nAmusement park\nStadium\n5D cinema\nShopping malls',
          'শিশুপার্ক\nঅ্যামিউজমেন্ট পার্ক\nস্টেডিয়াম\n৫ডি সিনেমা\nশপিং মল',
        ),
      },
      {
        title: b('Services', 'সেবা'),
        text: b(
          'Own power plant\nWater treatment\nWaste management and biogas\nBanks\nMosques, temples, graveyard',
          'নিজস্ব বিদ্যুৎকেন্দ্র\nপানি শোধনাগার\nবর্জ্য ব্যবস্থাপনা ও বায়োগ্যাস\nব্যাংক\nমসজিদ, মন্দির, কবরস্থান',
        ),
      },
    ],
  },
  {
    blockType: 'geScenes',
    look: 'wall',
    heading: b('This is the site *today.*', 'সাইটটি *এখন* যেমন।'),
    text: b(
      'Real photos from Sreenagar. Come and compare them with what you see there.',
      'শ্রীনগরের আসল ছবি। এসে নিজের চোখে মিলিয়ে দেখুন।',
    ),
    items: [
      { title: b('The main gate', 'প্রধান ফটক'), image: photo['site-gate'] },
      { title: b('The entry road', 'প্রবেশপথ'), image: photo['entry-road'] },
      { title: b('The garden', 'বাগান'), image: photo['garden-gate'] },
      { title: b('The way to the café', 'ক্যাফেতে যাওয়ার পথ'), image: photo.terrace },
      { title: b('Road and site office', 'সড়ক ও সাইট অফিস'), image: photo['site-road'] },
    ],
  },
  {
    blockType: 'geScenes',
    look: 'papers',
    heading: b('Check the *papers*\nbefore you pay.', 'টাকা দেওয়ার আগে\n*কাগজ দেখুন।*'),
    text: b(
      'Ask for a copy of any of these at the head office, and have your own lawyer read them.',
      'প্রধান কার্যালয় থেকে যেকোনোটির কপি চেয়ে নিন, নিজের আইনজীবীকে দেখান।',
    ),
    items: [
      {
        title: b('National Housing Authority', 'জাতীয় গৃহায়ন কর্তৃপক্ষ'),
        text: b('Registration no. 62', 'নিবন্ধন নম্বর ৬২'),
      },
      {
        title: b('Bangladesh Land Developers Association', 'বাংলাদেশ ল্যান্ড ডেভেলপার্স অ্যাসোসিয়েশন'),
        text: b('Registration no. 241', 'নিবন্ধন নম্বর ২৪১'),
      },
      {
        title: b('Union Parishad', 'ইউনিয়ন পরিষদ'),
        text: b('Clearance received', 'ছাড়পত্র পাওয়া গেছে'),
      },
      {
        title: b('More than 100 deeds', '১০০-এর বেশি দলিল'),
        text: b('Sub-kabala registrations already completed', 'সাব-কবলা রেজিস্ট্রি এরই মধ্যে সম্পন্ন'),
      },
    ],
  },
  {
    blockType: 'geTestimonials',
    items: [
      {
        quote: b(
          'The process was smooth, documents were clear, and the team was helpful and professional. The location is excellent, and I feel confident about my investment.',
          'পুরো প্রক্রিয়া সহজ ছিল, কাগজপত্র ছিল পরিষ্কার, আর টিম ছিল আন্তরিক ও পেশাদার। লোকেশন চমৎকার, আমার বিনিয়োগ নিয়ে আমি নিশ্চিন্ত।',
        ),
        name: b('Md Oliullah', 'মো. অলিউল্লাহ'),
        meta: b('Client', 'গ্রাহক'),
      },
      {
        quote: b(
          'Investing in a plot at Pushpodhara Properties is a step toward a secure and peaceful future.',
          'পুষ্পধারা প্রপার্টিজে প্লট নেওয়া মানে নিরাপদ ও শান্তির ভবিষ্যতের দিকে এক ধাপ।',
        ),
        name: b('Sumon', 'সুমন'),
        meta: b('Client', 'গ্রাহক'),
      },
    ],
  },
  {
    blockType: 'geAccordion',
    heading: b('Questions buyers *ask us*', 'ক্রেতারা *যা জানতে চান*'),
    openFirst: true,
    items: [
      {
        title: b('Where is Pushpo Eco City?', 'পুষ্প ইকো সিটি কোথায়?'),
        text: b(
          'At Sreenagar, Munshiganj, beside the 300-ft Dhaka–Mawa Highway. It is about 22 km from Dhaka Zero Point and 13 km from the Padma Bridge.',
          'মুন্সিগঞ্জের শ্রীনগরে, ৩০০ ফুট ঢাকা–মাওয়া মহাসড়কের পাশে। ঢাকা জিরো পয়েন্ট থেকে প্রায় ২২ কিমি, পদ্মা সেতু থেকে ১৩ কিমি।',
        ),
      },
      {
        title: b('Which plot sizes can I buy?', 'কী কী মাপের প্লট আছে?'),
        text: b(
          'Residential and commercial plots of 3, 4, 5, 6 and 10 katha and 1 bigha. One katha is 720 square feet or 1.65 decimal. 20 katha make 1 bigha.',
          '৩, ৪, ৫, ৬ ও ১০ কাঠা এবং ১ বিঘার আবাসিক ও বাণিজ্যিক প্লট। এক কাঠা মানে ৭২০ বর্গফুট বা ১.৬৫ শতাংশ। ২০ কাঠায় ১ বিঘা।',
        ),
      },
      {
        title: b('How much do I pay first?', 'শুরুতে কত দিতে হবে?'),
        text: b(
          'Booking and down payment together are 20% of the price. The rest is paid in monthly installments: 3 or 5 years in Sector 1, 4 or 6 years in Sector 2, and 6 or 8 years in Sector 3.',
          'বুকিং ও ডাউন পেমেন্ট মিলিয়ে দামের ২০%। বাকিটা মাসিক কিস্তিতে: সেক্টর ১-এ ৩ বা ৫ বছর, সেক্টর ২-এ ৪ বা ৬ বছর, সেক্টর ৩-এ ৬ বা ৮ বছর।',
        ),
      },
      {
        title: b('When will I get my plot?', 'প্লট কবে বুঝে পাব?'),
        text: b(
          'Sector 1 is developed. Handover of plots is planned from 2027–28. Ask for the date of your block before you book.',
          'সেক্টর ১ প্রস্তুত। ২০২৭–২৮ থেকে প্লট হস্তান্তরের পরিকল্পনা। বুকিংয়ের আগে আপনার ব্লকের তারিখ জেনে নিন।',
        ),
      },
      {
        title: b('Who pays for filling the land?', 'মাটি ভরাটের খরচ কার?'),
        text: b(
          'The company pays for it. The work is going on now.',
          'খরচ কোম্পানির। কাজ এখন চলছে।',
        ),
      },
      {
        title: b('How wide are the roads?', 'রাস্তা কত চওড়া?'),
        text: b(
          'The roads inside the city are 30, 40, 60, 80 and 100 feet wide.',
          'শহরের ভেতরের রাস্তা ৩০, ৪০, ৬০, ৮০ ও ১০০ ফুট চওড়া।',
        ),
      },
      {
        title: b('Can I see the site before booking?', 'বুকিংয়ের আগে সাইট দেখা যাবে?'),
        text: b(
          'Yes. There is a site office. Choose a day in the form below and we will call you.',
          'হ্যাঁ, সাইটে অফিস আছে। নিচের ফর্মে দিন বেছে নিন, আমরা ফোন করব।',
        ),
      },
    ],
  },
  {
    blockType: 'geVisitForm',
    form,
    anchor: 'visit',
    heading: b('Come and stand\non *your plot.*', 'এসে দাঁড়ান\n*নিজের প্লটে।*'),
    phoneLabel: b('Call the head office', 'প্রধান কার্যালয়ে ফোন করুন'),
    phone: '+880 2-48815135',
    points: [
      {
        title: b('Head office', 'প্রধান কার্যালয়'),
        text: b(
          'Lotus Kamal Tower-2 (Level 7), 59 & 61 Gulshan South Avenue, Gulshan-1, Dhaka 1212',
          'লোটাস কামাল টাওয়ার-২ (লেভেল ৭), ৫৯ ও ৬১ গুলশান সাউথ অ্যাভিনিউ, গুলশান-১, ঢাকা ১২১২',
        ),
      },
      {
        title: b('Corporate office', 'কর্পোরেট অফিস'),
        text: b(
          'Senakalyan Bhaban, Suite 1805 (A & C), 195 Motijheel, Dhaka',
          'সেনাকল্যাণ ভবন, স্যুট ১৮০৫ (এ ও সি), ১৯৫ মতিঝিল, ঢাকা',
        ),
      },
      {
        title: b('Sales office', 'বিক্রয় কার্যালয়'),
        text: b(
          'Hosaf Shopping Complex, 6/9 Outer Circular Road, Malibagh Moor, Dhaka 1217',
          'হোসাফ শপিং কমপ্লেক্স, ৬/৯ আউটার সার্কুলার রোড, মালিবাগ মোড়, ঢাকা ১২১৭',
        ),
      },
    ],
    submitLabel: b('Ask for a visit', 'সাইট দেখতে চাই'),
    successTitle: b('Thank you, {name}.', 'ধন্যবাদ, {name}।'),
    successText: b('We will call you to fix the time.', 'সময় ঠিক করতে আমরা আপনাকে ফোন করব।'),
  },
]

const META = {
  title: b(
    'Pushpo Eco City plots on Dhaka–Mawa Highway | Pushpodhara',
    'পুষ্প ইকো সিটি: ঢাকা–মাওয়া মহাসড়কে প্লট | পুষ্পধারা',
  ),
  description: b(
    'Residential and commercial plots of 3 to 20 katha in Sreenagar, Munshiganj. 22 km from Dhaka Zero Point, 20% to book, installments up to 8 years.',
    'মুন্সিগঞ্জের শ্রীনগরে ৩ থেকে ২০ কাঠার আবাসিক ও বাণিজ্যিক প্লট। জিরো পয়েন্ট থেকে ২২ কিমি, ২০% দিয়ে বুকিং, ৮ বছর পর্যন্ত কিস্তি।',
  ),
}

const run = async () => {
  const payload = await getPayload({ config })
  const pages = await payload.find({
    collection: 'pages',
    where: { homeDesign: { equals: 'city' } },
    depth: 0,
    limit: 1,
    draft: true,
  })
  const old = pages.docs[0]
  if (old) {
    if (publish && old._status !== 'published') {
      await payload.update({
        collection: 'pages',
        id: old.id,
        context: { ...context },
        data: { _status: 'published' },
      })
      console.log(`/${old.slug} was a draft, now it is published.`)
    } else console.log(`The page is already there (/${old.slug}), nothing changed.`)
    process.exit(0)
  }
  const forms = await payload.find({
    collection: 'forms',
    where: { title: { equals: 'Site visit request' } },
    limit: 1,
    depth: 0,
  })
  if (!forms.docs[0]) throw new Error('The form "Site visit request" was not found.')

  const photos = {} as Photos
  for (const [file, alt] of Object.entries(PHOTOS) as [keyof Photos, Both][]) {
    const found = await payload.find({
      collection: 'media',
      where: { alt: { equals: alt.en } },
      limit: 1,
      depth: 0,
    })
    if (found.docs[0]) {
      photos[file] = found.docs[0].id
      continue
    }
    const made = await payload.create({
      collection: 'media',
      data: { alt: alt.en },
      filePath: path.resolve('scripts/home-city-pictures', `${file}.jpg`),
      context: { ...context },
    })
    await uploaded([made.filename, ...Object.values(made.sizes || {}).map((s) => s?.filename)])
    photos[file] = made.id
    console.log(`Photo added: ${alt.en}`)
  }

  const blocks = layout(photos, forms.docs[0].id)
  const _status = publish ? ('published' as const) : ('draft' as const)
  const page = await payload.create({
    collection: 'pages',
    context: { ...context },
    draft: !publish,
    data: {
      title: 'Home 3',
      slug: 'home-3',
      hero: { type: 'none' },
      homeDesign: 'city',
      layout: say(blocks, 'en') as Page['layout'],
      meta: say(META, 'en') as Page['meta'],
      _status,
    },
  })
  const made = await payload.findByID({ collection: 'pages', id: page.id, depth: 0, draft: true })
  await payload.update({
    collection: 'pages',
    id: page.id,
    context: { ...context },
    draft: !publish,
    locale: 'bn',
    data: {
      title: 'হোম ৩',
      layout: withIds(say(blocks, 'bn'), made.layout) as Page['layout'],
      meta: say(META, 'bn') as Page['meta'],
      _status,
    },
  })
  console.log(`Home 3 is saved as a ${publish ? 'published page' : 'draft'}: /home-3`)
  process.exit(0)
}

run().catch((e) => {
  console.error(e)
  process.exit(1)
})
