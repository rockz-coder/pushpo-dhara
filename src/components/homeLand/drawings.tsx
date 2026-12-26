import React from 'react'

import { type Locale, pick, toBnDigits } from '@/i18n'

import {
  Box,
  Car,
  flat,
  iso,
  Lamp,
  Palm,
  Person,
  poly,
  pts,
  random,
  Tree,
  wallX,
  wallY,
} from './iso'

/*
 * Pushpodhara: the drawings of the home design "Survey map" — all made in code (SVG).
 *   HeroMap    the red land map with one plot marked
 *   DhakaMap   where the projects are around Dhaka
 *   LandScene  one plot from rice field to house, in six layers (.l0 … .l5)
 * Boats, cars and clouds move by themselves (SVG animation, no script).
 */

/* ------------------------------------------------------------------ */
/* The red map                                                          */
/* ------------------------------------------------------------------ */

export const HeroMap: React.FC<{ locale: Locale }> = ({ locale }) => {
  const t = pick(locale)
  const rnd = random(41)
  const COLS = 14
  const ROWS = 9
  const at: number[][][] = []
  for (let r = 0; r <= ROWS; r++) {
    at.push([])
    for (let c = 0; c <= COLS; c++)
      at[r].push([
        -80 + c * 126 + (rnd() - 0.5) * 58 + (r - 4) * 9,
        -70 + r * 116 + (rnd() - 0.5) * 50 - (c - 7) * 7,
      ])
  }
  // Your plot = four fields of the map together
  const [yr, yc] = [4, 9]
  const mine = [
    at[yr][yc],
    at[yr][yc + 1],
    at[yr][yc + 2],
    at[yr + 1][yc + 2],
    at[yr + 2][yc + 2],
    at[yr + 2][yc + 1],
    at[yr + 2][yc],
    at[yr + 1][yc],
  ]
  const corners = [mine[0], mine[2], mine[4], mine[6]]
  const mid = (a: number[], b: number[], k = 0.5) => a.map((v, i) => v + (b[i] - v) * k)
  const fields: number[][][] = []
  for (let r = 0; r < ROWS; r++)
    for (let c = 0; c < COLS; c++) {
      if ((r === yr || r === yr + 1) && (c === yc || c === yc + 1)) continue
      const q = [at[r][c], at[r][c + 1], at[r + 1][c + 1], at[r + 1][c]]
      const k = rnd()
      if (k < 0.34) {
        const [a, b] = [mid(q[0], q[1], 0.35 + rnd() * 0.3), mid(q[3], q[2], 0.35 + rnd() * 0.3)]
        fields.push([q[0], a, b, q[3]], [a, q[1], q[2], b])
      } else if (k < 0.62) {
        const [a, b] = [mid(q[0], q[3], 0.35 + rnd() * 0.3), mid(q[1], q[2], 0.35 + rnd() * 0.3)]
        fields.push([q[0], q[1], b, a], [a, b, q[2], q[3]])
      } else fields.push(q)
    }
  const c = corners.reduce((s, p) => [s[0] + p[0] / 4, s[1] + p[1] / 4], [0, 0])
  const river =
    'M1700 40C1560 120 1520 210 1400 214S1180 130 1040 150 860 250 700 226 470 60 330 90 90 260-60 240'
  return (
    <svg
      aria-hidden="true"
      className="pd-map"
      // scrolling flies into your plot: its middle is the point that stays in place
      style={{ transformOrigin: `${((c[0] + 14) / 16).toFixed(2)}% ${(c[1] / 9).toFixed(2)}%` }}
      viewBox="0 0 1600 900"
    >
      <g className="fields">
        {fields.map((f, i) => {
          const x = f.reduce((s, p) => s + p[0] / f.length, 0)
          const y = f.reduce((s, p) => s + p[1] / f.length, 0)
          const kind = rnd()
          return (
            <g key={i}>
              <path
                className={kind < 0.12 ? 'deep' : kind < 0.2 ? 'pale' : undefined}
                d={poly(f)}
              />
              <text x={x.toFixed(0)} y={(y + 6).toFixed(0)}>
                {toBnDigits(String(211 + i))}
              </text>
            </g>
          )
        })}
      </g>
      <path className="river" d={river} />
      <path className="river-in" d={river} />
      <path className="road" d="M-60 812C240 760 520 850 820 790S1330 700 1700 742" />
      <path className="road-in" d="M-60 812C240 760 520 850 820 790S1330 700 1700 742" />
      {/* boats on the river, cars on the road */}
      {[0, -17, -31].map((d, i) => (
        <g className="boat" key={d}>
          <path d="M-24 0Q0 13 24 0L17 9H-17Z" fill={i === 1 ? '#ffd25e' : '#fff'} />
          <path d="M-7 0Q0-13 9 0Z" fill={i === 1 ? '#fff' : '#ffd25e'} />
          <animateMotion
            begin={`${d}s`}
            dur="46s"
            keyPoints="1;0"
            keyTimes="0;1"
            path={river}
            repeatCount="indefinite"
            calcMode="linear"
          />
        </g>
      ))}
      {[0, -6, -13, -19].map((d, i) => (
        <g key={d}>
          <rect
            fill={['#fff', '#ffd25e', '#4a1a22', '#fff'][i]}
            height="11"
            rx="3"
            width="24"
            x="-12"
            y={i % 2 ? -12 : 1}
          />
          <animateMotion
            begin={`${d}s`}
            calcMode="linear"
            dur="25s"
            keyPoints={i % 2 ? '1;0' : '0;1'}
            keyTimes="0;1"
            path="M-60 812C240 760 520 850 820 790S1330 700 1700 742"
            repeatCount="indefinite"
            rotate="auto"
          />
        </g>
      ))}
      <path className="mine" d={poly(mine)} />
      <path className="line" d={poly(mine)} pathLength={1} />
      {corners.map((p, i) => (
        <g className="pillar" key={i} style={{ animationDelay: `${1.1 + i * 0.16}s` }}>
          <circle cx={p[0]} cy={p[1]} r="13" />
          <circle className="in" cx={p[0]} cy={p[1]} r="5" />
        </g>
      ))}
      <text className="yours" x={c[0].toFixed(0)} y={(c[1] + 6).toFixed(0)}>
        {t('Yours', 'আপনার')}
      </text>
      <text className="size" x={c[0].toFixed(0)} y={(c[1] + 44).toFixed(0)}>
        {t('5 katha', '৫ কাঠা')}
      </text>
    </svg>
  )
}

