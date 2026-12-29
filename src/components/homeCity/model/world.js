/*
 * Pushpodhara: the scale model of Pushpo Eco City (home design "City model").
 * plan.json comes from the company's own master plan maps (Sector 1, 2 and 3):
 * strips = [x, y, width, height, angle, kind, sector, cut off?]; kind 3 4 5 6 10 20 = plots of that many katha,
 * 1 park, 2 civic, 7 mosque, 8 hospital, 9 shops, 11 graveyard, 12 school, 13 condominium, 14 commercial, 15 landmark.
 * One unit of the model is about 145 ft. The houses only show how built plots can look.
 * The same file is used by the light tool (scripts/city-model) that paints city-*.webp: change both together.
 */
export const LIMITS = { s: [59.8, 97.9], w: 160, h: 104 }
export const PLOT = { 3: [36, 60], 4: [40, 72], 5: [50, 72], 6: [60, 72], 10: [72, 100], 20: [144, 100] }
const isPlot = (k) => k in PLOT
/** Kind of a strip -> group of the filter buttons: 1 green, 2 health, 3 learning, 4 work and shops, 5 faith, 6 homes in towers */
export const GROUP = { 1: 1, 8: 2, 12: 3, 9: 4, 14: 4, 15: 4, 7: 5, 13: 6 }
/** The stadium, the amusement park and the central mosque have their own shapes */
const STADIUM = [32.33, 45.09]
const FUN = [143.1, 50.4]
const MOSQUE = [95.94, 56.94]
const same = (x, y, [a, b]) => Math.hypot(x - a, y - b) < 0.9

export const random = (seed) => () => {
  seed = (seed + 0x6d2b79f5) | 0
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296
}

/** The plots of a strip: [centre x, centre y, front, depth, angle] */
export const plotsOf = ([x, y, w, h, a, k]) => {
  const [front, depth] = PLOT[k]
  const wide = w >= h
  const long = wide ? w : h
  const short = wide ? h : w
  const rows = k === 20 ? Math.max(1, Math.round(short / 1.25)) : short > (k === 10 ? 1.1 : 0.72) ? 2 : 1
  const d = short / rows
  const n = Math.max(1, Math.round(long / (d * (front / depth))))
  const out = []
  const c = Math.cos(a)
  const s = Math.sin(a)
  for (let r = 0; r < rows; r++)
    for (let i = 0; i < n; i++) {
      const u = ((i + 0.5) / n - 0.5) * long
      const v = ((r + 0.5) / rows - 0.5) * short
      const [px, py] = wide ? [u, v] : [v, u]
      out.push([x + px * c - py * s, y + px * s + py * c, long / n, d, a + (wide ? 0 : Math.PI / 2), r])
    }
  return out
}

const nearLine = (lines) => {
  const seg = []
  for (const [w, p] of lines)
    for (let i = 1; i < p.length; i++) seg.push([p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], w])
  return (x, y, more) => {
    for (const [a, b, c, d, w] of seg) {
      const l = (c - a) ** 2 + (d - b) ** 2
      const t = Math.max(0, Math.min(1, ((x - a) * (c - a) + (y - b) * (d - b)) / l))
      if ((x - a - t * (c - a)) ** 2 + (y - b - t * (d - b)) ** 2 < (w + more) ** 2) return true
    }
    return false
  }
}

