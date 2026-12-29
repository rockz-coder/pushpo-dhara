/*
 * Pushpodhara: one plot as a live scale model (three.js r128), for "Choose a plot".
 * Units: feet. x = along the road, z = depth (the road is at +z). The house is only an idea of what can stand there.
 */
import { random } from './world.js'

export const createPlot = ({ THREE, canvas, small, still, onFrame }) => {
  const V3 = (x, y, z) => new THREE.Vector3(x, y, z)
  const M = (c, o) =>
    new THREE.MeshLambertMaterial({ color: new THREE.Color(c).convertSRGBToLinear(), ...o })
  const mats = {
    white: M('#e4dccd'),
    stone: M('#b9a486'),
    wood: M('#94603a'),
    lawn: M('#86a14f'),
    lawn2: M('#9db166'),
    path: M('#cfc7b6'),
    road: M('#5d6063'),
    line: M('#f1eee2'),
    kerb: M('#ddd8ca'),
    trunk: M('#74583f'),
    water: M('#2f8f9c'),
    red: M('#d3222a'),
    soil: M('#7d654d'),
    car: M('#5a0f18'),
    dark: M('#20262a'),
  }
  /* surfaces with a little life: grass, stone, asphalt, glass that mirrors the sky */
  const surface = (px, draw, rep) => {
    const c = Object.assign(document.createElement('canvas'), { width: px, height: px })
    draw(c.getContext('2d'), px, random(px + draw.length))
    const t = new THREE.CanvasTexture(c)
    t.wrapS = t.wrapT = THREE.RepeatWrapping
    t.repeat.set(rep, rep)
    t.anisotropy = 16
    t.encoding = THREE.sRGBEncoding
    return t
  }
  const speckle = (n, lo, hi, a, b) => (g, p, r) => {
    g.fillStyle = '#fff'
    g.fillRect(0, 0, p, p)
    for (let i = 0; i < n; i++) {
      const v = Math.round(lo + r() * (hi - lo))
      g.fillStyle = `rgba(${v},${v},${Math.round(v * 0.93)},.5)`
      g.fillRect(r() * p, r() * p, a + r() * a, b + r() * b)
    }
  }
  const world_ = (m, tex, size) => {
    m.map = tex
    m.onBeforeCompile = (sh) => {
      sh.vertexShader = sh.vertexShader.replace(
        '#include <uv_vertex>',
        `vec3 wp=(modelMatrix*vec4(position,1.)).xyz; vec3 wn=abs(normalize(mat3(modelMatrix)*normal)); vUv=(wn.y>.5?wp.xz:wn.x>.5?wp.zy:wp.xy)/${size.toFixed(1)};`,
      )
    }
  }
  const grass = surface(1024, speckle(26000, 90, 255, 3, 7), 1),
    grain = surface(512, speckle(5000, 175, 255, 3, 3), 1)
  const planks = surface(
    512,
    (g, p, r) => {
      for (let i = 0; i < 16; i++) {
        const v = 190 + r() * 60
        g.fillStyle = `rgb(${v},${v},${v})`
        g.fillRect(i * 32, 0, 30, p)
      }
    },
    1,
  )
  world_(mats.lawn, grass, 42)
  world_(mats.lawn2, grass, 42)
  world_(mats.road, grain, 26)
  world_(mats.path, grain, 14)
  world_(mats.stone, grain, 12)
  world_(mats.wood, planks, 9)
  world_(mats.soil, grain, 20)
  const glass = surface(
    512,
    (g, p) => {
      const l = g.createLinearGradient(0, 0, 0, p)
      l.addColorStop(0, '#5d6a6c')
      l.addColorStop(0.55, '#8d9a9a')
      l.addColorStop(0.56, '#59645f')
      l.addColorStop(1, '#3a4443')
      g.fillStyle = l
      g.fillRect(0, 0, p, p)
      g.globalAlpha = 0.16
      g.fillStyle = '#fff'
      g.beginPath()
      g.moveTo(60, p)
      g.lineTo(230, 0)
      g.lineTo(330, 0)
      g.lineTo(160, p)
      g.fill()
    },
    1,
  )
  mats.glass = new THREE.MeshLambertMaterial({
    map: glass,
    emissive: 0xff8a2e,
    emissiveIntensity: 0,
  })
  mats.lit = new THREE.MeshLambertMaterial({ map: glass, emissive: 0xffa040, emissiveIntensity: 0 })
  mats.lamp = new THREE.MeshLambertMaterial({
    color: 0xfff1d8,
    emissive: 0xffc070,
    emissiveIntensity: 0,
  })
  mats.leafy = new THREE.MeshLambertMaterial({
    color: 0xffffff,
    side: THREE.DoubleSide,
    vertexColors: false,
  })
  const build = (W, D, k) => {
    const g = new THREE.Group(),
      r = random(k * 31 + 5)
    const leavesAt = []
    const box = (m, x, y, z, w, h, d, p = g) => {
      const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mats[m])
      b.position.set(x, y + h / 2, z)
      p.add(b)
      return b
    }
    const X0 = -W / 2,
      Z0 = -D / 2
    // the piece of land, cut out like a model tile
    const E = 9
    box('soil', 0, -7, 13, W + E * 2, 4.5, D + 26 + E * 2)
    box('kerb', 0, -2.5, 13, W + E * 2, 2.5, D + 26 + E * 2)
    box('road', 0, 0, D / 2 + 24, W + E * 2, 0.12, 24)
    for (let x = -W / 2 - E + 4; x < W / 2 + E - 6; x += 14)
      box('line', x + 3, 0.12, D / 2 + 24, 7, 0.06, 0.6)
    box('kerb', 0, 0, D / 2 + 10.6, W + E * 2, 0.7, 1.2)
    box('path', 0, 0, D / 2 + 6, W + E * 2, 0.5, 8)
    box('lawn2', 0, 0, -E / 2 - 0.5, W + E * 2, 0.15, D + E - 1)
    box('lawn', 0, 0, 0, W, 0.6, D)
    // house: two or three clean volumes
    const big = k >= 10
    const side = big ? W * 0.12 : 4.5,
      front = big ? D * 0.24 : 13,
      back = big ? D * 0.16 : 7
    const hw = k === 20 ? W * 0.56 : W - side * 2,
      hd = D - front - back,
      hx = k === 20 ? -W * 0.13 : 0,
      hz = (back - front) / 2
    const F = 10.5
    const H = new THREE.Group()
    H.position.set(hx, 0.6, hz)
    g.add(H)
    const hb = (m, x, y, z, w, h, d) => box(m, x, y, z, w, h, d, H)
    hb('stone', 0, 0, 0, hw + 3, 0.9, hd + 3)
    const L = hw * 0.62,
      Rw = hw - L
    // ground floor: stone wall left, set back glass right
    hb('stone', -hw / 2 + L / 2, 0.9, 0, L, F, hd)
    hb('white', hw / 2 - Rw / 2, 0.9, -hd * 0.09, Rw, F, hd * 0.82)
    // first floor hangs over
    hb('white', 0.9, F + 0.9, 1.6, hw + 1.8, 1.1, hd + 3.2)
    hb('white', -hw * 0.06, F + 2, 0.4, hw * 0.88, F - 0.6, hd * 0.98)
    hb('white', -hw * 0.02, F * 2 + 1.4, 1.2, hw * 0.98, 1.1, hd + 1.6)
    // roof room and garden
    const tall = k <= 6
    hb('stone', -hw * 0.2, F * 2 + 2.5, -hd * 0.16, hw * 0.46, tall ? 9.4 : 1.4, hd * 0.5)
    if (tall) {
      hb('white', -hw * 0.16, F * 3 + 1.4, -hd * 0.08, hw * 0.62, 0.8, hd * 0.72)
      pane(-hw * 0.2, F * 2 + 3.2, hd * 0.09, hw * 0.4, 7.4, false)
      pane(hw * 0.03, F * 2 + 3.2, -hd * 0.16, hd * 0.4, 7.4, false, true)
      hb('white', hw * 0.12, F * 2 + 2.5, hd * 0.24, 0.6, 8.9, 0.6)
    }
    for (const [x, z, w, d] of [
      [hw * 0.29, -hd * 0.1, hw * 0.28, 3],
      [hw * 0.29, hd * 0.12, hw * 0.28, 3],
      [-hw * 0.24, hd * 0.34, hw * 0.4, 2.6],
    ]) {
      hb('stone', x, F * 2 + 2.5, z, w, 1.5, d)
      for (let i = 0; i < w / 2; i++)
        bush(x - w / 2 + 1 + i * 2, F * 2 + 4.2, z, 1.25 + r() * 0.5, H)
    }
    // parapet of glass
    hb('glass', 0, F * 2 + 2.5, hd * 0.5 + 0.8, hw * 0.94, 2.6, 0.18)
    // (panes) and the right side
    const fz = hd / 2
    function pane(x, y, z, w, h, lit, sideways) {
      hb('white', x, y - 0.4, z, sideways ? 0.5 : w + 0.9, h + 0.8, sideways ? w + 0.9 : 0.5)
      hb(
        lit ? 'lit' : 'glass',
        x + (sideways ? 0.12 : 0),
        y,
        z + (sideways ? 0 : 0.12),
        sideways ? 0.5 : w,
        h,
        sideways ? w : 0.5,
      )
      const n = Math.max(2, Math.round(w / 4.5))
      for (let i = 1; i < n; i++) {
        const o = (i / n - 0.5) * w
        hb(
          'white',
          x + (sideways ? 0.2 : o),
          y,
          z + (sideways ? o : 0.2),
          0.3,
          h,
          0.3 + (sideways ? 0 : 0.3),
        )
      }
    }
    pane(-hw / 2 + L * 0.42, 1.6, fz, L * 0.56, F - 2.2, true)
    pane(hw / 2 - Rw * 0.5, 0.9, hd * 0.32, Rw * 0.8, F - 1, false)
    pane(-hw * 0.24, F + 3.2, hd * 0.49 + 0.4, hw * 0.4, F - 3.2, false)
    pane(hw * 0.24, F + 2.2, hd * 0.49 + 0.4, hw * 0.24, F - 2.2, true)
    for (let i = 0; i < 9; i++)
      hb('wood', hw * 0.02 + i * hw * 0.011, F + 2, hd * 0.49 + 1.1, 0.35, F - 0.7, 0.9)
    hb('wood', -hw / 2 + L * 0.86, 0.9, fz + 0.2, 4.2, 8.4, 0.5)
    for (const z of [-0.3, 0, 0.3]) {
      pane(hw / 2 - hw * 0.06 - 0.02 + 0.0, F + 3.2, z * hd, hd * 0.17, F - 3.8, z === 0, true)
      pane(hw / 2, 2, z * hd * 0.8 - hd * 0.09, hd * 0.15, F - 3.4, false, true)
    }
    for (const s of [1, -1])
      hb('white', hw / 2 - 1, 0.9, hd / 2 + (s > 0 ? 0.6 : -hd * 0.18), 0.9, F, 0.9)
    // drive, path, steps
    const dx = hx + hw / 2 - Rw / 2
    box('path', dx, 0.6, D / 2 - (front - 1) / 2, Math.min(11, Rw), 0.12, front + (big ? 8 : 2))
    for (let i = 0; i < front / 3.4; i++)
      box('path', hx - hw / 2 + L * 0.86, 0.6, D / 2 - 1.5 - i * 3.4, 4.4, 0.16, 2.3)
    // pool and terrace on the large plots
    if (big) {
      const px = k === 20 ? W * 0.33 : W * 0.22 * -1,
        pz = k === 20 ? -D * 0.02 : D * 0.5 - front * 0.5
      const pw = k === 20 ? 17 : 24,
        pd = k === 20 ? 44 : 9
      box('stone', px, 0.6, pz, pw + 7, 0.35, pd + 7)
      box('water', px, 0.8, pz, pw, 0.2, pd)
      if (k === 20)
        for (const z of [-14, -4, 8]) {
          box('white', px - pw / 2 - 1.6, 1, pz + z, 2.4, 0.7, 6)
        }
    }
    const hedge = (a, b) => {
      for (let x = a + 0.6; x < b - 0.3; x += 1.1)
        cloud(x, 1.9, D / 2 - 2.6, 1.05, 1.35, small ? 14 : 30)
    }
    // boundary: low wall on the road, hedge on the other sides
    const gate = [dx, hx - hw / 2 + L * 0.86],
      gw = [Math.min(12, Rw + 1), 5.4]
    let from = X0
    for (const [c, w] of gate.map((c, i) => [c, gw[i]]).sort((a, b) => a[0] - b[0])) {
      const l = c - w / 2 - from
      if (l > 0.5) {
        box('white', from + l / 2, 0.6, D / 2 - 0.4, l, 3.4, 0.8)
        hedge(from, from + l)
      }
      from = c + w / 2
    }
    if (W / 2 - from > 0.5) {
      const l = W / 2 - from
      box('white', from + l / 2, 0.6, D / 2 - 0.4, l, 3.4, 0.8)
      hedge(from, from + l)
    }
    for (const s of [-1, 1]) {
      box('white', s * (W / 2 - 0.3), 0.6, 0, 0.6, 3.4, D)
    }
    box('white', 0, 0.6, Z0 + 0.3, W, 3.4, 0.6)
    // trees
    /** a round cloud of leaves */
    function bush(x, y, z, s, p = g) {
      const o = p === g ? V3(0, 0, 0) : p.position
      cloud(x + o.x, y + o.y, z + o.z, s * 1.15, s, Math.round((small ? 60 : 130) * s * s))
    }
    function cloud(x, y, z, rx, ry, n) {
      for (let i = 0; i < n; i++) {
        const a = r() * 6.283,
          c = r() * 2 - 1,
          q = Math.cbrt(0.35 + r() * 0.65),
          t = Math.sqrt(1 - c * c)
        leavesAt.push([
          x + Math.cos(a) * t * rx * q,
          y + c * ry * q,
          z + Math.sin(a) * t * rx * q,
          r(),
        ])
      }
    }
    const tree = (x, z, s) => {
      const h = 6 + s * 5
      const t = new THREE.Mesh(
        new THREE.CylinderGeometry(0.16 * s, 0.36 * s, h + 3 * s, 8),
        mats.trunk,
      )
      t.position.set(x, (h + 3 * s) / 2, z)
      g.add(t)
      const n = 14
      for (let i = 0; i < n; i++) {
        const a = i * 2.4 + r(),
          y = (i + 0.5) / n,
          q = 4.7 * s * Math.sin(Math.PI * (0.24 + y * 0.62)) * (0.75 + r() * 0.5)
        cloud(
          x + Math.cos(a) * q,
          h + y * 9 * s,
          z + Math.sin(a) * q,
          (2.2 + r() * 1.2) * s,
          (1.3 + r() * 0.7) * s,
          Math.round((small ? 70 : 170) * s),
        )
      }
    }
    const plant = () => {
      const leaf = new THREE.BufferGeometry()
      leaf.setAttribute(
        'position',
        new THREE.Float32BufferAttribute(
          [0, 0, -0.42, 0.24, 0.05, 0, 0, 0, 0.42, -0.24, 0.05, 0],
          3,
        ),
      )
      leaf.setAttribute(
        'normal',
        new THREE.Float32BufferAttribute([0, 1, 0, 0.3, 0.95, 0, 0, 1, 0, -0.3, 0.95, 0], 3),
      )
      leaf.setIndex([0, 1, 2, 0, 2, 3])
      const m = new THREE.InstancedMesh(leaf, mats.leafy, leavesAt.length),
        M4 = new THREE.Matrix4(),
        q = new THREE.Quaternion(),
        e = new THREE.Euler(),
        c = new THREE.Color()
      leavesAt.forEach(([x, y, z, t], i) => {
        e.set((r() - 0.5) * 2.4, r() * 6.28, (r() - 0.5) * 2.4)
        const s = 0.8 + r() * 0.7
        m.setMatrixAt(i, M4.compose(V3(x, y, z), q.setFromEuler(e), V3(s, s, s)))
        m.setColorAt(
          i,
          c.setHSL(0.215 + t * 0.07, 0.42 + r() * 0.14, 0.27 + r() * 0.2).convertSRGBToLinear(),
        )
      })
      m.frustumCulled = false
      g.add(m)
    }
    const T = [
      [X0 + 5, D / 2 - front * 0.55, 0.8],
      [W / 2 - 5, Z0 + 5, 0.85],
      [X0 + 6, Z0 + 5, 0.9],
    ]
    if (k >= 6) T.push([W / 2 - 6, D / 2 - 7, 0.8])
    if (k >= 10)
      T.push(
        [X0 + 7, -D * 0.1, 1.05],
        [W / 2 - 6, D * 0.12, 1],
        [0, Z0 + 7, 1.1],
        [W * 0.3, Z0 + 8, 1],
      )
    if (k === 20)
      T.push(
        [W * 0.46, -D * 0.28, 1.2],
        [W * 0.2, D * 0.36, 1.05],
        [W * 0.43, D * 0.36, 1.15],
        [-W * 0.45, D * 0.2, 1.1],
        [W * 0.16, Z0 + 10, 1.2],
      )
    for (const t of T) tree(...t)
    for (let x = -W / 2 - 4; x <= W / 2 + 6; x += 25) tree(x, D / 2 + 9.4, 0.62)
    // hedges are leaves too
    for (const s of [-1, 1])
      for (let z = -D / 2 + 2; z < D / 2 - 2; z += 1.1)
        cloud(s * (W / 2 - 1.8), 2.1, z, 1.05, 1.5, small ? 14 : 30)
    plant()
    // a car at home, lamps on the wall and along the road
    {
      const cz = D / 2 - front * 0.5 - (big ? 4 : 1)
      box('car', dx, 1.5, cz, 5.6, 1.9, 13.4)
      box('car', dx, 3.4, cz + 0.6, 4.9, 1.5, 7)
      box('dark', dx, 3.5, cz + 0.6, 5, 1.1, 6.2)
      for (const s of [-1, 1])
        for (const q of [-4.2, 4.2]) box('dark', dx + s * 2.5, 0.7, cz + q, 0.8, 2, 2)
      for (const [c, w] of gate.map((c, i) => [c, gw[i]]))
        for (const s of [-1, 1]) {
          box('white', c + s * (w / 2 + 0.6), 0.6, D / 2 - 0.4, 1.3, 4.6, 1.3)
          box('lamp', c + s * (w / 2 + 0.6), 5.2, D / 2 - 0.4, 0.9, 0.9, 0.9)
        }
      for (let x = -W / 2 + 8.5; x < W / 2 + 8; x += 50) {
        box('dark', x, 0.5, D / 2 + 11, 0.35, 15, 0.35)
        box('dark', x, 15.5, D / 2 + 13, 0.35, 0.35, 4.4)
        box('lamp', x, 15.1, D / 2 + 14.6, 0.8, 0.4, 1.4)
      }
    }
    // the red line of the surveyor
    const y = 4.6
    for (const [x, z] of [
      [X0, Z0],
      [-X0, Z0],
      [X0, -Z0],
      [-X0, -Z0],
    ])
      box('red', x, 0, z, 0.55, 7.4, 0.55)
    for (const [x, z, w, d] of [
      [0, Z0, W, 0.28],
      [0, -Z0, W, 0.28],
      [X0, 0, 0.28, D],
      [-X0, 0, 0.28, D],
    ])
      box('red', x, y + 1.6, z, w, 0.28, d)
    return g
  }

  const re = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true,
    powerPreference: 'high-performance',
  })
  re.outputEncoding = THREE.sRGBEncoding
  re.toneMapping = THREE.ACESFilmicToneMapping
  re.toneMappingExposure = 0.92
  re.shadowMap.enabled = true
  re.shadowMap.type = THREE.PCFSoftShadowMap
  const scene = new THREE.Scene()
  const cam = new THREE.PerspectiveCamera(17, 1, 20, 2000)
  const sun = new THREE.DirectionalLight(0xffe0b0, 2.6)
  sun.position.set(270, 220, 120)
  sun.castShadow = true
  sun.shadow.mapSize.set(small ? 1024 : 2048, small ? 1024 : 2048)
  sun.shadow.bias = -0.0008
  sun.shadow.normalBias = 0.25
  Object.assign(sun.shadow.camera, {
    left: -115,
    right: 115,
    top: 115,
    bottom: -115,
    near: 10,
    far: 800,
  })
  const sky = new THREE.HemisphereLight(0xc4dcff, 0x9a8a68, 0.85)
  const fill = new THREE.DirectionalLight(0xbfd4ff, 0.35)
  fill.position.set(-200, 120, 160)
  scene.add(sun, sky, fill)
  const home = new THREE.PointLight(0xffa552, 0, 90, 1.6)
  home.position.set(0, 14, 40)
  scene.add(home)
  const DAY = new THREE.Color(0xffe0b0)
  const MOON = new THREE.Color(0x6f86c8)
  let model = null
  let next = null
  let W = 0
  let D = 0
  let pop = 1
  let size = [1, 1]
  let turn = 0.6
  let up = 0.42
  let goalTurn = turn
  let goalUp = up
  let far = 0
  let dark = 0
  let night = 0
  let seen = false
  let gone = false
  let raf = 0
  let last = 0
  let held = false
  const free = (g) =>
    g.traverse((o) => {
      o.geometry?.dispose()
      if (o.isInstancedMesh) o.dispose()
    })
  const swap = () => {
    if (!next) return
    if (model) {
      scene.remove(model)
      free(model)
    }
    ;[W, D] = [next.W, next.D]
    model = build(next.W, next.D, next.k)
    model.traverse((o) => (o.castShadow = o.receiveShadow = true))
    scene.add(model)
    next = null
  }
  const spot = V3(0, 0, 0)
  const project = (x, y, z) => {
    spot.set(x, y, z).applyMatrix4(model.matrixWorld).project(cam)
    return [((spot.x + 1) / 2) * size[0], ((1 - spot.y) / 2) * size[1]]
  }
  const draw = (time) => {
    raf = 0
    if (gone) return
    const dt = Math.min(0.05, (time - last) / 1000 || 0)
    last = time
    let busy = false
    if (next) {
      // the old plot sinks a little, the new one grows from its middle
      pop = still || !model ? 0 : pop - dt * 5
      if (pop <= 0) {
        swap()
        pop = still ? 1 : 0.001
      }
      busy = true
    } else if (pop < 1) {
      pop = Math.min(1, pop + dt * 1.9)
      busy = true
    }
    const near = (v, to, k) => {
      const n = v + (to - v) * (still ? 1 : Math.min(1, dt * k))
      if (Math.abs(to - n) < 0.0006) return to
      busy = true
      return n
    }
    turn = near(turn, goalTurn, 7)
    up = near(up, goalUp, 7)
    night = near(night, dark, 3)
    const wide = Math.max(1, 1.42 / (size[0] / size[1]))
    far = near(far || 560, (225 + (W + D) * 1.3) * wide, 4)
    if (!model) return wake()
    const e = 1 - (1 - pop) ** 3
    model.scale.setScalar(Math.max(0.001, next ? pop : 0.82 + e * 0.18))
    model.scale.y *= next ? 1 : Math.max(0.02, e)
    const at = V3(2, 5, 10)
    cam.position.set(
      at.x + Math.sin(turn) * Math.cos(up) * far,
      at.y + Math.sin(up) * far,
      at.z + Math.cos(turn) * Math.cos(up) * far,
    )
    cam.lookAt(at)
    sun.color.copy(DAY).lerp(MOON, night)
    sun.intensity = 2.1 - night * 1.75
    sky.intensity = 0.7 - night * 0.5
    fill.intensity = 0.35 - night * 0.2
    home.intensity = night * 2.6
    home.position.z = D / 2 + 4
    mats.glass.emissiveIntensity = night * 0.42
    mats.lit.emissiveIntensity = night * 0.95
    mats.lamp.emissiveIntensity = night * 2.4
    re.render(scene, cam)
    onFrame?.(project, W, D, pop > 0.6 && !next)
    if (seen && busy) wake()
  }
  const wake = () => {
    if (!raf && !gone && seen) raf = requestAnimationFrame(draw)
  }
  return {
    resize() {
      const [w, h] = [canvas.clientWidth, canvas.clientHeight]
      if (!w || !h) return
      size = [w, h]
      re.setPixelRatio(Math.min(window.devicePixelRatio || 1, small ? 1.75 : 2))
      re.setSize(w, h, false)
      cam.aspect = w / h
      cam.updateProjectionMatrix()
      wake()
    },
    set(w, d, k) {
      if (!next && model && W === w && D === d) return
      next = { W: w, D: d, k }
      wake()
    },
    evening(on) {
      dark = on ? 1 : 0
      wake()
    },
    drag(dx, dy) {
      held = true
      goalTurn += dx
      goalUp = Math.max(0.12, Math.min(1.3, goalUp + dy))
      wake()
    },
    turnTo(a, b) {
      goalTurn = a
      goalUp = b
      wake()
    },
    held: () => held,
    awake(v) {
      seen = v
      wake()
    },
    destroy() {
      gone = true
      cancelAnimationFrame(raf)
      if (model) free(model)
      Object.values(mats).forEach((m) => m.dispose())
      ;[grass, grain, planks, glass].forEach((t) => t.dispose())
      re.dispose()
    },
  }
}
