import type { Block, Field } from 'payload'

import { buttonsField, headingField, plainText, textField } from './fields'

/*
 * Pushpodhara: page blocks made for the home design "City model" (src/components/homeCity).
 * They are ordinary blocks: every text, number and picture is changed in Pages → Content.
 */

const lakh = (name: string, label: string): Field => ({
  name,
  type: 'number',
  label,
  min: 0,
  admin: { width: '25%', placeholder: '11.5' },
})

/* ---------------- Sectors and plot prices ---------------- */
export const GeSectorsBlock: Block = {
  slug: 'geSectors',
  interfaceName: 'GeSectorsBlock',
  labels: { singular: 'Sectors and plot prices', plural: 'Sectors and plot prices' },
  fields: [
    headingField('Choose your *plot.*'),
    textField('text', 'Text', undefined, 2),
    {
      type: 'collapsible',
      label: 'Section before it: the city, sector by sector',
      fields: [
        plainText('showHeading', 'Heading', { placeholder: 'The city, *sector by sector.*' }),
        textField('showText', 'Text', undefined, 2),
      ],
    },
    {
      name: 'sectors',
      type: 'array',
      label: 'Sectors',
      minRows: 1,
      maxRows: 3,
      admin: {
        initCollapsed: true,
        description:
          'Row 1 = Sector 1 on the city model, row 2 = Sector 2, row 3 = Sector 3. The prices are also used by the plot chooser.',
      },
      fields: [
        {
          type: 'row',
          fields: [
            plainText('name', 'Name', { required: true, width: '50%', placeholder: 'Sector 1' }),
            plainText('state', 'State', { width: '50%', placeholder: 'Developed' }),
          ],
        },
        textField('text', 'Text', undefined, 2),
        {
          type: 'row',
          fields: [
            lakh('corner', 'Corner plot (lakh taka per katha)'),
            lakh('south', 'South facing'),
            lakh('other', 'Other residential'),
            lakh('commercial', 'Commercial'),
          ],
        },
        {
          type: 'row',
          fields: [
            plainText('years', 'Years to pay', {
              localized: false,
              width: '30%',
              placeholder: '3, 5',
            }),
            plainText('priceNote', 'Note under the prices (optional)', {
              width: '70%',
              placeholder: 'Except blocks A, B, C and D',
            }),
          ],
        },
      ],
    },
    {
      type: 'row',
      fields: [
        {
          name: 'downPercent',
          type: 'number',
          label: 'Booking + down payment (%)',
          defaultValue: 20,
          min: 0,
          max: 100,
          admin: { width: '30%' },
        },
        plainText('buttonLabel', 'Button text', {
          width: '70%',
          placeholder: 'Ask about this plot',
        }),
      ],
    },
    textField('note', 'Small text under the result', undefined, 2),
  ],
}

/* ---------------- The way there ---------------- */
export const GeRoadBlock: Block = {
  slug: 'geRoad',
  interfaceName: 'GeRoadBlock',
  labels: { singular: 'Location: the way there', plural: 'Location: the way there' },
  fields: [
    headingField('Twenty-two kilometres from *Zero Point.*'),
    textField('text', 'Text', undefined, 3),
    { name: 'image', type: 'upload', relationTo: 'media', label: 'Photo' },
    {
      type: 'row',
      fields: [
        plainText('from', 'Start of the line', { width: '35%', placeholder: 'Dhaka Zero Point' }),
        {
          name: 'fromKm',
          type: 'number',
          label: 'Kilometres to the project',
          min: 0,
          admin: { width: '15%' },
        },
        plainText('to', 'End of the line', { width: '35%', placeholder: 'Padma Bridge' }),
        {
          name: 'toKm',
          type: 'number',
          label: 'Kilometres from the project',
          min: 0,
          admin: { width: '15%' },
        },
      ],
    },
    plainText('project', 'Name of the project on the line', { placeholder: 'Pushpo Eco City' }),
    plainText('question', 'Question above the places', { placeholder: 'Where do you start from?' }),
    {
      name: 'stops',
      type: 'array',
      label: 'Places and minutes',
      maxRows: 8,
      admin: { initCollapsed: true },
      fields: [
        {
          type: 'row',
          fields: [
            plainText('place', 'Place', { required: true, width: '70%', placeholder: 'Farmgate' }),
            {
              name: 'minutes',
              type: 'number',
              label: 'Minutes',
              required: true,
              min: 1,
              admin: { width: '30%' },
            },
          ],
        },
      ],
    },
  ],
}

