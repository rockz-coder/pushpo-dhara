import { home, HOME_META } from './home'
import { b, type Both, type Kit, richBoth } from './tools'

/*
 * All pages of the website. Facts are from the company's own website pushpodhara.com, the brochure
 * with the price list of July 2026 and the Sector maps. Prices are only on the Home page (home.ts).
 */

type PageDef = {
  slug: string
  title: Both
  meta: { title: Both; description: Both }
  layout: (kit: Kit) => object[]
}

export const PHONE = '+880 2-48815135'
export const OFFICES = {
  head: b(
    'Lotus Kamal Tower-2 (Level 7), 59 & 61 Gulshan South Avenue, Gulshan-1, Dhaka 1212',
    'লোটাস কামাল টাওয়ার-২ (লেভেল ৭), ৫৯ ও ৬১ গুলশান সাউথ অ্যাভিনিউ, গুলশান-১, ঢাকা ১২১২',
  ),
  corporate: b(
    'Senakalyan Bhaban, Suite 1805 (A & C), 195 Motijheel, Dhaka 1000',
    'সেনাকল্যাণ ভবন, স্যুট ১৮০৫ (এ ও সি), ১৯৫ মতিঝিল, ঢাকা ১০০০',
  ),
  sales: b(
    'Hosaf Shopping Complex (4th floor), 6/9 Outer Circular Road, Malibagh Moor, Dhaka 1217',
    'হোসাফ শপিং কমপ্লেক্স (৪র্থ তলা), ৬/৯ আউটার সার্কুলার রোড, মালিবাগ মোড়, ঢাকা ১২১৭',
  ),
}

/** The red form with the offices, on many pages. */
export const visitForm = (form: number) => (heading: Both) => ({
  blockType: 'geVisitForm',
  form,
  anchor: 'visit',
  heading,
  phoneLabel: b('Call the head office', 'প্রধান কার্যালয়ে ফোন করুন'),
  phone: PHONE,
  points: [
    { title: b('Head office', 'প্রধান কার্যালয়'), text: OFFICES.head },
    { title: b('Corporate office', 'কর্পোরেট অফিস'), text: OFFICES.corporate },
    { title: b('Sales office', 'বিক্রয় কার্যালয়'), text: OFFICES.sales },
  ],
  submitLabel: b('Ask for a visit', 'সাইট দেখতে চাই'),
  successTitle: b('Thank you, {name}.', 'ধন্যবাদ, {name}।'),
  successText: b('We will call you to fix the time.', 'সময় ঠিক করতে আমরা আপনাকে ফোন করব।'),
})

const band = (heading: Both, text: Both, image?: number) => ({
  blockType: 'geCtaBand',
  style: 'banner',
  image,
  heading,
  text,
  links: [
    { label: b('Book a site visit', 'সাইট ভিজিট বুক করুন'), url: '/contact#visit', style: 'solid' },
    { label: b('Plots and prices', 'প্লট ও দাম'), url: '/plots-and-prices', style: 'outline' },
  ],
})

const PAPERS = [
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
]

/* ---------------- a sector ---------------- */
const sector = (
  n: 1 | 2 | 3,
  x: {
    lead: Both
    showHeading: Both
    showText: Both
    chooseHeading: Both
    answers: { title: Both; text: Both }[]
    meta: PageDef['meta']
  },
): PageDef => ({
  slug: `pushpo-eco-city-sector-${n}`,
  title: b(`Pushpo Eco City Sector ${n}`, `পুষ্প ইকো সিটি সেক্টর ${'০১২৩'[n]}`),
  meta: x.meta,
  layout: ({ photo, visit }) => [
    {
      blockType: 'geSectorStage',
      sector: String(n),
      heading: b(`Pushpo Eco City\n*Sector ${n}*`, `পুষ্প ইকো সিটি\n*সেক্টর ${'০১২৩'[n]}*`),
      text: x.lead,
      buttons: [
        { label: b('Choose a plot', 'প্লট বাছুন'), url: '#plots', style: 'solid' },
        { label: b('See the map', 'ম্যাপ দেখুন'), url: '#map', style: 'outline' },
      ],
    },
    {
      blockType: 'gePriceList',
      look: 'pictures',
      sector: String(n),
      heading: x.showHeading,
      text: x.showText,
    },
    {
      blockType: 'gePriceList',
      look: 'chooser',
      sector: String(n),
      heading: x.chooseHeading,
    },
    {
      blockType: 'geScenes',
      look: 'files',
      heading: b(`Every block and road\n*on the map*`, `ম্যাপে প্রতিটি\n*ব্লক আর রাস্তা*`),
      text: b(
        'Open the map and come closer to read the blocks, the plot sizes and the road widths.',
        'ম্যাপ খুলে কাছে গিয়ে ব্লক, প্লটের মাপ আর রাস্তার প্রস্থ দেখে নিন।',
      ),
      items: [
        {
          title: b(`Map of Sector ${n}`, `সেক্টর ${'০১২৩'[n]}-এর ম্যাপ`),
          image: photo[`map-${n}`],
        },
        {
          title: b('Master plan of the city', 'পুরো শহরের মাস্টারপ্ল্যান'),
          image: photo['master-plan'],
        },
      ],
    },
    {
      blockType: 'geAccordion',
      heading: b(`Good to know about\n*Sector ${n}*`, `*সেক্টর ${'০১২৩'[n]}* নিয়ে\nজেনে রাখুন`),
      openFirst: true,
      items: x.answers,
    },
    visit(b(`See Sector ${n}\n*for yourself*`, `নিজের চোখে দেখুন\n*সেক্টর ${'০১২৩'[n]}*`)),
  ],
})

const HANDOVER = {
  title: b('When will plots be handed over?', 'প্লট কবে হস্তান্তর হবে?'),
  text: b(
    'Handover of plots is planned from 2027–28. Ask for the date of your block before you book.',
    '২০২৭–২৮ থেকে প্লট হস্তান্তরের পরিকল্পনা। বুকিংয়ের আগে আপনার ব্লকের তারিখ জেনে নিন।',
  ),
}
const FILLING = {
  title: b('Who pays for filling the land?', 'মাটি ভরাটের খরচ কার?'),
  text: b('The company pays for it. The work is going on now.', 'খরচ কোম্পানির। কাজ এখন চলছে।'),
}

