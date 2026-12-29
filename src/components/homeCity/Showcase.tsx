'use client'

import React, { useRef, useState } from 'react'

import { num } from '@/i18n'
import { Link, useLocale, useT } from '@/i18n/client'

import { lakh, POSITIONS, positionName, type Sector } from './money'
import { PICK, placeName, placeNote, placesOf, sectorUrl, SEE, send } from './places'

/* Pushpodhara: every sector as a project of its own: pictures from the model, places, prices. */

export const Showcase: React.FC<{
  sectors: Sector[]
  /** page of one sector: 0, 1 or 2 */
  only?: number
  children?: React.ReactNode
}> = ({ sectors, only, children }) => {
  const t = useT()
  const locale = useLocale()
  const n = (v: string | number) => num(v, locale)
  const [at, setAt] = useState(only ?? 0)
  const [id, setId] = useState<string | null>(null)
  const [evening, setEvening] = useState(false)
  const [met, setMet] = useState<string[]>([])
  const tabs = useRef<(HTMLButtonElement | null)[]>([])
  const s = sectors[at]
  const places = placesOf(at + 1)
  const scenes = places.filter((p) => p.picture)
  const now = scenes.find((p) => p.id === id) || scenes[0]
  const sized = places.filter((p) => p.bigha > 0).sort((a, b) => b.bigha - a.bigha)
  const most = Math.max(...sized.map((p) => p.bigha))
  const src = `/city/place-${now.id}-${evening ? 'eve' : 'day'}.webp`
  const stack = met.includes(src) ? met : [...met, src]
  const show = (sector: number, scene: string | null, eve = evening) => {
    setMet(stack.slice(-3))
    setAt(sector)
    setId(scene)
    setEvening(eve)
  }
  const move = (by: number) =>
    show(at, scenes[(scenes.indexOf(now) + by + scenes.length) % scenes.length].id)
  const drag = useRef<number | null>(null)
  return (
    <section className="ct-show" id="projects">
      <div className="ct-show-h">
        {children}
        {only === undefined && (
          <div
            aria-label={t('Sectors', 'সেক্টর')}
            className="ct-show-tabs"
            onKeyDown={(e) => {
              const by = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0
              if (!by) return
              const to = (at + by + sectors.length) % sectors.length
              show(to, null)
              tabs.current[to]?.focus()
            }}
            role="tablist"
          >
            {sectors.map((x, i) => (
              <button
                aria-controls="ct-show-panel"
                aria-selected={i === at}
                id={`ct-show-tab-${i}`}
                key={x.name}
                onClick={() => show(i, null)}
                ref={(el) => {
                  tabs.current[i] = el
                }}
                role="tab"
                tabIndex={i === at ? 0 : -1}
                type="button"
              >
                {x.name}
                <small>{x.state}</small>
              </button>
            ))}
          </div>
        )}
      </div>
      <div aria-label={s.name} className="ct-show-b" id="ct-show-panel" role="tabpanel">
        <div className="ct-show-l">
          <div
            className="ct-show-pic"
            onPointerCancel={() => (drag.current = null)}
            onPointerDown={(e) => (drag.current = e.clientX)}
            onPointerUp={(e) => {
              const by = drag.current === null ? 0 : e.clientX - drag.current
              drag.current = null
              if (Math.abs(by) > 50) move(by < 0 ? 1 : -1)
            }}
          >
            {stack.map((u) => (
              // eslint-disable-next-line @next/next/no-img-element -- ready-made pictures in one size
              <img
                alt={
                  u === src
                    ? t(
                        `${now.en}, Pushpo Eco City, picture from the model`,
                        `${now.bn}, পুষ্প ইকো সিটি, মডেলের ছবি`,
                      )
                    : ''
                }
                className={u === src ? 'on' : ''}
                draggable={false}
                height={1000}
                key={u}
                loading="lazy"
                src={u}
                width={1600}
              />
            ))}
            <button
              aria-checked={evening}
              className="ct-sun"
              onClick={() => show(at, now.id, !evening)}
              onPointerDown={(e) => e.stopPropagation()}
              role="switch"
              type="button"
            >
              <span>{t('Day', 'দিন')}</span>
              <i />
              <span>{t('Evening', 'সন্ধ্যা')}</span>
            </button>
            <div aria-live="polite" className="ct-show-c" key={now.id}>
              <h3>{placeName(now, t)}</h3>
              <p>{placeNote(now, t)}</p>
            </div>
            <button
              className="ct-see"
              onClick={() => send(SEE, now.id)}
              onPointerDown={(e) => e.stopPropagation()}
              type="button"
            >
              {t('Open in 3D', '৩ডি-তে দেখুন')}
            </button>
          </div>
          <div className="ct-show-s">
            {scenes.map((p) => (
              <button
                aria-pressed={p === now}
                key={p.id}
                onClick={() => show(at, p.id)}
                type="button"
              >
                {/* eslint-disable-next-line @next/next/no-img-element -- the same picture, small */}
                <img
                  alt=""
                  height={1000}
                  loading="lazy"
                  src={`/city/thumb-${p.id}-${evening ? 'eve' : 'day'}.webp`}
                  width={1600}
                />
                <span>{placeName(p, t)}</span>
              </button>
            ))}
          </div>
        </div>
        <div className="ct-show-r" key={at}>
          <p className="ct-show-p">
            <small>{t('Residential, from', 'আবাসিক, শুরু')}</small>
            <b>{n(lakh(s.price.other || s.price.south || 0, t))}</b> {t('a katha', 'প্রতি কাঠা')}
          </p>
          {s.text && <p className="ct-show-t">{s.text}</p>}
          <dl>
            {POSITIONS.filter((p) => p !== 'other' && s.price[p]).map((p) => (
              <div key={p}>
                <dt>{positionName(p, t)}</dt>
                <dd>{n(lakh(s.price[p]!, t))}</dd>
              </div>
            ))}
            {s.years.length > 0 && (
              <div>
                <dt>{t('Pay over', 'কিস্তির সময়')}</dt>
                <dd>
                  {n(s.years.join(t(' or ', ' বা ')))} {t('years', 'বছর')}
                </dd>
              </div>
            )}
          </dl>
          {s.priceNote && <p className="ct-small">{s.priceNote}</p>}
          <h3>{t('The large places, in bigha', 'বড় জায়গাগুলো, বিঘায়')}</h3>
          <ul className="ct-bars">
            {sized.map((p, i) => (
              <li key={p.id}>
                <button onClick={() => send(SEE, p.id)} type="button">
                  <span>{placeName(p, t)}</span>
                  <b>{n(p.bigha)}</b>
                  <i
                    style={{ '--w': `${(p.bigha / most) * 100}%`, '--i': i } as React.CSSProperties}
                  />
                </button>
              </li>
            ))}
          </ul>
          <a className="ct-btn" href="#plots" onClick={() => send(PICK, { sector: at })}>
            {t(`Choose a plot in ${s.name}`, `${s.name}-এ প্লট বাছুন`)}
          </a>
          {only === undefined && (
            <Link className="ct-link" href={sectorUrl(at + 1)}>
              {t(`More about ${s.name}`, `${s.name} নিয়ে আরও`)}
            </Link>
          )}
        </div>
      </div>
    </section>
  )
}