/* ---------------- Photos and facts ---------------- */
export const GeScenesBlock: Block = {
  slug: 'geScenes',
  interfaceName: 'GeScenesBlock',
  labels: { singular: 'Photos and facts', plural: 'Photos and facts' },
  fields: [
    {
      name: 'look',
      type: 'select',
      label: 'Look',
      required: true,
      defaultValue: 'panels',
      options: [
        { label: 'Tall photos that open (home zones)', value: 'panels' },
        { label: 'One large photo with big facts, dark', value: 'nature' },
        { label: 'Lists without photos', value: 'lists' },
        { label: 'Photo wall', value: 'wall' },
        { label: 'Papers (title and proof)', value: 'papers' },
        { label: 'Photo and text in turn', value: 'rows' },
        { label: 'Lines: title left, text right', value: 'ledger' },
        { label: 'Two large statements side by side', value: 'duo' },
        { label: 'Large names', value: 'names' },
        { label: 'Roads to scale (title = width in feet)', value: 'roads' },
        { label: 'Brochure and maps (open large, download)', value: 'files' },
      ],
    },
    headingField(),
    textField('text', 'Text (optional)', undefined, 3),
    {
      name: 'image',
      type: 'upload',
      relationTo: 'media',
      label: 'Large photo (only for the dark look)',
    },
    {
      name: 'items',
      type: 'array',
      label: 'Items',
      minRows: 1,
      maxRows: 16,
      admin: {
        initCollapsed: true,
        description: 'For "Lists": write every point of the text on its own line.',
      },
      fields: [
        plainText('title', 'Title', { required: true }),
        textField('text', 'Text', undefined, 3),
        { name: 'image', type: 'upload', relationTo: 'media', label: 'Photo' },
      ],
    },
  ],
}

const SECTOR_CHOICES = ['1', '2', '3'].map((value) => ({ label: `Sector ${value}`, value }))

/* ---------------- Top of a page ---------------- */
export const GePageTopBlock: Block = {
  slug: 'gePageTop',
  interfaceName: 'GePageTopBlock',
  labels: { singular: 'Top of a page', plural: 'Tops of a page' },
  fields: [
    headingField('A city *beside the highway.*', true),
    textField('text', 'Text', undefined, 3),
    {
      name: 'image',
      type: 'upload',
      relationTo: 'media',
      label: 'Large photo (empty = only words)',
    },
    buttonsField(),
    {
      name: 'facts',
      type: 'array',
      label: 'Numbers under the photo',
      maxRows: 4,
      admin: { initCollapsed: true },
      fields: [
        {
          type: 'row',
          fields: [
            plainText('value', 'Number', { required: true, width: '40%', placeholder: '3,500' }),
            plainText('label', 'Text', { required: true, width: '60%', placeholder: 'acres' }),
          ],
        },
      ],
    },
  ],
}

/* ---------------- One sector on the 3D city (top of a sector page) ---------------- */
export const GeSectorStageBlock: Block = {
  slug: 'geSectorStage',
  interfaceName: 'GeSectorStageBlock',
  labels: { singular: 'Sector on the 3D city', plural: 'Sectors on the 3D city' },
  fields: [
    {
      name: 'sector',
      type: 'select',
      label: 'Sector',
      required: true,
      defaultValue: '1',
      options: SECTOR_CHOICES,
    },
    headingField('Sector 1', true),
    textField('text', 'Text', undefined, 3),
    buttonsField(),
  ],
}

/* ---------------- Prices, from the block "Sectors and plot prices" of the Home page ---------------- */
export const GePriceListBlock: Block = {
  slug: 'gePriceList',
  interfaceName: 'GePriceListBlock',
  labels: { singular: 'Prices of the plots', plural: 'Prices of the plots' },
  fields: [
    {
      name: 'look',
      type: 'select',
      label: 'Look',
      required: true,
      defaultValue: 'table',
      options: [
        { label: 'Price table', value: 'table' },
        { label: 'Three sectors with pictures and links', value: 'cards' },
        { label: 'One sector: pictures, prices, places', value: 'pictures' },
        { label: 'Plot chooser with a 3D house', value: 'chooser' },
        { label: 'Plot sizes to scale', value: 'sizes' },
      ],
      admin: {
        description:
          'The prices are written only once: Pages → Home → Content → "Sectors and plot prices".',
      },
    },
    {
      name: 'sector',
      type: 'select',
      label: 'Sector',
      options: SECTOR_CHOICES,
      admin: {
        condition: (_, s) => s?.look === 'pictures' || s?.look === 'chooser',
        description: 'Pictures: this sector. Plot chooser: this sector is chosen first.',
      },
    },
    headingField(),
    textField('text', 'Text (optional)', undefined, 3),
  ],
}

export const cityBlocks: Block[] = [
  GeSectorsBlock,
  GeRoadBlock,
  GeScenesBlock,
  GePageTopBlock,
  GeSectorStageBlock,
  GePriceListBlock,
]

/** The sections offered in Pages → Content. The older ones stay in the code, but cannot be added. */
export const SITE_BLOCKS = [
  'gePageTop',
  'geHomeHero',
  'geSectorStage',
  'gePriceList',
  'geSectors',
  'geRoad',
  'geScenes',
  'geImageText',
  'geSteps',
  'geTeam',
  'geTestimonials',
  'geAccordion',
  'geCtaBand',
  'geContactForm',
  'geVisitForm',
  'geText',
]