/** All houses and trees: boxes [x, y, w, d, height, base, angle, tone, sector], trees [x, y, radius, tone, sector] */
export const things = (plan, light = false) => {
  const r = random(7)
  const wet = nearLine(plan.water)
  const road = nearLine([...plan.roads, plan.highway])
  const boxes = []
  const trees = []
  let group = 0
  const sectorOf = (x) => (x < LIMITS.s[0] ? 3 : x < LIMITS.s[1] ? 2 : 1)
  const tree = (x, y, size = 1) => {
    if (wet(x, y, 0.06) || road(x, y, 0.02)) return
    trees.push([x, y, (0.075 + r() * r() * 0.12) * size, r(), sectorOf(x), group])
  }
  const box = (x, y, w, d, h, a, tone = r(), base = 0) =>
    boxes.push([x, y, w, d, h, base, a, tone, sectorOf(x), group])
  // how much of a sector is shown built: Sector 1 is developed, 2 and 3 are on the way
  const built = { 1: 0.86, 2: 0.6, 3: 0.42 }
  for (const s of plan.strips) {
    const [x, y, w, h, a, k, sector, cut] = s
    const c = Math.cos(a)
    const q = Math.sin(a)
    const at = (u, v) => [x + u * c - v * q, y + u * q + v * c]
    group = GROUP[k] || 0
    if (same(x, y, STADIUM) || same(x, y, MOSQUE)) {
      for (let i = 0; i < 90; i++) {
        const e = r() * 6.28
        tree(...at(Math.cos(e) * w * 0.47, Math.sin(e) * h * 0.47), 0.8)
      }
      continue
    }
    if (isPlot(k)) {
      const patch = 0.6 + 0.8 * r() // some streets are full, some still open
      for (const [px, py, fw, fd, pa, row] of plotsOf(s)) {
        const p = r()
        if (wet(px, py, 0.22) || road(px, py, 0.16) || (cut && r() < 0.35)) continue
        const back = (row ? -1 : 1) * fd * 0.06
        const bx = px - Math.sin(pa) * back
        const by = py + Math.cos(pa) * back
        if (p < built[sector] * patch) {
          const st = k >= 10 ? 2 + Math.floor(r() * 2) : 2 + Math.floor(r() * r() * 5)
          const hh = st * 0.062
          const bw = fw * (k === 20 ? 0.5 : 0.64) * (0.9 + r() * 0.16)
          const bd = fd * (k === 20 ? 0.42 : 0.6) * (0.9 + r() * 0.16)
          const tone = r()
          box(bx, by, bw, bd, hh, pa, tone)
          if (!light && r() < 0.62)
            box(bx + (r() - 0.5) * bw * 0.3 * Math.cos(pa), by + (r() - 0.5) * bw * 0.3 * Math.sin(pa), bw * 0.52, bd * 0.56, 0.05, pa, tone, hh)
        }
        if (r() < (k >= 10 ? 0.75 : 0.2) * (light ? 0.4 : 1)) {
          const e = (r() < 0.5 ? -1 : 1) * fw * 0.42
          tree(px + e * Math.cos(pa), py + e * Math.sin(pa), 0.7)
        }
      }
    } else if (k === 1 || k === 11) {
      const n = w * h * (k === 11 ? 3 : 6) * (light ? 0.45 : 1)
      for (let i = 0; i < n; i++) {
        const [tx, ty] = at((r() - 0.5) * w * 0.96, (r() - 0.5) * h * 0.96)
        // woods in groups, lawns between them
        const g = Math.sin(tx * 1.9 + Math.sin(ty * 1.3) * 1.4) + Math.sin(ty * 2.3 + tx * 0.7)
        if (same(x, y, [143.17, 50.03]) && Math.hypot(tx - FUN[0], ty - FUN[1]) < 0.95) continue
        if (g > -0.25 || r() < 0.08) tree(tx, ty, 1.15)
      }
    } else if (k === 13) {
      const n = Math.max(1, Math.round(h / 1.15))
      const m = Math.max(1, Math.round(w / 1.15))
      for (let i = 0; i < n; i++)
        for (let j = 0; j < m; j++) {
          const [bx, by] = at(((j + 0.5) / m - 0.5) * w, ((i + 0.5) / n - 0.5) * h)
          const hh = 0.75 + r() * 0.55
          if (road(bx, by, 0.35)) continue
          box(bx, by, 0.52, 0.52, hh, a, 0.35)
          box(bx, by, 0.36, 0.36, 0.09, a, 0.5, hh)
        }
    } else if (k === 14) {
      for (let i = 0; i < 5; i++) {
        const [bx, by] = at(((i % 2) - 0.5) * w * 0.5 + (r() - 0.5) * 0.4, (Math.floor(i / 2) / 2 - 0.5) * h * 0.78)
        if (road(bx, by, 0.4)) continue
        const hh = 0.8 + r() * 1.7
        const bw = 0.5 + r() * 0.35
        box(bx, by, bw + 0.35, bw + 0.3, 0.16, a, 0.6)
        box(bx, by, bw, bw * 0.82, hh, a, 0.15)
        box(bx, by, bw * 0.6, bw * 0.5, 0.12, a, 0.4, hh)
      }
    } else if (w > 0.7 && h > 0.7) {
      // schools, hospitals, mosques, shops: a few wide buildings around a court
      const hh = k === 8 ? 0.42 : k === 9 ? 0.3 : 0.24
      const tone = k === 9 ? 0.2 : 0.55
      const parts = [[-0.24, -0.26, 0.4, 0.26], [0.27, -0.05, 0.24, 0.62], [-0.2, 0.28, 0.46, 0.2]]
      for (const [u, v, bw, bd] of parts) {
        const [bx, by] = at(u * w, v * h)
        if (!wet(bx, by, 0.3) && !road(bx, by, 0.25)) box(bx, by, bw * w, bd * h, hh * (0.8 + r() * 0.5), a, tone)
      }
      for (let i = 0; i < w * h * 2; i++) tree(...at((r() - 0.5) * w, (r() - 0.5) * h), 0.8)
    }
  }
  // rows of trees along the avenues and both banks of the lakes
  const along = (lines, off, step, chance) => {
    for (const [w, p] of lines)
      for (let i = 1; i < p.length; i++) {
        const [ax, ay] = p[i - 1]
        const [bx, by] = p[i]
        const l = Math.hypot(bx - ax, by - ay)
        const nx = -(by - ay) / l
        const ny = (bx - ax) / l
        for (let t = 0; t < l; t += step)
          for (const side of [-1, 1]) {
            if (r() > chance) continue
            const o = side * (w + off + r() * off * 0.5)
            const j = t / l
            tree(ax + (bx - ax) * j + nx * o, ay + (by - ay) * j + ny * o, 0.95)
          }
      }
  }
  group = 0
  along(plan.water, 0.14, light ? 0.5 : 0.24, 0.8)
  along(plan.roads, 0.07, light ? 0.7 : 0.36, 0.75)
  along([plan.highway], 0.2, light ? 0.6 : 0.3, 0.8)
  return { boxes, trees }
}