/* ------------------------------------------------------------------ */
/* Around Dhaka                                                         */
/* ------------------------------------------------------------------ */

const W = 900
const HGT = 820
const at = (lon: number, lat: number) => [((lon - 90.14) / 0.48) * W, ((23.975 - lat) / 0.4) * HGT]
const curve = (list: number[][]) => {
  const p = list.map(([a, b]) => at(a, b))
  let d = `M${pts([p[0]])}`
  for (let i = 1; i < p.length - 1; i++) {
    const m = [(p[i][0] + p[i + 1][0]) / 2, (p[i][1] + p[i + 1][1]) / 2]
    d += `Q${pts([p[i]])} ${pts([m])}`
  }
  return `${d}L${pts([p[p.length - 1]])}`
}

/** Areas around Dhaka, found by the words in a project's Location (both languages). */
const AREAS: [RegExp, number, number][] = [
  [/rupganj|রূপগঞ্জ/i, 90.525, 23.795],
  [/purbachal|পূর্বাচল/i, 90.49, 23.845],
  [/keraniganj|কেরানীগঞ্জ/i, 90.335, 23.665],
  [/hemayetpur|হেমায়েতপুর/i, 90.262, 23.785],
  [/ashulia|আশুলিয়া/i, 90.315, 23.905],
  [/savar|সাভার/i, 90.25, 23.86],
  [/tongi|টঙ্গী/i, 90.405, 23.895],
  [/bhatara|ভাটারা|bashundhara|বসুন্ধরা/i, 90.435, 23.81],
  [/narayanganj|নারায়ণগঞ্জ/i, 90.495, 23.625],
]
export const placeOf = (location: string | null) => {
  const a = AREAS.find(([r]) => location && r.test(location))
  return a ? at(a[1], a[2]) : null
}

