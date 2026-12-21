/**
 * Pushpodhara: demo Home page (slug "home" = the website's "/") made of the reusable page
 * blocks, plus the "Site visit request" form. Text from the approved land home design
 * (project-sources/land-pushpodhara-home in the GCL folder).
 */
import { DEMO_TOUR_LAND, img, l } from './seed-data'

type Ids = { greenValley: number; lakeView: number; riverside: number }

export const VISIT_FORM_TITLE = 'Site visit request'

/** Enquiry form of the home page ("Book a site visit"): staff call the visitor back. */
export const visitForm = {
  title: VISIT_FORM_TITLE,
  submitButtonLabel: 'Confirm my visit',
  confirmation: 'Thank you — we will call you within 2 hours to confirm.',
  fields: [
    { blockType: 'text', name: 'name', label: 'Full name', required: true, width: 50 },
    { blockType: 'text', name: 'phone', label: 'Phone', required: true, width: 50 },
    { blockType: 'email', name: 'email', label: 'Email (optional)', required: false, width: 50 },
    { blockType: 'text', name: 'property', label: 'Project', required: false, width: 50 },
    {
      blockType: 'select',
      name: 'visitType',
      label: 'Visit type',
      required: false,
      width: 100,
      options: [
        { label: 'Site visit (Free pickup in Dhaka)', value: 'Site visit' },
        { label: 'Video tour (Live on WhatsApp)', value: 'Video tour' },
      ],
    },
    { blockType: 'text', name: 'date', label: 'Date', required: false, width: 100 },
    {
      blockType: 'select',
      name: 'time',
      label: 'Time',
      required: false,
      width: 100,
      options: ['10:00 am', '11:30 am', '2:00 pm', '3:30 pm', '5:00 pm'].map((t) => ({
        label: t,
        value: t,
      })),
    },
    {
      blockType: 'checkbox',
      name: 'consent',
      label: 'I agree to be contacted by Pushpodhara Properties about this visit by phone or WhatsApp.',
      required: true,
      defaultValue: false,
      width: 100,
    },
  ],
}

const pairs = (rows: string[][]) =>
  rows.map(([t, tb, x, xb]) => ({ title: l(t, tb), text: l(x, xb) }))

