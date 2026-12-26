'use client'

import { usePathname } from 'next/navigation'
import React, { useEffect, useRef, useState } from 'react'

import { LanguageSwitch } from '@/Header/Component.client'
import { PushpodharaLogo } from '@/components/PushpodharaLogo'
import { Link, useLocale, useT } from '@/i18n/client'
import { formatTaka } from '@/lib/property/section'
import { telHref } from '@/utilities/linkHref'

import { Box, flat, iso, Person, pts, Tree } from './iso'

/* Pushpodhara: the parts of the home design "Survey map" that react to the visitor. */

export const LandHeader: React.FC<{
  links: { label: string; url: string }[]
  phone?: string | null
  cta?: { label?: string | null; url?: string | null } | null
}> = ({ links, phone, cta }) => {
  const t = useT()
  const locale = useLocale()
  const pathname = usePathname()
  const [open, setOpen] = useState(false)
  const button = useRef<HTMLButtonElement>(null)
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
    <header className={`pd-hd ${open ? 'open' : ''}`}>
      <Link
        aria-label={t('Pushpodhara Properties, home', 'পুষ্পধারা প্রপার্টিজ, হোম')}
        className="pd-logo"
        href="/"
      >
        <PushpodharaLogo height={50} hideTagline />
      </Link>
      <nav aria-label={t('Main', 'প্রধান মেনু')} id="pd-nav">
        <ul>
          {links.map((l) => (
            <li key={l.url}>
              <Link href={l.url} onClick={() => setOpen(false)}>
                {l.label}
              </Link>
            </li>
          ))}
          {phone && (
            <li className="pd-only-s">
              <a href={telHref(phone)}>
                {t('Call', 'কল করুন')} {phone}
              </a>
            </li>
          )}
        </ul>
      </nav>
      <div className="pd-hd-r">
        <div className="pd-lang">
          <LanguageSwitch locale={locale} pathname={pathname} />
        </div>
        {cta?.label && cta.url && (
          <Link className="pd-btn" href={cta.url}>
            {cta.label}
          </Link>
        )}
        <button
          aria-controls="pd-nav"
          aria-expanded={open}
          className="pd-burger"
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

/* ---------------- first screen: scrolling flies into your plot ---------------- */

export const HeroZoom: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const box = useRef<HTMLElement>(null)
  useEffect(() => {
    const el = box.current
    if (!el || matchMedia('(prefers-reduced-motion:reduce)').matches) return
    let raf = 0
    const draw = () => {
      raf = 0
      const way = el.offsetHeight - window.innerHeight
      const z = Math.min(1, Math.max(0, window.scrollY / Math.max(1, way)))
      el.style.setProperty('--z', Math.pow(17, z * z * (1.6 - 0.6 * z)).toFixed(3))
      el.style.setProperty('--k', z.toFixed(3))
    }
    const ask = () => (raf ||= requestAnimationFrame(draw))
    draw()
    window.addEventListener('scroll', ask, { passive: true })
    window.addEventListener('resize', ask)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('scroll', ask)
      window.removeEventListener('resize', ask)
    }
  }, [])
  return (
    <section className="pd-hero" ref={box}>
      <div className="pd-hero-in">{children}</div>
    </section>
  )
}

/** Tells which of the marked children is in the middle of the screen. */
const useStage = (box: React.RefObject<HTMLElement | null>, first: number, line = 50) => {
  const [stage, setStage] = useState(first)
  useEffect(() => {
    const seen = new IntersectionObserver(
      (es) =>
        es.forEach((e) => {
          if (e.isIntersecting) setStage(Number((e.target as HTMLElement).dataset.n))
        }),
      { rootMargin: `-${line}% 0px -${99 - line}% 0px` },
    )
    box.current?.querySelectorAll('[data-n]').forEach((l) => seen.observe(l))
    return () => seen.disconnect()
  }, [box, line])
  return stage
}

/* ---------------- projects: the map travels to the project you read about ---------------- */

const [MAP_W, MAP_H, NEAR] = [900, 820, 1.58]

