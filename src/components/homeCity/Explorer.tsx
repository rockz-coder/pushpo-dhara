'use client'

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'

import { num } from '@/i18n'
import { useLocale, useT } from '@/i18n/client'

import { lakh, POSITIONS, positionName, type Sector } from './money'
import {
  listen,
  PICK,
  type Place,
  placeName,
  placeNote,
  PLACES,
  placesOf,
  SEE,
  send,
} from './places'
import { loadThree } from './three'

/* Pushpodhara: the first screen. Pushpo Eco City as a live model the visitor can explore. */

type View = 'all' | 'free' | 1 | 2 | 3
type Plot = {
  x: number
  y: number
  front: number
  depth: number
  angle: number
  katha: number
  sector: number
  block: string | null
}
type City = {
  go: (v: View) => void
  look: (p: { x: number; z: number; far?: number; turn?: number; up?: number } | null) => void
  evening: (on: boolean) => void
  show: (layer: string | null) => void
  plot: (x: number, y: number) => Plot | null
  hover: (p: Plot | null) => void
  choose: (p: Plot | null) => void
  drag: (dx: number, dy: number) => void
  zoom: (k: number) => void
  pointer: (x: number, y: number) => void
  awake: (v: boolean) => void
  resize: () => void
  destroy: () => void
}
type Pin = {
  view: View
  at: [number, number, number]
  name: [string, string]
  bigha?: number
  to?: View
  place?: Place
}

const find = (id: string) => PLACES.find((p) => p.id === id)!
const pinOf = (p: Place, view: View): Pin => ({
  view,
  at: [p.x, p.z, p.high],
  name: [p.en, p.bn],
  bigha: p.bigha,
  place: p,
})
/** Names on the first picture: of the Home page (0) and of each sector page. */
const FIRST: Record<number, string[]> = {
  0: ['mosque', 'park', 'lake2'],
  1: ['work', 'fun', 'health'],
  2: ['mosque', 'park', 'fire'],
  3: ['stadium', 'medical', 'study3'],
}
/** Where the camera starts on a sector page. */
const START: Record<number, object> = {
  1: { at: [141, 50], far: 21, turn: 0.95, up: 0.2 },
  2: { at: [82, 46], far: 25, turn: 0.55, up: 0.24 },
  3: { at: [31, 47], far: 23, turn: 0.7, up: 0.24 },
}
const pinsOf = (start = 0): Pin[] => [
  ...FIRST[start].map((id) => pinOf(find(id), 'all')),
  { view: 'free', at: [109, 60, 1], name: ['Sector 1', 'সেক্টর ১'], to: 1 },
  { view: 'free', at: [79, 50, 1], name: ['Sector 2', 'সেক্টর ২'], to: 2 },
  { view: 'free', at: [42, 52, 1], name: ['Sector 3', 'সেক্টর ৩'], to: 3 },
  { view: 'free', at: [139.5, 72, 0.3], name: ['Dhaka–Mawa Highway', 'ঢাকা–মাওয়া মহাসড়ক'] },
  ...PLACES.map((p) => pinOf(p, p.sector as View)),
]

/** Kinds of places the visitor can light up. Colours as in model/scene.js (LAYERS). */
const LAYERS: [string, string, [string, string]][] = [
  ['1', '#2fae4a', ['Parks', 'পার্ক']],
  ['water', '#18a5c9', ['Lakes', 'লেক']],
  ['3', '#f0a21c', ['Education', 'শিক্ষা']],
  ['2', '#e0303b', ['Health', 'স্বাস্থ্য']],
  ['5', '#8a57d6', ['Mosques', 'মসজিদ']],
  ['4', '#3a7be0', ['Shops and offices', 'দোকান ও অফিস']],
  ['6', '#e56a2e', ['Condominiums', 'কন্ডোমিনিয়াম']],
]
const FEET: Record<number, [number, number]> = {
  3: [36, 60],
  4: [40, 72],
  5: [50, 72],
  6: [60, 72],
  10: [72, 100],
  20: [144, 100],
}
/** The map and the plot table give different sizes for these blocks: never name one here. */
const sizeKnown = (p: Plot) => !(p.sector === 3 && (!p.block || 'BEI'.includes(p.block)))