/* ---------------- people ---------------- */
const PEOPLE: [string, Both, Both, Both][] = [
  [
    'moniruzzaman',
    b('Muhammad Moniruzzaman', 'মুহাম্মদ মনিরুজ্জামান'),
    b('Acting Chairman', 'ভারপ্রাপ্ত চেয়ারম্যান'),
    b(
      'Gives strategic leadership and guides the vision and future direction of the company, with a focus on transparency, professional standards and lasting relationships with customers.',
      'কোম্পানির লক্ষ্য ও ভবিষ্যতের পথ নির্ধারণে নেতৃত্ব দেন। গুরুত্ব দেন স্বচ্ছতা, পেশাদারিত্ব আর গ্রাহকের সঙ্গে দীর্ঘস্থায়ী সম্পর্কে।',
    ),
  ],
  [
    'alinur',
    b('Syed Alinur Islam', 'সৈয়দ আলীনূর ইসলাম'),
    b('Managing Director', 'ব্যবস্থাপনা পরিচালক'),
    b(
      'Leads the business of the company and oversees its overall development, so that every project reflects its values of quality, innovation, transparency and integrity.',
      'কোম্পানির ব্যবসা পরিচালনা ও সার্বিক উন্নয়নের দায়িত্বে আছেন, যাতে প্রতিটি প্রকল্পে মান, উদ্ভাবন, স্বচ্ছতা ও সততা বজায় থাকে।',
    ),
  ],
  [
    'moyenuddin',
    b('Md. Moyenuddin Khan', 'মো. ময়েনউদ্দিন খান'),
    b('Director, Finance', 'পরিচালক, অর্থ'),
    b(
      'Oversees financial operations, budgeting and the management of resources, and keeps the finances of the company accountable and stable.',
      'আর্থিক কার্যক্রম, বাজেট ও সম্পদ ব্যবস্থাপনা দেখেন। কোম্পানির অর্থব্যবস্থায় জবাবদিহি ও স্থিতি বজায় রাখেন।',
    ),
  ],
  [
    'hasebul',
    b('Md. Hasebul Haque', 'মো. হাসেবুল হক'),
    b('Director, Sales & Marketing', 'পরিচালক, বিক্রয় ও বিপণন'),
    b(
      'Leads sales, marketing and business development, with a focus on relationships with customers.',
      'বিক্রয়, বিপণন ও ব্যবসা উন্নয়নে নেতৃত্ব দেন। গ্রাহকের সঙ্গে সম্পর্ককে সবচেয়ে গুরুত্ব দেন।',
    ),
  ],
  [
    'enamul',
    b('Md. Enamul Haque', 'মো. এনামুল হক'),
    b('Director', 'পরিচালক'),
    b(
      'Contributes to the strategic direction, the development of the organisation and its daily operations.',
      'কোম্পানির কৌশল, সাংগঠনিক উন্নয়ন ও দৈনন্দিন কার্যক্রমে অবদান রাখেন।',
    ),
  ],
  [
    'julfiker',
    b('Mohammad Julfiker Ali', 'মোহাম্মদ জুলফিকার আলী'),
    b('Director, IT', 'পরিচালক, আইটি'),
    b(
      'Oversees the technology of the company: secure IT systems, internal software and ERP, digital platforms and the support team.',
      'কোম্পানির প্রযুক্তির দায়িত্বে আছেন: নিরাপদ আইটি ব্যবস্থা, নিজস্ব সফটওয়্যার ও ইআরপি, ডিজিটাল প্ল্যাটফর্ম আর সাপোর্ট টিম।',
    ),
  ],
  [
    'atikur',
    b('Mohammad Atikur Rahman', 'মোহাম্মদ আতিকুর রহমান'),
    b('Director, Welfare & Happiness', 'পরিচালক, কল্যাণ ও সন্তুষ্টি'),
    b(
      'Leads programmes for the health, safety and well-being of employees and for a positive place to work.',
      'কর্মীদের স্বাস্থ্য, নিরাপত্তা ও কল্যাণের কর্মসূচি পরিচালনা করেন, গড়ে তোলেন ইতিবাচক কর্মপরিবেশ।',
    ),
  ],
  [
    'tushar',
    b('Engr. Tushar Dewan', 'ইঞ্জি. তুষার দেওয়ান'),
    b('Director, Project Development', 'পরিচালক, প্রকল্প উন্নয়ন'),
    b(
      'Leads the planning, development and execution of the projects, together with architects, engineers and technical professionals.',
      'স্থপতি, প্রকৌশলী ও কারিগরি পেশাজীবীদের সঙ্গে প্রকল্পের পরিকল্পনা, উন্নয়ন ও বাস্তবায়নে নেতৃত্ব দেন।',
    ),
  ],
  [
    'reza',
    b('Mohammad Ali Reza', 'মোহাম্মদ আলী রেজা'),
    b('Director, Research & Development', 'পরিচালক, গবেষণা ও উন্নয়ন'),
    b(
      'Leads research into new ideas, technologies and processes that make the projects better, together with the design and engineering teams.',
      'নকশা ও প্রকৌশল দলের সঙ্গে নতুন ভাবনা, প্রযুক্তি ও কাজের পদ্ধতি নিয়ে গবেষণায় নেতৃত্ব দেন।',
    ),
  ],
  [
    'mominul',
    b('Mohammad Mominul Islam', 'মোহাম্মদ মমিনুল ইসলাম'),
    b('Director, Corporate Affairs', 'পরিচালক, কর্পোরেট অ্যাফেয়ার্স'),
    b(
      'Oversees corporate governance, compliance with regulations and relations with institutions.',
      'কর্পোরেট সুশাসন, আইনকানুন মেনে চলা আর বিভিন্ন প্রতিষ্ঠানের সঙ্গে সম্পর্কের দায়িত্বে আছেন।',
    ),
  ],
  [
    'masudur',
    b('Syed Masudur Rahman', 'সৈয়দ মাসুদুর রহমান'),
    b('Director, Foreign Affairs', 'পরিচালক, বৈদেশিক বিষয়ক'),
    b(
      'Oversees international relations and partnerships outside Bangladesh.',
      'আন্তর্জাতিক সম্পর্ক ও দেশের বাইরের অংশীদারত্ব দেখেন।',
    ),
  ],
]

const map = (q: string) => `https://www.google.com/maps?q=${encodeURIComponent(q)}&output=embed`
const way = (q: string) =>
  `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(q)}`

