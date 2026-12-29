'use client'

import { usePathname } from 'next/navigation'
import React, { useCallback, useEffect, useRef, useState } from 'react'

import { LanguageSwitch } from '@/Header/Component.client'
import { PushpodharaLogo } from '@/components/PushpodharaLogo'
import { num } from '@/i18n'
import { Link, useLocale, useT } from '@/i18n/client'
import { telHref } from '@/utilities/linkHref'

import plots from './model/plots.json'
import { lakh, type Position, POSITIONS, positionName, type Sector, taka } from './money'
import { loadThree } from './three'

/* Pushpodhara: the parts of the home design "City model" that react to the visitor. */

/* ---------------- header ---------------- */

export const CityHeader: React.FC<{
  links: { label: string; url: string }[]
  phone?: string | null
  cta?: { label?: string | null; url?: string | null } | null
}> = ({ links, phone, cta }) => {
  const t = useT()
  const locale = useLocale()
  const pathname = usePathname()
  const [open, setOpen] = useState(false)
  const [down, setDown] = useState(false)
  const button = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    const onScroll = () => setDown(window.scrollY > 24)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      setOpen(false)
      button.current?.focus()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])
  return (
    <header className={`ct-hd ${open ? 'open' : ''} ${down ? 'down' : ''}`}>
      <Link
        aria-label={t('Pushpodhara Properties, home', 'পুষ্পধারা প্রপার্টিজ, হোম')}
        className="ct-logo"
        href="/"
      >
        <PushpodharaLogo height={54} hideTagline />
      </Link>
      <nav aria-label={t('Main', 'প্রধান মেনু')} id="ct-nav">
        <ul>
          {links.map((l) => (
            <li key={l.url}>
              <Link href={l.url} onClick={() => setOpen(false)}>
                {l.label}
              </Link>
            </li>
          ))}
        </ul>
        <div className="ct-lang">
          <LanguageSwitch locale={locale} pathname={pathname} />
        </div>
      </nav>
      <div className="ct-hd-r">
        {phone && (
          <a className="ct-tel" href={telHref(phone)}>
            {phone}
          </a>
        )}
        {cta?.label && cta.url && (
          <Link className="ct-btn" href={cta.url}>
            {cta.label}
          </Link>
        )}
        <button
          aria-controls="ct-nav"
          aria-expanded={open}
          className="ct-burger"
          onClick={() => setOpen((v) => !v)}
          ref={button}
          type="button"
        >
          {open ? t('Close', 'বন্ধ') : t('Menu', 'মেনু')}
        </button>
      </div>
    </header>
  )
}

/* ---------------- first screen: the model of the city ---------------- */

type View = 'all' | 1 | 2 | 3
type City = {
  go: (v: View) => void
  drag: (d: number) => void
  pointer: (x: number, y: number) => void
  show: (v: boolean) => void
  resize: () => void
  destroy: () => void
}
type Pin = {
  view: View
  at: [number, number, number]
  name: [string, string]
  more?: [string, string]
  to?: View
  /** a longer pole, for a place with close neighbours */
  high?: boolean
}

