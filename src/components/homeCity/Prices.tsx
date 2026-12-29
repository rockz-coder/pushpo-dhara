'use client'

import React, { useState } from 'react'

import { num } from '@/i18n'
import { Link, useLocale, useT } from '@/i18n/client'

import { lakh, POSITIONS, positionName, type Sector } from './money'
import { sectorUrl } from './places'

/* Pushpodhara: prices of the three sectors as cards or as a table, and the plot sizes to scale. */

export const SIZES = [
  [3, 36, 60],
  [4, 40, 72],
  [5, 50, 72],
  [6, 60, 72],
  [10, 72, 100],
  [20, 144, 100],
] as const

/** One picture of the model for each sector. */
const PICTURE = ['work', 'park', 'stadium']

export const SectorCards: React.FC<{ sectors: Sector[] }> = ({ sectors }) => {
  const t = useT()
  const locale = useLocale()
  const n = (v: string | number) => num(v, locale)
  return (
    <ul className="cp-sectors">
      {sectors.map((s, i) => (
        <li key={s.name}>
          <Link href={sectorUrl(i + 1)}>
            <span className="cp-sector-p">
              {(['day', 'eve'] as const).map((light) => (
                // eslint-disable-next-line @next/next/no-img-element -- ready-made pictures in one size
                <img
                  alt={
                    light === 'day'
                      ? t(`${s.name} of Pushpo Eco City, model`, `পুষ্প ইকো সিটির ${s.name}, মডেল`)
                      : ''
                  }
                  className={light}
                  height={1000}
                  key={light}
                  loading="lazy"
                  src={`/city/place-${PICTURE[i]}-${light}.webp`}
                  width={1600}
                />
              ))}
            </span>
            <span className="cp-sector-t">
              <b>{s.name}</b>
              <small>{s.state}</small>
            </span>
            {s.text && <span className="cp-sector-x">{s.text}</span>}
            <span className="cp-sector-c">
              {t('From', 'শুরু')} <b>{n(lakh(s.price.other || 0, t))}</b> {t('a katha', 'প্রতি কাঠা')}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  )
}

export const PriceTable: React.FC<{ sectors: Sector[]; down: number; note?: string | null }> = ({
  sectors,
  down,
  note,
}) => {
  const t = useT()
  const locale = useLocale()
  const n = (v: string | number) => num(v, locale)
  const [size, setSize] = useState(1)
  const price = (v: number | null) => (v ? n(lakh(v * size, t)) : '–')
  return (
    <div className="cp-prices">
      <div className="cp-prices-s">
        <span id="cp-size">{t('Show the price of', 'যে দাম দেখাবে')}</span>
        <div aria-labelledby="cp-size" className="ct-choice" role="group">
          {[1, ...SIZES.map((x) => x[0])].map((k) => (
            <button aria-pressed={size === k} key={k} onClick={() => setSize(k)} type="button">
              {k === 1 ? t('one katha', 'এক কাঠা') : t(`${k} katha`, `${n(k)} কাঠা`)}
            </button>
          ))}
        </div>
      </div>
      <table>
        <caption className="sr-only">
          {t('Plot prices in Pushpo Eco City', 'পুষ্প ইকো সিটির প্লটের দাম')}
        </caption>
        <thead>
          <tr>
            <td />
            {sectors.map((s, i) => (
              <th key={s.name} scope="col">
                <Link href={sectorUrl(i + 1)}>{s.name}</Link>
                <small>{s.state}</small>
              </th>
            ))}
          </tr>
        </thead>
        <tbody aria-live="polite">
          {POSITIONS.map((p) => (
            <tr key={p}>
              <th scope="row">{positionName(p, t)}</th>
              {sectors.map((s) => (
                <td key={s.name}>
                  <span key={size}>{price(s.price[p])}</span>
                </td>
              ))}
            </tr>
          ))}
          <tr className="quiet">
            <th scope="row">{t('Booking and down payment', 'বুকিং ও ডাউন পেমেন্ট')}</th>
            {sectors.map((s) => (
              <td key={s.name}>{n(down)}%</td>
            ))}
          </tr>
          <tr className="quiet">
            <th scope="row">{t('Pay the rest over', 'বাকিটা কিস্তিতে')}</th>
            {sectors.map((s) => (
              <td key={s.name}>
                {n(s.years.join(t(' or ', ' বা ')))} {t('years', 'বছর')}
              </td>
            ))}
          </tr>
        </tbody>
      </table>
      <p className="ct-small">
        {sectors.some((s) => s.priceNote) &&
          sectors
            .filter((s) => s.priceNote)
            .map((s) => `${s.name}: ${s.priceNote} `)
            .join('')}
        {note}
      </p>
    </div>
  )
}

export const PlotSizes: React.FC = () => {
  const t = useT()
  const locale = useLocale()
  const n = (v: string | number) => num(v, locale)
  const [at, setAt] = useState(2)
  const [k, w, d] = SIZES[at]
  return (
    <div className="cp-sizes">
      <div className="cp-sizes-m">
        <div className="cp-land">
          {SIZES.map(([katha, front, deep], i) => (
            <button
              aria-pressed={i === at}
              key={katha}
              onClick={() => setAt(i)}
              onPointerEnter={(e) => e.pointerType === 'mouse' && setAt(i)}
              style={{ '--f': front, '--d': deep } as React.CSSProperties}
              type="button"
            >
              <i />
              <b>{n(katha)}</b>
              <span className="sr-only">{t('katha', 'কাঠা')}</span>
            </button>
          ))}
        </div>
        <div aria-hidden className="cp-lane">
          <i />
        </div>
      </div>
      <dl aria-live="polite">
        <div className="big">
          <dt>{t('Plot', 'প্লট')}</dt>
          <dd>{k === 20 ? t('1 bigha', '১ বিঘা') : t(`${k} katha`, `${n(k)} কাঠা`)}</dd>
        </div>
        <div>
          <dt>{t('Front × depth', 'সামনে × গভীরতা')}</dt>
          <dd>
            {n(w)} × {n(d)} {t('ft', 'ফুট')}
          </dd>
        </div>
        <div>
          <dt>{t('Land', 'জমি')}</dt>
          <dd>
            {n((k * 720).toLocaleString('en-IN'))} {t('sq ft', 'বর্গফুট')}
          </dd>
        </div>
        <div>
          <dt>{t('In decimal', 'শতাংশে')}</dt>
          <dd>{n(+(k * 1.65).toFixed(2))}</dd>
        </div>
      </dl>
    </div>
  )
}