export const MapTrip: React.FC<{
  map: React.ReactNode
  head: React.ReactNode
  pins: { slug: string; x: number; y: number }[]
  children: React.ReactNode
}> = ({ map, head, pins, children }) => {
  const box = useRef<HTMLDivElement>(null)
  const stage = useStage(box, 0, 60)
  const pin = pins[stage - 1]
  useEffect(() => {
    box.current
      ?.querySelectorAll<SVGElement>('[data-pin]')
      .forEach((p) => p.classList.toggle('on', !!pin && p.dataset.pin === pin.slug))
  }, [pin])
  const keep = (v: number, size: number) => Math.min(0, Math.max(size - size * NEAR, v))
  const go = pin
    ? {
        '--mx': `${keep(MAP_W / 2 - pin.x * NEAR, MAP_W).toFixed(0)}px`,
        '--my': `${keep(MAP_H / 2 - pin.y * NEAR, MAP_H).toFixed(0)}px`,
        '--ms': NEAR,
      }
    : {}
  return (
    <div className="pd-trip" ref={box}>
      <div className="pd-trip-m" style={go as React.CSSProperties}>
        {map}
      </div>
      <div className="pd-trip-t">
        <div className="pd-trip-h" data-n={0}>
          {head}
        </div>
        <ul>{children}</ul>
      </div>
    </div>
  )
}

/* ---------------- from field to house: a list that ticks itself ---------------- */

export const Checks: React.FC<{
  scene: React.ReactNode
  head: React.ReactNode
  steps: { title: string; text: React.ReactNode }[]
  end: React.ReactNode
}> = ({ scene, head, steps, end }) => {
  const box = useRef<HTMLDivElement>(null)
  const stage = useStage(box, 0, 55)
  const last = steps.length + 1
  const jump = (n: number) => {
    const el = box.current?.querySelector(`[data-n="${n}"]`)
    el?.scrollIntoView({ block: 'center' })
  }
  return (
    <div className="pd-journey" data-stage={stage} ref={box}>
      <div className="pd-journey-in">
        <div className="pd-stage">{scene}</div>
        <div className="pd-list">
          {head}
          <ol>
            {steps.map((s, i) => (
              <li className={stage === i + 1 ? 'on' : stage > i + 1 ? 'done' : ''} key={i}>
                <button aria-expanded={stage === i + 1} onClick={() => jump(i + 1)} type="button">
                  <svg aria-hidden="true" viewBox="0 0 40 40">
                    <rect height="34" width="34" x="3" y="3" />
                    <path d="M10 21l8 8L32 10" pathLength={1} />
                  </svg>
                  <h3>{s.title}</h3>
                </button>
                <div className="pd-more">
                  <div>{s.text}</div>
                </div>
              </li>
            ))}
          </ol>
          <div className={`pd-end ${stage === last ? 'on' : ''}`}>{end}</div>
        </div>
      </div>
      <div aria-hidden="true" className="pd-steps">
        {Array.from({ length: last + 1 }, (_, i) => (
          <i data-n={i} key={i} />
        ))}
      </div>
    </div>
  )
}

/* ---------------- how big is it: everything in feet ---------------- */

export type PlotSize = {
  size: string
  unit: string | null
  tag: string | null
  plan: string
  url: string | null
  facts: { value: string; label: string }[]
}
/** Example shapes: width × length in feet, 1 katha = 720 sq ft */
const SHAPES: Record<
  string,
  { w: number; h: number; house: [number, number]; road: number; courts: number }
> = {
  small: { w: 40, h: 54, house: [27, 30], road: 25, courts: 2 },
  medium: { w: 48, h: 75, house: [34, 40], road: 30, courts: 4 },
  large: { w: 80, h: 90, house: [48, 46], road: 40, courts: 8 },
  corner: { w: 60, h: 84, house: [42, 42], road: 30, courts: 0 },
}
const MID = 182
const BASE = 109

