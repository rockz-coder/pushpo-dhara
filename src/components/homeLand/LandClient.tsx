'use client'

import React, { useEffect, useRef, useState } from 'react'

import { LanguageSwitch } from '@/Header/Component.client'
import { PushpodharaLogo } from '@/components/PushpodharaLogo'
import { Link, useLocale, useT } from '@/i18n/client'
import { formatTaka } from '@/lib/property/section'
import { telHref } from '@/utilities/linkHref'

/* Pushpodhara: the parts of the home design "Survey map" that react to the visitor. */

export const LandHeader: React.FC<{
  links: { label: string; url: string }[]
  phone?: string | null
  cta?: { label?: string | null; url?: string | null } | null
}> = ({ links, phone, cta }) => {
  const t = useT()
  const locale = useLocale()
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
      <Link aria-label={t('Pushpodhara Properties, home', 'পুষ্পধারা প্রপার্টিজ, হোম')} className="pd-logo" href="/">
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
          <LanguageSwitch locale={locale} pathname={locale === 'bn' ? '/bn/home-2' : '/home-2'} />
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

/* ---------------- projects: a row lights its place on the map ---------------- */

export const MapList: React.FC<{ map: React.ReactNode; children: React.ReactNode }> = ({ map, children }) => {
  const box = useRef<HTMLDivElement>(null)
  const show = (e: React.SyntheticEvent) => {
    const slug = (e.target as Element).closest<HTMLElement>('[data-project]')?.dataset.project
    box.current
      ?.querySelectorAll<SVGElement>('[data-pin]')
      .forEach((p) => p.classList.toggle('on', p.dataset.pin === slug))
  }
  return (
    <div className="pd-places" onFocus={show} onPointerOver={show} ref={box}>
      <div className="pd-places-m">{map}</div>
      <ul>{children}</ul>
    </div>
  )
}

/* ---------------- from field to house ---------------- */

export const Journey: React.FC<{ scene: React.ReactNode; panels: React.ReactNode[] }> = ({ scene, panels }) => {
  const box = useRef<HTMLDivElement>(null)
  const [stage, setStage] = useState(0)
  useEffect(() => {
    const list = [...(box.current?.querySelectorAll('[data-n]') || [])]
    const seen = new IntersectionObserver(
      (es) =>
        es.forEach((e) => {
          if (e.isIntersecting) setStage(Number((e.target as HTMLElement).dataset.n))
        }),
      { rootMargin: '-58% 0px -41% 0px' },
    )
    list.forEach((l) => seen.observe(l))
    return () => seen.disconnect()
  }, [])
  return (
    <div className="pd-journey" data-stage={stage} ref={box}>
      <div className="pd-stage">{scene}</div>
      <div className="pd-panels">
        {panels.map((p, i) => (
          <div className={`pd-panel ${i === stage ? 'on' : ''}`} data-n={i} key={i}>
            {p}
          </div>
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
const SHAPES: Record<string, { w: number; h: number; house: [number, number]; road: number; courts: number }> = {
  small: { w: 40, h: 54, house: [27, 30], road: 25, courts: 2 },
  medium: { w: 48, h: 75, house: [34, 40], road: 30, courts: 4 },
  large: { w: 80, h: 90, house: [48, 46], road: 40, courts: 8 },
  corner: { w: 60, h: 84, house: [42, 42], road: 30, courts: 0 },
}
const MID = 104
const BASE = 100

export const SizeScale: React.FC<{ sizes: PlotSize[]; start: number; children: React.ReactNode }> = ({
  sizes,
  start,
  children,
}) => {
  const t = useT()
  const [i, setI] = useState(start)
  const s = sizes[i]
  if (!s) return null
  const p = SHAPES[s.plan] || SHAPES.medium
  const x = MID - p.w / 2
  const y = BASE - p.h
  const hx = x + 5
  const hy = y + p.h * 0.36
  const trees = [
    [x + 6, y + 7, 4.4],
    [x + p.w * 0.45, y + 6, 3.6],
    [x + p.w - 7, y + 8, 5],
    ...(p.h > 70 ? [[x + 8, y + 19, 3.6], [x + p.w - 8, y + 21, 3.8]] : []),
    ...(p.w > 70 ? [[x + p.w - 10, y + 36, 5.2], [x + p.w - 12, y + 52, 4.2], [x + p.w * 0.5, y + 17, 4.4]] : []),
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
            {s.tag}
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
        role="img"
        viewBox="0 0 172 146"
      >
        <rect className="ground" height="146" width="172" />
        {/* badminton court: 20 × 44 ft */}
        <g className="court">
          <rect height="44" width="20" x="12" y="52" />
          <path d="M12 74h20M13.5 52v44M30.5 52v44M12 54.5h20M12 93.5h20M12 67.5h20M12 80.5h20M22 52v15.5M22 80.5V96" />
          <text x="22" y="42">
            {t('Badminton', 'ব্যাডমিন্টন')}
          </text>
          <text x="22" y="48">
            {t('court', 'কোর্ট')}
          </text>
        </g>
        {Object.entries(SHAPES).map(([k, g]) => (
          <rect className="ghost" height={g.h} key={k} width={g.w} x={MID - g.w / 2} y={BASE - g.h} />
        ))}
        <rect className="road" height={p.road} width="172" x="0" y={BASE + 2} />
        <path className="dash" d={`M0 ${BASE + 2 + p.road / 2}H172`} />
        {s.plan === 'corner' && (
          <>
            <rect className="road" height="146" width="24" x={x + p.w + 2} y="0" />
            <path className="dash" d={`M${x + p.w + 14} 0V${BASE}`} />
          </>
        )}
        <text className="on-road" x="8" y={BASE + 2 + p.road - 3.4}>
          {t('Road', 'রাস্তা')} {p.road} {t('ft', 'ফুট')}
        </text>
        <rect className="plot" height={p.h} width={p.w} x={x} y={y} />
        <rect className="path" height={BASE - hy - p.house[1] + 4} width="9" x={x + p.w - 14} y={hy + p.house[1] - 4} />
        <g className="house" style={{ transform: `translate(${hx}px, ${hy}px)` }}>
          <rect className="shade" height={p.house[1]} width={p.house[0]} x="2.4" y="2.4" />
          <rect height={p.house[1]} width={p.house[0]} />
          <path
            d={`M0 0L${p.house[0] / 2} ${p.house[0] * 0.42}L${p.house[0]} 0M${p.house[0] / 2} ${p.house[0] * 0.42}V${p.house[1] - p.house[0] * 0.42}M0 ${p.house[1]}L${p.house[0] / 2} ${p.house[1] - p.house[0] * 0.42}L${p.house[0]} ${p.house[1]}`}
          />
        </g>
        {trees.map(([a, b, r], k) => (
          <g className="tree" key={k}>
            <circle cx={a} cy={b} r={r} />
            <circle className="in" cx={a - r * 0.25} cy={b - r * 0.25} r={r * 0.55} />
          </g>
        ))}
        <g className="car">
          <rect height="15" rx="2" width="6.4" x={x + p.w - 12.7} y={BASE - 16.5} />
          <rect className="glass" height="5.6" rx="1" width="5" x={x + p.w - 12} y={BASE - 12} />
        </g>
        {[
          [x, y],
          [x + p.w, y],
          [x, BASE],
          [x + p.w, BASE],
        ].map(([a, b], k) => (
          <rect className="post" height="2.6" key={k} width="2.6" x={a - 1.3} y={b - 1.3} />
        ))}
        <text className="feet" x={MID} y={y - 2.6}>
          {p.w} {t('ft', 'ফুট')}
        </text>
        <text className="feet" transform={`translate(${x - 2.8} ${y + p.h / 2}) rotate(-90)`}>
          {p.h} {t('ft', 'ফুট')}
        </text>
      </svg>
    </div>
  )
}

/* ---------------- instalments: pay a piece, own a piece ---------------- */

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
        <div aria-hidden="true" className={`pd-plot ${paid === months ? 'done' : ''}`}>
          <div className="first" style={{ width: `${percent}%` }}>
            <b>{percent}%</b>
            <span>{t('first payment', 'শুরুতে')}</span>
          </div>
          <div className="rest" style={{ gridTemplateRows: `repeat(${months / 6}, 1fr)` }}>
            {Array.from({ length: months }, (_, k) => (
              <i className={k < paid ? 'on' : undefined} key={k} onPointerEnter={() => setPaid(k + 1)}>
                {k + 1}
              </i>
            ))}
          </div>
          <u />
          <u />
          <u />
          <u />
        </div>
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

export const TourBox: React.FC<{ url: string; label: string; children: React.ReactNode }> = ({
  url,
  label,
  children,
}) => {
  const t = useT()
  const [open, setOpen] = useState(false)
  if (open)
    return (
      <div className="pd-tour">
        <iframe allow="fullscreen; xr-spatial-tracking" allowFullScreen src={`${url}${url.includes('?') ? '&' : '?'}play=1`} title={label} />
      </div>
    )
  return (
    <button className="pd-tour" onClick={() => setOpen(true)} type="button">
      {children}
      <span className="pd-btn">{t('Walk around in 360°', '৩৬০° ঘুরে দেখুন')}</span>
    </button>
  )
}

/* ---------------- the next Friday ---------------- */

export const FridayCard: React.FC = () => {
  const locale = useLocale()
  const t = useT()
  const [day, setDay] = useState<Date | null>(null)
  useEffect(() => {
    const d = new Date()
    d.setDate(d.getDate() + ((5 - d.getDay() + 7) % 7 || 7))
    // the visitor's own date is only known in the browser
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setDay(d)
  }, [])
  return (
    <p className="pd-cal">
      <span>{t('Friday', 'শুক্রবার')}</span>
      <b>{day ? day.getDate() : ' '}</b>
      <span>{day ? day.toLocaleDateString(locale === 'bn' ? 'bn-BD' : 'en-GB', { month: 'long' }) : ' '}</span>
    </p>
  )
}
