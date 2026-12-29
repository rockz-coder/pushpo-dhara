/*
 * Pushpodhara: the live model of Pushpo Eco City on the first screen (three.js r128).
 * The ground pictures (public/city) already hold the light and the shadows, so only
 * houses, trees and water are drawn live. Colours and light here follow those pictures.
 */
import { band, meshes, things } from './world.js'

const SUN = 'normalize(vec3(-0.66,0.46,0.4))'

/** Places the camera can be: look at [x, z], distance, turn (0 = from the south), height angle */
export const VIEWS = {
  wide: {
    all: { at: [118, 50], far: 68, turn: 0.92, up: 0.28, shift: [0.05, 0.16] },
    1: { at: [134, 47], far: 58, turn: 0.42, up: 0.56, shift: [0.14, 0.02] },
    2: { at: [79, 50], far: 56, turn: 0.3, up: 0.6, shift: [0.16, 0] },
    3: { at: [31, 48], far: 58, turn: 0.22, up: 0.58, shift: [0.16, 0] },
  },
  tall: {
    all: { at: [116, 52], far: 92, turn: 0.55, up: 0.5, shift: [0, 0.16] },
    1: { at: [120, 50], far: 86, turn: 0.4, up: 0.72, shift: [0, 0.2] },
    2: { at: [79, 50], far: 86, turn: 0.3, up: 0.72, shift: [0, 0.2] },
    3: { at: [31, 48], far: 92, turn: 0.22, up: 0.72, shift: [0, 0.2] },
  },
}

const COMMON = `
uniform vec3 mist; uniform vec4 focus; uniform vec2 haze; varying vec3 vW;
vec3 air(vec3 c, float sector){
  float w = sector < 1.5 ? focus.x : sector < 2.5 ? focus.y : focus.z;
  c = mix(mix(vec3(dot(c,vec3(.3,.6,.1))), mist, .62), c, w);
  float d = distance(vW, cameraPosition);
  float f = smoothstep(haze.x, haze.y, d);
  vec2 e = max(vec2(-2.,14.)-vW.xz, vW.xz-vec2(152.,88.));
  f = max(f, smoothstep(-6., 16., max(e.x,e.y))*.96);
  return mix(c, mist, f);
}
vec3 show(vec3 c){ return pow(max(c,0.), vec3(1./2.2)); }`