export const SizeScale: React.FC<{
  sizes: PlotSize[]
  start: number
  children: React.ReactNode
}> = ({ sizes, start, children }) => {
  const t = useT()
  const [i, setI] = useState(start)
  const s = sizes[i]
  if (!s) return null
  const p = SHAPES[s.plan] || SHAPES.medium
  const mid = s.plan === 'corner' ? MID - 6 : MID
  const x = mid - p.w / 2
  const y = BASE - p.h
  const hx = x + 5
  const hy = y + p.h * 0.36
  const trees = [
    [x + 6, y + 7, 4.4],
    [x + p.w * 0.45, y + 6, 3.6],
    [x + p.w - 7, y + 8, 5],
    ...(p.h > 70
      ? [
          [x + 8, y + 19, 3.6],
          [x + p.w - 8, y + 21, 3.8],
        ]
      : []),
    ...(p.w > 70
      ? [
          [x + p.w - 10, y + 36, 5.2],
          [x + p.w - 12, y + 52, 4.2],
          [x + p.w * 0.5, y + 17, 4.4],
        ]
      : []),
  ]
  return (
    <div className="pd-scale">
      <div className="pd-scale-t">
        {children}
        <div aria-label={t('Plot size', 'প্লটের মাপ')} className="pd-sizes" role="group">
          {sizes.map((z, j) => (
            <button aria-pressed={i === j} key={z.plan + j} onClick={() => setI(j)} type="button">
              <b>{z.size}</b> <span>{z.unit}</span>
            </button>
          ))}
        </div>
        <div aria-live="polite">
          <p className="pd-tag">
            {(s.tag || '').replace(/ · /g, ', ')}
            {p.courts
              ? t(
                  `. As big as ${p.courts} badminton courts.`,
                  `। প্রায় ${p.courts}টি ব্যাডমিন্টন কোর্টের সমান।`,
                )
              : t('.', '।')}
          </p>
          <dl>
            {s.facts.map((f) => (
              <div key={f.label}>
                <dd>{f.value}</dd>
                <dt>{f.label}</dt>
              </div>
            ))}
          </dl>
        </div>
        {s.url && (
          <Link className="pd-btn light" href={s.url}>
            {t('Pick this plot on the map', 'ম্যাপে এই প্লট বেছে নিন')}
          </Link>
        )}
      </div>
      <svg
        aria-label={t(
          `A plot of ${s.size} ${s.unit || ''} with a house, a car and trees, all to scale`,
          `${s.size} ${s.unit || ''} প্লট: বাড়ি, গাড়ি ও গাছসহ, একই স্কেলে আঁকা`,
        )}
        preserveAspectRatio="xMaxYMid slice"
        role="img"
        viewBox="0 0 260 150"
      >
        <defs>
          <pattern height="10" id="pd-mow" patternUnits="userSpaceOnUse" width="10">
            <rect fill="#8fc153" height="10" width="10" />
            <rect fill="#98c95d" height="10" width="5" />
          </pattern>
        </defs>
        <rect fill="#6fa544" height="150" width="260" />
        {/* the neighbours */}
        {[-3, -2, -1, 1, 2].map((k) => (
          <g className="next" key={k} style={{ transform: `translateX(${k * (p.w + 3)}px)` }}>
            <rect height={p.h} width={p.w} x={x} y={y} />
            {k !== -1 && (
              <text x={mid} y={y + p.h / 2 + 3}>
                {t(
                  String(24 + k),
                  String(24 + k).replace(/\d/g, (d) => '০১২৩৪৫৬৭৮৯'[Number(d)]),
                )}
              </text>
            )}
          </g>
        ))}
        <rect className="walk" height="4" width="260" x="0" y={BASE + 1} />
        <rect className="road" height={p.road} width="260" x="0" y={BASE + 5} />
        <path className="dash" d={`M0 ${BASE + 5 + p.road / 2}H260`} />
        {s.plan === 'corner' && (
          <g className="side">
            <rect className="road" height={BASE + 6} width="25" x={x + p.w + 4} y="0" />
            <path className="dash" d={`M${x + p.w + 16.5} 0V${BASE}`} />
          </g>
        )}
        {/* cars on the road */}
        {[0, 1].map((k) => (
          <g className="car" key={k}>
            <rect className={k ? 'b' : 'a'} height="6.4" rx="1.6" width="15" x="-7.5" y="-3.2" />
            <rect className="glass" height="5" rx="1" width="3" x={k ? -4 : 1} y="-2.5" />
            <animateMotion
              begin={`${k * -5}s`}
              calcMode="linear"
              dur="11s"
              keyPoints={k ? '1;0' : '0;1'}
              keyTimes="0;1"
              path={`M20 ${BASE + 5 + p.road * (k ? 0.74 : 0.27)}H275`}
              repeatCount="indefinite"
            />
          </g>
        ))}
        <g className="feet rd">
          <rect height="8" width="31" x="222" y={BASE + 1 + p.road / 2} />
          <text x="237.5" y={BASE + 7 + p.road / 2}>
            {t('Road', 'রাস্তা')} {p.road} {t('ft', 'ফুট')}
          </text>
        </g>
        {/* badminton court: 20 × 44 ft, with a game going on */}
        <g className="court">
          <rect className="edge" height="50" width="26" x="114" y={BASE - 58} />
          <g transform={`translate(105 ${BASE - 107})`}>
            <rect height="44" width="20" x="12" y="52" />
            <path d="M12 74h20M13.5 52v44M30.5 52v44M12 54.5h20M12 93.5h20M12 67.5h20M12 80.5h20M22 52v15.5M22 80.5V96" />
            <circle className="kid a" cx="18" cy="60" r="1.5" />
            <circle className="kid b" cx="26" cy="88" r="1.5" />
            <circle fill="#fff" r=".9">
              <animateMotion
                dur="1.9s"
                path="M18 60Q27 74 26 88Q15 74 18 60"
                repeatCount="indefinite"
              />
            </circle>
          </g>
          <text x="127" y={BASE - 66}>
            {t('Badminton', 'ব্যাডমিন্টন')}
          </text>
          <text x="127" y={BASE - 60.6}>
            {t('court', 'কোর্ট')}
          </text>
        </g>
        <rect className="plot" fill="url(#pd-mow)" height={p.h} width={p.w} x={x} y={y} />
        <rect
          className="path"
          height={BASE - hy - p.house[1] + 4}
          width="9"
          x={x + p.w - 14}
          y={hy + p.house[1] - 4}
        />
        <g className="house" style={{ transform: `translate(${hx}px, ${hy}px)` }}>
          <rect className="shade" height={p.house[1]} width={p.house[0]} x="3.4" y="3.4" />
          <rect height={p.house[1]} width={p.house[0]} />
          <path
            className="dim"
            d={`M0 0L${p.house[0] / 2} ${p.house[0] * 0.42}V${p.house[1] - p.house[0] * 0.42}L0 ${p.house[1]}Z`}
          />
          <path
            d={`M0 0L${p.house[0] / 2} ${p.house[0] * 0.42}L${p.house[0]} 0M${p.house[0] / 2} ${p.house[0] * 0.42}V${p.house[1] - p.house[0] * 0.42}M0 ${p.house[1]}L${p.house[0] / 2} ${p.house[1] - p.house[0] * 0.42}L${p.house[0]} ${p.house[1]}`}
          />
        </g>
        {trees.map(([a, b, r], k) => (
          <g className="tree" key={k}>
            <circle className="under" cx={a + 1.2} cy={b + 1.4} r={r} />
            <circle cx={a} cy={b} r={r} />
            <circle className="in" cx={a - r * 0.25} cy={b - r * 0.25} r={r * 0.55} />
          </g>
        ))}
        {/* you, at the gate */}
        {[
          [x + p.w - 17, BASE - 5, '#e8452c'],
          [x + p.w - 20, BASE - 3.4, '#fff'],
        ].map(([a, b, c]) => (
          <g key={String(c)}>
            <circle cx={a} cy={b} fill={String(c)} r="1.35" />
            <circle cx={a} cy={b} fill="#4a1a22" r=".7" />
          </g>
        ))}
        <g className="car">
          <rect height="15" rx="2" width="6.4" x={x + p.w - 12.7} y={BASE - 16.5} />
          <rect className="glass" height="5.6" rx="1" width="5" x={x + p.w - 12} y={BASE - 12} />
        </g>
        <rect className="rope" height={p.h} width={p.w} x={x} y={y} />
        {[
          [x, y],
          [x + p.w, y],
          [x, BASE],
          [x + p.w, BASE],
        ].map(([a, b], k) => (
          <rect className="post" height="2.8" key={k} width="2.8" x={a - 1.4} y={b - 1.4} />
        ))}
        <g className="feet">
          <rect height="8" width="19" x={mid - 9.5} y={y - 4} />
          <text x={mid} y={y + 2}>
            {p.w} {t('ft', 'ফুট')}
          </text>
          <g transform={`translate(${x} ${y + p.h / 2}) rotate(-90)`}>
            <rect height="8" width="19" x="-9.5" y="-4" />
            <text y="2">
              {p.h} {t('ft', 'ফুট')}
            </text>
          </g>
        </g>
      </svg>
    </div>
  )
}

