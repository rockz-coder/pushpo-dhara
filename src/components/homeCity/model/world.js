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
  const sectorOf = (x) => (x < LIMITS.s[0] ? 3 : x < LIMITS.s[1] ? 2 : 1)
  const tree = (x, y, size = 1) => {
    if (wet(x, y, 0.06) || road(x, y, 0.02)) return
    trees.push([x, y, (0.075 + r() * r() * 0.12) * size, r(), sectorOf(x)])
  }
  const box = (x, y, w, d, h, a, tone = r(), base = 0) =>
    boxes.push([x, y, w, d, h, base, a, tone, sectorOf(x)])
  // how much of a sector is shown built: Sector 1 is developed, 2 and 3 are on the way
  const built = { 1: 0.86, 2: 0.6, 3: 0.42 }
  for (const s of plan.strips) {
    const [x, y, w, h, a, k, sector, cut] = s
    const c = Math.cos(a)
    const q = Math.sin(a)
    const at = (u, v) => [x + u * c - v * q, y + u * q + v * c]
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
  const info = new Float32Array(boxes.length * 3)
  boxes.forEach(([x, z, w, d, h, base, a, tone, s], i) => {
    m.compose(new THREE.Vector3(x, base, z), q.setFromAxisAngle(up, -a), new THREE.Vector3(w, h, d))
    b.setMatrixAt(i, m)
    info.set([tone, s, base > 0 ? 1 : 0], i * 3)
  })
  cube.setAttribute('info', new THREE.InstancedBufferAttribute(info, 3))
  const ball = new THREE.IcosahedronGeometry(1, round)
  // round shading on a simple ball
  ball.setAttribute('normal', ball.getAttribute('position').clone())
  ball.translate(0, 0.9, 0)
  const t = new THREE.InstancedMesh(ball, treeMaterial, trees.length)
  const tinfo = new Float32Array(trees.length * 3)
  trees.forEach(([x, z, r, tone, s], i) => {
    m.compose(new THREE.Vector3(x, 0, z), q.set(0, 0, 0, 1), new THREE.Vector3(r, r * (1 + tone * 0.5), r))
    t.setMatrixAt(i, m)
    tinfo.set([tone, s, 0], i * 3)
  })
  ball.setAttribute('info', new THREE.InstancedBufferAttribute(tinfo, 3))
  b.frustumCulled = t.frustumCulled = false
  return { boxes: b, trees: t }
}

/** Paints the ground (streets, lawns, plot lines, parks) on a canvas. x0, y0 = left top, k = pixels per unit */
export const paint = (g, plan, x0, y0, k) => {
  const W = g.canvas.width
  const H = g.canvas.height
  g.fillStyle = '#cfcfc6'
  g.fillRect(0, 0, W, H)
  g.setTransform(k, 0, 0, k, -x0 * k, -y0 * k)
  g.lineJoin = g.lineCap = 'round'
  // land outside the plan
  g.fillStyle = '#c3c7b4'
  g.fillRect(-20, -20, 200, 150)
  const f = random(21)
  for (let y = -14; y < 118; ) {
    const h = 1.6 + f() * 2.6
    for (let x = -14 + f() * 3; x < 176; ) {
      const w = 2 + f() * 5
      const t = f()
      g.fillStyle = t < 0.25 ? '#b9c0a5' : t < 0.5 ? '#c9ccb8' : t < 0.75 ? '#c0c6ab' : '#cdcdbd'
      g.fillRect(x + 0.05, y + 0.05, w - 0.1, h - 0.1)
      x += w
    }
    y += h
  }
  g.fillStyle = '#cdcfbd'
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
    line(w * 2 + 0.12, p, '#dddcd4')
    line(w * 2, p, '#adaea8')
    line(0.02, p, '#e6e5dd')
  }
  const r = random(3)
  for (const s of plan.strips) {
    const [x, y, w, h, a, kind] = s
    g.save()
    g.translate(x, y)
    g.rotate(a)
    const pad = 0.035
    g.fillStyle = '#e9e8e1' // kerb
    g.fillRect(-w / 2, -h / 2, w, h)
    const lawn = { 1: '#8b9a70', 11: '#a3ae89', 12: '#c9cdb4', 13: '#c3c9ad', 14: '#d6d5cc', 15: '#d9d6c8' }[kind]
    g.fillStyle = lawn || (kind in PLOT ? '#b9c0a2' : '#cfd0bd')
    g.fillRect(-w / 2 + pad, -h / 2 + pad, w - pad * 2, h - pad * 2)
    g.restore()
    if (kind in PLOT)
      for (const [px, py, fw, fd, pa] of plotsOf(s)) {
        g.save()
        g.translate(px, py)
        g.rotate(pa)
        const t = r()
        g.fillStyle = t < 0.33 ? '#afb899' : t < 0.7 ? '#bcc3a7' : '#c9cdb7'
        g.fillRect(-fw / 2 + 0.018, -fd / 2 + 0.018, fw - 0.036, fd - 0.036)
        g.restore()
      }
  }
  const lakes = plan.water.map(([w, p]) => [w, p])
  for (const [w, p] of lakes) line(w * 2 + 0.42, p, '#dcd9cb') // walkways on both sides
  for (const [w, p] of lakes) line(w * 2 + 0.2, p, '#94a478')
  for (const [w, p] of lakes) line(w * 2, p, '#48676a')
  // bridges where avenues cross the water
  for (const [w, p] of plan.roads) {
    g.globalAlpha = 1
    line(w * 1.7, p, '#b2b3ad')
  }
  const [hw, hp] = plan.highway
  line(hw * 2 + 0.3, hp, '#93a56f')
  line(hw * 2, hp, '#9b9c98')
  line(hw * 0.62, hp, '#93a56f')
  line(hw * 0.5, hp, '#8f908c')
  line(0.03, hp, '#e9e8e1')
  g.setTransform(1, 0, 0, 1, 0, 0)
}