export const homePage = (ids: Ids, _visitFormId: number | null) => ({
  title: 'Home',
  slug: 'home',
  hero: { type: 'none' },
  meta: {
    title: 'Pushpodhara Properties — স্বপ্ন সত্যি হবেই | Land & plots around Dhaka',
    description:
      'Pushpodhara Properties Ltd.: ready plots and planned land projects at Purbachal, Keraniganj and Savar — paved roads, clean papers and up to 48 months of installments.',
  },
  // Pushpodhara: same order as the approved land home design
  layout: [
    {
      blockType: 'geHomeHero',
      image: img('aerial'),
      eyebrow: l('Land & plots around Dhaka · since 2010', 'ঢাকার আশপাশে জমি ও প্লট · ২০১০ থেকে'),
      heading: l('A plot of *your own* land.', '*নিজের* এক টুকরো জমি।'),
      tagline: l('স্বপ্ন সত্যি হবেই…', 'স্বপ্ন সত্যি হবেই…'),
      text: l(
        'Ready plots in planned projects at Purbachal, Keraniganj and Savar — with paved roads, clean papers and easy installments. Build your home when you are ready.',
        'পূর্বাচল, কেরানীগঞ্জ ও সাভারের পরিকল্পিত প্রকল্পে রেডি প্লট — পাকা রাস্তা, পরিষ্কার কাগজ আর সহজ কিস্তি। প্রস্তুত হলেই বাড়ি বানান।',
      ),
      buttons: [
        {
          label: l('See our land projects', 'আমাদের ভূমি প্রকল্প দেখুন'),
          url: '/projects',
          style: 'gold',
        },
        {
          label: l('Start the site tour', 'সাইট ট্যুর শুরু করুন'),
          url: '#site-tour',
          style: 'outline',
        },
      ],
      showSearch: false, // owner: search hidden on the home page for now
      locations: [
        ['Purbachal', 'পূর্বাচল'],
        ['Keraniganj', 'কেরানীগঞ্জ'],
        ['Savar', 'সাভার'],
      ].map(([en, bn]) => ({ label: l(en, bn) })),
      budgets: (
        [
          ['Up to ৳30 Lakh', '৳৩০ লাখ পর্যন্ত', 3_000_000],
          ['Up to ৳50 Lakh', '৳৫০ লাখ পর্যন্ত', 5_000_000],
          ['Up to ৳1 Crore', '৳১ কোটি পর্যন্ত', 10_000_000],
        ] as [string, string, number][]
      ).map(([en, bn, max]) => ({ label: l(en, bn), max })),
      searchLabel: l('Search', 'খুঁজুন'),
      featured: ids.greenValley,
      featuredLabel: l('Now selling', 'এখন বিক্রি চলছে'),
      featuredNote: l(
        'Purbachal side, Rupganj · 40 ft main road',
        'পূর্বাচল সংলগ্ন, রূপগঞ্জ · ৪০ ফুট প্রধান সড়ক',
      ),
    },
    {
      blockType: 'geStats',
      style: 'dark',
      items: [
        ['15', '১৫', '', 'Years selling land', 'বছর ধরে জমি বিক্রি'],
        ['6', '৬', '', 'Land projects', 'ভূমি প্রকল্প'],
        ['1,800', '১,৮০০', '+', 'Families own a plot', 'পরিবারের নিজের প্লট'],
        ['420', '৪২০', '', 'Bigha of planned land', 'বিঘা পরিকল্পিত জমি'],
        ['100', '১০০', '%', 'Mutation done before registry', 'রেজিস্ট্রির আগেই নামজারি'],
      ].map(([v, vb, s, t, tb]) => ({ value: l(v, vb), suffix: l(s, s), label: l(t, tb) })),
    },
    {
      blockType: 'geProjects',
      eyebrow: l('Our land projects', 'আমাদের ভূমি প্রকল্প'),
      heading: l('Three places to plant your *dream.*', 'আপনার *স্বপ্ন* বোনার তিনটি জায়গা।'),
      link: { label: l('See all projects', 'সব প্রকল্প দেখুন'), url: '/projects' },
      properties: [ids.greenValley, ids.lakeView, ids.riverside], // the three main projects
      count: 6,
      showTypeFilter: false,
    },
    {
      blockType: 'geEmi',
      mode: 'installment',
      eyebrow: l('Installment plan', 'কিস্তির পরিকল্পনা'),
      heading: l('Know your *monthly* number first.', 'আগেই জেনে নিন *মাসিক* কিস্তি।'),
      text: l(
        'Pick your plot size and how long you want to pay. See the booking money and the monthly installment — before you call anyone.',
        'প্লটের মাপ আর কত মাসে পরিশোধ করবেন তা বেছে নিন। বুকিং মানি ও মাসিক কিস্তি দেখুন — কাউকে ফোন করার আগেই।',
      ),
      points: [
        ['10% booking money, 20% down payment', '১০% বুকিং মানি, ২০% ডাউন পেমেন্ট'],
        ['Up to 48 months, no interest from us', '৪৮ মাস পর্যন্ত, আমাদের কোনো সুদ নেই'],
        ['Registry the month you finish paying', 'পরিশোধ শেষের মাসেই রেজিস্ট্রি'],
        ['Fixed price per katha, written in the deed', 'কাঠাপ্রতি নির্দিষ্ট দাম, দলিলে লেখা'],
      ].map(([en, bn]) => ({ text: l(en, bn) })),
      perKatha: 950_000,
      katha: 5,
      months: 48,
      bookingPercent: 10,
      minKatha: 3,
      maxKatha: 20,
      price: 4_750_000,
      down: 20,
      years: 10,
      rate: 10,
      note: l(
        'Indicative only — Green Valley price per katha. Your price sheet has the exact plot price.',
        'শুধু ধারণার জন্য — গ্রিন ভ্যালির কাঠাপ্রতি দাম। প্রাইস শিটে প্লটের সঠিক দাম থাকে।',
      ),
      link: {
        label: l('Send me a price sheet', 'আমাকে প্রাইস শিট পাঠান'),
        url: '/contact',
      },
    },
    {
      blockType: 'geFlatSizes',
      eyebrow: l('Plot sizes', 'প্লটের মাপ'),
      heading: l('Choose the size of your *dream.*', 'বেছে নিন আপনার *স্বপ্নের* মাপ।'),
      text: l(
        'From a first family house to a corner plot for a duplex with a garden. Every plot faces a paved road and has its boundary marked.',
        'প্রথম পারিবারিক বাড়ি থেকে বাগানসহ ডুপ্লেক্সের কর্নার প্লট। প্রতিটি প্লটের সামনে পাকা রাস্তা, সীমানা চিহ্নিত।',
      ),
      sizes: (
        [
          ['3', 'katha', 'কাঠা', 'First family house', 'প্রথম পারিবারিক বাড়ি', 'small', false,
            [['2,160', 'sqft land', 'বর্গফুট জমি'], ['25 ft', 'road', 'রাস্তা'], ['৳28L', 'from', 'থেকে']]],
          ['5', 'katha', 'কাঠা', 'Most chosen', 'সবচেয়ে পছন্দের', 'medium', true,
            [['3,600', 'sqft land', 'বর্গফুট জমি'], ['30 ft', 'road', 'রাস্তা'], ['৳47L', 'from', 'থেকে']]],
          ['10', 'katha', 'কাঠা', 'Duplex with a garden', 'বাগানসহ ডুপ্লেক্স', 'large', false,
            [['7,200', 'sqft land', 'বর্গফুট জমি'], ['40 ft', 'road', 'রাস্তা'], ['৳95L', 'from', 'থেকে']]],
          ['Corner', '5–10 katha', '৫–১০ কাঠা', 'Two roads · two sides open', 'দুই রাস্তা · দুই দিক খোলা', 'corner', false,
            [['2', 'roads', 'রাস্তা'], ['+10%', 'price', 'দাম'], ['12', 'left', 'বাকি']]],
        ] as [string, string, string, string, string, string, boolean, [string, string, string][]][]
      ).map(([size, unit, unitBn, tag, tagBn, plan, highlight, facts]) => ({
        size: size === 'Corner' ? l('Corner', 'কর্নার') : l(size, size.replace(/\d/g, (d) => '০১২৩৪৫৬৭৮৯'[Number(d)])),
        unit: l(unit, unitBn),
        tag: l(tag, tagBn),
        plan,
        highlight,
        facts: facts.map(([value, label, labelBn]) => ({ value: l(value, value), label: l(label, labelBn) })),
        url: '/projects/green-valley#plots',
      })),
      perks: [
        ['Boundary pillars on every plot', 'প্রতিটি প্লটে সীমানা খুঁটি'],
        ['Mosque, school & park plots kept', 'মসজিদ, স্কুল ও পার্কের প্লট রাখা'],
        ['Power & water line to the plot', 'প্লট পর্যন্ত বিদ্যুৎ ও পানির লাইন'],
        ['24-hour security at the gate', 'ফটকে ২৪ ঘণ্টা নিরাপত্তা'],
      ].map(([en, bn]) => ({ text: l(en, bn) })),
    },
    {
      blockType: 'geSteps',
      style: 'promise',
      background: 'white',
      image: img('family'),
      badgeValue: l('1,800+', '১,৮০০+'),
      badgeText: l('families with a plot in their name', 'পরিবারের নামে নিজের প্লট'),
      eyebrow: l('The Pushpodhara promise', 'পুষ্পধারার প্রতিশ্রুতি'),
      heading: l(
        'Four things you can check *before* you pay.',
        'টাকা দেওয়ার *আগেই* যে চারটি জিনিস যাচাই করবেন।',
      ),
      steps: pairs([
        [
          'Clean land papers',
          'পরিষ্কার জমির কাগজ',
          'Deed, khatian (CS, SA, RS, BS), mutation and DCR — shared with your lawyer before booking.',
          'দলিল, খতিয়ান (সিএস, এসএ, আরএস, বিএস), নামজারি ও ডিসিআর — বুকিংয়ের আগে আপনার আইনজীবীর কাছে।',
        ],
        [
          'Approved layout plan',
          'অনুমোদিত লে-আউট',
          'The approved master plan and your plot number are on every project page.',
          'অনুমোদিত মাস্টার প্ল্যান ও আপনার প্লট নম্বর প্রতিটি প্রকল্পের পাতায়।',
        ],
        [
          'Plot shown on the ground',
          'মাঠে প্লট দেখানো',
          'We take you to the land and show the exact boundary pillars of your plot.',
          'আমরা আপনাকে জমিতে নিয়ে গিয়ে আপনার প্লটের সীমানা খুঁটি দেখাই।',
        ],
        [
          'Registry on time',
          'সময়মতো রেজিস্ট্রি',
          'Deed registered in your name the month you finish paying — written in the agreement.',
          'পরিশোধ শেষের মাসেই আপনার নামে দলিল রেজিস্ট্রি — চুক্তিতে লেখা।',
        ],
      ]),
    },
    {
      blockType: 'geTracker',
      style: 'strip',
      eyebrow: l('Land development tracker', 'ভূমি উন্নয়নের আপডেট'),
      heading: l('Walk the *land* from home.', 'ঘরে বসেই *জমিতে* হাঁটুন।'),
      text: l(
        'Stand at the main gate, walk the 40 ft road and look at your plot from every side — then come and see it for real.',
        'প্রধান ফটকে দাঁড়ান, ৪০ ফুট রাস্তা ধরে হাঁটুন, প্লটটি সব দিক থেকে দেখুন — তারপর এসে নিজের চোখে দেখুন।',
      ),
      properties: [ids.lakeView], // the project under development
      tourEyebrow: l('360° site tour', '৩৬০° সাইট ট্যুর'),
      tourUrl: DEMO_TOUR_LAND, // owner: the same open-space tour for every project for now
      tourImage: img('aerial'),
      tourLabel: l('360° · Green Valley', '৩৬০° · গ্রিন ভ্যালি'),
      tourStops: [
        ['Main gate', 'প্রধান ফটক'],
        ['40 ft main road', '৪০ ফুট প্রধান সড়ক'],
        ['Lake side plots', 'লেকপাড়ের প্লট'],
        ['Drone view', 'ড্রোন ভিউ'],
      ].map(([en, bn]) => ({ label: l(en, bn) })),
      percentWord: l('ready', 'প্রস্তুত'),
      quote: l(
        'We booked from Dubai, saw the plot on the site tour and visited only once — to sign.',
        'দুবাই থেকে বুক করেছি, সাইট ট্যুরে প্লট দেখেছি, এসেছি শুধু একবার — সই করতে।',
      ),
      quoteBy: l('Rafiqul Islam · Green Valley plot owner', 'রফিকুল ইসলাম · গ্রিন ভ্যালির প্লট মালিক'),
    },
    {
      blockType: 'geCtaBand',
      style: 'banner',
      image: img('aerial'),
      eyebrow: l('Come and see it', 'এসে দেখে যান'),
      heading: l('Stand on your plot *this Friday.*', 'এই *শুক্রবার* নিজের প্লটে দাঁড়ান।'),
      text: l(
        'Pick a day, our car picks you up in Dhaka. See the land, the papers and the price list — no pressure, no payment.',
        'দিন বেছে নিন, ঢাকা থেকে আমাদের গাড়ি নিয়ে যাবে। জমি, কাগজ ও মূল্যতালিকা দেখুন — কোনো চাপ নেই, কোনো টাকা নেই।',
      ),
      links: [
        { label: l('Book a site visit', 'সাইট ভিজিট বুক করুন'), url: '/book-a-visit', style: 'gold' },
        {
          label: l('Call +880 1700-000000', 'কল করুন +৮৮০ ১৭০০-০০০০০০'),
          url: 'tel:+8801700000000',
          style: 'outline',
        },
      ],
    },
  ],
})