/* ---------------- instalments: the land turns green, month by month ---------------- */

/** The plot as a drawing: the first payment is a green strip, then one field for every month. */
const PaidLand: React.FC<{
  months: number
  paid: number
  first: number
  done: boolean
  onPick: (n: number) => void
}> = ({ months, paid, first, done, onPick }) => {
  const t = useT()
  const rows = months / 6
  const L = 100
  const w = (L - first) / 6
  const d = L / rows
  const tree = (k: number) => (k + 1) % 6 === 0 // a tree grows after every half year
  const [bx, by] = iso(34, 62)
  return (
    <svg aria-hidden="true" className={`pd-paid ${done ? 'done' : ''}`} viewBox="-345 -110 690 520">
      <path
        d={flat(-6, -6, L + 12, L + 12, -9)}
        fill="#4a1a22"
        opacity=".14"
        transform="translate(0 26)"
      />
      <Box b={[-4, -4, -9, L + 8, L + 8, 9]} c={['#f3ddd0', '#a5643f', '#83492c']} />
      <Box b={[0, 0, 0, first, L, 2.4]} c={['#7fb84a', '#5f9440', '#4c7f35']} />
      {Array.from({ length: months }, (_, k) => {
        const [c, r] = [k % 6, Math.floor(k / 6)]
        const on = k < paid
        return (
          <g className={`part ${on ? 'on' : ''}`} key={k} onClick={() => onPick(k + 1)}>
            <path className="soil" d={flat(first + c * w + 0.5, r * d + 0.5, w - 1, d - 1)} />
            <g className="turf">
              <Box
                b={[first + c * w + 0.5, r * d + 0.5, 0, w - 1, d - 1, 2.4]}
                c={['#a5cf6a', '#6fa544', '#5b8c38']}
              />
              {tree(k) && <Tree c={r % 2} s={0.62} x={first + (c + 0.6) * w} y={(r + 0.55) * d} />}
            </g>
            <text
              transform={`matrix(.866 .5 -.866 .5 ${iso(first + (c + 0.5) * w, (r + 0.62) * d, on ? 2.4 : 0).join(' ')})`}
            >
              {tree(k) && on ? '' : k + 1}
            </text>
          </g>
        )
      })}
      <text
        className="big"
        transform={`matrix(.866 -.5 .866 .5 ${iso(first * 0.56, L * 0.52, 2.4).join(' ')})`}
      >
        {first}%
      </text>
      <text
        className="cap"
        transform={`matrix(.866 -.5 .866 .5 ${iso(first * 0.86, L * 0.52, 2.4).join(' ')})`}
      >
        {t('at the start', 'শুরুতে')}
      </text>
      <path
        className="tape"
        d={`M${pts([iso(0, 0, 4), iso(L, 0, 4), iso(L, L, 4), iso(0, L, 4), iso(0, 0, 4)])}`}
        pathLength={1}
      />
      {[
        [0, 0],
        [L, 0],
        [0, L],
        [L, L],
      ].map(([x, y]) => (
        <g key={`${x}${y}`}>
          <Box b={[x - 1.7, y - 1.7, 0, 3.4, 3.4, 9]} c={['#fff', '#fff', '#eadbd3']} />
          <Box b={[x - 1.7, y - 1.7, 9, 3.4, 3.4, 3.6]} c={['#f4725c', '#e8452c', '#c02f1c']} />
        </g>
      ))}
      <g className="mine">
        <path
          d={`M${bx - 74} ${by}v-96m148 96v-96`}
          stroke="#6a3a26"
          strokeLinecap="round"
          strokeWidth="7"
        />
        <rect fill="#cb3320" height="86" rx="4" width="230" x={bx - 115} y={by - 156} />
        <text className="own" x={bx} y={by - 122}>
          {t('Registered to', 'রেজিস্ট্রি হয়েছে')}
        </text>
        <text className="name" x={bx} y={by - 87}>
          {t('Your name', 'আপনার নামে')}
        </text>
        <Person c="#e8452c" s={1.35} x={52} y={70} />
        <Person c="#ffd25e" s={1.35} x={47} y={76} />
      </g>
    </svg>
  )
}