/** Places on the company's master plan (sizes as written on the Sector maps) */
const PINS: Pin[] = [
  { view: 'all', at: [128, 40, 1], name: ['Sector 1', 'সেক্টর ১'], to: 1 },
  { view: 'all', at: [80, 60, 1], name: ['Sector 2', 'সেক্টর ২'], to: 2 },
  { view: 'all', at: [44, 72, 1], name: ['Sector 3', 'সেক্টর ৩'], to: 3 },
  { view: 'all', at: [139.5, 72, 0.3], name: ['Dhaka–Mawa Highway', 'ঢাকা–মাওয়া মহাসড়ক'] },
  {
    view: 1,
    at: [143.5, 46.7, 0.7],
    name: ['Medical college and hospital', 'মেডিকেল কলেজ ও হাসপাতাল'],
  },
  { view: 1, at: [146.2, 51.4, 0.5], name: ['Convention centre', 'কনভেনশন সেন্টার'] },
  {
    view: 1,
    at: [147.8, 45.9, 1],
    high: true,
    name: ['Commercial zone', 'বাণিজ্যিক এলাকা'],
    more: ['185.81 bigha', '১৮৫.৮১ বিঘা'],
  },
  {
    view: 1,
    at: [124.2, 30.2, 0.4],
    name: ['Community park', 'কমিউনিটি পার্ক'],
    more: ['12.63 bigha', '১২.৬৩ বিঘা'],
  },
  { view: 1, at: [141.7, 55.7, 0.5], name: ['University', 'বিশ্ববিদ্যালয়'] },
  {
    view: 2,
    at: [76.3, 38.3, 0.6],
    name: ['Pushpodhara Central Park', 'পুষ্পধারা সেন্ট্রাল পার্ক'],
    more: ['154 bigha', '১৫৪ বিঘা'],
  },
  {
    view: 2,
    at: [91.4, 61, 0.6],
    name: ['Forest zone', 'বনাঞ্চল'],
    more: ['43.85 bigha', '৪৩.৮৫ বিঘা'],
  },
  {
    view: 2,
    at: [95.9, 57, 0.6],
    name: ['Central mosque', 'কেন্দ্রীয় মসজিদ'],
    more: ['12.53 bigha', '১২.৫৩ বিঘা'],
  },
  {
    view: 2,
    at: [63, 33.8, 0.5],
    name: ['University', 'বিশ্ববিদ্যালয়'],
    more: ['10 bigha', '১০ বিঘা'],
  },
  {
    view: 3,
    at: [32.3, 45.1, 0.3],
    name: ['Stadium', 'স্টেডিয়াম'],
    more: ['42.36 bigha', '৪২.৩৬ বিঘা'],
  },
  {
    view: 3,
    at: [22.6, 44.2, 0.7],
    name: ['Medical college', 'মেডিকেল কলেজ'],
    more: ['30 bigha', '৩০ বিঘা'],
  },
  {
    view: 3,
    at: [6.5, 37.8, 0.6],
    name: ['University', 'বিশ্ববিদ্যালয়'],
    more: ['35.74 bigha', '৩৫.৭৪ বিঘা'],
  },
]

const PICK = 'ct-pick-sector'