export const PAGES: PageDef[] = [
  { slug: 'home', title: b('Home', 'হোম'), meta: HOME_META, layout: home },

  /* ================= the project ================= */
  {
    slug: 'pushpo-eco-city',
    title: b('Pushpo Eco City', 'পুষ্প ইকো সিটি'),
    meta: {
      title: b(
        'Pushpo Eco City, Sreenagar: sectors and plan',
        'পুষ্প ইকো সিটি, শ্রীনগর: সেক্টর ও পরিকল্পনা',
      ),
      description: b(
        'A planned city of 3,500 acres beside the 300-ft Dhaka–Mawa Highway in Munshiganj: three sectors, 30–100 ft roads, lakes, schools and hospitals.',
        'মুন্সিগঞ্জে ৩০০ ফুট ঢাকা–মাওয়া মহাসড়কের পাশে ৩,৫০০ একরের পরিকল্পিত শহর: তিন সেক্টর, ৩০–১০০ ফুট রাস্তা, লেক, স্কুল ও হাসপাতাল।',
      ),
    },
    layout: ({ photo }) => [
      {
        blockType: 'gePageTop',
        heading: b('Pushpo\n*Eco City*', 'পুষ্প\n*ইকো সিটি*'),
        text: b(
          'A planned city beside the 300-ft Dhaka–Mawa Highway at Sreenagar, Munshiganj, on the right side as you drive to Mawa.',
          'মুন্সিগঞ্জের শ্রীনগরে ৩০০ ফুট ঢাকা–মাওয়া মহাসড়কের পাশে একটি পরিকল্পিত শহর। মাওয়া যেতে হাতের ডানে।',
        ),
        image: photo['model-city'],
        buttons: [
          { label: b('Plots and prices', 'প্লট ও দাম'), url: '/plots-and-prices', style: 'solid' },
          { label: b('Brochure and maps', 'ব্রোশিওর ও ম্যাপ'), url: '/brochure', style: 'outline' },
        ],
        facts: [
          { value: b('3,500', '৩,৫০০'), label: b('acres', 'একর') },
          { value: b('150', '১৫০'), label: b('bigha of lakes', 'বিঘা লেক') },
          { value: b('13 km', '১৩ কিমি'), label: b('to the Padma Bridge', 'পদ্মা সেতু পর্যন্ত') },
          { value: b('25 min', '২৫ মিনিট'), label: b('from Zero Point', 'জিরো পয়েন্ট থেকে') },
        ],
      },
      {
        blockType: 'gePriceList',
        look: 'cards',
        heading: b(
          'Three sectors,\n*each with its own centre*',
          'তিনটি সেক্টর,\n*প্রতিটির নিজস্ব কেন্দ্র*',
        ),
        text: b(
          'Sector 1 is developed. Work is going on in Sectors 2 and 3. Open a sector to walk through it in 3D.',
          'সেক্টর ১ প্রস্তুত। সেক্টর ২ ও ৩-এ কাজ চলছে। যেকোনো সেক্টর খুলে ৩ডি-তে ঘুরে দেখুন।',
        ),
      },
      {
        blockType: 'geScenes',
        look: 'roads',
        heading: b('Roads from *30 to 100 feet*', '*৩০ থেকে ১০০ ফুট* রাস্তা'),
        text: b(
          'Five kinds of road, from the main avenue to the street at your gate. Drawn to one scale.',
          'প্রধান অ্যাভিনিউ থেকে বাড়ির সামনের রাস্তা, পাঁচ ধরনের রাস্তা। সবগুলো একই স্কেলে আঁকা।',
        ),
        items: [
          { title: '100', text: b('Main avenue through the city', 'শহরের প্রধান অ্যাভিনিউ') },
          { title: '80', text: b('Boulevard of each sector', 'সেক্টরের বুলেভার্ড') },
          { title: '60', text: b('Collector road', 'সংযোগ সড়ক') },
          { title: '40', text: b('Road between neighbourhoods', 'পাড়ার মধ্যকার রাস্তা') },
          { title: '30', text: b('Residential street', 'আবাসিক রাস্তা') },
        ],
      },
      {
        blockType: 'geScenes',
        look: 'rows',
        heading: b('Homes with a zone\n*of their own*', 'প্রতি ধরনের বাড়ির\n*নিজস্ব জোন*'),
        text: b('The pictures show ideas, not finished homes.', 'ছবিগুলো ধারণা, তৈরি বাড়ি নয়।'),
        items: [
          {
            title: b('Duplex zone', 'ডুপ্লেক্স জোন'),
            text: b(
              'A lake and forest around it, wide roads, a helipad and security.\nThe company plans, designs and builds these homes and hands them over ready.',
              'চারপাশে লেক ও বন, চওড়া রাস্তা, হেলিপ্যাড আর নিরাপত্তা।\nকোম্পানি পরিকল্পনা, নকশা ও নির্মাণ করে প্রস্তুত বাড়ি হস্তান্তর করবে।',
            ),
            image: photo.duplex,
          },
          {
            title: b('Triplex and villa zones', 'ট্রিপ্লেক্স ও ভিলা জোন'),
            text: b(
              'Larger homes on quiet residential roads, close to water and trees.',
              'নিরিবিলি আবাসিক রাস্তায় বড় বাড়ি, পানি আর গাছের কাছে।',
            ),
            image: photo.villa,
          },
          {
            title: b('Condominium zone', 'কন্ডোমিনিয়াম জোন'),
            text: b(
              'Apartment buildings in Sector 1 with pure water and uninterrupted electricity, near shops, the hospital and the highway.',
              'সেক্টর ১-এ অ্যাপার্টমেন্ট ভবন, থাকবে বিশুদ্ধ পানি ও নিরবচ্ছিন্ন বিদ্যুৎ। কাছেই দোকান, হাসপাতাল আর মহাসড়ক।',
            ),
            image: photo.condominium,
          },
        ],
      },
      {
        blockType: 'geScenes',
        look: 'ledger',
        heading: b('What keeps\nthe *city running*', '*শহর সচল* রাখবে\nযেসব সেবা'),
        text: b(
          'These services are part of the plan and follow the government rules for land development.',
          'এসব সেবা পরিকল্পনার অংশ এবং ভূমি উন্নয়নের সরকারি নিয়ম মেনে করা হবে।',
        ),
        items: [
          {
            title: b('Power, gas and water', 'বিদ্যুৎ, গ্যাস ও পানি'),
            text: b(
              'Own power plant, gas supply, water pumps and a water treatment plant.',
              'নিজস্ব বিদ্যুৎকেন্দ্র, গ্যাস সংযোগ, পানির পাম্প ও পানি শোধনাগার।',
            ),
          },
          {
            title: b('Waste', 'বর্জ্য'),
            text: b(
              'Sewerage lines, a sewerage treatment plant, waste management and biogas.',
              'পয়োনিষ্কাশন লাইন, পয়োশোধনাগার, বর্জ্য ব্যবস্থাপনা ও বায়োগ্যাস।',
            ),
          },
          {
            title: b('Security', 'নিরাপত্তা'),
            text: b(
              'CCTV and the company’s own guards for 24 hours, a police station and a fire station.',
              '২৪ ঘণ্টা সিসিটিভি ও নিজস্ব নিরাপত্তাকর্মী, পুলিশ স্টেশন ও ফায়ার স্টেশন।',
            ),
          },
          {
            title: b('Learning and health', 'শিক্ষা ও স্বাস্থ্য'),
            text: b(
              'Schools in Bangla and English medium, colleges, universities, medical colleges and clinics.',
              'বাংলা ও ইংরেজি মাধ্যম স্কুল, কলেজ, বিশ্ববিদ্যালয়, মেডিকেল কলেজ ও ক্লিনিক।',
            ),
          },
          {
            title: b('Faith and community', 'ধর্ম ও সমাজ'),
            text: b(
              'Mosques in every sector, temples, a graveyard, community centres and a convention centre.',
              'প্রতিটি সেক্টরে মসজিদ, মন্দির, কবরস্থান, কমিউনিটি সেন্টার ও কনভেনশন সেন্টার।',
            ),
          },
        ],
      },
      {
        blockType: 'geScenes',
        look: 'files',
        heading: b('The *master plan*', '*মাস্টারপ্ল্যান*'),
        text: b(
          'The 3D city on this website is made from this plan.',
          'এই ওয়েবসাইটের ৩ডি শহরটি এই প্ল্যান থেকেই তৈরি।',
        ),
        items: [
          {
            title: b('Master plan of Pushpo Eco City', 'পুষ্প ইকো সিটির মাস্টারপ্ল্যান'),
            image: photo['master-plan'],
          },
        ],
      },
      band(
        b('Stand on the land\n*before you decide*', 'সিদ্ধান্তের আগে\n*জমিতে এসে দাঁড়ান*'),
        b(
          'There is a site office at Sreenagar. Tell us which day suits you.',
          'শ্রীনগরে সাইট অফিস আছে। কোন দিন সুবিধা, আমাদের জানান।',
        ),
        photo['site-gate'],
      ),
    ],
  },
  sector(1, {
    lead: b(
      'The developed part of the city, next to the Dhaka–Mawa Highway, with marked plots and internal roads.',
      'শহরের প্রস্তুত অংশ, ঢাকা–মাওয়া মহাসড়কের পাশেই। প্লট চিহ্নিত, ভেতরের রাস্তাও আছে।',
    ),
    showHeading: b(
      'Work, health and shopping\n*beside the highway*',
      'কাজ, চিকিৎসা আর কেনাকাটা\n*মহাসড়কের পাশেই*',
    ),
    showText: b(
      'The 185.81-bigha commercial and administrative zone, the medical college and hospital, a university and the international convention centre are planned here.',
      'এখানে থাকবে ১৮৫.৮১ বিঘার বাণিজ্যিক ও প্রশাসনিক এলাকা, মেডিকেল কলেজ ও হাসপাতাল, বিশ্ববিদ্যালয় আর আন্তর্জাতিক কনভেনশন সেন্টার।',
    ),
    chooseHeading: b('Your plot\nin *Sector 1*', '*সেক্টর ১*-এ\nআপনার প্লট'),
    answers: [
      {
        title: b('Is Sector 1 ready?', 'সেক্টর ১ কি প্রস্তুত?'),
        text: b(
          'Yes. Sector 1 is developed, with marked residential plots and internal roads.',
          'হ্যাঁ। সেক্টর ১ প্রস্তুত, আবাসিক প্লট চিহ্নিত এবং ভেতরের রাস্তা আছে।',
        ),
      },
      {
        title: b('Is the price list for every block?', 'মূল্যতালিকা কি সব ব্লকের জন্য?'),
        text: b(
          'No. The prices of Sector 1 are not for blocks A, B, C and D. Please ask the sales office about these blocks.',
          'না। সেক্টর ১-এর দাম এ, বি, সি ও ডি ব্লকের জন্য নয়। এই ব্লকগুলোর দাম বিক্রয় কার্যালয় থেকে জেনে নিন।',
        ),
      },
      {
        title: b('Is there a park close to the homes?', 'বাড়ির কাছে কি পার্ক আছে?'),
        text: b(
          'A community park of 12.63 bigha is planned in Sector 1. An amusement park is planned near the commercial zone.',
          'সেক্টর ১-এ ১২.৬৩ বিঘার কমিউনিটি পার্কের পরিকল্পনা আছে। বাণিজ্যিক এলাকার কাছে থাকবে অ্যামিউজমেন্ট পার্ক।',
        ),
      },
      HANDOVER,
    ],
    meta: {
      title: b('Pushpo Eco City Sector 1: plots and prices', 'পুষ্প ইকো সিটি সেক্টর ১: প্লট ও দাম'),
      description: b(
        'Sector 1 is developed: residential and commercial plots next to the Dhaka–Mawa Highway. See the map, the prices and the 3D model.',
        'সেক্টর ১ প্রস্তুত: ঢাকা–মাওয়া মহাসড়কের পাশে আবাসিক ও বাণিজ্যিক প্লট। ম্যাপ, দাম ও ৩ডি মডেল দেখুন।',
      ),
    },
  }),
  sector(2, {
    lead: b(
      'The green middle of the city, around the 154-bigha Pushpodhara Central Park.',
      'শহরের সবুজ মাঝখান, ১৫৪ বিঘার পুষ্পধারা সেন্ট্রাল পার্ক ঘিরে।',
    ),
    showHeading: b('A park, a forest\n*and the central mosque*', 'পার্ক, বন\n*আর কেন্দ্রীয় মসজিদ*'),
    showText: b(
      'The central mosque stands on 12.53 bigha, the forest zone on 43.85. The fire station, the police station and a university are planned here too.',
      'কেন্দ্রীয় মসজিদ ১২.৫৩ বিঘায়, বনাঞ্চল ৪৩.৮৫ বিঘায়। ফায়ার স্টেশন, পুলিশ স্টেশন আর একটি বিশ্ববিদ্যালয়ও হবে এখানে।',
    ),
    chooseHeading: b('Your plot\nin *Sector 2*', '*সেক্টর ২*-এ\nআপনার প্লট'),
    answers: [
      {
        title: b('How far is the work in Sector 2?', 'সেক্টর ২-এর কাজ কতদূর?'),
        text: b(
          'Sector 2 is being developed now. Come to the site to see how far the work is.',
          'সেক্টর ২-এর উন্নয়নকাজ এখন চলছে। কতদূর হয়েছে, সাইটে এসে দেখে যান।',
        ),
      },
      FILLING,
      {
        title: b('How large is the Central Park?', 'সেন্ট্রাল পার্ক কত বড়?'),
        text: b(
          '154 bigha on the Sector map. It is the largest park of the city.',
          'সেক্টর ম্যাপ অনুযায়ী ১৫৪ বিঘা। এটি শহরের সবচেয়ে বড় পার্ক।',
        ),
      },
      HANDOVER,
    ],
    meta: {
      title: b(
        'Pushpo Eco City Sector 2: plots by the park',
        'পুষ্প ইকো সিটি সেক্টর ২: পার্কের পাশে প্লট',
      ),
      description: b(
        'Plots around the 154-bigha Central Park, with the central mosque and a forest zone. See the prices, the map and the 3D model of Sector 2.',
        '১৫৪ বিঘার সেন্ট্রাল পার্ক ঘিরে প্লট, সঙ্গে কেন্দ্রীয় মসজিদ ও বনাঞ্চল। সেক্টর ২-এর দাম, ম্যাপ ও ৩ডি মডেল দেখুন।',
      ),
    },
  }),
  sector(3, {
    lead: b(
      'The lowest price a katha in the city, the longest time to pay, and the stadium.',
      'কাঠাপ্রতি সবচেয়ে কম দাম, কিস্তির সবচেয়ে বেশি সময়, আর স্টেডিয়াম।',
    ),
    showHeading: b('Sport, study\n*and one-bigha plots*', 'খেলা, পড়াশোনা\n*আর এক বিঘার প্লট*'),
    showText: b(
      'The stadium is planned on 42.36 bigha, a university on 35.74 and a medical college on 30. The lake of Sector 3 runs along the homes.',
      'স্টেডিয়াম হবে ৪২.৩৬ বিঘায়, বিশ্ববিদ্যালয় ৩৫.৭৪ বিঘায়, মেডিকেল কলেজ ৩০ বিঘায়। বাড়ির পাশ দিয়ে গেছে সেক্টর ৩-এর লেক।',
    ),
    chooseHeading: b('Your plot\nin *Sector 3*', '*সেক্টর ৩*-এ\nআপনার প্লট'),
    answers: [
      {
        title: b('How far is the work in Sector 3?', 'সেক্টর ৩-এর কাজ কতদূর?'),
        text: b(
          'Sector 3 is being developed now. Come to the site to see how far the work is.',
          'সেক্টর ৩-এর উন্নয়নকাজ এখন চলছে। কতদূর হয়েছে, সাইটে এসে দেখে যান।',
        ),
      },
      FILLING,
      {
        title: b('Can I buy one bigha in one piece?', 'একসঙ্গে এক বিঘা কেনা যাবে?'),
        text: b(
          'Yes. Sector 3 has blocks with one-bigha plots. One bigha is 20 katha: 144 feet in front and 100 feet deep.',
          'হ্যাঁ। সেক্টর ৩-এ এক বিঘার প্লটের ব্লক আছে। এক বিঘা মানে ২০ কাঠা: সামনে ১৪৪ ফুট, গভীরতা ১০০ ফুট।',
        ),
      },
      HANDOVER,
    ],
    meta: {
      title: b('Pushpo Eco City Sector 3: plots and map', 'পুষ্প ইকো সিটি সেক্টর ৩: প্লট ও ম্যাপ'),
      description: b(
        'The lowest price a katha in Pushpo Eco City and installments up to 8 years. See the map, the prices and the 3D model of Sector 3.',
        'পুষ্প ইকো সিটিতে কাঠাপ্রতি সবচেয়ে কম দাম, কিস্তি ৮ বছর পর্যন্ত। সেক্টর ৩-এর ম্যাপ, দাম ও ৩ডি মডেল দেখুন।',
      ),
    },
  }),

  /* ================= plots and prices ================= */
  {
    slug: 'plots-and-prices',
    title: b('Plots and prices', 'প্লট ও দাম'),
    meta: {
      title: b('Plot prices in Pushpo Eco City, per katha', 'পুষ্প ইকো সিটির প্লটের দাম, কাঠাপ্রতি'),
      description: b(
        'Price list of July 2026 for plots of 3 to 20 katha on the Dhaka–Mawa Highway. Work out the price, the 20% down payment and the monthly installment.',
        'ঢাকা–মাওয়া মহাসড়কে ৩ থেকে ২০ কাঠার প্লটের জুলাই ২০২৬-এর মূল্যতালিকা। দাম, ২০% ডাউন পেমেন্ট ও মাসিক কিস্তি হিসাব করুন।',
      ),
    },
    layout: ({ visit }) => [
      {
        blockType: 'gePageTop',
        heading: b('Plots and\n*prices*', 'প্লট ও\n*দাম*'),
        text: b(
          'Price list of July 2026. Pick a size and the table shows the price of the whole plot.',
          'জুলাই ২০২৬-এর মূল্যতালিকা। মাপ বেছে নিন, টেবিলে পুরো প্লটের দাম দেখাবে।',
        ),
      },
      { blockType: 'gePriceList', look: 'table' },
      {
        blockType: 'gePriceList',
        look: 'sizes',
        heading: b('Six sizes, *to scale*', 'ছয়টি মাপ, *একই স্কেলে*'),
        text: b(
          'One katha is 720 square feet or 1.65 decimal. Twenty katha make one bigha.',
          'এক কাঠা মানে ৭২০ বর্গফুট বা ১.৬৫ শতাংশ। বিশ কাঠায় এক বিঘা।',
        ),
      },
      {
        blockType: 'gePriceList',
        look: 'chooser',
        heading: b('Work out\n*your installment*', 'হিসাব করুন\n*আপনার কিস্তি*'),
      },
      {
        blockType: 'geSteps',
        heading: b('From first visit\n*to your deed*', 'প্রথম দেখা থেকে\n*দলিল পর্যন্ত*'),
        steps: [
          {
            title: b('Visit', 'দেখুন'),
            text: b(
              'See the site and the plot. The site office can show you the block.',
              'সাইট আর প্লট দেখুন। সাইট অফিস আপনাকে ব্লক দেখিয়ে দেবে।',
            ),
          },
          {
            title: b('Check', 'যাচাই করুন'),
            text: b(
              'Take copies of the papers and give them to your own lawyer.',
              'কাগজের কপি নিয়ে নিজের আইনজীবীকে দেখান।',
            ),
          },
          {
            title: b('Book', 'বুক করুন'),
            text: b(
              'Booking and down payment together are 20% of the price.',
              'বুকিং ও ডাউন পেমেন্ট মিলিয়ে দামের ২০%।',
            ),
          },
          {
            title: b('Pay', 'কিস্তি দিন'),
            text: b(
              'Pay the rest in monthly installments, 3 to 8 years by sector.',
              'বাকিটা মাসিক কিস্তিতে, সেক্টর অনুযায়ী ৩ থেকে ৮ বছর।',
            ),
          },
          {
            title: b('Register', 'রেজিস্ট্রি করুন'),
            text: b(
              'Get your sub-kabala deed. More than 100 are already registered.',
              'সাব-কবলা দলিল বুঝে নিন। ১০০-এর বেশি রেজিস্ট্রি সম্পন্ন হয়েছে।',
            ),
          },
        ],
      },
      {
        blockType: 'geAccordion',
        heading: b('Questions about\n*paying*', '*টাকা দেওয়া* নিয়ে\nপ্রশ্ন'),
        openFirst: true,
        items: [
          {
            title: b('Can the price change?', 'দাম কি বদলাতে পারে?'),
            text: b(
              'Yes. The company can change prices at any time. Ask for a written price for your plot before you book.',
              'হ্যাঁ। কোম্পানি যেকোনো সময় দাম পরিবর্তন করতে পারে। বুকিংয়ের আগে আপনার প্লটের দাম লিখিত নিন।',
            ),
          },
          {
            title: b('Why does a corner plot cost more?', 'কর্নার প্লটের দাম বেশি কেন?'),
            text: b(
              'The price list has its own price for corner plots, south-facing plots and other residential plots. A corner plot has a road on two sides.',
              'মূল্যতালিকায় কর্নার, দক্ষিণমুখী ও অন্যান্য আবাসিক প্লটের আলাদা দাম। কর্নার প্লটের দুই পাশে রাস্তা থাকে।',
            ),
          },
          {
            title: b('Can I build a shop or an office?', 'দোকান বা অফিস করা যাবে?'),
            text: b(
              'Yes, on a commercial plot. Commercial plots have their own price in every sector.',
              'হ্যাঁ, বাণিজ্যিক প্লটে। প্রতিটি সেক্টরে বাণিজ্যিক প্লটের আলাদা দাম।',
            ),
          },
          FILLING,
        ],
      },
      visit(b('Ask about\n*a plot*', 'প্লট নিয়ে\n*কথা বলুন*')),
    ],
  },

  /* ================= company ================= */
  {
    slug: 'about',
    title: b('About us', 'আমাদের সম্পর্কে'),
    meta: {
      title: b('About Pushpodhara Properties Ltd.', 'পুষ্পধারা প্রপার্টিজ লিমিটেড সম্পর্কে'),
      description: b(
        'Since 2015 Pushpodhara Properties Ltd. plans and develops Pushpo Eco City, 3,500 acres on the Dhaka–Mawa Highway. Read our vision, values and papers.',
        '২০১৫ সাল থেকে পুষ্পধারা প্রপার্টিজ লিমিটেড ঢাকা–মাওয়া মহাসড়কে ৩,৫০০ একরের পুষ্প ইকো সিটি গড়ছে। জানুন আমাদের লক্ষ্য, মূল্যবোধ ও কাগজপত্র।',
      ),
    },
    layout: ({ photo }) => [
      {
        blockType: 'gePageTop',
        heading: b('Building dreams,\n*delivering trust*', 'স্বপ্ন গড়ি,\n*আস্থা রাখি*'),
        text: b(
          'Pushpodhara Properties Ltd. started in 2015. We do not only sell land: we plan and develop the city around it, with clear processes and legal papers.',
          'পুষ্পধারা প্রপার্টিজ লিমিটেডের শুরু ২০১৫ সালে। আমরা শুধু জমি বিক্রি করি না, জমির চারপাশের শহরটিও পরিকল্পনা করে গড়ে তুলি। প্রক্রিয়া স্বচ্ছ, কাগজ আইনসম্মত।',
        ),
        image: photo.office,
        facts: [
          { value: b('2015', '২০১৫'), label: b('the year we started', 'সালে শুরু') },
          { value: b('3,500', '৩,৫০০'), label: b('acres planned', 'একরের পরিকল্পনা') },
          { value: b('100+', '১০০+'), label: b('deeds registered', 'দলিল রেজিস্ট্রি সম্পন্ন') },
        ],
      },
      {
        blockType: 'geScenes',
        look: 'duo',
        items: [
          {
            title: b('Our vision', 'আমাদের স্বপ্ন'),
            text: b(
              'To become the most trusted real estate brand in Bangladesh, and to make buying land digital, transparent and open to everyone.',
              'বাংলাদেশের সবচেয়ে বিশ্বস্ত রিয়েল এস্টেট ব্র্যান্ড হওয়া, আর জমি কেনাকে সবার জন্য ডিজিটাল, স্বচ্ছ ও সহজ করা।',
            ),
          },
          {
            title: b('Our mission', 'আমাদের কাজ'),
            text: b(
              'To develop large, modern communities that meet global standards of safety, infrastructure and sustainability.',
              'নিরাপত্তা, অবকাঠামো ও পরিবেশের বৈশ্বিক মান মেনে বড়, আধুনিক আবাসিক এলাকা গড়ে তোলা।',
            ),
          },
        ],
      },
      {
        blockType: 'geScenes',
        look: 'ledger',
        heading: b('What we *hold to*', 'আমরা *যা মেনে চলি*'),
        items: [
          {
            title: b('Customers first', 'আগে গ্রাহক'),
            text: b(
              'Every project follows what buyers ask for, what they can afford and what they need.',
              'প্রতিটি প্রকল্প গড়া হয় ক্রেতার চাহিদা, সামর্থ্য ও প্রয়োজন মেনে।',
            ),
          },
          {
            title: b('Innovative solutions', 'নতুন সমাধান'),
            text: b(
              'Thoughtful town planning and practical infrastructure.',
              'ভেবেচিন্তে করা নগর পরিকল্পনা ও কাজের অবকাঠামো।',
            ),
          },
          {
            title: b('Inspired people', 'উদ্যমী কর্মী'),
            text: b(
              'Motivated professionals who serve families with integrity.',
              'নিবেদিত পেশাজীবী, যাঁরা সততার সঙ্গে পরিবারগুলোর পাশে থাকেন।',
            ),
          },
          {
            title: b('Technology and harmony', 'প্রযুক্তি ও প্রকৃতি'),
            text: b(
              'We use modern technology and protect a peaceful natural environment.',
              'আধুনিক প্রযুক্তি ব্যবহার করি, শান্ত প্রাকৃতিক পরিবেশ রক্ষা করি।',
            ),
          },
        ],
      },
      {
        blockType: 'geImageText',
        image: photo['garden-gate'],
        heading: b('A city planned\n*by its experts*', '*বিশেষজ্ঞদের* হাতে\nপরিকল্পিত শহর'),
        text: b(
          'Pushpo Eco City is planned under government rules, on the advice of urban experts, with an eco-friendly layout, wide roads and security for 24 hours.\n\nEach sector gets its own places for schools, hospitals, markets, community centres and mosques.',
          'নগর বিশেষজ্ঞদের পরামর্শে, সরকারি নিয়ম মেনে পুষ্প ইকো সিটির পরিকল্পনা। আছে পরিবেশবান্ধব নকশা, চওড়া রাস্তা আর ২৪ ঘণ্টার নিরাপত্তা।\n\nপ্রতিটি সেক্টরে থাকবে স্কুল, হাসপাতাল, বাজার, কমিউনিটি সেন্টার ও মসজিদের নিজস্ব জায়গা।',
        ),
        link: { label: b('See the project', 'প্রকল্পটি দেখুন'), url: '/pushpo-eco-city' },
      },
      {
        blockType: 'geScenes',
        look: 'papers',
        heading: b('Our *registrations*', 'আমাদের *নিবন্ধন*'),
        items: PAPERS,
      },
      {
        blockType: 'geScenes',
        look: 'names',
        heading: b('Our *sister concerns*', 'আমাদের *সহযোগী প্রতিষ্ঠান*'),
        items: [
          { title: b('Pushpo Homes Ltd.', 'পুষ্প হোমস লিমিটেড') },
          { title: b('Pushpodhara Housing Ltd.', 'পুষ্পধারা হাউজিং লিমিটেড') },
          {
            title: b('Pushpo Media & Publications Ltd.', 'পুষ্প মিডিয়া অ্যান্ড পাবলিকেশন্স লিমিটেড'),
          },
          { title: b('Pushpo International University', 'পুষ্প ইন্টারন্যাশনাল ইউনিভার্সিটি') },
        ],
      },
      band(
        b('Meet us\n*at the site*', '*সাইটে*\nদেখা হোক'),
        b(
          'Bring your family, and your lawyer if you like.',
          'পরিবার নিয়ে আসুন, চাইলে আপনার আইনজীবীকেও।',
        ),
        photo['entry-road'],
      ),
    ],
  },
  {
    slug: 'why-choose-us',
    title: b('Why choose us', 'কেন আমরা'),
    meta: {
      title: b('Why Pushpo Eco City: location and facilities', 'কেন পুষ্প ইকো সিটি: অবস্থান ও সুবিধা'),
      description: b(
        'Flood-free highland 30 minutes from Dhaka, planned by engineers and town planners, with schools, hospitals, parks and 30–100 ft roads in the plan.',
        'ঢাকা থেকে ৩০ মিনিটে বন্যামুক্ত উঁচু জমি। প্রকৌশলী ও নগর পরিকল্পনাবিদদের পরিকল্পনায় স্কুল, হাসপাতাল, পার্ক ও ৩০–১০০ ফুট রাস্তা।',
      ),
    },
    layout: ({ photo }) => [
      {
        blockType: 'gePageTop',
        heading: b('Green land,\n*30 minutes from Dhaka*', 'সবুজ জমি,\n*ঢাকা থেকে ৩০ মিনিট*'),
        text: b(
          'Away from traffic jams and polluted air, beside the Dhaka–Mawa Highway.',
          'যানজট আর দূষিত বাতাস থেকে দূরে, ঢাকা–মাওয়া মহাসড়কের পাশে।',
        ),
        image: photo.highway,
      },
      {
        blockType: 'geScenes',
        look: 'ledger',
        heading: b('Reasons\n*to look here first*', '*আগে এখানে দেখার*\nকারণ'),
        items: [
          {
            title: b('Flood-free highland', 'বন্যামুক্ত উঁচু জমি'),
            text: b(
              'The land is high, and the soil is well suited for building.',
              'জমি উঁচু, মাটি বাড়ি তৈরির উপযোগী।',
            ),
          },
          {
            title: b('Planned by professionals', 'পেশাজীবীদের পরিকল্পনা'),
            text: b(
              'By engineers, town planners, architects and environmentalists.',
              'প্রকৌশলী, নগর পরিকল্পনাবিদ, স্থপতি ও পরিবেশবিদদের হাতে।',
            ),
          },
          {
            title: b('On the way to new Dhaka', 'নতুন ঢাকার পথে'),
            text: b(
              'In the same corridor as Jhilmil new town and the government facilities planned for it.',
              'ঝিলমিল নতুন শহর ও সেখানকার সরকারি সুযোগ-সুবিধার একই করিডরে।',
            ),
          },
          {
            title: b('Clean air', 'নির্মল বাতাস'),
            text: b(
              'Open land and trees instead of traffic and smoke.',
              'যানজট আর ধোঁয়ার বদলে খোলা জায়গা আর গাছ।',
            ),
          },
          {
            title: b('For every family', 'সব পরিবারের জন্য'),
            text: b(
              'Plots from 3 katha to 1 bigha, with facilities for every class of resident.',
              '৩ কাঠা থেকে ১ বিঘার প্লট, সব শ্রেণির বাসিন্দার জন্য সুযোগ-সুবিধা।',
            ),
          },
        ],
      },
      {
        blockType: 'geRoad',
        heading: b('How long\n*is the drive?*', '*গাড়িতে* কত\nসময় লাগে?'),
        text: b('Pick the part of Dhaka you start from.', 'ঢাকার কোন দিক থেকে আসবেন, বেছে নিন।'),
        image: photo.gate,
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
        look: 'lists',
        heading: b('What the plan\n*has for residents*', 'বাসিন্দাদের জন্য\n*পরিকল্পনায় যা আছে*'),
        items: [
          {
            title: b('Education and care', 'শিক্ষা ও চিকিৎসা'),
            text: b(
              'Bangla medium schools\nEnglish medium schools\nColleges and universities\nMedical colleges\nHospitals and clinics',
              'বাংলা মাধ্যম স্কুল\nইংরেজি মাধ্যম স্কুল\nকলেজ ও বিশ্ববিদ্যালয়\nমেডিকেল কলেজ\nহাসপাতাল ও ক্লিনিক',
            ),
          },
          {
            title: b('Parks and leisure', 'পার্ক ও বিনোদন'),
            text: b(
              'Playgrounds\nNatural parks and lake\nClubs and gymnasium\nAmusement and water parks\nHotels and restaurants',
              'খেলার মাঠ\nপ্রাকৃতিক পার্ক ও লেক\nক্লাব ও জিমনেসিয়াম\nঅ্যামিউজমেন্ট ও ওয়াটার পার্ক\nহোটেল ও রেস্তোরাঁ',
            ),
          },
          {
            title: b('Faith and community', 'ধর্ম ও সমাজ'),
            text: b(
              'Several mosques\nEidgah\nGraveyard\nCommunity centres\nSenior citizens’ zone',
              'একাধিক মসজিদ\nঈদগাহ\nকবরস্থান\nকমিউনিটি সেন্টার\nপ্রবীণদের জন্য জোন',
            ),
          },
          {
            title: b('Shops and services', 'কেনাকাটা ও সেবা'),
            text: b(
              'Shopping malls\nTrade centres\nBanks and insurance\nFilling stations\nCommon parking',
              'শপিং মল\nট্রেড সেন্টার\nব্যাংক ও বীমা\nফিলিং স্টেশন\nসাধারণ পার্কিং',
            ),
          },
        ],
      },
      band(
        b('Compare it\n*with your own eyes*', 'নিজের চোখে\n*মিলিয়ে দেখুন*'),
        b(
          'Drive the road, look at the land, ask your questions at the site office.',
          'রাস্তাটা ঘুরে আসুন, জমি দেখুন, সাইট অফিসে প্রশ্ন করুন।',
        ),
        photo['site-road'],
      ),
    ],
  },
  {
    slug: 'leadership',
    title: b('Leadership', 'নেতৃত্ব'),
    meta: {
      title: b('Leadership of Pushpodhara Properties', 'পুষ্পধারা প্রপার্টিজের নেতৃত্ব'),
      description: b(
        'Meet the executive body of Pushpodhara Properties Ltd.: the acting chairman, the managing director and the directors, and what each of them looks after.',
        'পুষ্পধারা প্রপার্টিজ লিমিটেডের ভারপ্রাপ্ত চেয়ারম্যান, ব্যবস্থাপনা পরিচালক ও পরিচালকবৃন্দ, আর কে কোন দায়িত্বে আছেন।',
      ),
    },
    layout: ({ photo }) => [
      {
        blockType: 'gePageTop',
        heading: b('The people\n*behind the city*', 'শহরের পেছনের\n*মানুষগুলো*'),
        text: b(
          'The executive body of Pushpodhara Properties Ltd. Choose a photo to read what each person looks after.',
          'পুষ্পধারা প্রপার্টিজ লিমিটেডের পরিচালনা পর্ষদ। কে কোন দায়িত্বে, জানতে ছবি বেছে নিন।',
        ),
      },
      {
        blockType: 'geTeam',
        members: PEOPLE.map(([file, name, role, bio]) => ({ name, role, bio, photo: photo[file] })),
      },
      band(
        b('Talk to\n*our team*', 'আমাদের টিমের\n*সঙ্গে কথা বলুন*'),
        b(
          'Questions about a plot, the papers or a visit? Call or write to us.',
          'প্লট, কাগজপত্র বা সাইট দেখা নিয়ে প্রশ্ন? ফোন করুন বা লিখুন।',
        ),
        photo['garden-gate'],
      ),
    ],
  },
  {
    slug: 'agents',
    title: b('Authorized agents', 'অনুমোদিত এজেন্ট'),
    meta: {
      title: b('Authorized agents of Pushpodhara', 'পুষ্পধারার অনুমোদিত এজেন্ট'),
      description: b(
        'The authorized agents of Pushpodhara Properties Ltd. for plots in Pushpo Eco City, and how to check an agent with the head office.',
        'পুষ্প ইকো সিটির প্লটের জন্য পুষ্পধারা প্রপার্টিজ লিমিটেডের অনুমোদিত এজেন্টদের তালিকা, আর প্রধান কার্যালয় থেকে যাচাইয়ের উপায়।',
      ),
    },
    layout: ({ photo }) => [
      {
        blockType: 'gePageTop',
        heading: b('Our authorized\n*agents*', 'আমাদের অনুমোদিত\n*এজেন্ট*'),
        text: b(
          'These companies work with us. If someone offers you a plot in our name, check with the head office before you pay.',
          'এই প্রতিষ্ঠানগুলো আমাদের সঙ্গে কাজ করে। কেউ আমাদের নামে প্লট বিক্রি করতে চাইলে টাকা দেওয়ার আগে প্রধান কার্যালয়ে যাচাই করুন।',
        ),
      },
      {
        blockType: 'geScenes',
        look: 'names',
        items: [
          'PH Builders',
          'The Engineers House',
          'A.O.A Corporation',
          'Easy Bangla',
          'AABABIL',
          'Aesthetic Developers',
          'Spellbit Technology',
          'Noorin Corporation',
          'Land Consultation',
          'Robin Enterprise',
        ].map((title) => ({ title })),
      },
      {
        blockType: 'geCtaBand',
        style: 'banner',
        image: photo.gate,
        heading: b('Check an agent\n*with one call*', 'এক ফোনেই\n*যাচাই করুন*'),
        text: b(
          'Give us the name of the agent and the plot number.',
          'এজেন্টের নাম আর প্লট নম্বর জানান।',
        ),
        links: [
          { label: PHONE, url: `tel:${PHONE.replace(/[^\d+]/g, '')}`, style: 'solid' },
          { label: b('All offices', 'সব অফিস'), url: '/contact', style: 'outline' },
        ],
      },
    ],
  },
  {
    slug: 'faq',
    title: b('Questions and answers', 'প্রশ্ন ও উত্তর'),
    meta: {
      title: b('Questions about Pushpo Eco City plots', 'পুষ্প ইকো সিটির প্লট নিয়ে প্রশ্ন'),
      description: b(
        'Answers for buyers: where Pushpo Eco City is, plot sizes, down payment and installments, registrations, sub-kabala deeds, land filling and handover.',
        'ক্রেতাদের জন্য উত্তর: পুষ্প ইকো সিটি কোথায়, প্লটের মাপ, ডাউন পেমেন্ট ও কিস্তি, নিবন্ধন, সাব-কবলা দলিল, মাটি ভরাট ও হস্তান্তর।',
      ),
    },
    layout: ({ photo }) => [
      {
        blockType: 'gePageTop',
        heading: b('Questions\n*and answers*', 'প্রশ্ন\n*ও উত্তর*'),
        text: b(
          'What buyers ask us most. Something missing? Call the head office.',
          'ক্রেতারা সবচেয়ে বেশি যা জানতে চান। কিছু বাদ পড়েছে? প্রধান কার্যালয়ে ফোন করুন।',
        ),
      },
      {
        blockType: 'geAccordion',
        heading: b('Place', 'অবস্থান'),
        openFirst: true,
        items: [
          {
            title: b('Where is Pushpo Eco City?', 'পুষ্প ইকো সিটি কোথায়?'),
            text: b(
              'At Sreenagar in Munshiganj, beside the 300-ft Dhaka–Mawa Highway. It is on the right side when you drive to Mawa.',
              'মুন্সিগঞ্জের শ্রীনগরে, ৩০০ ফুট ঢাকা–মাওয়া মহাসড়কের পাশে। মাওয়া যেতে হাতের ডানে।',
            ),
          },
          {
            title: b(
              'How far is it from Dhaka and the Padma Bridge?',
              'ঢাকা ও পদ্মা সেতু থেকে কত দূর?',
            ),
            text: b(
              'About 22 km from Dhaka Zero Point and 13 km from the Padma Bridge.',
              'ঢাকা জিরো পয়েন্ট থেকে প্রায় ২২ কিমি, পদ্মা সেতু থেকে ১৩ কিমি।',
            ),
          },
          {
            title: b('How many sectors are there?', 'কয়টি সেক্টর আছে?'),
            text: b(
              'Three. Sector 1 is developed, Sectors 2 and 3 are being developed.',
              'তিনটি। সেক্টর ১ প্রস্তুত, সেক্টর ২ ও ৩-এর কাজ চলছে।',
            ),
          },
          {
            title: b('Is there a site office?', 'সাইটে কি অফিস আছে?'),
            text: b(
              'Yes. Tell us before you come, so that somebody can show you around.',
              'হ্যাঁ। আসার আগে জানিয়ে দিন, যাতে কেউ আপনাকে ঘুরিয়ে দেখাতে পারেন।',
            ),
          },
        ],
      },
      {
        blockType: 'geAccordion',
        heading: b('Plots and money', 'প্লট ও টাকা'),
        items: [
          {
            title: b('Which plot sizes are there?', 'কী কী মাপের প্লট আছে?'),
            text: b(
              '3, 4, 5, 6, 10 and 20 katha, residential and commercial. There are also residential plots with an irregular shape.',
              '৩, ৪, ৫, ৬, ১০ ও ২০ কাঠা, আবাসিক ও বাণিজ্যিক। অসমান আকারের আবাসিক প্লটও আছে।',
            ),
          },
          {
            title: b('How large is one katha?', 'এক কাঠা কতটুকু?'),
            text: b(
              '720 square feet or 1.65 decimal. Twenty katha make one bigha, which is 33 decimal.',
              '৭২০ বর্গফুট বা ১.৬৫ শতাংশ। বিশ কাঠায় এক বিঘা, অর্থাৎ ৩৩ শতাংশ।',
            ),
          },
          {
            title: b('How much is the down payment?', 'ডাউন পেমেন্ট কত?'),
            text: b(
              'Booking and down payment together are 20% of the price.',
              'বুকিং ও ডাউন পেমেন্ট মিলিয়ে দামের ২০%।',
            ),
          },
          {
            title: b('How long can I pay?', 'কত দিন ধরে কিস্তি দেওয়া যাবে?'),
            text: b(
              '3 or 5 years in Sector 1, 4 or 6 years in Sector 2, 6 or 8 years in Sector 3.',
              'সেক্টর ১-এ ৩ বা ৫ বছর, সেক্টর ২-এ ৪ বা ৬ বছর, সেক্টর ৩-এ ৬ বা ৮ বছর।',
            ),
          },
        ],
      },
      {
        blockType: 'geAccordion',
        heading: b('Papers', 'কাগজপত্র'),
        items: [
          {
            title: b('Is the company registered?', 'কোম্পানির কি নিবন্ধন আছে?'),
            text: b(
              'Yes. National Housing Authority registration no. 62 and Bangladesh Land Developers Association registration no. 241.',
              'হ্যাঁ। জাতীয় গৃহায়ন কর্তৃপক্ষের নিবন্ধন নম্বর ৬২ এবং বাংলাদেশ ল্যান্ড ডেভেলপার্স অ্যাসোসিয়েশনের নিবন্ধন নম্বর ২৪১।',
            ),
          },
          {
            title: b('Is there a clearance from the Union Parishad?', 'ইউনিয়ন পরিষদের ছাড়পত্র আছে?'),
            text: b('Yes, it has been received.', 'হ্যাঁ, ছাড়পত্র আছে।'),
          },
          {
            title: b('Can you register a sub-kabala deed?', 'সাব-কবলা রেজিস্ট্রি করে দিতে পারবেন?'),
            text: b(
              'Yes. More than 100 customers already have theirs. You can ask to see the registration papers.',
              'হ্যাঁ। ১০০-এর বেশি গ্রাহককে এরই মধ্যে রেজিস্ট্রি করে দেওয়া হয়েছে। চাইলে রেজিস্ট্রেশনের কাগজ দেখতে পারেন।',
            ),
          },
        ],
      },
      {
        blockType: 'geAccordion',
        heading: b('Work and handover', 'কাজ ও হস্তান্তর'),
        items: [
          HANDOVER,
          FILLING,
          {
            title: b('How wide are the roads?', 'রাস্তা কত চওড়া?'),
            text: b(
              '30, 40, 60, 80 and 100 feet inside the city.',
              'শহরের ভেতরে ৩০, ৪০, ৬০, ৮০ ও ১০০ ফুট।',
            ),
          },
        ],
      },
      band(
        b('Ask us\n*face to face*', '*সামনাসামনি*\nজিজ্ঞেস করুন'),
        b(
          'We have offices in Gulshan, Motijheel and Malibagh, and one at the site.',
          'গুলশান, মতিঝিল ও মালিবাগে আমাদের অফিস আছে, আছে সাইটেও।',
        ),
        photo.terrace,
      ),
    ],
  },
  {
    slug: 'brochure',
    title: b('Brochure and maps', 'ব্রোশিওর ও ম্যাপ'),
    meta: {
      title: b('Pushpo Eco City brochure, layout and maps', 'পুষ্প ইকো সিটির ব্রোশিওর, লে-আউট ও ম্যাপ'),
      description: b(
        'Open or download the brochure of Pushpo Eco City, the master plan and the maps of Sectors 1, 2 and 3 with blocks, plots and roads.',
        'পুষ্প ইকো সিটির ব্রোশিওর, মাস্টারপ্ল্যান এবং ব্লক, প্লট ও রাস্তাসহ সেক্টর ১, ২ ও ৩-এর ম্যাপ দেখুন বা ডাউনলোড করুন।',
      ),
    },
    layout: ({ photo }) => [
      {
        blockType: 'gePageTop',
        heading: b('Brochure\n*and maps*', 'ব্রোশিওর\n*ও ম্যাপ*'),
        text: b(
          'Open a page to read it large, or download it for your family.',
          'বড় করে পড়তে যেকোনো পাতা খুলুন, কিংবা পরিবারের জন্য ডাউনলোড করুন।',
        ),
      },
      {
        blockType: 'geScenes',
        look: 'files',
        heading: b('The master plan', 'মাস্টারপ্ল্যান'),
        items: [
          {
            title: b('All three sectors', 'তিনটি সেক্টর একসঙ্গে'),
            text: b('Blocks, main roads, parks and lakes', 'ব্লক, প্রধান সড়ক, পার্ক ও লেক'),
            image: photo['master-plan'],
          },
        ],
      },
      {
        blockType: 'geScenes',
        look: 'files',
        heading: b('Maps of the sectors', 'সেক্টরের ম্যাপ'),
        items: [1, 2, 3].map((n) => ({
          title: b(`Sector ${n}`, `সেক্টর ${'০১২৩'[n]}`),
          image: photo[`map-${n}`],
        })),
      },
      {
        blockType: 'geScenes',
        look: 'files',
        heading: b('The brochure', 'ব্রোশিওর'),
        text: b('Four pages in Bangla.', 'চার পাতা, বাংলায়।'),
        items: [
          { title: b('Cover', 'প্রচ্ছদ'), image: photo['brochure-1'] },
          { title: b('Location and facilities', 'অবস্থান ও সুবিধা'), image: photo['brochure-2'] },
          { title: b('Prices, July 2026', 'দাম, জুলাই ২০২৬'), image: photo['brochure-3'] },
          { title: b('Photos and offices', 'ছবি ও অফিস'), image: photo['brochure-4'] },
        ],
      },
      band(
        b('From paper\n*to the place*', 'কাগজ থেকে\n*আসল জায়গায়*'),
        b(
          'Bring the map with you and find your block at the site.',
          'ম্যাপ সঙ্গে নিয়ে আসুন, সাইটে নিজের ব্লক খুঁজে নিন।',
        ),
        photo['site-gate'],
      ),
    ],
  },

  /* ================= contact ================= */
  {
    slug: 'contact',
    title: b('Contact', 'যোগাযোগ'),
    meta: {
      title: b('Contact Pushpodhara Properties Ltd.', 'পুষ্পধারা প্রপার্টিজের সঙ্গে যোগাযোগ'),
      description: b(
        'Offices in Gulshan, Motijheel and Malibagh, Dhaka, and in New York. Call +880 2-48815135 or book a visit to the site of Pushpo Eco City.',
        'গুলশান, মতিঝিল ও মালিবাগ, ঢাকা এবং নিউইয়র্কে অফিস। ফোন করুন +৮৮০ ২-৪৮৮১৫১৩৫ নম্বরে, কিংবা পুষ্প ইকো সিটির সাইট ভিজিট বুক করুন।',
      ),
    },
    layout: ({ forms, visit }) => [
      {
        blockType: 'gePageTop',
        heading: b('Come and\n*talk to us*', 'আসুন,\n*কথা বলি*'),
        text: b(
          'Three offices in Dhaka, one at the site and one in New York.',
          'ঢাকায় তিনটি অফিস, সাইটে একটি, আর নিউইয়র্কে একটি।',
        ),
        buttons: [
          { label: b('Book a site visit', 'সাইট ভিজিট বুক করুন'), url: '#visit', style: 'solid' },
          { label: b('Write to us', 'আমাদের লিখুন'), url: '#message', style: 'outline' },
        ],
      },
      {
        blockType: 'geContactForm',
        offices: [
          {
            tab: b('Head office, Gulshan', 'প্রধান কার্যালয়, গুলশান'),
            address: OFFICES.head,
            phone: PHONE,
            mapEmbedUrl: map('Gulshan South Avenue, Gulshan 1, Dhaka 1212'),
            directionsUrl: way('Gulshan South Avenue, Gulshan 1, Dhaka 1212'),
          },
          {
            tab: b('Corporate office, Motijheel', 'কর্পোরেট অফিস, মতিঝিল'),
            address: OFFICES.corporate,
            phone: '+880 2-57164635',
            mapEmbedUrl: map('Senakalyan Bhaban, 195 Motijheel, Dhaka'),
            directionsUrl: way('Senakalyan Bhaban, 195 Motijheel, Dhaka'),
          },
          {
            tab: b('Sales office, Malibagh', 'বিক্রয় কার্যালয়, মালিবাগ'),
            address: OFFICES.sales,
            mapEmbedUrl: map('Hosaf Shopping Complex, Malibagh Moor, Dhaka'),
            directionsUrl: way('Hosaf Shopping Complex, Malibagh Moor, Dhaka'),
          },
          {
            tab: b('Pushpo Eco City, Sreenagar', 'পুষ্প ইকো সিটি, শ্রীনগর'),
            address: b(
              'Beside the Dhaka–Mawa Highway, Sreenagar, Munshiganj. On the right side as you drive to Mawa.',
              'ঢাকা–মাওয়া মহাসড়কের পাশে, শ্রীনগর, মুন্সিগঞ্জ। মাওয়া যেতে হাতের ডানে।',
            ),
            mapEmbedUrl: map('Sreenagar, Munshiganj, Bangladesh'),
          },
          {
            tab: b('USA office, New York', 'যুক্তরাষ্ট্র অফিস, নিউইয়র্ক'),
            address: b(
              'Mijanur Rahman Mijan, Country Director, USA\n37-55 72nd Street, Jackson Heights, NY 11372',
              'মিজানুর রহমান মিজান, কান্ট্রি ডিরেক্টর, যুক্তরাষ্ট্র\n37-55 72nd Street, Jackson Heights, NY 11372',
            ),
            phone: '+1 516 920 4604',
            mapEmbedUrl: map('37-55 72nd Street, Jackson Heights, NY 11372'),
            directionsUrl: way('37-55 72nd Street, Jackson Heights, NY 11372'),
          },
        ],
        form: forms.message,
        heading: b('Write *to us*', 'আমাদের *লিখুন*'),
        submitLabel: b('Send the message', 'বার্তা পাঠান'),
        successTitle: b('Thank you, {name}.', 'ধন্যবাদ, {name}।'),
        successText: b(
          'We have your message and will call you.',
          'আপনার বার্তা পেয়েছি, আমরা ফোন করব।',
        ),
      },
      visit(b('Choose a day\n*for your visit*', 'আসার\n*দিন বেছে নিন*')),
    ],
  },

  /* ================= legal ================= */
  {
    slug: 'privacy-policy',
    title: b('Privacy policy', 'গোপনীয়তা নীতি'),
    meta: {
      title: b('Privacy policy', 'গোপনীয়তা নীতি'),
      description: b(
        'What Pushpodhara Properties Ltd. does with the name, phone number and message you send through this website, and how to have them deleted.',
        'এই ওয়েবসাইটে দেওয়া আপনার নাম, ফোন নম্বর ও বার্তা পুষ্পধারা প্রপার্টিজ লিমিটেড কীভাবে ব্যবহার করে এবং কীভাবে তা মুছে ফেলতে বলবেন।',
      ),
    },
    layout: () => [
      { blockType: 'gePageTop', heading: b('Privacy policy', 'গোপনীয়তা নীতি') },
      {
        blockType: 'geText',
        note: b('Last updated: 30 December 2026', 'সর্বশেষ হালনাগাদ: ৩০ ডিসেম্বর ২০২৬'),
        content: richBoth(
          `This page explains what Pushpodhara Properties Ltd. does with the information you give us on this website.

## What we collect

- The details you write in a form: your name, phone number, email address if you add one, the sector or plot you ask about, the day you choose and your message.
- The language you choose, saved in a small cookie so that the website opens in it.

## Why we need it

We use your details to call you back, to answer your question and to arrange a site visit. We do not sell them.

## Who can see it

Our own staff can see the messages. The companies that host this website and its database store them for us. We give information to an authority only when the law asks for it.

## Maps and other services

The contact page shows Google Maps, and the 3D city loads a drawing library from a public server. These companies receive your IP address when the page opens, and their own rules apply.

## How long we keep it

We keep a message as long as we need it to serve you, or as long as the law requires.

## Your choice

You can ask us to show, correct or delete your details. Write to [info@pushpodhara.com](mailto:info@pushpodhara.com) or call +880 2-48815135.`,
          `এই ওয়েবসাইটে আপনার দেওয়া তথ্য পুষ্পধারা প্রপার্টিজ লিমিটেড কীভাবে ব্যবহার করে, এই পাতায় তা বলা আছে।

## আমরা কী তথ্য নিই

- ফর্মে আপনি যা লেখেন: নাম, ফোন নম্বর, দিলে ইমেইল, যে সেক্টর বা প্লট নিয়ে জানতে চান, বেছে নেওয়া দিন ও আপনার বার্তা।
- আপনার বেছে নেওয়া ভাষা। একটি ছোট কুকিতে রাখা হয়, যাতে ওয়েবসাইট সেই ভাষায় খোলে।

## কেন দরকার

আপনাকে ফোন করতে, প্রশ্নের উত্তর দিতে আর সাইট ভিজিটের ব্যবস্থা করতে। আমরা এই তথ্য বিক্রি করি না।

## কারা দেখতে পারেন

আমাদের নিজস্ব কর্মীরা বার্তা দেখতে পারেন। যেসব প্রতিষ্ঠান এই ওয়েবসাইট ও ডেটাবেস হোস্ট করে, তারা আমাদের হয়ে তা সংরক্ষণ করে। আইন চাইলে তবেই কর্তৃপক্ষকে তথ্য দিই।

## ম্যাপ ও অন্যান্য সেবা

যোগাযোগ পাতায় গুগল ম্যাপ আছে, আর ৩ডি শহরটি একটি পাবলিক সার্ভার থেকে ড্রয়িং লাইব্রেরি নেয়। পাতা খুললে এই প্রতিষ্ঠানগুলো আপনার আইপি ঠিকানা পায়, তাদের নিজস্ব নীতি প্রযোজ্য।

## কত দিন রাখি

আপনাকে সেবা দিতে যত দিন দরকার, কিংবা আইন যত দিন রাখতে বলে।

## আপনার অধিকার

আপনার তথ্য দেখতে, ঠিক করতে বা মুছে ফেলতে বলতে পারেন। লিখুন [info@pushpodhara.com](mailto:info@pushpodhara.com) ঠিকানায়, অথবা ফোন করুন +880 2-48815135 নম্বরে।`,
        ),
      },
    ],
  },
  {
    slug: 'terms',
    title: b('Terms of use', 'ব্যবহারের শর্ত'),
    meta: {
      title: b('Terms of use', 'ব্যবহারের শর্ত'),
      description: b(
        'How to read the prices, pictures and plans on the website of Pushpodhara Properties Ltd., and which papers are binding when you buy a plot.',
        'পুষ্পধারা প্রপার্টিজ লিমিটেডের ওয়েবসাইটের দাম, ছবি ও প্ল্যান কীভাবে বুঝবেন, আর প্লট কেনার সময় কোন কাগজ কার্যকর।',
      ),
    },
    layout: () => [
      { blockType: 'gePageTop', heading: b('Terms of use', 'ব্যবহারের শর্ত') },
      {
        blockType: 'geText',
        note: b('Last updated: 30 December 2026', 'সর্বশেষ হালনাগাদ: ৩০ ডিসেম্বর ২০২৬'),
        content: richBoth(
          `This website gives information about Pushpodhara Properties Ltd. and Pushpo Eco City. By using it you accept these terms.

## Prices and installments

Prices are from the list of July 2026. The company can change them. The monthly amount on this website is an estimate. The price, the payment plan and the dates in your signed agreement are the ones that count.

## Pictures, maps and the 3D city

The 3D city and the pictures of homes show the plan and ideas, not finished work. Sizes, roads and places can change when the authorities or the engineers ask for it. The photos marked as photos of the site are real.

## Before you buy

Visit the site, ask for copies of the papers and let your own lawyer read them. A form sent on this website is a question, not a booking and not a contract.

## Texts and pictures

The texts, maps and pictures belong to Pushpodhara Properties Ltd. or are used with permission. Please ask us before you use them somewhere else.

## Links

We are not responsible for the content of other websites that we link to.

## Law

The law of Bangladesh applies. Questions? Write to [info@pushpodhara.com](mailto:info@pushpodhara.com).`,
          `এই ওয়েবসাইটে পুষ্পধারা প্রপার্টিজ লিমিটেড ও পুষ্প ইকো সিটি সম্পর্কে তথ্য দেওয়া হয়। ওয়েবসাইটটি ব্যবহার করলে আপনি এই শর্তগুলো মেনে নিচ্ছেন।

## দাম ও কিস্তি

দামগুলো জুলাই ২০২৬-এর তালিকা থেকে নেওয়া। কোম্পানি তা পরিবর্তন করতে পারে। এখানে দেখানো মাসিক কিস্তি আনুমানিক। আপনার স্বাক্ষরিত চুক্তিতে লেখা দাম, কিস্তির নিয়ম ও তারিখই কার্যকর।

## ছবি, ম্যাপ ও ৩ডি শহর

৩ডি শহর ও বাড়ির ছবিগুলো পরিকল্পনা ও ধারণা দেখায়, তৈরি কাজ নয়। কর্তৃপক্ষ বা প্রকৌশলীদের প্রয়োজনে মাপ, রাস্তা ও জায়গা বদলাতে পারে। যেগুলো সাইটের ছবি বলে লেখা আছে, সেগুলো আসল।

## কেনার আগে

সাইট দেখুন, কাগজের কপি চেয়ে নিন, নিজের আইনজীবীকে পড়তে দিন। এই ওয়েবসাইটের ফর্ম পাঠানো মানে প্রশ্ন করা, বুকিং বা চুক্তি নয়।

## লেখা ও ছবি

লেখা, ম্যাপ ও ছবির মালিক পুষ্পধারা প্রপার্টিজ লিমিটেড, অথবা অনুমতি নিয়ে ব্যবহার করা। অন্য কোথাও ব্যবহারের আগে আমাদের জিজ্ঞেস করুন।

## লিংক

আমরা যেসব ওয়েবসাইটের লিংক দিই, সেগুলোর বিষয়বস্তুর দায় আমাদের নয়।

## আইন

বাংলাদেশের আইন প্রযোজ্য। প্রশ্ন থাকলে লিখুন [info@pushpodhara.com](mailto:info@pushpodhara.com) ঠিকানায়।`,
        ),
      },
    ],
  },
]
