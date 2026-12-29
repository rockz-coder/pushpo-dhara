'use client'

import React, { useState } from 'react'

import { useLocale, useT } from '@/i18n/client'
import { telHref } from '@/utilities/linkHref'

/* Pushpodhara: the offices as a list; the map beside it shows the chosen one. */

export type Office = {
  name: string
  address: string
  phone: string
  hours: string
  map: string
  directions: string
}

export const Offices: React.FC<{ items: Office[] }> = ({ items }) => {
  const t = useT()
  const locale = useLocale()
  const [at, setAt] = useState(0)
  const now = items[at]
  return (
    <div className="cp-offices">
      <ul>
        {items.map((x, i) => (
          <li className={i === at ? 'on' : ''} key={x.name}>
            <button aria-pressed={i === at} onClick={() => setAt(i)} type="button">
              {x.name}
            </button>
            <address>
              {x.address && <span>{x.address}</span>}
              {x.phone && <a href={telHref(x.phone)}>{x.phone}</a>}
              {x.hours && <small>{x.hours}</small>}
              {x.directions && (
                <a
                  className="ct-link"
                  href={x.directions}
                  rel="noopener noreferrer"
                  target="_blank"
                >
                  {t('Way to this office', 'এই অফিসে যাওয়ার পথ')}
                </a>
              )}
            </address>
          </li>
        ))}
      </ul>
      <iframe
        key={now.map}
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
        src={`${now.map}${now.map.includes('hl=') ? '' : `&hl=${locale}`}`}
        title={t(`Map: ${now.name}`, `মানচিত্র: ${now.name}`)}
      />
    </div>
  )
}