export const createCity = ({ THREE, canvas, plan, small, picture, still, onFrame, onReady }) => {
  const re = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: 'high-performance' })
  const mist = new THREE.Color(0xeef0ea)
  re.setClearColor(mist, 1)
  const scene = new THREE.Scene()
  const cam = new THREE.PerspectiveCamera(30, 1, 1, 400)
  const U = {
    mist: { value: new THREE.Vector3(mist.r, mist.g, mist.b) },
    focus: { value: new THREE.Vector4(1, 1, 1, 0) },
    haze: { value: new THREE.Vector2(70, 150) },
    grow: { value: still ? 1 : 0 },
    time: { value: 0 },
  }
  const dead = []
  const keep = (x) => (dead.push(x), x)

  /* ---- ground ---- */
  const aniso = re.capabilities.getMaxAnisotropy()
  const blank = keep(new THREE.DataTexture(new Uint8Array([214, 216, 204, 255]), 1, 1, THREE.RGBAFormat))
  blank.needsUpdate = true
  const T = { map: { value: blank }, near: { value: blank }, box: { value: new THREE.Vector4(0, 0, 1, 1) }, mixn: { value: 0 } }
  const ground = new THREE.Mesh(
    keep(new THREE.PlaneGeometry(172, 108).rotateX(-Math.PI / 2).translate(80, 0, 52)),
    keep(
      new THREE.ShaderMaterial({
        uniforms: { ...U, ...T },
        vertexShader: 'varying vec3 vW;varying vec2 u;void main(){u=uv;vW=position;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}',
        fragmentShader: `uniform sampler2D map,near;uniform vec4 box;uniform float mixn;varying vec2 u;${COMMON}
          void main(){ vec3 c=texture2D(map,u).rgb; vec2 n=(vW.xz-box.xy)/box.zw;
            float in1=step(0.,n.x)*step(n.x,1.)*step(0.,n.y)*step(n.y,1.);
            c=mix(c,texture2D(near,vec2(n.x,1.-n.y)).rgb,in1*mixn);
            float s=vW.x<59.8?3.:vW.x<97.9?2.:1.;
            gl_FragColor=vec4(air(c,s),1.); }`,
      }),
    ),
  )
  scene.add(ground)
  const loader = new THREE.TextureLoader()
  const load = (name, then) =>
    loader.load(picture(name), (t) => {
      if (gone) return t.dispose()
      t.anisotropy = Math.min(8, aniso)
      t.minFilter = THREE.LinearMipmapLinearFilter
      keep(t)
      then(t)
      wake()
    })
  load(small ? 'small' : 'all', (t) => {
    T.map.value = t
    ready = true
    start = performance.now()
    onReady?.()
  })
  // sharper pictures for the sector the visitor opens
  const TILE = { 1: [96, 16, 62, 67], 2: [58, 16, 42, 71], 3: [0, 17, 62, 64] }
  const tiles = {}
  const sharper = (s) => {
    if (small || !TILE[s]) return
    const apply = () => {
      if (sector !== s) return
      T.near.value = tiles[s]
      T.box.value.set(...TILE[s])
      T.mixn.value = 1
    }
    if (tiles[s]) apply()
    else load(`s${s}`, (t) => ((tiles[s] = t), apply()))
  }

  /* ---- houses, trees, water ---- */
  const V = `attribute vec3 info;uniform float grow,leaf;varying vec3 vN,vI,vL;varying vec3 vW;
    void main(){ vec4 p=instanceMatrix*vec4(position,1.); vec4 o=instanceMatrix*vec4(0.,0.,0.,1.);
      float wave=clamp(grow*2.4-distance(o.xz,vec2(150.,52.))/150.-fract(o.x*7.3+o.z*3.1)*.25,0.,1.); wave=wave*wave*(3.-2.*wave);
      vL=position; if(leaf>.5){ float j=fract(sin(dot(floor(position*7.),vec3(12.9,78.2,37.7))+info.x*40.)*43758.5); p.xyz+=(mat3(instanceMatrix)*normal)*(j-.5)*.34; } p.y*=wave; vN=normalize(mat3(instanceMatrix)*(normal/vec3(dot(instanceMatrix[0].xyz,instanceMatrix[0].xyz),dot(instanceMatrix[1].xyz,instanceMatrix[1].xyz),dot(instanceMatrix[2].xyz,instanceMatrix[2].xyz))));
      vI=info; vW=p.xyz; gl_Position=projectionMatrix*viewMatrix*p; }`
  const walls = keep(
    new THREE.ShaderMaterial({
      uniforms: { ...U, leaf: { value: 0 } },
      vertexShader: V,
      extensions: { derivatives: true },
      fragmentShader: `varying vec3 vN,vI,vL;${COMMON}
        void main(){ vec3 n=normalize(vN); float s=max(0.,dot(n,${SUN}));
          vec3 a=mix(vec3(.93,.915,.87),vec3(.80,.775,.72),step(.72,vI.x)*.8); a=mix(a,vec3(.70,.60,.50),step(.94,vI.x)*.7);
          float side=1.-step(.5,n.y);
          // floors and windows, only when they are big enough to be seen
          float y=vW.y/.062, fy=fwidth(y); float fl=smoothstep(.12,.3,fract(y))*(1.-smoothstep(.72,.9,fract(y)));
          float hx=(abs(n.x)>abs(n.z)?vW.z:vW.x)/.085; float fx=fwidth(hx); float co=smoothstep(.16,.24,fract(hx))*(1.-smoothstep(.76,.84,fract(hx)));
          float see=(1.-smoothstep(.25,.7,max(fy,fx)))*side*(1.-vI.z);
          a=mix(a,a*vec3(.50,.56,.58),fl*co*see*.75+side*(1.-vI.z)*.12);
          float low=mix(1.,.62+.38*smoothstep(0.,.16,vW.y),side);
          vec3 c=a*(s*vec3(1.,.9,.74)*1.02+(.52+.3*n.y+.1*n.z)*vec3(.68,.72,.78)*.6*low+vec3(.13,.115,.085)*side*low);
          gl_FragColor=vec4(air(show(c),vI.y),1.); }`,
    }),
  )
  const leaves = keep(
    new THREE.ShaderMaterial({
      uniforms: { ...U, leaf: { value: 1 } },
      vertexShader: V,
      fragmentShader: `varying vec3 vN,vI,vL;${COMMON}
        float h3(vec3 p){ return fract(sin(dot(p,vec3(12.9,78.2,37.7)))*43758.5); }
        float n3(vec3 p){ vec3 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); vec2 e=vec2(0,1);
          return mix(mix(mix(h3(i),h3(i+e.yxx),f.x),mix(h3(i+e.xyx),h3(i+e.yyx),f.x),f.y),mix(mix(h3(i+e.xxy),h3(i+e.yxy),f.x),mix(h3(i+e.xyy),h3(i+e.yyy),f.x),f.y),f.z); }
        void main(){ float k=n3(vL*4.+vI.x*30.)*.6+n3(vL*10.+vI.x*70.)*.4; vec3 n=normalize(vN+(k-.5)*1.1); float s=max(0.,dot(n,${SUN})*.8+.2);
          vec3 a=mix(vec3(.13,.18,.095),vec3(.30,.33,.17),vI.x);
          vec3 c=a*(s*vec3(1.,.9,.7)*1.15+(.55+.45*n.y)*vec3(.6,.72,.86)*.7);
          c*=.55+.9*k; gl_FragColor=vec4(air(show(c),vI.y),1.); }`,
    }),
  )
  const all = things(plan)
  if (small) all.trees = all.trees.filter((_, i) => i % 2 === 0)
  const { boxes, trees } = meshes(THREE, all, walls, leaves, small ? 0 : 1)
  keep(boxes.geometry)
  keep(trees.geometry)
  scene.add(boxes, trees)
  const water = new THREE.Mesh(
    keep(band(THREE, plan.water, 0.008)),
    keep(
      new THREE.ShaderMaterial({
        uniforms: U,
        side: THREE.DoubleSide,
        polygonOffset: true,
        polygonOffsetFactor: -2,
        polygonOffsetUnits: -2,
        vertexShader: 'varying vec3 vW;void main(){vW=position;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}',
        fragmentShader: `uniform float time;${COMMON}
          float h(vec2 p){ return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5); }
          float q(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
          float w(vec2 p){ return q(p*2.+time*.25)+.5*q(p*4.6-time*.3)+.25*q(p*9.+time*.2); }
          void main(){ vec2 p=vW.xz*2.2; float far=1.-smoothstep(30.,90.,distance(vW,cameraPosition)); vec3 n=normalize(vec3((w(p+vec2(.06,0.))-w(p))*far,1.,(w(p+vec2(0.,.06))-w(p))*far));
            vec3 v=normalize(cameraPosition-vW); float f=pow(1.-max(0.,dot(n,v)),2.2);
            vec3 r=reflect(-v,n); float g=pow(max(0.,dot(r,${SUN})),60.);
            vec3 c=mix(vec3(.15,.255,.26),vec3(.78,.83,.82),clamp(f*1.05,0.,.9))+g*vec3(.5,.42,.3);
            float s=vW.x<59.8?3.:vW.x<97.9?2.:1.;
            gl_FragColor=vec4(air(c,s),1.); }`,
      }),
    ),
  )
  scene.add(water)

  /* ---- camera ---- */
  let gone = false
  let ready = false
  let start = 0
  let sector = 'all'
  let shape = 'wide'
  let size = [1, 1]
  let seen = true
  let raf = 0
  let last = 0
  let turned = 0 // by dragging
  const mouse = [0, 0]
  const now = { x: 0, z: 0, far: 0, turn: 0, up: 0, sx: 0, sy: 0, m0: 0, m1: 0, drag: 0 }
  let from = null
  let t0 = 0
  const goal = () => {
    const v = VIEWS[shape][sector]
    const k = shape === 'wide' ? Math.max(1, 1.62 / (size[0] / size[1])) : 1
    return { x: v.at[0], z: v.at[1], far: v.far * k, turn: v.turn, up: v.up, sx: v.shift[0], sy: v.shift[1] }
  }
  const put = (o) => Object.assign(now, o)
  const place = () => {
    const a = now.turn + now.drag + now.m0 * 0.035
    const e = now.up + now.m1 * 0.018
    cam.position.set(now.x + Math.sin(a) * Math.cos(e) * now.far, Math.sin(e) * now.far, now.z + Math.cos(a) * Math.cos(e) * now.far)
    cam.lookAt(now.x, 0, now.z)
    // move the picture beside the words
    cam.setViewOffset(size[0], size[1], -now.sx * size[0], -now.sy * size[1], size[0], size[1])
    U.haze.value.set(now.far * 1.02, now.far * 2.05)
  }
  const spot = new THREE.Vector3()
  /** Where a place of the model is on the screen */
  const project = (x, z, y = 0) => {
    spot.set(x, y, z).project(cam)
    return [((spot.x + 1) / 2) * size[0], ((1 - spot.y) / 2) * size[1], spot.z < 1]
  }
  const draw = (time) => {
    raf = 0
    if (gone) return
    const dt = Math.min(0.05, (time - last) / 1000 || 0)
    last = time
    let busy = false
    if (from) {
      const t = Math.min(1, (time - t0) / 1900)
      const e = t < 0.5 ? 8 * t ** 4 : 1 - (-2 * t + 2) ** 4 / 2
      const to = goal()
      for (const k in to) now[k] = from[k] + (to[k] - from[k]) * e
      now.far += Math.sin(Math.PI * e) * Math.abs(from.x - to.x) * 0.22
      if (t >= 1) from = null
      busy = true
    }
    const near = (k, to, v) => {
      now[k] += (to - now[k]) * Math.min(1, dt * v)
      if (Math.abs(to - now[k]) > 0.0005) busy = true
    }
    near('drag', turned, 6)
    near('m0', mouse[0], 2.5)
    near('m1', mouse[1], 2.5)
    const f = U.focus.value
    const want = [1, 2, 3].map((s) => (sector === 'all' || sector === s ? 1 : 0.12))
    ;['x', 'y', 'z'].forEach((k, i) => {
      f[k] += (want[i] - f[k]) * Math.min(1, dt * 4)
      if (Math.abs(want[i] - f[k]) > 0.002) busy = true
    })
    if (ready && U.grow.value < 1) {
      U.grow.value = Math.min(1, (time - start) / 3600)
      busy = true
    }
    U.time.value += dt
    place()
    re.render(scene, cam)
    onFrame?.(project, !from)
    if (seen && (!still || busy || !ready)) wake()
  }
  const wake = () => {
    if (!raf && !gone) raf = requestAnimationFrame(draw)
  }
  const resize = () => {
    const w = canvas.clientWidth
    const h = canvas.clientHeight
    if (!w || !h) return
    size = [w, h]
    shape = w / h < 0.95 ? 'tall' : 'wide'
    re.setPixelRatio(Math.min(window.devicePixelRatio || 1, small ? 1.75 : 2))
    re.setSize(w, h, false)
    cam.aspect = w / h
    cam.updateProjectionMatrix()
    if (!from) put(goal())
    wake()
  }
  resize()
  return {
    resize,
    /** 'all', 1, 2 or 3 */
    go(s) {
      if (s === sector) return
      sector = s
      turned = 0
      from = { ...now }
      t0 = performance.now()
      if (still) {
        from = null
        put(goal())
      }
      T.mixn.value = 0
      sharper(s)
      wake()
    },
    drag(d) {
      turned = Math.max(-0.7, Math.min(0.7, turned + d))
      wake()
    },
    pointer(x, y) {
      mouse[0] = x
      mouse[1] = y
      wake()
    },
    show(v) {
      seen = v
      if (v) wake()
    },
    destroy() {
      gone = true
      cancelAnimationFrame(raf)
      dead.forEach((d) => d.dispose())
      re.dispose()
    },
  }
}