export const DhakaMap: React.FC<{
  locale: Locale
  pins: { slug: string; title: string; x: number; y: number }[]
}> = ({ locale, pins }) => {
  const t = pick(locale)
  const rivers: [number, number[][]][] = [
    [
      20,
      [
        [90.29, 24.0],
        [90.33, 23.93],
        [90.335, 23.87],
        [90.352, 23.83],
        [90.335, 23.775],
        [90.345, 23.735],
        [90.375, 23.708],
        [90.415, 23.7],
        [90.44, 23.66],
        [90.47, 23.6],
        [90.49, 23.56],
      ],
    ],
    [
      22,
      [
        [90.57, 24.0],
        [90.555, 23.93],
        [90.565, 23.87],
        [90.543, 23.81],
        [90.522, 23.76],
        [90.518, 23.7],
        [90.505, 23.64],
        [90.53, 23.56],
      ],
    ],
    [
      11,
      [
        [90.435, 24.0],
        [90.455, 23.92],
        [90.462, 23.86],
        [90.475, 23.8],
        [90.5, 23.74],
        [90.522, 23.73],
      ],
    ],
    [
      26,
      [
        [90.12, 23.82],
        [90.18, 23.77],
        [90.215, 23.7],
        [90.29, 23.63],
        [90.38, 23.6],
        [90.5, 23.575],
        [90.64, 23.565],
      ],
    ],
  ]
  const roads: number[][][] = [
    [
      [90.41, 23.73],
      [90.37, 23.775],
      [90.33, 23.785],
      [90.262, 23.8],
      [90.24, 23.86],
      [90.12, 23.9],
    ],
    [
      [90.41, 23.73],
      [90.4, 23.79],
      [90.405, 23.86],
      [90.4, 23.93],
      [90.41, 24.0],
    ],
    [
      [90.42, 23.825],
      [90.47, 23.83],
      [90.53, 23.835],
      [90.64, 23.84],
    ],
    [
      [90.41, 23.72],
      [90.39, 23.68],
      [90.35, 23.63],
      [90.31, 23.56],
    ],
    [
      [90.41, 23.72],
      [90.46, 23.71],
      [90.53, 23.69],
      [90.64, 23.66],
    ],
  ]
  const words: [string, string, number, number, string][] = [
    ['Dhaka', 'ঢাকা', 90.402, 23.758, 'city'],
    ['Turag', 'তুরাগ', 90.348, 23.875, 'water'],
    ['Buriganga', 'বুড়িগঙ্গা', 90.462, 23.655, 'water'],
    ['Shitalakshya', 'শীতলক্ষ্যা', 90.572, 23.735, 'water'],
    ['Dhaleshwari', 'ধলেশ্বরী', 90.215, 23.655, 'water'],
    ['Airport', 'বিমানবন্দর', 90.392, 23.846, 'small'],
    ['Tongi', 'টঙ্গী', 90.42, 23.905, 'small'],
    ['Narayanganj', 'নারায়ণগঞ্জ', 90.555, 23.62, 'small'],
  ]
  // small fields everywhere, so the map is land and not only lines
  const rnd = random(23)
  const net = Array.from({ length: 13 }, (_, r) =>
    Array.from({ length: 14 }, (_, c) => [
      -40 + c * 76 + (rnd() - 0.5) * 34,
      -50 + r * 78 + (rnd() - 0.5) * 34,
    ]),
  )
  const heart = at(90.408, 23.752)
  return (
    <svg
      aria-label={t('Map of the land around Dhaka', 'ঢাকার আশপাশের মানচিত্র')}
      className="pd-dhaka"
      preserveAspectRatio="xMidYMid slice"
      role="img"
      viewBox={`0 0 ${W} ${HGT}`}
    >
      <g className="world">
        <rect fill="#cfe3a4" height={HGT + 200} width={W + 200} x="-100" y="-100" />
        {net
          .slice(0, -1)
          .flatMap((row, r) =>
            row
              .slice(0, -1)
              .map((_, c) => (
                <path
                  className="field"
                  d={poly([net[r][c], net[r][c + 1], net[r + 1][c + 1], net[r + 1][c]])}
                  fill={
                    ['#d9eab4', '#c6de97', '#cfe3a4', '#e6eec0', '#bcd88a'][Math.floor(rnd() * 5)]
                  }
                  key={`${r}-${c}`}
                />
              )),
          )}
        <path
          className="town"
          d={`${curve([
            [90.36, 23.72],
            [90.345, 23.77],
            [90.352, 23.82],
            [90.37, 23.87],
            [90.41, 23.885],
            [90.44, 23.86],
            [90.452, 23.8],
            [90.455, 23.74],
            [90.44, 23.705],
            [90.4, 23.7],
            [90.36, 23.72],
          ])}Z`}
        />
        {/* the houses of the city */}
        {Array.from({ length: 150 }, (_, i) => {
          const a = rnd() * 6.283
          const k = Math.sqrt(rnd())
          const [x, y] = at(90.402 + Math.cos(a) * k * 0.043, 23.79 + Math.sin(a) * k * 0.078)
          const h = 5 + rnd() * 13
          return (
            <path
              d={`M${x.toFixed(0)} ${y.toFixed(0)}h8v-${h.toFixed(0)}h-8z`}
              fill={['#fff', '#ffe3da', '#e98b78', '#f4b3a4'][i % 4]}
              key={i}
            />
          )
        })}
        {rivers.map(([w, r], i) => (
          <React.Fragment key={i}>
            <path className="water bank" d={curve(r)} strokeWidth={w + 9} />
            <path className="water" d={curve(r)} strokeWidth={w} />
            <path className="flow" d={curve(r)} />
          </React.Fragment>
        ))}
        {roads.map((r, i) => (
          <path className="way" d={curve(r)} key={i} />
        ))}
        {Array.from({ length: 70 }, (_, i) => {
          const [x, y] = [rnd() * W, rnd() * HGT]
          const [hx, hy] = [(x - heart[0]) / 150, (y - heart[1] + 70) / 250]
          if (hx * hx + hy * hy < 1) return null
          return (
            <g key={i} transform={`translate(${x.toFixed(0)} ${y.toFixed(0)})`}>
              <circle cx="2" cy="3" fill="#5f8f3a" opacity=".35" r="7" />
              <circle fill={i % 3 ? '#6ba845' : '#4f9240'} r="7" />
            </g>
          )
        })}
        {words.map(([en, bn, lon, lat, k]) => {
          const [x, y] = at(lon, lat)
          return (
            <text className={k} key={en} x={x} y={y}>
              {t(en, bn)}
            </text>
          )
        })}
        {pins.map((p) => {
          const [dx, dy] = [p.x - heart[0], p.y - heart[1]]
          const way = `M${pts([heart])}Q${(heart[0] + dx * 0.5 - dy * 0.22).toFixed(0)} ${(heart[1] + dy * 0.5 + dx * 0.22).toFixed(0)} ${p.x.toFixed(0)} ${p.y.toFixed(0)}`
          return (
            <g className="pin" data-pin={p.slug} key={p.slug}>
              <path className="string" d={way} pathLength={1} />
              <g className="cab">
                <rect fill="#4a1a22" height="17" rx="4" width="32" x="-16" y="-8.5" />
                <rect fill="#ffd25e" height="13" rx="3" width="12" x="-3" y="-6.5" />
                <animateMotion
                  calcMode="linear"
                  dur="4.6s"
                  path={way}
                  repeatCount="indefinite"
                  rotate="auto"
                />
              </g>
              <path className="land" d={`M${p.x - 34} ${p.y - 18}l62-10 12 40-58 15z`} />
              <text x={p.x + 2} y={p.y + 58}>
                {p.title}
              </text>
            </g>
          )
        })}
      </g>
    </svg>
  )
}

