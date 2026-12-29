import type { Block, Field } from 'payload'

import { headingField, plainText, textField } from './fields'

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
      maxRows: 10,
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

export const cityBlocks: Block[] = [GeSectorsBlock, GeRoadBlock, GeScenesBlock]