/** A smooth line through points */
export const smooth = (p, n = 8) => {
  const out = []
  for (let i = 0; i < p.length - 1; i++) {
    const a = p[Math.max(0, i - 1)]
    const b = p[i]
    const c = p[i + 1]
    const d = p[Math.min(p.length - 1, i + 2)]
    for (let j = 0; j < n; j++) {
      const t = j / n
      const f = (k) =>
        0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t * t * t)
      out.push([f(0), f(1)])
    }
  }
  out.push(p[p.length - 1])
  return out
}

/** Flat band along a line (the lakes), in the ground plane */
export const band = (THREE, lines, y) => {
  const pos = []
  const idx = []
  for (const [w, pts] of lines) {
    const p = smooth(pts)
    const start = pos.length / 3
    p.forEach(([x, z], i) => {
      const a = p[Math.max(0, i - 1)]
      const b = p[Math.min(p.length - 1, i + 1)]
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1
      const ww = w * (0.88 + 0.16 * Math.sin(i * 0.7 + x))
      const nx = (-(b[1] - a[1]) / l) * ww
      const nz = ((b[0] - a[0]) / l) * ww
      pos.push(x + nx, y, z + nz, x - nx, y, z - nz)
      if (i) idx.push(start + i * 2 - 2, start + i * 2, start + i * 2 - 1, start + i * 2 - 1, start + i * 2, start + i * 2 + 1)
    })
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  g.setIndex(idx)
  return g
}

/** Instanced houses and trees */
export const meshes = (THREE, { boxes, trees }, boxMaterial, treeMaterial, round = 1) => {
  const cube = new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0)
  const b = new THREE.InstancedMesh(cube, boxMaterial, boxes.length)
  const m = new THREE.Matrix4()
  const q = new THREE.Quaternion()
  const up = new THREE.Vector3(0, 1, 0)
  const info = new Float32Array(boxes.length * 4)
  boxes.forEach(([x, z, w, d, h, base, a, tone, s, g], i) => {
    m.compose(new THREE.Vector3(x, base, z), q.setFromAxisAngle(up, -a), new THREE.Vector3(w, h, d))
    b.setMatrixAt(i, m)
    info.set([tone, s, base > 0 ? 1 : 0, g || 0], i * 4)
  })
  const real = new Float32Array(boxes.length * 3)
  boxes.forEach((o, i) => real.set([o[2], o[4], o[3]], i * 3))
  cube.setAttribute('real', new THREE.InstancedBufferAttribute(real, 3))
  cube.setAttribute('info', new THREE.InstancedBufferAttribute(info, 4))
  const ball = new THREE.IcosahedronGeometry(1, round)
  // round shading on a simple ball
  ball.setAttribute('normal', ball.getAttribute('position').clone())
  ball.translate(0, 0.9, 0)
  const t = new THREE.InstancedMesh(ball, treeMaterial, trees.length)
  const tinfo = new Float32Array(trees.length * 4)
  trees.forEach(([x, z, r, tone, s, g], i) => {
    m.compose(new THREE.Vector3(x, 0, z), q.set(0, 0, 0, 1), new THREE.Vector3(r, r * (1 + tone * 0.5), r))
    t.setMatrixAt(i, m)
    tinfo.set([tone, s, 0, g || 0], i * 4)
  })
  ball.setAttribute('info', new THREE.InstancedBufferAttribute(tinfo, 4))
  b.frustumCulled = t.frustumCulled = false
  return { boxes: b, trees: t }
}