/* ------------------------------------------------------------------ */
/* One plot, from field to house                                        */
/* ------------------------------------------------------------------ */

export const LandScene: React.FC<{ locale: Locale }> = ({ locale }) => {
  const t = pick(locale)
  const rnd = random(9)
  const LO = -78
  const HI = 138
  const L = HI - LO
  const rice: string[] = []
  for (let x = LO + 6; x < HI - 3; x += 7)
    for (let y = LO + 5; y < HI - 3; y += 6) {
      if (x > -72 && x < -30 && y > -72 && y < -34) continue
      const [a, b] = iso(x + rnd() * 2, y + rnd() * 2)
      rice.push(`M${a.toFixed(0)} ${b.toFixed(0)}l-2-7m3 7v-9m1 9l3-7`)
    }
  const old = [
    [
      [LO, -22],
      [-30, -28],
      [18, -12],
      [62, -24],
      [HI, -14],
    ],
    [
      [LO, 40],
      [-24, 34],
      [30, 46],
      [84, 36],
      [HI, 48],
    ],
    [
      [LO, 94],
      [-10, 100],
      [54, 90],
      [HI, 98],
    ],
    [
      [-26, LO],
      [-32, -28],
      [-22, 34],
      [-12, 100],
      [-16, HI],
    ],
    [
      [30, LO],
      [20, -12],
      [32, 46],
      [26, HI],
    ],
    [
      [88, LO],
      [80, -22],
      [86, 36],
      [80, 94],
      [92, HI],
    ],
  ]
  const deed = (z: number) => [
    iso(-62, -62, z),
    iso(112, -62, z),
    iso(112, 112, z),
    iso(-62, 112, z),
  ]
  const HOUSE: [string, string, string] = ['#fffaf5', '#f7ded2', '#fffaf5']
  const GLASS = '#7fb9c9'
  const sign = iso(30, 34)
  return (
    <svg
      aria-label={t(
        'Drawing of one plot: first a rice field, at the end a house',
        'একটি প্লটের ছবি: শুরুতে ধানখেত, শেষে বাড়ি',
      )}
      className="pd-land"
      role="img"
      viewBox="-690 -390 1380 960"
    >
      {/* clouds behind the land */}
      <g className="sky">
        {[
          [-560, -300, 1.25],
          [60, -345, 0.9],
          [470, -250, 1.1],
        ].map(([x, y, k], i) => (
          <g key={i} transform={`translate(${x} ${y}) scale(${k})`}>
            <path
              className={`cloud c${i}`}
              d="M-84 26Q-112 26-112 4T-82-20Q-76-54-36-54Q-8-54 4-32Q18-46 42-42Q70-38 72-12Q104-12 104 8T80 26Z"
              fill="#fff"
            />
          </g>
        ))}
      </g>
      {/* l0: the field */}
      <g className="l l0">
        <path d={wallY(LO, HI, -15, L, 15)} fill="#9a5b3a" />
        <path d={wallX(HI, LO, -15, L, 15)} fill="#7d4529" />
        <path d={wallY(LO, HI, -4, L, 4)} fill="#5f9440" />
        <path d={wallX(HI, LO, -4, L, 4)} fill="#4c7f35" />
        <path d={flat(LO, LO, L, L)} fill="#8fc153" />
        <path
          d={rice.join('')}
          fill="none"
          stroke="#5f9a35"
          strokeLinecap="round"
          strokeWidth="1.7"
        />
        <path d={flat(-72, -72, 42, 38)} fill="#5aa9b5" stroke="#d9c08a" strokeWidth="5" />
        <path d={flat(-66, -64, 18, 3)} fill="#a9dbe0" />
        <path d={flat(-54, -52, 14, 2.4)} fill="#a9dbe0" />
        {old.map((o, i) => (
          <path className="ail" d={`M${pts(o.map(([x, y]) => iso(x, y)))}`} key={i} />
        ))}
        <Palm s={1} x={-34} y={-74} />
        <Palm s={0.86} x={-22} y={-70} />
        <Tree s={1.1} x={-74} y={-28} />
        <Tree c={1} s={0.9} x={104} y={-70} />
        <Tree s={1.15} x={122} y={-66} />
        <Tree c={1} s={0.8} x={-70} y={62} />
      </g>
      {/* people of the field: only while it is a field */}
      <g className="l lf">
        <Person c="#fff" hat s={1.25} walk x={64} y={14} />
        <Person c="#e8452c" hat s={1.25} x={86} y={2} />
        <Person c="#ffd25e" hat s={1.25} walk x={-8} y={76} />
        {[
          [20, 18],
          [34, 6],
        ].map(([x, y]) => {
          const [a, b] = iso(x, y)
          return (
            <g key={x} transform={`translate(${a} ${b})`}>
              <ellipse cx="4" cy="1" fill="#1e4a24" opacity=".28" rx="22" ry="7" />
              <path d="M-16-1V-14Q-18-26-6-26H12Q20-26 20-16V-1H15V-11H-9V-1Z" fill="#8a5134" />
              <path d="M18-25L30-30L33-22L21-15Z" fill="#8a5134" />
              <path
                d="M24-30L22-36M29-31L31-37"
                stroke="#fff5ea"
                strokeLinecap="round"
                strokeWidth="2.4"
              />
              <circle cx="-2" cy="-19" fill="#fff5ea" r="4.5" />
            </g>
          )
        })}
      </g>

      {/* l2: roads and plots of the plan */}
      <g className="l l2">
        <path d={flat(LO, LO, L, L)} fill="#a5cf6a" opacity=".62" />
        <path d={flat(LO, 64, L, 30)} fill="#5b4a4c" />
        <path d={flat(LO, 60.5, L, 3.5)} fill="#e9dcd2" />
        <path d={flat(LO, 94, L, 3.5)} fill="#e9dcd2" />
        {Array.from({ length: 13 }, (_, i) => (
          <path d={flat(LO + 6 + i * 17, 78.4, 8, 1.3)} fill="#fff" key={i} />
        ))}
        {[-60, 0, 60, 120].map((x) => (
          <path
            className="cut"
            d={`M${pts([iso(x, LO), iso(x, 60)])}M${pts([iso(x, 98), iso(x, HI)])}`}
            key={x}
          />
        ))}
        <path className="cut" d={`M${pts([iso(LO, 0), iso(HI, 0)])}`} />
        {(
          [
            [-30, 30, '১০'],
            [90, 30, '১২'],
            [30, -36, '৫'],
            [90, -36, '৬'],
            [30, 118, '২১'],
            [90, 118, '২২'],
            [-30, 118, '২০'],
          ] as [number, number, string][]
        ).map(([x, y, n]) => {
          const [a, b] = iso(x, y)
          return (
            <text className="no" key={n} transform={`matrix(.866 .5 -.866 .5 ${a} ${b})`}>
              {n}
            </text>
          )
        })}
        <Lamp x={-40} y={62} />
        <Lamp x={104} y={62} />
        {(
          [
            ['#fff', 86, 0, 13],
            ['#e8452c', 72, 1, 17],
            ['#ffd25e', 86, 0, 13],
          ] as [string, number, number, number][]
        ).map(([c, y, back, dur], i) => (
          <g className="drive" key={i}>
            <Car c={c} />
            <animateMotion
              begin={`${-i * 6.4}s`}
              calcMode="linear"
              dur={`${dur}s`}
              keyPoints={back ? '1;0' : '0;1'}
              keyTimes="0;1"
              path={`M${pts([iso(LO + 6, y), iso(HI - 4, y)])}`}
              repeatCount="indefinite"
            />
          </g>
        ))}
        <Person c="#e8452c" s={1.1} walk x={-52} y={97} />
        <Person c="#fff" s={1.1} walk x={74} y={62} />
        <Tree s={0.62} x={-66} y={104} />
        <Tree c={1} s={0.62} x={2} y={102} />
        <Tree s={0.62} x={62} y={104} />
        <Tree c={1} s={0.62} x={122} y={104} />
      </g>

      {/* l3: your plot is measured */}
      <g className="l l3">
        <path d={flat(0, 0, 60, 60)} fill="#fff" opacity=".6" />
        <path className="red" d={flat(0, 0, 60, 60)} pathLength={1} />
        {[
          [0, 0],
          [60, 0],
          [0, 60],
          [60, 60],
        ].map(([x, y]) => (
          <g key={`${x}${y}`}>
            <Box b={[x - 1.6, y - 1.6, 0, 3.2, 3.2, 9]} c={['#fff', '#fff', '#eadbd3']} />
            <Box b={[x - 1.6, y - 1.6, 9, 3.2, 3.2, 3.5]} c={['#f4725c', '#e8452c', '#c02f1c']} />
          </g>
        ))}
        {/* the surveyor with the red and white staff, and the buyer */}
        <Person c="#e8452c" hat s={1.35} x={54} y={12} />
        <Person c="#fff" s={1.35} x={14} y={46} />
        <Person c="#2f7f78" s={1.35} x={20} y={52} />
        {[0, 1, 2, 3, 4].map((i) => {
          const [a, b] = iso(57, 8)
          return (
            <path
              d={`M${a} ${b - i * 13}v-13`}
              key={i}
              stroke={i % 2 ? '#fff' : '#e8452c'}
              strokeWidth="5"
            />
          )
        })}
        <g className="feet">
          <text transform={`matrix(.866 .5 -.866 .5 ${iso(30, 55).join(' ')})`}>
            {t('60 ft', '৬০ ফুট')}
          </text>
          <text transform={`matrix(.866 -.5 .866 .5 ${iso(55, 30).join(' ')})`}>
            {t('60 ft', '৬০ ফুট')}
          </text>
        </g>
      </g>

      {/* l1: the paper map above the same land */}
      <g className="l l1">
        {deed(0).map((p, i) => (
          <path className="drop" d={`M${pts([p, deed(66)[i]])}`} key={i} />
        ))}
        <path d={poly(deed(64))} fill="#c9a89c" opacity=".55" />
        <path d={poly(deed(66))} fill="#fffdfa" />
        <g transform="translate(0 -231)">
          {old.map((o, i) => (
            <path
              className="ink"
              d={`M${pts(o.map(([x, y]) => iso(Math.max(-54, Math.min(104, x)), Math.max(-54, Math.min(104, y)))))}`}
              key={i}
            />
          ))}
          <path className="ink" d={flat(-54, -54, 158, 158)} />
          <path
            className="mark"
            d={poly([iso(-22, 34), iso(32, 46), iso(20, -12), iso(-30, -27)])}
          />
          {(
            [
              [-3, 12, '২৪১'],
              [55, 10, '২৪২'],
              [55, 70, '২৪৭'],
              [2, 70, '২৪৬'],
              [-4, -40, '২৩৬'],
            ] as [number, number, string][]
          ).map(([x, y, n]) => (
            <text
              className="dag"
              key={n}
              transform={`matrix(.866 .5 -.866 .5 ${iso(x, y).join(' ')})`}
            >
              {n}
            </text>
          ))}
        </g>
      </g>

      {/* l4: the owner's board on the land */}
      <g className="l l4">
        <ellipse cx={sign[0] + 14} cy={sign[1] + 4} fill="#1e4a24" opacity=".22" rx="150" ry="20" />
        <path
          d={`M${sign[0] - 104} ${sign[1] + 6}v-120m208 120v-120`}
          stroke="#6a3a26"
          strokeLinecap="round"
          strokeWidth="9"
        />
        <rect fill="#4a1a22" height="142" rx="6" width="306" x={sign[0] - 153} y={sign[1] - 232} />
        <rect fill="#fff" height="126" rx="3" width="290" x={sign[0] - 145} y={sign[1] - 224} />
        <text className="own" x={sign[0]} y={sign[1] - 186}>
          {t('The owner of this land is', 'এই জমির মালিক')}
        </text>
        <text className="name" x={sign[0]} y={sign[1] - 128}>
          {t('Your name', 'আপনার নাম')}
        </text>
        <Person c="#e8452c" s={1.5} x={52} y={40} />
        <Person c="#ffd25e" s={1.5} x={47} y={46} />
        <Person c="#2f7f78" s={1.1} x={52} y={50} />
      </g>

      {/* l5: the house */}
      <g className="l l5">
        <path d={flat(0, 0, 60, 60)} fill="#a5cf6a" />
        <path d={flat(28, 42, 10, 18)} fill="#ecdccf" />
        {/* wall at the back */}
        <Box b={[0, -0.8, 0, 60, 1.6, 6]} c={['#fff', '#f0d3c6', '#e3bfb0']} />
        <Box b={[-0.8, 0, 0, 1.6, 60, 6]} c={['#fff', '#f0d3c6', '#f7ded2']} />
        <Tree s={0.95} x={9} y={7} />
        {/* ground floor */}
        <path d={flat(16, 44, 36, 4)} fill="#6f9b45" opacity=".55" />
        <Box b={[16, 12, 0, 34, 30, 12]} c={HOUSE} />
        <path d={wallY(16, 42, 0, 34, 1.6)} fill="#c9695a" />
        <path d={wallX(50, 12, 0, 30, 1.6)} fill="#a5483b" />
        <path d={wallY(20, 42, 3, 8, 6.5)} fill={GLASS} />
        <path d={wallY(31, 42, 0, 6, 9)} fill="#8c3322" />
        <path d={wallY(40, 42, 3, 7, 6.5)} fill={GLASS} />
        <path d={wallX(50, 16, 3, 9, 6.5)} fill="#5d9fb2" />
        <path d={wallX(50, 29, 3, 9, 6.5)} fill="#5d9fb2" />
        {/* first floor, with a veranda */}
        <Box b={[14.5, 10.5, 12, 37, 35, 1.4]} c={['#f4725c', '#e8452c', '#c02f1c']} />
        <Box b={[16, 12, 13.4, 34, 28, 11.6]} c={HOUSE} />
        <path d={wallY(19, 40, 14, 12, 8.4)} fill={GLASS} />
        <path d={wallY(35, 40, 16, 11, 6)} fill={GLASS} />
        <path d={wallX(50, 15, 16, 8, 6)} fill="#5d9fb2" />
        <path d={wallX(50, 27, 16, 9, 6)} fill="#5d9fb2" />
        {Array.from({ length: 19 }, (_, i) => (
          <path
            d={`M${pts([iso(14.8 + i * 2, 45.2, 13.4), iso(14.8 + i * 2, 45.2, 17.2)])}`}
            key={i}
            stroke="#4a1a22"
            strokeWidth="1.8"
          />
        ))}
        <path
          d={`M${pts([iso(14.6, 45.2, 17.3), iso(51.4, 45.2, 17.3), iso(51.4, 40, 17.3)])}`}
          fill="none"
          stroke="#4a1a22"
          strokeWidth="3.4"
        />
        {/* roof */}
        <Box b={[14.5, 10.5, 25, 37, 31, 1.6]} c={['#fff', '#e8452c', '#c02f1c']} />
        <Box b={[18, 14, 26.6, 13, 12, 8]} c={HOUSE} />
        <Box b={[17, 13, 34.6, 15, 14, 1.2]} c={['#f4725c', '#e8452c', '#c02f1c']} />
        {[36, 40, 44].map((x) => (
          <Box b={[x, 16, 26.6, 3, 9, 1.8]} c={['#5fa03c', '#c9695a', '#a5483b']} key={x} />
        ))}
        <Person c="#e8452c" s={1.2} x={33} y={50} />
        <Person c="#ffd25e" s={1.2} x={30} y={53} />
        <Person c="#2f7f78" s={0.85} walk x={44} y={52} />
        {/* front wall, gate, car */}
        <Tree c={1} s={0.72} x={55} y={50} />
        <Tree s={0.6} x={7} y={48} />
        <Box b={[0, 59.2, 0, 26, 1.6, 6]} c={['#fff', '#f7ded2', '#e3bfb0']} />
        <Box b={[40, 59.2, 0, 20, 1.6, 6]} c={['#fff', '#f7ded2', '#e3bfb0']} />
        <Box b={[59.2, 0, 0, 1.6, 60, 6]} c={['#fff', '#f7ded2', '#ecccbf']} />
        <Box b={[24.6, 58.8, 0, 2.4, 2.4, 9]} c={['#f4725c', '#e8452c', '#c02f1c']} />
        <Box b={[39, 58.8, 0, 2.4, 2.4, 9]} c={['#f4725c', '#e8452c', '#c02f1c']} />
        <Box b={[62, 69, 1, 15, 7, 3.4]} c={['#fff', '#fff', '#dccfc9']} />
        <Box b={[65, 69.6, 4.4, 8, 5.8, 2.6]} c={['#fff', '#7fb9c9', '#5d9fb2']} />
        {[65, 73].map((x) => {
          const [a, b] = iso(x, 76, 1.2)
          return <ellipse cx={a} cy={b} fill="#2b1015" key={x} rx="6" ry="8" />
        })}
      </g>
    </svg>
  )
}