export const CityStage: React.FC<{
  children: React.ReactNode
  sectors: Sector[]
  chooser: boolean
  /** page of one sector: the model starts there */
  start?: 1 | 2 | 3
}> = ({ children, sectors, chooser, start }) => {
  const t = useT()
  const locale = useLocale()
  const PINS = useMemo(() => pinsOf(start), [start])
  const n = (v: string | number) => num(v, locale)
  const canvas = useRef<HTMLCanvasElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const hero = useRef<HTMLElement>(null)
  const text = useRef<HTMLDivElement>(null)
  const tip = useRef<HTMLDivElement>(null)
  const city = useRef<City | null>(null)
  const pins = useRef<(HTMLElement | null)[]>([])
  const [view, setView] = useState<View>('all')
  const [place, setPlace] = useState<Place | null>(null)
  const [plot, setPlot] = useState<Plot | null>(null)
  const [over, setOver] = useState<Plot | null>(null)
  const [layer, setLayer] = useState<string | null>(null)
  const [evening, setEvening] = useState(false)
  const [state, setState] = useState<'wait' | 'live' | 'photo'>('wait')
  const shown = useRef<View>('all')
  const waiting = useRef<Place | null>(null)

  const go = useCallback((v: View) => {
    shown.current = v
    waiting.current = null
    setView(v)
    setPlace(null)
    setPlot(null)
    city.current?.choose(null)
    city.current?.go(v)
  }, [])
  const open = useCallback((p: Place) => {
    shown.current = p.sector as View
    waiting.current = p
    setView(p.sector as View)
    setPlace(p)
    setPlot(null)
    city.current?.choose(null)
    city.current?.look(p)
  }, [])
  const step = (by: number) =>
    open(PLACES[(PLACES.indexOf(place!) + by + PLACES.length) % PLACES.length])
  const light = (id: string) => {
    const next = layer === id ? null : id
    setLayer(next)
    city.current?.show(next)
    if (next && view === 'all') go('free')
  }

  // other parts of the page can ask for a place
  useEffect(
    () =>
      listen<string>(SEE, (id) => {
        const p = PLACES.find((x) => x.id === id)
        if (p) open(p)
        hero.current?.scrollIntoView({ behavior: 'smooth' })
      }),
    [open],
  )

  useEffect(() => {
    let gone = false
    const el = canvas.current!
    const box = stage.current!
    const small = window.innerWidth < 900
    const sizes: number[] = []
    const still = matchMedia('(prefers-reduced-motion:reduce)').matches
    const test = document.createElement('canvas')
    if (!test.getContext('webgl')) {
      queueMicrotask(() => setState('photo'))
      return
    }
    const begin = async () => {
      const [THREE, { createCity }, plan] = await Promise.all([
        loadThree(),
        import('./model/scene.js'),
        import('./model/plan.json'),
      ])
      if (gone) return
      city.current = createCity({
        THREE,
        canvas: el,
        plan: plan.default,
        small,
        still,
        home: start ? START[start] : undefined,
        picture: (name: string) => `/city/ground-${name}.webp`,
        onReady: () => !gone && setState('live'),
        onFrame: (
          project: (x: number, z: number, y: number) => [number, number, boolean],
          calm: boolean,
        ) => {
          const w = box.clientWidth
          const h = box.clientHeight
          // names stay below the words of the first screen and never cover each other
          const top = small
            ? 60
            : (text.current?.offsetTop || 0) + (text.current?.offsetHeight || 0)
          const card = small || shown.current === 'all' ? 0 : w * 0.36
          const taken: number[][] = []
          // the opened place first, then the others where there is room
          const order = pins.current.map((_, i) => i)
          const now = PINS.findIndex(
            (p) => p.place && p.place === waiting.current && p.view === shown.current,
          )
          if (now >= 0) order.unshift(...order.splice(now, 1))
          order.forEach((i) => {
            const p = pins.current[i]
            if (!p) return
            const pin = PINS[i]
            const [x, y, front] = project(pin.at[0], pin.at[1], pin.at[2])
            const on =
              calm &&
              front &&
              pin.view === shown.current &&
              x > Math.max(20, pin.view === 'free' ? 20 : card) &&
              x < w - 20 &&
              y > 130 &&
              y < h - 96
            p.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0)`
            // long names near the right side open to the left
            const left = x > w - (small ? 190 : 330)
            p.classList.toggle('left', left)
            const wide = (sizes[i] ||= (p.lastElementChild as HTMLElement).offsetWidth)
            const me = [left ? x - wide : x, y - 92, left ? x : x + wide, y - 34]
            // the buttons on the right stay free
            const tools = !small && pin.view !== 'all' && me[2] > w - 270 && y > h - 540
            const free =
              on &&
              !tools &&
              (pin.view !== 'all' || me[1] > top - 14) &&
              !taken.some((o) => me[0] < o[2] && me[2] > o[0] && me[1] < o[3] && me[3] > o[1])
            if (free) taken.push(me)
            p.classList.toggle('on', free)
          })
        },
      }) as City
      if (waiting.current) city.current.look(waiting.current)
      else if (shown.current !== 'all') city.current.go(shown.current)
    }
    const idle = window.setTimeout(() => begin().catch(() => !gone && setState('photo')), 60)
    const size = new ResizeObserver(() => city.current?.resize())
    size.observe(box)
    const seen = new IntersectionObserver(([e]) => city.current?.awake(e.isIntersecting))
    seen.observe(box)
    return () => {
      gone = true
      clearTimeout(idle)
      size.disconnect()
      seen.disconnect()
      city.current?.destroy()
      city.current = null
    }
  }, [PINS, start])

  const hold = useRef<{ x: number; y: number; moved: number } | null>(null)
  const under = (e: React.PointerEvent) => {
    const b = e.currentTarget.getBoundingClientRect()
    return city.current?.plot(e.clientX - b.left, e.clientY - b.top) || null
  }
  const pick = (p: Plot | null) => {
    if (!p) return
    waiting.current = null
    shown.current = p.sector as View
    setView(p.sector as View)
    setPlace(null)
    setPlot(p)
    setOver(null)
    city.current?.look({ x: p.x, z: p.y, far: 11, turn: 0.6, up: 0.42 })
    city.current?.choose(p)
  }
  const s = typeof view === 'number' ? sectors[view - 1] : null
  const inSector = typeof view === 'number' ? placesOf(view) : []
  const sizeText = (p: Plot) =>
    sizeKnown(p)
      ? t(`${p.katha} katha plot`, `${n(p.katha)} কাঠার প্লট`)
      : t('Residential plot', 'আবাসিক প্লট')
  const whereText = (p: Plot) =>
    [
      sectors[p.sector - 1]?.name || t(`Sector ${p.sector}`, `সেক্টর ${n(p.sector)}`),
      p.block &&
        (p.block.startsWith('VIP')
          ? t(p.block, `ভিআইপি-${n(p.block.slice(4))}`)
          : t(`Block ${p.block}`, `ব্লক ${p.block}`)),
    ]
      .filter(Boolean)
      .join(', ')
  const close = (
    <button
      aria-label={t('Close', 'বন্ধ করুন')}
      className="ct-x"
      onClick={() => (place || plot ? go(view) : go('free'))}
      type="button"
    />
  )

  return (
    <section
      className={`ct-hero ${view === 'all' ? '' : 'near'} ${evening ? 'eve' : ''} ${state}`}
      id="city"
      ref={hero}
    >
      <div className="ct-stage" ref={stage}>
        {/* eslint-disable-next-line @next/next/no-img-element -- only when 3D is not possible */}
        {state === 'photo' && <img alt="" src="/city/city.webp" />}
        <canvas
          aria-label={t(
            'Model of Pushpo Eco City made from the master plan: three sectors, lakes, parks and the Dhaka–Mawa Highway',
            'মাস্টারপ্ল্যান থেকে তৈরি পুষ্প ইকো সিটির মডেল: তিনটি সেক্টর, লেক, পার্ক ও ঢাকা–মাওয়া মহাসড়ক',
          )}
          onPointerCancel={() => (hold.current = null)}
          onPointerDown={(e) => {
            hold.current = { x: e.clientX, y: e.clientY, moved: 0 }
            e.currentTarget.setPointerCapture(e.pointerId)
          }}
          onPointerLeave={() => {
            city.current?.pointer(0, 0)
            city.current?.hover(null)
            setOver(null)
          }}
          onPointerMove={(e) => {
            const h = hold.current
            if (h) {
              const [dx, dy] = [e.clientX - h.x, e.clientY - h.y]
              h.moved += Math.abs(dx) + Math.abs(dy)
              city.current?.drag(-dx / 420, e.pointerType === 'mouse' ? dy / 700 : 0)
              h.x = e.clientX
              h.y = e.clientY
            } else if (e.pointerType === 'mouse') {
              const b = e.currentTarget.getBoundingClientRect()
              const [x, y] = [e.clientX - b.left, e.clientY - b.top]
              city.current?.pointer((x / b.width - 0.5) * -2, (y / b.height - 0.5) * 2)
              const p = under(e)
              if (p?.x !== over?.x || p?.y !== over?.y) {
                city.current?.hover(p)
                setOver(p)
              }
              if (tip.current)
                tip.current.style.transform = `translate3d(${Math.min(x + 18, b.width - 230)}px,${y + 20}px,0)`
            }
          }}
          onPointerUp={(e) => {
            if (hold.current && hold.current.moved < 7) pick(under(e))
            hold.current = null
          }}
          ref={canvas}
          role="img"
        />
        <div className="ct-pins">
          {PINS.map((p, i) => {
            const words = (
              <>
                <i />
                <span>
                  <b>{t(...p.name)}</b>
                  {!!p.bigha && (
                    <small>
                      {n(p.bigha)} {t('bigha', 'বিঘা')}
                    </small>
                  )}
                </span>
              </>
            )
            const on = place && p.place === place && p.view === place.sector
            return p.to || p.place ? (
              <button
                className={`ct-pin ${on ? 'now' : ''}`}
                key={i}
                onClick={() => (p.place ? open(p.place) : go(p.to!))}
                ref={(el) => {
                  pins.current[i] = el
                }}
                tabIndex={-1}
                type="button"
              >
                {words}
              </button>
            ) : (
              <span
                className="ct-pin"
                key={i}
                ref={(el) => {
                  pins.current[i] = el
                }}
              >
                {words}
              </span>
            )
          })}
        </div>
        <div aria-hidden className={`ct-tip ${over ? 'on' : ''}`} ref={tip}>
          {over && (
            <>
              <b>{sizeText(over)}</b>
              <span>{whereText(over)}</span>
            </>
          )}
        </div>
      </div>
      <div className="ct-words" inert={view !== 'all'} ref={text}>
        {children}
      </div>

      <div aria-live="polite" className="ct-facts">
        {plot ? (
          <div key={`${plot.x}-${plot.y}`}>
            {close}
            <p className="ct-state">{whereText(plot)}</p>
            <h2>{sizeText(plot)}</h2>
            <dl>
              {sizeKnown(plot) ? (
                <>
                  <div>
                    <dt>{t('Measures', 'মাপ')}</dt>
                    <dd>
                      {n(FEET[plot.katha].join(' × '))} {t('ft', 'ফুট')}
                    </dd>
                  </div>
                  <div>
                    <dt>{t('Land', 'জমি')}</dt>
                    <dd>
                      {n((plot.katha * 720).toLocaleString('en-IN'))} {t('sq ft', 'বর্গফুট')}
                    </dd>
                  </div>
                </>
              ) : (
                <div>
                  <dt>{t('Size', 'মাপ')}</dt>
                  <dd>{t('Ask us for this block', 'এই ব্লকের জন্য জেনে নিন')}</dd>
                </div>
              )}
              {!!sectors[plot.sector - 1]?.price.other && (
                <div>
                  <dt>{t('Residential, from', 'আবাসিক, শুরু')}</dt>
                  <dd>
                    {n(lakh(sectors[plot.sector - 1].price.other!, t))}{' '}
                    <small>{t('a katha', 'প্রতি কাঠা')}</small>
                  </dd>
                </div>
              )}
            </dl>
            <p className="ct-small">
              {t(
                'From the master plan. Ask us if this plot is still free.',
                'মাস্টারপ্ল্যান থেকে নেওয়া। প্লটটি খালি আছে কি না জেনে নিন।',
              )}
            </p>
            {chooser && (
              <a
                className="ct-btn"
                href="#plots"
                onClick={() =>
                  send(PICK, {
                    sector: plot.sector - 1,
                    size: sizeKnown(plot) ? plot.katha : undefined,
                  })
                }
              >
                {t('See price and house', 'দাম ও বাড়ি দেখুন')}
              </a>
            )}
          </div>
        ) : place ? (
          <div key={place.id}>
            {close}
            <p className="ct-state">
              {sectors[place.sector - 1]?.name} · {n(PLACES.indexOf(place) + 1)}/{n(PLACES.length)}
            </p>
            <h2>{placeName(place, t)}</h2>
            {place.bigha > 0 && (
              <p className="ct-big">
                {n(place.bigha)} <small>{t('bigha', 'বিঘা')}</small>
              </p>
            )}
            <p>{placeNote(place, t)}</p>
            <div className="ct-step">
              <button onClick={() => step(-1)} type="button">
                {t('Back', 'আগেরটি')}
              </button>
              <button className="next" onClick={() => step(1)} type="button">
                {t('Next place', 'পরের জায়গা')}
              </button>
            </div>
          </div>
        ) : (
          s && (
            <div key={s.name}>
              {close}
              {s.state && <p className="ct-state">{s.state}</p>}
              <h2>{s.name}</h2>
              {s.text && <p className="ct-about">{s.text}</p>}
              <dl>
                {POSITIONS.map((p) =>
                  s.price[p] ? (
                    <div key={p}>
                      <dt>{positionName(p, t)}</dt>
                      <dd>
                        {n(lakh(s.price[p]!, t))} <small>{t('a katha', 'প্রতি কাঠা')}</small>
                      </dd>
                    </div>
                  ) : null,
                )}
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
              {chooser && (
                <a
                  className="ct-btn"
                  href="#plots"
                  onClick={() => send(PICK, { sector: (view as number) - 1 })}
                >
                  {t('Choose a plot here', 'এখানে প্লট বাছুন')}
                </a>
              )}
              <button className="ct-link" onClick={() => open(inSector[0])} type="button">
                {t('See its places', 'এর জায়গাগুলো দেখুন')}
              </button>
            </div>
          )
        )}
      </div>

      <div className="ct-tools">
        <div aria-label={t('Show on the model', 'মডেলে দেখান')} className="ct-layers" role="group">
          {LAYERS.map(([id, colour, name]) => (
            <button
              aria-pressed={layer === id}
              key={id}
              onClick={() => light(id)}
              style={{ '--c': colour } as React.CSSProperties}
              type="button"
            >
              {t(...name)}
            </button>
          ))}
        </div>
        <div className="ct-zoom">
          <button
            aria-label={t('Closer', 'কাছে')}
            onClick={() => city.current?.zoom(0.72)}
            type="button"
          />
          <button
            aria-label={t('Further away', 'দূরে')}
            onClick={() => city.current?.zoom(1.38)}
            type="button"
          />
        </div>
      </div>

      <div className="ct-dock">
        <div aria-label={t('Look at the city', 'শহরটি দেখুন')} className="ct-tabs" role="group">
          <button
            aria-pressed={view === 'free'}
            onClick={() => go(view === 'free' ? 'all' : 'free')}
            type="button"
          >
            <b>{t('Whole city', 'পুরো শহর')}</b>
            <span>{t('3,500 acres', '৩,৫০০ একর')}</span>
          </button>
          {sectors.map((x, i) => (
            <button
              aria-pressed={view === i + 1}
              key={x.name}
              onClick={() => go((i + 1) as View)}
              type="button"
            >
              <b>{x.name}</b>
              <span>{x.state}</span>
            </button>
          ))}
          <button
            className="tour"
            onClick={() => open(place || (start ? placesOf(start)[0] : PLACES[0]))}
            type="button"
          >
            <b>{t('Take the tour', 'ঘুরে দেখুন')}</b>
            <span>
              {n(PLACES.length)} {t('places', 'টি জায়গা')}
            </span>
          </button>
        </div>
        <button
          aria-checked={evening}
          className="ct-sun"
          onClick={() => {
            city.current?.evening(!evening)
            setEvening(!evening)
          }}
          role="switch"
          type="button"
        >
          <span>{t('Day', 'দিন')}</span>
          <i />
          <span>{t('Evening', 'সন্ধ্যা')}</span>
        </button>
      </div>
      <p className="ct-hint">
        {t(
          'Made from the master plan, houses show an idea. Drag to turn, click a plot.',
          'মাস্টারপ্ল্যান থেকে তৈরি, বাড়িগুলো শুধু ধারণা। ঘোরাতে টানুন, প্লটে ক্লিক করুন।',
        )}
      </p>
    </section>
  )
}