const full = (n: number) => `৳${Math.round(n).toLocaleString('en-IN')}`

export const PayPlot: React.FC<{
  start: { perKatha: number; katha: number; months: number; booking: number; down: number }
  range: [number, number]
  note?: string | null
  link?: { label?: string | null; url?: string | null } | null
  children: React.ReactNode
}> = ({ start, range, note, link, children }) => {
  const t = useT()
  const [katha, setKatha] = useState(start.katha)
  const [months, setMonths] = useState(start.months)
  const [paid, setPaid] = useState(12)
  const price = katha * start.perKatha
  const first = (price * (start.booking + start.down)) / 100
  const monthly = (price - first) / months
  const part = Math.round(((first + monthly * paid) / price) * 100)
  const options = [...new Set([24, 36, 48, start.months])].sort((a, b) => a - b)
  const percent = start.booking + start.down
  const slide = (v: number, a: number, b: number) =>
    ({ '--f': `${((v - a) / (b - a)) * 100}%` }) as React.CSSProperties
  return (
    <div className="pd-pay">
      <div className="pd-pay-t">
        {children}
        <label htmlFor="pd-katha">
          {t('My plot', 'আমার প্লট')}{' '}
          <b>
            {katha} {t('katha', 'কাঠা')}
          </b>
        </label>
        <input
          id="pd-katha"
          max={range[1]}
          min={range[0]}
          onChange={(e) => setKatha(Number(e.target.value))}
          style={slide(katha, range[0], range[1])}
          type="range"
          value={katha}
        />
        <div aria-label={t('Pay in', 'কত মাসে')} className="pd-months" role="group">
          <span>{t('Pay in', 'পরিশোধ')}</span>
          {options.map((o) => (
            <button
              aria-pressed={o === months}
              key={o}
              onClick={() => {
                setMonths(o)
                setPaid((p) => Math.min(p, o))
              }}
              type="button"
            >
              {o} {t('months', 'মাস')}
            </button>
          ))}
        </div>
        <dl aria-live="polite">
          <div>
            <dt>{t('Every month', 'প্রতি মাসে')}</dt>
            <dd>{full(monthly)}</dd>
          </div>
          <div>
            <dt>{t('First payment', 'শুরুতে')}</dt>
            <dd>{formatTaka(first)}</dd>
          </div>
          <div>
            <dt>{t('Full price', 'মোট দাম')}</dt>
            <dd>{formatTaka(price)}</dd>
          </div>
        </dl>
        {link?.label && link.url && (
          <Link className="pd-btn" href={link.url}>
            {link.label}
          </Link>
        )}
        {note && <p className="pd-small">{note}</p>}
      </div>
      <div className="pd-pay-p">
        <PaidLand
          done={paid === months}
          first={percent}
          months={months}
          onPick={setPaid}
          paid={paid}
        />
        <label htmlFor="pd-paid">
          {t(`After ${paid} months,`, `${paid} মাস পরে`)}{' '}
          <b>
            {paid === months
              ? t('all of it is paid. Registry this month.', 'সব পরিশোধ। এই মাসেই রেজিস্ট্রি।')
              : t(`${part}% is paid.`, `${part}% পরিশোধ।`)}
          </b>
        </label>
        <input
          id="pd-paid"
          max={months}
          min={0}
          onChange={(e) => setPaid(Number(e.target.value))}
          style={slide(paid, 0, months)}
          type="range"
          value={paid}
        />
      </div>
    </div>
  )
}

