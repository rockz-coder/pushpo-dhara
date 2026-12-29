'use client'

import React, { useEffect, useRef, useState } from 'react'

import { num } from '@/i18n'
import { useLocale, useT } from '@/i18n/client'

/* Pushpodhara: the way from Dhaka to the city, as a line with a car. Places and minutes come from the admin. */

const ROAD =
  'M40 212 C 190 212 210 96 360 96 S 540 230 700 214 S 900 74 1040 92 S 1210 150 1360 122'
/** Where the city stands on the line (0 … 1); the bridge over the Padma is the end */
const HOME = 0.79

export const Route: React.FC<{
  question: string
  stops: { place: string; minutes: number }[]
  project: string
  fromKm: number
  to: string
  toKm: number
}> = ({ question, stops, project, fromKm, to, toKm }) => {
  const t = useT()
  const locale = useLocale()
  const n = (v: number) => num(v, locale)
  const [at, setAt] = useState(0)
  const [seen, setSeen] = useState(false)
  const road = useRef<SVGPathElement>(null)
  const done = useRef<SVGPathElement>(null)
  const car = useRef<SVGGElement>(null)
  const clock = useRef<HTMLElement>(null)
  const box = useRef<HTMLDivElement>(null)
  const map = useRef<HTMLDivElement>(null)
  const [spots, setSpots] = useState<[number, number][]>([])
  const most = Math.max(...stops.map((s) => s.minutes))
  const same = stops.map((s, i) => stops.slice(0, i).filter((o) => o.minutes === s.minutes).length)
  // further away in minutes = further left on the line
  const part = (i: number) => 0.05 + (1 - stops[i].minutes / most) * 0.62 + same[i] * 0.075

  useEffect(() => {
    const p = road.current!
    const all = p.getTotalLength()
    const place = () =>
      setSpots(
        [...stops.map((_, i) => part(i)), HOME, 1].map((k) => {
          const q = p.getPointAtLength(all * k)
          return [q.x, q.y]
        }),
      )
    const id = requestAnimationFrame(place)
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return
        setSeen(true)
        io.disconnect()
      },
      { threshold: 0.45 },
    )
    io.observe(box.current!)
    return () => {
      cancelAnimationFrame(id)
      io.disconnect()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- the stops do not change on the page
  }, [])

  // the car drives once for every chosen place
  useEffect(() => {
    if (!seen) return
    const p = road.current!
    const all = p.getTotalLength()
    const from = part(at)
    const still = matchMedia('(prefers-reduced-motion:reduce)').matches
    const time = still ? 1 : 1500 + stops[at].minutes * 45
    let raf = 0
    let t0 = 0
    const run = (now: number) => {
      t0 ||= now
      const k = Math.min(1, (now - t0) / time)
      const e = k < 0.5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2
      const d = all * (from + (HOME - from) * e)
      const a = p.getPointAtLength(d)
      const b = p.getPointAtLength(d + 2)
      const turn = (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI
      car.current?.setAttribute('transform', `translate(${a.x} ${a.y}) rotate(${turn})`)
      // on a phone the map moves with the car
      const m = map.current!
      if (m.scrollWidth > m.clientWidth + 4)
        m.scrollLeft = (a.x / 1400) * m.scrollWidth - m.clientWidth * 0.45
      if (done.current) {
        done.current.style.strokeDasharray = `0 ${all * from} ${d - all * from} ${all}`
      }
      if (clock.current) clock.current.textContent = n(Math.round(stops[at].minutes * e))
      if (k < 1) raf = requestAnimationFrame(run)
    }
    raf = requestAnimationFrame(run)
    return () => cancelAnimationFrame(raf)
    // eslint-disable-next-line react-hooks/exhaustive-deps -- runs for a new place only
  }, [at, seen])

  const home = spots[stops.length]
  const end = spots[stops.length + 1]
  return (
    <div className="ct-route" ref={box}>
      <div className="ct-route-t">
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
        <p className="ct-min">
          <b aria-hidden ref={clock}>
            {n(stops[at].minutes)}
          </b>
          <span className="ct-only">{n(stops[at].minutes)}</span>{' '}
          {t('minutes by road', 'মিনিটের পথ')}
        </p>
      </div>
      <div className="ct-route-m" ref={map}>
        <svg aria-hidden viewBox="0 0 1400 300">
          <path className="land" d={ROAD} />
          <path className="lane" d={ROAD} ref={road} />
          <path className="done" d={ROAD} ref={done} />
          {spots.slice(0, stops.length).map(([x, y], i) => (
            <g
              className={i === at ? 'stop on' : 'stop'}
              key={stops[i].place}
              onClick={() => setAt(i)}
            >
              <circle className="hit" cx={x} cy={y} r="30" />
              <circle cx={x} cy={y} r="9" />
              <text
                textAnchor={i === at && x < 90 ? 'start' : 'middle'}
                x={x}
                y={y + (same[i] ? 44 : -30)}
              >
                {n(stops[i].minutes)} {t('min', 'মিনিট')}
              </text>
            </g>
          ))}
          {home && (
            <g className="home">
              <circle className="wave" cx={home[0]} cy={home[1]} r="26" />
              <circle cx={home[0]} cy={home[1]} r="15" />
              <text textAnchor="middle" x={home[0]} y={home[1] + 62}>
                {project}
              </text>
              <text className="small" textAnchor="middle" x={home[0]} y={home[1] + 92}>
                {t(`${fromKm} km from Zero Point`, `জিরো পয়েন্ট থেকে ${n(fromKm)} কিমি`)}
              </text>
            </g>
          )}
          {end && toKm > 0 && (
            <g className="stop">
              <circle cx={end[0] - 8} cy={end[1]} r="9" />
              <text textAnchor="end" x={end[0]} y={end[1] - 58}>
                {to}
              </text>
              <text className="small" textAnchor="end" x={end[0]} y={end[1] - 30}>
                {t(`${toKm} km further`, `আরও ${n(toKm)} কিমি`)}
              </text>
            </g>
          )}
          <g className="car" ref={car}>
            <rect height="22" rx="8" width="44" x="-22" y="-11" />
            <rect className="glass" height="15" rx="3" width="9" x="4" y="-7.5" />
            <rect className="glass" height="13" rx="3" width="6" x="-15" y="-6.5" />
          </g>
        </svg>
      </div>
    </div>
  )
}