/** Stadium, central mosque with minarets, domes of the other mosques, floodlights: one mesh with its own colours */
export const specials = (THREE, plan) => {
  const pos = []
  const nor = []
  const col = []
  const inf = []
  const v = new THREE.Vector3()
  const add = (g, m, c, sector, group, glow = 0) => {
    const o = g.index ? g.toNonIndexed() : g
    const p = o.getAttribute('position')
    const n = o.getAttribute('normal')
    const nm = new THREE.Matrix3().getNormalMatrix(m)
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i).applyMatrix4(m)
      pos.push(v.x, v.y, v.z)
      v.fromBufferAttribute(n, i).applyMatrix3(nm).normalize()
      nor.push(v.x, v.y, v.z)
      col.push(...c)
      inf.push(glow, sector, 0, group)
    }
  }
  const at = (x, y, z, w, h, d, a = 0) =>
    new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), -a), new THREE.Vector3(w, h, d))
  const cube = new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0)
  const dome = new THREE.SphereGeometry(1, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2)
  const pole = new THREE.CylinderGeometry(0.5, 0.5, 1, 10).translate(0, 0.5, 0)
  const cone = new THREE.ConeGeometry(0.5, 1, 10).translate(0, 0.5, 0)
  const WHITE = [0.86, 0.85, 0.8]
  const GOLD = [0.72, 0.5, 0.16]
  // stadium: rising rings of seats, a roof edge and four masts
  const [sx, sz] = STADIUM
  const n = 44
  for (let ring = 0; ring < 5; ring++)
    for (let i = 0; i < n; i++) {
      const e = (i / n) * Math.PI * 2
      const rx = 1.12 + ring * 0.13
      const rz = 1.72 + ring * 0.13
      const len = ((Math.PI * 2) / n) * Math.hypot(rx * Math.sin(e), rz * Math.cos(e)) * 1.12
      const a = Math.atan2(rz * Math.cos(e), -rx * Math.sin(e))
      const seat = ring === 4 ? WHITE : (i + ring) % 11 < 5 ? [0.66, 0.1, 0.11] : [0.78, 0.76, 0.72]
      add(cube, at(sx + Math.cos(e) * rx, 0, sz + Math.sin(e) * rz, len, 0.07 + ring * 0.085 + (ring === 4 ? 0.1 : 0), 0.14, a), seat, 3, 1)
    }
  for (const [dx, dz] of [[-1.75, -2.3], [1.75, -2.3], [-1.75, 2.3], [1.75, 2.3]]) {
    add(pole, at(sx + dx, 0, sz + dz, 0.05, 1.05, 0.05), [0.5, 0.5, 0.5], 3, 1)
    add(cube, at(sx + dx, 1.05, sz + dz, 0.4, 0.2, 0.06, Math.atan2(-dx, dz)), [0.9, 0.9, 0.85], 3, 1, 1)
  }
  // central mosque
  const [mx, mz] = MOSQUE
  add(cube, at(mx, 0, mz, 2.1, 0.06, 2.1), [0.72, 0.68, 0.6], 2, 5)
  add(cube, at(mx, 0.06, mz, 1.15, 0.42, 1.15), WHITE, 2, 5, 0.3)
  add(cube, at(mx, 0.48, mz, 0.8, 0.12, 0.8), WHITE, 2, 5)
  add(dome, at(mx, 0.6, mz, 0.34, 0.4, 0.34), GOLD, 2, 5, 0.35)
  for (const dx of [-1, 1])
    for (const dz of [-1, 1]) {
      add(dome, at(mx + dx * 0.42, 0.48, mz + dz * 0.42, 0.13, 0.15, 0.13), WHITE, 2, 5)
      add(pole, at(mx + dx * 0.86, 0, mz + dz * 0.86, 0.12, 1.15, 0.12), WHITE, 2, 5, 0.25)
      add(cube, at(mx + dx * 0.86, 0.85, mz + dz * 0.86, 0.17, 0.04, 0.17), WHITE, 2, 5)
      add(cone, at(mx + dx * 0.86, 1.15, mz + dz * 0.86, 0.13, 0.22, 0.13), GOLD, 2, 5, 0.5)
    }
  // a small dome and one minaret for every other mosque
  for (const [x, z, w, h, , k, s] of plan.strips)
    if (k === 7 && !same(x, z, MOSQUE)) {
      const q = Math.min(w, h, 1.4)
      add(cube, at(x, 0, z, q * 0.6, 0.24, q * 0.6), WHITE, s, 5, 0.2)
      add(dome, at(x, 0.24, z, q * 0.22, q * 0.25, q * 0.22), GOLD, s, 5, 0.3)
      add(pole, at(x + q * 0.36, 0, z + q * 0.36, 0.07, 0.55, 0.07), WHITE, s, 5, 0.2)
      add(cone, at(x + q * 0.36, 0.55, z + q * 0.36, 0.08, 0.12, 0.08), GOLD, s, 5, 0.4)
    }
  const out = new THREE.BufferGeometry()
  out.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  out.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3))
  out.setAttribute('tint', new THREE.Float32BufferAttribute(col, 3))
  out.setAttribute('info', new THREE.Float32BufferAttribute(inf, 4))
  return out
}