/* ---------------- 360° tour: loads only after a click ---------------- */

export const TourBox: React.FC<{
  url: string
  label: string
  children: React.ReactNode
  words: React.ReactNode
}> = ({ url, label, children, words }) => {
  const t = useT()
  const [open, setOpen] = useState(false)
  const box = useRef<HTMLDivElement>(null)
  if (open)
    return (
      <div className="pd-tour">
        <iframe
          allow="fullscreen; xr-spatial-tracking"
          allowFullScreen
          src={`${url}${url.includes('?') ? '&' : '?'}play=1`}
          title={label}
        />
      </div>
    )
  return (
    <div
      className="pd-tour"
      onPointerMove={(e) => {
        // the picture looks where the mouse goes
        if (e.pointerType !== 'mouse') return
        box.current?.style.setProperty('--lx', `${(0.5 - e.clientX / window.innerWidth) * 7}%`)
        box.current?.style.setProperty('--ly', `${(0.5 - e.clientY / window.innerHeight) * 5}%`)
      }}
      ref={box}
    >
      <div className="pd-tour-p">{children}</div>
      <div className="pd-tour-t">{words}</div>
      <button className="pd-dial" onClick={() => setOpen(true)} type="button">
        <svg aria-hidden="true" viewBox="0 0 200 200">
          <circle className="rim" cx="100" cy="100" r="92" />
          <g className="ticks">
            {Array.from({ length: 36 }, (_, i) => (
              <path
                d={`M100 ${i % 9 ? 16 : 13}V${i % 9 ? 22 : 28}`}
                key={i}
                transform={`rotate(${i * 10} 100 100)`}
              />
            ))}
            <path className="view" d="M100 100L66 22A85 85 0 0 1 134 22Z" />
          </g>
        </svg>
        <span>
          <b>{t('360°', '৩৬০°')}</b>
          {t('Walk around', 'ঘুরে দেখুন')}
        </span>
      </button>
    </div>
  )
}

