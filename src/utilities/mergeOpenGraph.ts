import type { Metadata } from 'next'
import { getServerSideURL } from './getURL'

// Goldeneye: site name, text and share image of Pushpodhara
const defaultOpenGraph: Metadata['openGraph'] = {
  type: 'website',
  description:
    'Pushpodhara Properties Ltd. — স্বপ্ন সত্যি হবেই. Planned residential plots around Dhaka with roads, clean papers and easy installments.',
  images: [
    {
      url: `${getServerSideURL()}/pushpodhara-og.png`,
    },
  ],
  siteName: 'Pushpodhara',
  title: 'Pushpodhara',
}

export const mergeOpenGraph = (og?: Metadata['openGraph']): Metadata['openGraph'] => {
  return {
    ...defaultOpenGraph,
    ...og,
    images: og?.images ? og.images : defaultOpenGraph.images,
  }
}