/** The big wheel of the amusement park (turns): geometry around its own middle */
export const wheel = (THREE) => {
  const parts = []
  const ring = (rad, thick) => new THREE.TorusGeometry(rad, thick, 6, 40)
  parts.push([ring(0.62, 0.018), [0.85, 0.84, 0.8], 0.5], [ring(0.56, 0.01), [0.85, 0.84, 0.8], 0])
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * Math.PI * 2
    parts.push([new THREE.BoxGeometry(0.6, 0.009, 0.009).translate(0.3, 0, 0).rotateZ(a), [0.8, 0.8, 0.78], 0])
    parts.push([new THREE.BoxGeometry(0.075, 0.075, 0.075).translate(Math.cos(a) * 0.66, Math.sin(a) * 0.66, 0), i % 2 ? [0.78, 0.07, 0.09] : [0.85, 0.6, 0.12], 1])
  }
  const pos = []
  const nor = []
  const col = []
  const inf = []
  for (const [g, c, glow] of parts) {
    const o = g.index ? g.toNonIndexed() : g
    pos.push(...o.getAttribute('position').array)
    nor.push(...o.getAttribute('normal').array)
    for (let i = 0; i < o.getAttribute('position').count; i++) {
      col.push(...c)
      inf.push(glow, 1, 0, 1)
    }
  }
  const out = new THREE.BufferGeometry()
  out.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  out.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3))
  out.setAttribute('tint', new THREE.Float32BufferAttribute(col, 3))
  out.setAttribute('info', new THREE.Float32BufferAttribute(inf, 4))
  return out
}
export const WHEEL = [FUN[0], 0.76, FUN[1]]