/* ---------------- the next Fridays ---------------- */

export const FridayCard: React.FC = () => {
  const locale = useLocale()
  const t = useT()
  const [days, setDays] = useState<Date[]>([])
  const [i, setI] = useState(0)
  useEffect(() => {
    const now = new Date()
    const first = (5 - now.getDay() + 7) % 7 || 7
    // the visitor's own date is only known in the browser
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setDays(
      [0, 7, 14].map((n) => new Date(now.getFullYear(), now.getMonth(), now.getDate() + first + n)),
    )
  }, [])
  const day = days[i]
  const month = (d: Date, how: 'long' | 'short') =>
    d.toLocaleDateString(locale === 'bn' ? 'bn-BD' : 'en-GB', { month: how })
  return (
    <div className="pd-days">
      <p aria-live="polite" className="pd-cal" key={i}>
        <span>{t('Friday', 'শুক্রবার')}</span>
        <b>{day ? day.getDate() : ' '}</b>
        <span>{day ? month(day, 'long') : ' '}</span>
      </p>
      <div aria-label={t('The next Fridays', 'সামনের শুক্রবারগুলো')} className="pd-next" role="group">
        {days.map((d, j) => (
          <button aria-pressed={i === j} key={j} onClick={() => setI(j)} type="button">
            <b>{d.getDate()}</b> {month(d, 'short')}
          </button>
        ))}
      </div>
    </div>
  )
}
