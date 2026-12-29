'use client'

import React, { useEffect, useRef, useState } from 'react'

import { num } from '@/i18n'
import { useLocale, useT } from '@/i18n/client'

import { lakh, type Position, POSITIONS, positionName, type Sector, taka } from './money'
import { listen, PICK, type Pick } from './places'
import { SIZES } from './Prices'
import { loadThree } from './three'

/* Pushpodhara: choose a plot. The land and the house are a live 3D model, the price follows. */

type Model = {
  set: (w: number, d: number, k: number) => void
  evening: (on: boolean) => void
  drag: (dx: number, dy: number) => void
  turnTo: (turn: number, up: number) => void
  awake: (v: boolean) => void
  resize: () => void
  destroy: () => void
}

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
  /** the sector that is chosen first: 0, 1 or 2 */
  startAt?: number
}> = ({ children, sectors, down, note, button, startAt = 1 }) => {
  const t = useT()
  const locale = useLocale()
  const n = (v: string | number) => num(v, locale)
  const [at, setAt] = useState(Math.min(startAt, sectors.length - 1))
  const [size, setSize] = useState<number>(5)
  const [where, setWhere] = useState<Position>('south')
  const [span, setSpan] = useState(1)
  const [evening, setEvening] = useState(false)
  const [state, setState] = useState<'wait' | 'live' | 'photo'>('wait')
  const [, front, deep] = SIZES.find((s) => s[0] === size)!

  useEffect(
    () =>
      listen<Pick>(PICK, (p) => {
        setAt(Math.min(p.sector, sectors.length - 1))
        if (p.size) setSize(p.size)
      }),
    [sectors.length],
  )

  const box = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const marks = useRef<(HTMLElement | null)[]>([])
  const model = useRef<Model | null>(null)
  const want = useRef<[number, number, number]>([front, deep, size])
  useEffect(() => {
    want.current = [front, deep, size]
    model.current?.set(front, deep, size)
  }, [front, deep, size])
  useEffect(() => {
    let gone = false
    let asked = false
    const el = canvas.current!
    const small = window.innerWidth < 900
    const still = matchMedia('(prefers-reduced-motion:reduce)').matches
    const start = async () => {
      if (!document.createElement('canvas').getContext('webgl')) throw new Error('no webgl')
      const [THREE, { createPlot }] = await Promise.all([loadThree(), import('./model/plot.js')])
      if (gone) return
      model.current = createPlot({
        THREE,
        canvas: el,
        small,
        still,
        onFrame: (
          project: (x: number, y: number, z: number) => [number, number],
          w: number,
          d: number,
          calm: boolean,
        ) => {
          const spots = [project(0, 3, d / 2 + 30), project(w / 2 + 12, 3, 0)]
          spots.forEach(([x, y], i) => {
            const m = marks.current[i]
            if (!m) return
            m.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0) translate(-50%,-50%)`
            m.classList.toggle('on', calm)
          })
        },
      }) as Model
      model.current.resize()
      model.current.set(...want.current)
      model.current.awake(true)
      setState('live')
    }
    const size = new ResizeObserver(() => model.current?.resize())
    size.observe(box.current!)
    // the model starts when the visitor gets near, and rests when it is out of sight
    const near = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting && !asked) {
          asked = true
          start().catch(() => !gone && setState('photo'))
        }
        model.current?.awake(e.isIntersecting)
      },
      { rootMargin: '300px' },
    )
    near.observe(box.current!)
    return () => {
      gone = true
      size.disconnect()
      near.disconnect()
      model.current?.destroy()
      model.current = null
    }
  }, [])

  const sector = sectors[at]
  const spots = POSITIONS.filter((p) => sector.price[p])
  const spot = spots.includes(where) ? where : spots[0]
  const total = (sector.price[spot] || 0) * size
  const years = sector.years.length ? sector.years[Math.min(span, sector.years.length - 1)] : 0
  const first = (total * down) / 100
  const monthly = years ? ((total - first) * 100_000) / (years * 12) : 0
  const hold = useRef<{ x: number; y: number } | null>(null)
  return (
    <div className="ct-plot">
      <div className="ct-plot-h">{children}</div>
      <div className={`ct-plot-pic ${evening ? 'eve' : ''} ${state}`} ref={box}>
        {state === 'photo' && (
          // eslint-disable-next-line @next/next/no-img-element -- only when 3D is not possible
          <img alt="" height={1240} src={`/city/plot-${size}.webp`} width={1800} />
        )}
        <canvas
          aria-label={t(
            `3D model of a ${size} katha plot, ${front} by ${deep} feet, with a house`,
            `${n(size)} কাঠা প্লটের ৩ডি মডেল, ${n(front)} × ${n(deep)} ফুট, বাড়িসহ`,
          )}
          onPointerCancel={() => (hold.current = null)}
          onPointerDown={(e) => {
            hold.current = { x: e.clientX, y: e.clientY }
            e.currentTarget.setPointerCapture(e.pointerId)
          }}
          onPointerMove={(e) => {
            const h = hold.current
            if (!h) return
            model.current?.drag(
              -(e.clientX - h.x) / 170,
              e.pointerType === 'mouse' ? (e.clientY - h.y) / 260 : 0,
            )
            hold.current = { x: e.clientX, y: e.clientY }
          }}
          onPointerUp={() => (hold.current = null)}
          ref={canvas}
          role="img"
        />
        {[front, deep].map((v, i) => (
          <span
            className="ct-mark"
            key={i}
            ref={(el) => {
              marks.current[i] = el
            }}
          >
            {n(v)} {t('ft', 'ফুট')}
          </span>
        ))}
        {state === 'live' && (
          <div className="ct-plot-b">
            <button onClick={() => model.current?.turnTo(0.6, 0.42)} type="button">
              {t('Corner view', 'কোণ থেকে')}
            </button>
            <button onClick={() => model.current?.turnTo(0, 0.16)} type="button">
              {t('From the road', 'রাস্তা থেকে')}
            </button>
            <button onClick={() => model.current?.turnTo(0, 1.3)} type="button">
              {t('From above', 'ওপর থেকে')}
            </button>
          </div>
        )}
        {state === 'live' && (
          <button
            aria-checked={evening}
            className="ct-sun"
            onClick={() => {
              model.current?.evening(!evening)
              setEvening(!evening)
            }}
            role="switch"
            type="button"
          >
            <span>{t('Day', 'দিন')}</span>
            <i />
            <span>{t('Evening', 'সন্ধ্যা')}</span>
          </button>
        )}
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
          <p className="big">
            <span>
              {years > 0
                ? t(`${years * 12} months, each`, `${n(years * 12)} মাস, প্রতি মাসে`)
                : t('Price', 'দাম')}
            </span>
            <b>{years > 0 ? n(taka(monthly)) : n(lakh(total, t))}</b>
          </p>
          <div
            aria-hidden
            className="ct-split"
            style={{ '--d': `${down}%` } as React.CSSProperties}
          >
            <i />
            <i />
          </div>
          <p>
            <span>{t(`To book, ${down}%`, `বুকিং ও ডাউন পেমেন্ট, ${n(down)}%`)}</span>
            <b>{n(lakh(first, t))}</b>
          </p>
          <p>
            <span>{t('In installments', 'কিস্তিতে')}</span>
            <b>{n(lakh(total - first, t))}</b>
          </p>
          <p>
            <span>
              {n((size * 720).toLocaleString('en-IN'))} {t('sq ft', 'বর্গফুট')} ×{' '}
              {n(lakh(sector.price[spot] || 0, t))} {t('a katha', 'প্রতি কাঠা')}
            </span>
            <b>{n(lakh(total, t))}</b>
          </p>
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