/* The blocks as rectangles on the Sector maps (pictures 1500 wide): [name, left, top, right, bottom].
   Blocks with slanted borders (I, J, L of Sector 1) are left out: there only the sector is named. */
const BLOCKS = {
  1: ['K 45 290 250 560', 'H 492 400 785 755', 'M 45 850 245 1010', 'N 45 1025 245 1185', 'B 790 915 1118 1180', 'C 250 915 788 1182', 'O 45 1190 340 1360', 'E 343 1190 585 1360', 'D 588 1190 873 1360', 'A 875 1190 1118 1360', 'P 45 1365 187 1590', 'G 190 1365 385 1590', 'F 390 1365 585 1590', 'VIP-2 588 1365 726 1640', 'VIP-1 764 1385 860 1640', 'Q 45 1595 213 1740', 'S 215 1595 436 1740', 'R 45 1745 215 1916', 'T 216 1745 443 1916'],
  2: ['K 220 238 650 420', 'E 651 238 817 420', 'D 818 238 1206 420', 'J 220 425 606 632', 'F 612 425 864 632', 'C 867 425 1206 632', 'I 220 637 504 882', 'B 867 637 1206 882', 'H 220 886 480 1165', 'G 560 886 864 1165', 'A 867 886 1206 1165', 'M 220 1172 628 1386', 'L 630 1172 964 1386', 'N 220 1392 747 1575', 'O 749 1392 972 1575', 'P 974 1392 1206 1575', 'S 220 1578 520 1762', 'R 522 1578 864 1762', 'Q 866 1578 1206 1762', 'T 220 1765 531 1950', 'U 533 1765 812 1950', 'V 814 1765 1206 1950'],
  3: ['Q 55 380 636 527', 'E 638 380 1053 527', 'D 1055 380 1362 527', 'R 55 530 695 697', 'F 697 530 1073 697', 'C 1075 530 1362 697', 'S 55 700 628 890', 'G 630 700 936 890', 'B 938 700 1362 890', 'T 55 893 557 1112', 'H 559 893 912 1112', 'A 913 893 1362 1112', 'U 55 1118 519 1290', 'J 520 1118 937 1290', 'I 938 1118 1362 1290', 'V 55 1293 651 1437', 'K 652 1293 1068 1437', 'L 1070 1293 1362 1437', 'W 55 1440 545 1585', 'N 547 1440 996 1585', 'M 998 1440 1362 1585', 'X 55 1588 598 1735', 'O 600 1588 1053 1735', 'P 1055 1588 1362 1735'],
}
const MAPS = { 1: [97.8, 52.7, 49, 1265, 0.0364], 2: [59.8, 55.2, 226, 1246, 0.03552], 3: [59.8, 51.7, 1459, 1190, 0.04055] }
export const blockOf = (x, y, sector) => {
  const [x0, y0, ox, oy, k] = MAPS[sector]
  const u = ((x - x0) / k + ox) / (1600 / 1500)
  const v = ((y - y0) / k + oy) / (1600 / 1500)
  for (const b of BLOCKS[sector]) {
    const [name, l, t, r, d] = b.split(' ')
    if (u >= +l && u <= +r && v >= +t && v <= +d) return name
  }
  return null
}