export const CityStage: React.FC<{
  children: React.ReactNode
  sectors: Sector[]
  chooser: boolean
}> = ({ children, sectors, chooser }) => {
  const t = useT()
  const locale = useLocale()
  const canvas = useRef<HTMLCanvasElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const city = useRef<City | null>(null)
  const text = useRef<HTMLDivElement>(null)
  const pins = useRef<(HTMLElement | null)[]>([])
  const [view, setView] = useState<View>('all')
  const shown = useRef<View>('all')
  const [state, setState] = useState<'wait' | 'live' | 'photo'>('wait')
  const go = useCallback((v: View) => {
    shown.current = v
    setView(v)
    city.current?.go(v)
  }, [])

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
    const start = async () => {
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
        picture: (n: string) => `/city/ground-${n}.webp`,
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
          const taken: number[][] = []
          pins.current.forEach((p, i) => {
            if (!p) return
            const pin = PINS[i]
            const [x, y, front] = project(pin.at[0], pin.at[1], pin.at[2])
            const on =
              calm &&
              front &&
              pin.view === shown.current &&
              x > 20 &&
              x < w - 20 &&
              y > 130 &&
              y < h - 40
            p.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0)`
            // long names near the right side open to the left
            const left = x > w - 210
            p.classList.toggle('left', left)
            const wide = (sizes[i] ||= (p.lastElementChild as HTMLElement).offsetWidth)
            const up = pin.high ? 92 : 0
            const me = [left ? x - wide : x, y - 92 - up, left ? x : x + wide, y - 34 - up]
            const free =
              on &&
              (pin.view !== 'all' || me[1] > top - 14) &&
              !taken.some((o) => me[0] < o[2] && me[2] > o[0] && me[1] < o[3] && me[3] > o[1])
            if (free) taken.push(me)
            p.classList.toggle('on', free)
          })
        },
      }) as City
      if (shown.current !== 'all') city.current.go(shown.current)
    }
    const idle = window.setTimeout(() => start().catch(() => !gone && setState('photo')), 60)
    const size = new ResizeObserver(() => city.current?.resize())
    size.observe(box)
    const seen = new IntersectionObserver(([e]) => city.current?.show(e.isIntersecting))
    seen.observe(box)
    return () => {
      gone = true
      clearTimeout(idle)
      size.disconnect()
      seen.disconnect()
      city.current?.destroy()
      city.current = null
    }
  }, [])

  const hold = useRef<number | null>(null)
  const s = view === 'all' ? null : sectors[view - 1]
  return (
    <section className={`ct-hero ${s ? 'near' : ''} ${state}`} id="city">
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
            hold.current = e.clientX
            e.currentTarget.setPointerCapture(e.pointerId)
          }}
          onPointerLeave={() => city.current?.pointer(0, 0)}
          onPointerMove={(e) => {
            if (hold.current !== null) {
              city.current?.drag(-(e.clientX - hold.current) / 520)
              hold.current = e.clientX
            } else if (e.pointerType === 'mouse') {
              const b = e.currentTarget.getBoundingClientRect()
              city.current?.pointer(
                ((e.clientX - b.left) / b.width - 0.5) * -2,
                ((e.clientY - b.top) / b.height - 0.5) * 2,
              )
            }
          }}
          onPointerUp={() => (hold.current = null)}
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
                  {p.more && <small>{t(...p.more)}</small>}
                </span>
              </>
            )
            return p.to ? (
              <button
                className="ct-pin"
                key={i}
                onClick={() => go(p.to!)}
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
                className={`ct-pin ${p.high ? 'high' : ''}`}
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
      </div>
      <div className="ct-words" inert={!!s} ref={text}>
        {children}
      </div>
      <div aria-live="polite" className="ct-facts">
        {s && (
          <div key={s.name}>
            <h2>{s.name}</h2>
            {s.state && <p className="ct-state">{s.state}</p>}
            {s.text && <p>{s.text}</p>}
            <dl>
              {POSITIONS.map((p) =>
                s.price[p] ? (
                  <div key={p}>
                    <dt>{positionName(p, t)}</dt>
                    <dd>
                      {num(lakh(s.price[p]!, t), locale)} <small>{t('a katha', 'প্রতি কাঠা')}</small>
                    </dd>
                  </div>
                ) : null,
              )}
              {s.years.length > 0 && (
                <div>
                  <dt>{t('Pay over', 'কিস্তির সময়')}</dt>
                  <dd>
                    {num(s.years.join(t(' or ', ' বা ')), locale)} {t('years', 'বছর')}
                  </dd>
                </div>
              )}
            </dl>
            {s.priceNote && <p className="ct-small">{s.priceNote}</p>}
            {chooser && (
              <a
                className="ct-btn"
                href="#plots"
                onClick={() =>
                  window.dispatchEvent(new CustomEvent(PICK, { detail: (view as number) - 1 }))
                }
              >
                {t('Choose a plot here', 'এখানে প্লট বাছুন')}
              </a>
            )}
          </div>
        )}
      </div>
      <div className="ct-views">
        <div aria-label={t('Look at the city', 'শহরটি দেখুন')} role="group">
          <button aria-pressed={view === 'all'} onClick={() => go('all')} type="button">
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
        </div>
        <p className="ct-small">
          {t(
            'Made from the master plan. Houses show how it can look. Drag to turn.',
            'মাস্টারপ্ল্যান থেকে তৈরি। বাড়িগুলো শুধু ধারণা দেওয়ার জন্য। ঘোরাতে টানুন।',
          )}
        </p>
      </div>
    </section>
  )
}

/* ---------------- choose a plot: size, price, installments ---------------- */

const SIZES = [
  [3, 36, 60],
  [4, 40, 72],
  [5, 50, 72],
  [6, 60, 72],
  [10, 72, 100],
  [20, 144, 100],
] as const
type Marks = Record<string, { front: number[][]; side: number[][] }>

const Choice = <V extends string | number>({
  label,
  items,
  value,
  onPick,
}: {
  label: string
  items: { value: V; text: string }[]
  value: V
  onPick: (v: V) => void
}) => (
  <fieldset>
    <legend>{label}</legend>
    <div className="ct-choice">
      {items.map((x) => (
        <button
          aria-pressed={x.value === value}
          key={x.value}
          onClick={() => onPick(x.value)}
          type="button"
        >
          {x.text}
        </button>
      ))}
    </div>
  </fieldset>
)

export const PlotChooser: React.FC<{
  children: React.ReactNode
  sectors: Sector[]
  down: number
  note?: string | null
  button?: string | null
}> = ({ children, sectors, down, note, button }) => {
  const t = useT()
  const locale = useLocale()
  const n = (v: string | number) => num(v, locale)
  const [at, setAt] = useState(Math.min(1, sectors.length - 1))
  const [size, setSize] = useState<number>(5)
  const [where, setWhere] = useState<Position>('south')
  const [span, setSpan] = useState(1)
  const [ready, setReady] = useState(false)
  useEffect(() => {
    const pick = (e: Event) => setAt((e as CustomEvent<number>).detail)
    window.addEventListener(PICK, pick)
    return () => window.removeEventListener(PICK, pick)
  }, [])
  const box = useRef<HTMLDivElement>(null)
  useEffect(() => {
    // the other five pictures come when the visitor gets near
    const seen = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return
        setReady(true)
        seen.disconnect()
      },
      { rootMargin: '500px' },
    )
    seen.observe(box.current!)
    return () => seen.disconnect()
  }, [])
  const sector = sectors[at]
  const spots = POSITIONS.filter((p) => sector.price[p])
  const spot = spots.includes(where) ? where : spots[0]
  const total = (sector.price[spot] || 0) * size
  const years = sector.years.length ? sector.years[Math.min(span, sector.years.length - 1)] : 0
  const first = (total * down) / 100
  const monthly = years ? ((total - first) * 100_000) / (years * 12) : 0
  const [, front, deep] = SIZES.find((s) => s[0] === size)!
  const mark = (plots as Marks)[size]
  const mid = (p: number[][]) => ({
    left: `${((p[0][0] + p[1][0]) / 2) * 100}%`,
    top: `${((p[0][1] + p[1][1]) / 2) * 100}%`,
  })
  return (
    <div className="ct-plot">
      <div className="ct-plot-h">{children}</div>
      <div className="ct-plot-pic" ref={box}>
        {SIZES.map(([k, f, d]) =>
          k === size || ready ? (
            // eslint-disable-next-line @next/next/no-img-element -- ready-made pictures in one size
            <img
              alt={
                k === size
                  ? t(
                      `Model of a ${k} katha plot, ${f} by ${d} feet, with a house`,
                      `${n(k)} কাঠা প্লটের মডেল, ${n(f)} × ${n(d)} ফুট, বাড়িসহ`,
                    )
                  : ''
              }
              className={k === size ? 'on' : ''}
              height={1240}
              key={k}
              loading="lazy"
              src={`/city/plot-${k}.webp`}
              width={1800}
            />
          ) : null,
        )}
        <span className="ct-mark front" style={mid(mark.front)}>
          {n(front)} {t('ft', 'ফুট')}
        </span>
        <span className="ct-mark side" style={mid(mark.side)}>
          {n(deep)} {t('ft', 'ফুট')}
        </span>
      </div>
      <div className="ct-plot-t">
        <Choice
          items={SIZES.map(([k]) => ({ value: k as number, text: n(k) }))}
          label={t('Size in katha', 'কত কাঠা')}
          onPick={setSize}
          value={size}
        />
        <Choice
          items={sectors.map((s, i) => ({ value: i, text: s.name }))}
          label={t('Sector', 'সেক্টর')}
          onPick={setAt}
          value={at}
        />
        <Choice
          items={spots.map((p) => ({ value: p, text: positionName(p, t) }))}
          label={t('Kind of plot', 'প্লটের ধরন')}
          onPick={setWhere}
          value={spot}
        />
        {sector.years.length > 1 && (
          <Choice
            items={sector.years.map((y, i) => ({ value: i, text: `${n(y)} ${t('years', 'বছর')}` }))}
            label={t('Pay over', 'কিস্তির সময়')}
            onPick={setSpan}
            value={Math.min(span, sector.years.length - 1)}
          />
        )}
        <div aria-live="polite" className="ct-sum">
          <p>
            <span>
              {n((size * 720).toLocaleString('en-IN'))} {t('sq ft', 'বর্গফুট')},{' '}
              {n(lakh(sector.price[spot] || 0, t))} {t('a katha', 'প্রতি কাঠা')}
            </span>
            <b>{n(lakh(total, t))}</b>
          </p>
          <p>
            <span>{t(`To book, ${down}%`, `বুকিং ও ডাউন পেমেন্ট, ${n(down)}%`)}</span>
            <b>{n(lakh(first, t))}</b>
          </p>
          {years > 0 && (
            <p className="big">
              <span>
                {t(`Then ${years * 12} months, each`, `তারপর ${n(years * 12)} মাস, প্রতি মাসে`)}
              </span>
              <b>{n(taka(monthly))}</b>
            </p>
          )}
        </div>
        <a
          className="ct-btn"
          href="#visit"
          onClick={() =>
            window.dispatchEvent(
              new CustomEvent('pd-plot', {
                detail: `${sector.name}, ${n(size)} ${t('katha', 'কাঠা')}, ${positionName(spot, t)}`,
              }),
            )
          }
        >
          {button || t('Ask about this plot', 'এই প্লট নিয়ে জানুন')}
        </a>
        {(note || sector.priceNote) && (
          <p className="ct-small">{[sector.priceNote, note].filter(Boolean).join(' ')}</p>
        )}
      </div>
    </div>
  )
}

/* ---------------- the way there ---------------- */

export const WayThere: React.FC<{
  question: string
  stops: { place: string; minutes: number }[]
}> = ({ question, stops }) => {
  const t = useT()
  const locale = useLocale()
  const [at, setAt] = useState(0)
  const stop = stops[at]
  return (
    <div className="ct-way">
      <div>
        <p className="ct-ask">{question}</p>
        <div className="ct-choice">
          {stops.map((s, i) => (
            <button aria-pressed={i === at} key={s.place} onClick={() => setAt(i)} type="button">
              {s.place}
            </button>
          ))}
        </div>
      </div>
      <p aria-live="polite" className="ct-min">
        <b>{num(stop.minutes, locale)}</b> {t('minutes by road', 'মিনিটের পথ')}
      </p>
    </div>
  )
}

/* ---------------- tall photos that open ---------------- */

export const Panels: React.FC<{
  items: { title: string; text: string; photo: React.ReactNode }[]
}> = ({ items }) => {
  const [on, setOn] = useState(0)
  return (
    <div className="ct-panels">
      {items.map((x, i) => (
        <div className={i === on ? 'on' : ''} key={x.title} onMouseEnter={() => setOn(i)}>
          {x.photo}
          <button aria-expanded={i === on} onClick={() => setOn(i)} type="button">
            <h3>{x.title}</h3>
          </button>
          <p>{x.text}</p>
        </div>
      ))}
    </div>
  )
}
