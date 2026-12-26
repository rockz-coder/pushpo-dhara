import React from 'react'

/*
 * Pushpodhara: small helpers for drawings seen from above at an angle (isometric).
 * Used by the server drawings (drawings.tsx) and by the instalment plot (LandClient.tsx).
 */

export const pts = (list: number[][]) =>
  list.map((p) => p.map((n) => +n.toFixed(1)).join(' ')).join('L')
export const poly = (list: number[][]) => `M${pts(list)}Z`
export const random = (seed: number) => () => (seed = (seed * 16807) % 2147483647) / 2147483647

/** Feet on the ground → place in the drawing (x goes right-down, y goes left-down, z up). */
export const iso = (x: number, y: number, z = 0) => [(x - y) * 3.12, (x + y) * 1.8 - z * 3.5]
export const flat = (x: number, y: number, w: number, d: number, z = 0) =>
  poly([iso(x, y, z), iso(x + w, y, z), iso(x + w, y + d, z), iso(x, y + d, z)])
/** A piece of the wall that looks right (x stays) or left (y stays) */
export const wallX = (x: number, y: number, z: number, d: number, h: number) =>
  poly([iso(x, y, z), iso(x, y + d, z), iso(x, y + d, z + h), iso(x, y, z + h)])
export const wallY = (x: number, y: number, z: number, w: number, h: number) =>
  poly([iso(x, y, z), iso(x + w, y, z), iso(x + w, y, z + h), iso(x, y, z + h)])

export const Box: React.FC<{
  b: [x: number, y: number, z: number, w: number, d: number, h: number]
  c: [string, string, string]
}> = ({ b: [x, y, z, w, d, h], c }) => (
  <>
    <path d={flat(x, y, w, d, z + h)} fill={c[0]} />
    <path d={wallY(x, y + d, z, w, h)} fill={c[1]} />
    <path d={wallX(x + w, y, z, d, h)} fill={c[2]} />
  </>
)
export const Tree: React.FC<{ x: number; y: number; s?: number; c?: number }> = ({
  x,
  y,
  s = 1,
  c = 0,
}) => {
  const [a, b] = iso(x, y)
  const g = [
    ['#2f7a3d', '#4a9a48', '#74b84f'],
    ['#3b7f35', '#5fa03c', '#8fbf4a'],
  ][c]
  return (
    <g transform={`translate(${a.toFixed(1)} ${b.toFixed(1)}) scale(${s})`}>
      <ellipse cx="9" cy="2" fill="#1e4a24" opacity=".25" rx="30" ry="11" />
      <path d="M-3 0L-2-34H3L4 0Z" fill="#7a4a2c" />
      <circle cx="0" cy="-52" fill={g[0]} r="26" />
      <circle cx="-7" cy="-58" fill={g[1]} r="20" />
      <circle cx="-11" cy="-65" fill={g[2]} r="11" />
    </g>
  )
}
export const Palm: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => {
  const [a, b] = iso(x, y)
  return (
    <g transform={`translate(${a.toFixed(1)} ${b.toFixed(1)}) scale(${s})`}>
      <ellipse cx="8" cy="1" fill="#1e4a24" opacity=".22" rx="22" ry="8" />
      <path d="M-4 0Q4-50-1-104H3Q9-50 4 0Z" fill="#8a5a36" />
      {[-168, -140, -112, -70, -40, -10, 18, 162].map((r, i) => (
        <path
          d="M0 0Q26-15 56 7Q28-2 0 0Z"
          fill={i % 2 ? '#4a9a48' : '#2f7a3d'}
          key={r}
          transform={`translate(1 -104) rotate(${r}) ${Math.abs(r) > 90 ? 'scale(1 -1)' : ''}`}
        />
      ))}
    </g>
  )
}
export const Lamp: React.FC<{ x: number; y: number }> = ({ x, y }) => {
  const [a, b] = iso(x, y)
  return (
    <g fill="none" stroke="#4a1a22" strokeLinecap="round" strokeWidth="3.4">
      <path d={`M${a} ${b}v-74q0-9 10-7l12 5`} />
      <path d={`M${a + 17} ${b - 76}l9 3`} stroke="#ffd25e" strokeWidth="6" />
    </g>
  )
}

/** Somebody on the land. `walk` = moves a little to and fro */
export const Person: React.FC<{
  x: number
  y: number
  c: string
  s?: number
  hat?: boolean
  walk?: boolean
}> = ({ x, y, c, s = 1, hat, walk }) => {
  const [a, b] = iso(x, y)
  return (
    <g transform={`translate(${a.toFixed(1)} ${b.toFixed(1)}) scale(${s})`}>
      <g className={walk ? 'walk' : undefined}>
        <ellipse cx="4" cy="1" fill="#1e4a24" opacity=".3" rx="9" ry="3.4" />
        <path d="M-3.4 0L-2.6-11H2.6L3.4 0H1L0-8L-1 0Z" fill="#3a1b22" />
        <path d="M-5-9L-4.4-21Q0-25 4.4-21L5-9Z" fill={c} />
        <circle cy="-26.6" fill="#8f5a3c" r="4.2" />
        {hat && <path d="M-9-27.6Q0-37 9-27.6Z" fill="#e7c06a" />}
      </g>
    </g>
  )
}
export const Car: React.FC<{ c: string }> = ({ c }) => (
  <g>
    <ellipse cx="4" cy="6" fill="#2b1015" opacity=".32" rx="36" ry="13" />
    <path d="M-30-12L12 12L32 1L-10-23Z" fill={c} />
    <path d="M-30-12V-2L12 22V12Z" fill={c} />
    <path d="M-30-12V-2L12 22V12Z" fill="#2b1015" opacity=".14" />
    <path d="M12 12V22L32 11V1Z" fill={c} />
    <path d="M12 12V22L32 11V1Z" fill="#2b1015" opacity=".28" />
    <path d="M-20-16L6-1L20-9L-6-24Z" fill={c} />
    <path d="M-20-16V-9L6 6V-1Z" fill="#7fb9c9" />
    <path d="M6-1V6L20-2V-9Z" fill="#5d9fb2" />
    <path d="M-20-22L6-7L20-15L-6-30Z" fill={c} transform="translate(0 -1)" />
    <path d="M-20-23V-16L6-1V-8Z" fill="#9cd0dc" />
    <path d="M6-8V-1L20-9V-16Z" fill="#6aaebf" />
    <circle cx="-19" cy="6" fill="#2b1015" r="5" />
    <circle cx="4" cy="19" fill="#2b1015" r="5" />
  </g>
)