/** The plot under a point of the model, or null */
export const plotAt = (plan, x, y) => {
  for (const s of plan.strips) {
    const [cx, cy, w, h, a, k, sector] = s
    if (!isPlot(k)) continue
    const dx = x - cx
    const dy = y - cy
    const u = dx * Math.cos(a) + dy * Math.sin(a)
    const v = -dx * Math.sin(a) + dy * Math.cos(a)
    if (Math.abs(u) > w / 2 || Math.abs(v) > h / 2) continue
    let best = null
    let far = 1e9
    for (const p of plotsOf(s)) {
      const d = (p[0] - x) ** 2 + (p[1] - y) ** 2
      if (d < far) {
        far = d
        best = p
      }
    }
    return { x: best[0], y: best[1], front: best[2], depth: best[3], angle: best[4], katha: k, sector, block: blockOf(best[0], best[1], sector) }
  }
  return null
}

/** Paints the ground (streets, lawns, plot lines, parks) on a canvas. x0, y0 = left top, k = pixels per unit */
export const paint = (g, plan, x0, y0, k) => {
  const W = g.canvas.width
  const H = g.canvas.height
  g.fillStyle = '#b9bcae'
  g.fillRect(0, 0, W, H)
  g.setTransform(k, 0, 0, k, -x0 * k, -y0 * k)
  g.lineJoin = g.lineCap = 'round'
  // land outside the plan
  g.fillStyle = '#8fa86a'
  g.fillRect(-20, -20, 200, 150)
  const f = random(21)
  for (let y = -14; y < 118; ) {
    const h = 1.6 + f() * 2.6
    for (let x = -14 + f() * 3; x < 176; ) {
      const w = 2 + f() * 5
      const t = f()
      g.fillStyle = t < 0.25 ? '#7f9c55' : t < 0.5 ? '#a9b56a' : t < 0.75 ? '#8aa55c' : '#b9b878'
      g.fillRect(x + 0.05, y + 0.05, w - 0.1, h - 0.1)
      x += w
    }
    y += h
  }
  g.fillStyle = '#a8b086'
  g.fillRect(3.2, 20, 56.6, 58.6)
  g.fillRect(59.8, 19, 38, 66)
  g.beginPath()
  ;[[97.8, 17], [128, 25], [128, 31], [139, 31], [139, 43], [149, 43], [146, 58], [140, 72], [116, 72], [116, 81.6], [97.8, 81.6]].forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)))
  g.fill()
  const line = (w, p, c) => {
    g.strokeStyle = c
    g.lineWidth = w
    g.beginPath()
    smooth(p).forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)))
    g.stroke()
  }
  for (const [w, p] of plan.roads) {
    line(w * 2 + 0.12, p, '#cfcabc')
    line(w * 2, p, '#6d7074')
    line(0.02, p, '#e4e0d2')
  }
  const r = random(3)
  for (const s of plan.strips) {
    const [x, y, w, h, a, kind] = s
    g.save()
    g.translate(x, y)
    g.rotate(a)
    const pad = 0.035
    g.fillStyle = '#d6d1c4' // kerb
    g.fillRect(-w / 2, -h / 2, w, h)
    const lawn = { 1: '#5f8a3c', 11: '#7f9f5b', 12: '#a9b77d', 13: '#93ab66', 14: '#c4beb0', 15: '#cbbfa6' }[kind]
    g.fillStyle = lawn || (kind in PLOT ? '#93ab66' : '#b3b48c')
    g.fillRect(-w / 2 + pad, -h / 2 + pad, w - pad * 2, h - pad * 2)
    g.restore()
    if (kind in PLOT)
      for (const [px, py, fw, fd, pa] of plotsOf(s)) {
        g.save()
        g.translate(px, py)
        g.rotate(pa)
        const t = r()
        g.fillStyle = t < 0.33 ? '#7e9f52' : t < 0.7 ? '#93b063' : '#b3b27a'
        g.fillRect(-fw / 2 + 0.018, -fd / 2 + 0.018, fw - 0.036, fd - 0.036)
        g.restore()
      }
  }
  const lakes = plan.water.map(([w, p]) => [w, p])
  for (const [w, p] of lakes) line(w * 2 + 0.42, p, '#d9cdb0') // walkways on both sides
  for (const [w, p] of lakes) line(w * 2 + 0.2, p, '#6b9040')
  for (const [w, p] of lakes) line(w * 2, p, '#2f6470')
  // bridges where avenues cross the water
  for (const [w, p] of plan.roads) {
    g.globalAlpha = 1
    line(w * 1.7, p, '#75787b')
  }
  const [hw, hp] = plan.highway
  line(hw * 2 + 0.3, hp, '#6f9440')
  line(hw * 2, hp, '#55595e')
  line(hw * 0.62, hp, '#6f9440')
  line(hw * 0.5, hp, '#4c5055')
  line(0.05, hp, '#e9e6da')
  // the pitch of the stadium with its running track, and the court of the central mosque
  const oval = (x, y, a, b, c) => {
    g.fillStyle = c
    g.beginPath()
    g.ellipse(x, y, a, b, 0, 0, 7)
    g.fill()
  }
  g.fillStyle = '#b9b3a4'
  g.fillRect(STADIUM[0] - 1.86, STADIUM[1] - 2.9, 3.72, 5.8)
  oval(...STADIUM, 1.12, 1.72, '#b0573f')
  oval(...STADIUM, 0.9, 1.46, '#4f8f35')
  for (let i = 0; i < 6; i++) {
    g.fillStyle = i % 2 ? '#5b9d3f' : '#4f8f35'
    g.fillRect(STADIUM[0] - 0.58, STADIUM[1] - 0.96 + i * 0.32, 1.16, 0.32)
  }
  g.strokeStyle = '#eef0e4'
  g.lineWidth = 0.025
  g.strokeRect(STADIUM[0] - 0.58, STADIUM[1] - 0.96, 1.16, 1.92)
  g.fillStyle = '#d8cfb8'
  g.fillRect(MOSQUE[0] - 1.36, MOSQUE[1] - 1.4, 2.72, 2.8)
  oval(FUN[0], FUN[1], 0.95, 0.95, '#cdb98f')
  g.setTransform(1, 0, 0, 1, 0, 0)
}