/* ------------------------------------------------------------------ */
/* The road from Dhaka to your plot (last section)                      */
/* ------------------------------------------------------------------ */

export const RoadHome: React.FC<{ locale: Locale }> = ({ locale }) => {
  const t = pick(locale)
  const rnd = random(31)
  const town = Array.from({ length: 17 }, (_, i) => {
    const h = 60 + rnd() * 130
    return {
      x: -10 + i * 27,
      h,
      w: 25 + rnd() * 12,
      c: ['#a52413', '#b52a18', '#8f1d0e', '#bd3a27'][i % 4],
    }
  })
  const road = 'M-60 262H1660'
  return (
    <svg
      aria-hidden="true"
      className="pd-road"
      preserveAspectRatio="xMidYMax slice"
      viewBox="0 0 1600 330"
    >
      {town.map((b, i) => (
        <g key={i}>
          <rect fill={b.c} height={b.h} width={b.w} x={b.x} y={236 - b.h} />
          {Array.from({ length: Math.floor(b.h / 19) }, (_, k) => (
            <path
              d={`M${b.x + 6} ${236 - b.h + 11 + k * 19}h${b.w - 12}`}
              key={k}
              stroke="#ffd25e"
              strokeDasharray="5 5"
              strokeOpacity={rnd() < 0.6 ? 0.85 : 0.2}
              strokeWidth="6"
            />
          ))}
        </g>
      ))}
      <path d="M430 236Q700 196 980 214T1600 190V330H430Z" fill="#6fa544" />
      <path d="M-10 236H1610V330H-10Z" fill="#8fc153" />
      <path d="M-10 236H1610V290H-10Z" fill="#4a1a22" />
      <path d="M0 263H1600" stroke="#fff" strokeDasharray="26 22" strokeWidth="4" />
      {Array.from({ length: 22 }, (_, i) => {
        const [x, s] = [500 + i * 50 + rnd() * 26, 0.7 + rnd() * 0.7]
        if (x > 1235 && x < 1450) return null
        return (
          <g key={i} transform={`translate(${x.toFixed(0)} 236) scale(${s.toFixed(2)})`}>
            <path d="M-3 0V-30H3V0Z" fill="#7a4a2c" />
            <circle cy="-46" fill={i % 3 ? '#3f8a3f' : '#4f9240'} r="24" />
            <circle cx="-7" cy="-53" fill="#74b84f" r="14" />
          </g>
        )
      })}
      {/* your plot: pillars, rope and the board */}
      <path d="M1262 236V206M1422 236V206" stroke="#fff" strokeWidth="9" />
      <path d="M1262 212Q1342 226 1422 212" fill="none" stroke="#ffd25e" strokeWidth="4" />
      <path d="M1310 236V150M1374 236V150" stroke="#6a3a26" strokeWidth="6" />
      <rect fill="#fff" height="58" width="132" x="1276" y="106" />
      <text className="sign" x="1342" y="145">
        {t('Your plot', 'আপনার প্লট')}
      </text>
      <g>
        <g transform="translate(0 -12)">
          <path d="M-46 4V-16Q-46-22-38-22H-26L-14-40H22L38-22H48Q54-22 54-14V4Z" fill="#fff" />
          <path d="M-20-23L-10-35H2V-23ZM7-35H19L29-23H7Z" fill="#7fb9c9" />
          <path d="M-46-10H54" stroke="#e8452c" strokeWidth="4" />
          <circle cx="-26" cy="5" fill="#2b1015" r="10" />
          <circle cx="34" cy="5" fill="#2b1015" r="10" />
          <circle cx="-26" cy="5" fill="#fff" r="4" />
          <circle cx="34" cy="5" fill="#fff" r="4" />
        </g>
        <animateMotion
          calcMode="spline"
          dur="13s"
          keyPoints="0;.8;.8;1"
          keySplines=".3 0 .3 1;0 0 1 1;.6 0 .8 1"
          keyTimes="0;.62;.86;1"
          path={road}
          repeatCount="indefinite"
        />
      </g>
    </svg>
  )
}