/** The light of the street lamps as a picture (evening): white = bright */
export const lamps = (canvas, plan) => {
  const g = canvas.getContext('2d')
  const k = canvas.width / 172
  g.fillStyle = '#000'
  g.fillRect(0, 0, canvas.width, canvas.height)
  g.setTransform(k, 0, 0, k, 6 * k, 2 * k)
  g.lineCap = g.lineJoin = 'round'
  const line = (w, p, c, blur, dash) => {
    g.filter = `blur(${blur}px)`
    g.setLineDash(dash || [])
    g.strokeStyle = c
    g.lineWidth = w
    g.beginPath()
    smooth(p).forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)))
    g.stroke()
  }
  for (const [w, p] of plan.roads) line(w * 2.4, p, '#5a5a5a', 5)
  for (const [w, p] of plan.roads) line(w * 1.3, p, '#8a8a8a', 2)
  line(3.4, plan.highway[1], '#777', 7)
  line(1.7, plan.highway[1], '#c8c8c8', 2)
  for (const [w, p] of plan.water) line(w * 2 + 0.4, p, '#4a4a4a', 2)
  for (const [w, p] of plan.water) line(w * 2, p, '#000', 1)
  g.filter = 'blur(2px)'
  g.fillStyle = 'rgba(255,255,255,.17)'
  for (const [x, y, w, h, a, kind] of plan.strips) {
    if (kind === 1 || kind === 11) continue
    g.save()
    g.translate(x, y)
    g.rotate(a)
    g.fillRect(-w / 2 - 0.12, -h / 2 - 0.12, w + 0.24, h + 0.24)
    g.restore()
  }
  g.filter = 'blur(4px)'
  g.fillStyle = '#fff'
  g.beginPath()
  g.ellipse(...STADIUM, 1.3, 1.9, 0, 0, 7)
  g.fill()
  g.fillRect(MOSQUE[0] - 1, MOSQUE[1] - 1, 2, 2)
  g.filter = 'none'
  g.setTransform(1, 0, 0, 1, 0, 0)
}
