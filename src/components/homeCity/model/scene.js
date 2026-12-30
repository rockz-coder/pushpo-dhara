/*
 * Pushpodhara: the live model of Pushpo Eco City on the first screen (three.js r128).
 * The ground pictures (public/city) already hold the daylight and the shadows. Houses, trees, water,
 * sky, cars, boats and the evening are drawn live. Colours and sun here follow those pictures.
 * The day is blossom time (pushpo = flower): season() turns the green ground of the pictures into pale
 * land, and groups of trees are in rose bloom. So the city does not look like Dhaka Western Valley.
 */
import { band, lamps, meshes, plotAt, random, smooth, specials, things, WHEEL, wheel } from './world.js'

const SUN = 'normalize(vec3(0.83,0.48,0.24))'

/** Places the camera can be: look at [x, z], distance, turn (0 = from the south), height angle, shift of the picture */
export const VIEWS = {
  wide: {
    all: { at: [87, 50], far: 31, turn: 0.85, up: 0.18, shift: [0.05, 0.19] },
    1: { at: [133, 47], far: 50, turn: 0.42, up: 0.44, shift: [0.17, 0.05] },
    2: { at: [80, 46], far: 48, turn: 0.35, up: 0.46, shift: [0.17, 0.05] },
    3: { at: [32, 46], far: 50, turn: 0.3, up: 0.46, shift: [0.17, 0.05] },
    free: { at: [82, 52], far: 120, turn: 0.28, up: 0.56, shift: [-0.02, 0.0] },
  },
  tall: {
    all: { at: [89, 51], far: 40, turn: 0.8, up: 0.27, shift: [0, 0.02] },
    1: { at: [130, 49], far: 66, turn: 0.42, up: 0.5, shift: [0, -0.1] },
    2: { at: [79, 48], far: 62, turn: 0.35, up: 0.52, shift: [0, -0.1] },
    3: { at: [31, 47], far: 66, turn: 0.3, up: 0.52, shift: [0, -0.1] },
    free: { at: [84, 50], far: 120, turn: 0.4, up: 0.6, shift: [0, 0] },
  },
}
/** Colours of the filter buttons on the model */
export const LAYERS = { 1: 0x2fae4a, 2: 0xe0303b, 3: 0xf0a21c, 4: 0x3a7be0, 5: 0x8a57d6, 6: 0xe56a2e, water: 0x18a5c9 }

const HAZE_DAY = [0.97, 0.91, 0.89]
const HAZE_EVE = [0.63, 0.4, 0.33]

const COMMON = `
uniform vec3 mist; uniform vec4 focus; uniform vec2 haze; uniform float night,layer,time; varying vec3 vW;
float hh(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
float nn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hh(i),hh(i+vec2(1,0)),f.x),mix(hh(i+vec2(0,1)),hh(i+vec2(1,1)),f.x),f.y); }
/* shadows of clouds that move over the city */
float cloud(vec2 p){ float c=nn(p*.05+vec2(time*.012,time*.005))*.65+nn(p*.13+vec2(time*.02,0.))*.35; return mix(1.-.34*smoothstep(.52,.78,c),1.,night); }
vec3 season(vec3 c){ float l=dot(c,vec3(.3,.6,.1)), g=smoothstep(0.,.12,(c.g-max(c.b*1.05,c.r*.97))/max(l,.12)*.35);
  float k=smoothstep(.27,.48,l); vec3 s=mix(vec3(.36,.64,.22)*mix(.55,1.10,smoothstep(.05,.26,l)),vec3(.89,.88,.69)*mix(.80,1.04,smoothstep(.34,.62,l)),k); return mix(c,s,g*.94); }
vec3 air(vec3 c, float sector){
  float w = sector < 1.5 ? focus.x : sector < 2.5 ? focus.y : focus.z;
  c = mix(mix(vec3(dot(c,vec3(.3,.6,.1))), mist, .35), c, w);
  float d = distance(vW, cameraPosition);
  return mix(c, mist, smoothstep(haze.x, haze.y, d)*.97);
}
vec3 show(vec3 c){ c=max(c,0.)*.60; c=(c*(2.51*c+.13))/(c*(2.43*c+.62)+.10); return pow(clamp(c,0.,1.), vec3(1./2.2)); }`

export const createCity = ({ THREE, canvas, plan, small, picture, still, home, onFrame, onReady }) => {
  const re = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: 'high-performance' })
  const scene = new THREE.Scene()
  const cam = new THREE.PerspectiveCamera(30, 1, 0.5, 900)
  const U = {
    mist: { value: new THREE.Vector3(...HAZE_DAY) },
    focus: { value: new THREE.Vector4(1, 1, 1, 0) },
    haze: { value: new THREE.Vector2(42, 98) },
    grow: { value: still ? 1 : 0 },
    time: { value: 0 },
    night: { value: 0 },
    layer: { value: -1 },
    dim: { value: 0 },
  }
  const dead = []
  const keep = (x) => (dead.push(x), x)
  const shader = (o) => keep(new THREE.ShaderMaterial({ ...o, uniforms: { ...U, ...o.uniforms } }))
  const mesh = (g, m) => {
    const o = new THREE.Mesh(keep(g), m)
    o.frustumCulled = false
    scene.add(o)
    return o
  }

  /* ---- sky ---- */
  const sky = mesh(
    new THREE.SphereGeometry(700, 32, 20),
    shader({
      side: THREE.BackSide,
      depthWrite: false,
      vertexShader: 'varying vec3 vW;varying vec3 d;void main(){d=position;vW=position;gl_Position=projectionMatrix*viewMatrix*vec4(position+cameraPosition,1.);}',
      fragmentShader: `varying vec3 d;${COMMON}
        void main(){ vec3 v=normalize(d); float y=max(0.,v.y);
          vec3 day=mix(mist,vec3(.58,.67,.80),smoothstep(0.,.34,y));
          vec3 eve=mix(mix(mist,vec3(.36,.25,.36),smoothstep(0.,.11,y)),vec3(.05,.08,.18),smoothstep(.06,.27,y));
          vec2 p=v.xz/(y+.11); float c=nn(p*vec2(.5,.9)+time*.006)*.42+nn(p*vec2(1.3,2.1)+time*.01)*.28+nn(p*vec2(3.1,4.7))*.17+nn(p*vec2(7.,10.))*.13;
          float cl=smoothstep(.44,.80,c)*smoothstep(.01,.10,y);
          day=mix(day,vec3(1.,.99,.97),cl*.85); eve=mix(eve,vec3(.62,.36,.36),cl*.42);
          float st=step(.9975,hh(floor(v.xy*260.)))*smoothstep(.12,.3,y)*(1.-cl);
          gl_FragColor=vec4(mix(day,eve+st*.7,night),1.); }`,
    }),
  )
  sky.renderOrder = -2

  /* ---- ground ---- */
  const aniso = re.capabilities.getMaxAnisotropy()
  const blank = keep(new THREE.DataTexture(new Uint8Array([160, 172, 130, 255]), 1, 1, THREE.RGBAFormat))
  blank.needsUpdate = true
  const lampPicture = document.createElement('canvas')
  lampPicture.width = small ? 1024 : 2048
  lampPicture.height = Math.round((lampPicture.width * 108) / 172)
  lamps(lampPicture, plan)
  const glow = keep(new THREE.CanvasTexture(lampPicture))
  const T = { map: { value: blank }, near: { value: blank }, box: { value: new THREE.Vector4(0, 0, 1, 1) }, mixn: { value: 0 }, lamp: { value: glow } }
  mesh(
    new THREE.PlaneGeometry(1400, 1400).rotateX(-Math.PI / 2).translate(80, 0, 52),
    shader({
      uniforms: T,
      vertexShader: 'varying vec3 vW;void main(){vW=position;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}',
      fragmentShader: `uniform sampler2D map,near,lamp;uniform vec4 box;uniform float mixn,dim;${COMMON}
        void main(){
          vec2 u=vec2((vW.x+6.)/172.,1.-(vW.z+2.)/108.);
          vec2 n=(vW.xz-box.xy)/box.zw;
          float in1=step(0.,n.x)*step(n.x,1.)*step(0.,n.y)*step(n.y,1.);
          vec2 e=min(u,1.-u); float inside=smoothstep(0.,.03,min(e.x,e.y));
          vec3 c=texture2D(map,clamp(u,.002,.998)).rgb;
          c=mix(c,texture2D(near,vec2(n.x,1.-n.y)).rgb,in1*mixn);
          // the land around: fields and trees far away
          vec2 q=vW.xz; q.x+=nn(q*.06)*7.; vec2 id=floor(q/vec2(8.,4.6)); vec2 f=abs(fract(q/vec2(8.,4.6))-.5);
          float t=hh(id); vec3 a=t<.3?vec3(.47,.57,.33):t<.62?vec3(.54,.62,.37):t<.84?vec3(.41,.52,.29):vec3(.62,.62,.42);
          a*=.93+.14*nn(vW.xz*1.7); a=mix(vec3(.30,.42,.22),a,smoothstep(.498,.47,max(f.x,f.y)+nn(vW.xz*.8)*.012));
          a=mix(a,vec3(.27,.40,.20),smoothstep(.66,.74,nn(vW.xz*.045+9.)));
          c=mix(a,c,inside);
          c=mix(vec3(dot(c,vec3(.3,.6,.1))),c,.66); c=pow(c,vec3(1.42,1.38,1.36))*vec3(1.02,1.,.92); c=mix(season(c),c,night*.5); c=mix(c,vec3(.80,.78,.64)*(.78+.5*dot(c,vec3(.33))),(1.-inside)*.55*(1.-night)); c*=mix(1.,cloud(vW.xz),.8);
          float l=texture2D(lamp,clamp(u,0.,1.)).r*inside;
          vec3 k=pow(c,vec3(2.2))*vec3(.13,.15,.25)+l*l*vec3(1.,.55,.20)*.5+l*vec3(.10,.05,.02);
          c=mix(c,pow(k,vec3(1./2.2)),night);
          c=mix(c,mix(vec3(dot(c,vec3(.3,.6,.1))),mist,.25),dim*.8);
          float s=vW.x<59.8?3.:vW.x<97.9?2.:1.;
          gl_FragColor=vec4(air(c,s),1.); }`,
    }),
  )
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
      if (tile !== s) return
      T.near.value = tiles[s]
      T.box.value.set(...TILE[s])
      T.mixn.value = 1
    }
    tile = s
    if (tiles[s]) apply()
    else load(`s${s}`, (t) => ((tiles[s] = t), apply()))
  }
  let tile = 0

  /* ---- houses, trees, special buildings, water ---- */
  const V = `attribute vec4 info;attribute vec3 real;uniform float grow,leaf;varying vec3 vN,vL,vR;varying vec4 vI;varying vec3 vW;
    void main(){ vec4 p=instanceMatrix*vec4(position,1.); vec4 o=instanceMatrix*vec4(0.,0.,0.,1.);
      float wave=clamp(grow*2.4-distance(o.xz,vec2(150.,52.))/150.-fract(o.x*7.3+o.z*3.1)*.25,0.,1.); wave=wave*wave*(3.-2.*wave);
      vL=position; vR=real; if(leaf>.5){ float j=fract(sin(dot(floor(position*7.),vec3(12.9,78.2,37.7))+info.x*40.)*43758.5); p.xyz+=(mat3(instanceMatrix)*normal)*(j-.5)*.34; } p.y*=wave; vN=normalize(mat3(instanceMatrix)*(normal/vec3(dot(instanceMatrix[0].xyz,instanceMatrix[0].xyz),dot(instanceMatrix[1].xyz,instanceMatrix[1].xyz),dot(instanceMatrix[2].xyz,instanceMatrix[2].xyz))));
      vI=info; vW=p.xyz; gl_Position=projectionMatrix*viewMatrix*p; }`
  const LIGHT = `
    vec3 lit(vec3 a,vec3 n,float k){ float s=max(0.,dot(n,${SUN}))*cloud(vW.xz);
      vec3 day=a*(s*vec3(1.,.82,.57)*1.25+(.55+.45*n.y)*vec3(.50,.62,.82)*.42*k+vec3(.12,.095,.06)*k);
      vec3 eve=a*((.6+.4*n.y)*vec3(.10,.115,.20)*k+max(0.,dot(n,normalize(vec3(-.8,.25,-.5))))*vec3(.34,.15,.08)+vec3(.30,.14,.055)*(1.-smoothstep(0.,.32,vW.y)));
      return mix(day,eve,night); }
    vec3 pick(vec3 c,float g){ if(dim<.01) return c; float on=layer>-.5&&abs(g-layer)<.5?1.:0.; return mix(c,mix(mix(vec3(dot(c,vec3(.3,.6,.1))),mist,.35),c*1.12,on),dim); }`
  const walls = shader({
    uniforms: { leaf: { value: 0 } },
    vertexShader: V,
    extensions: { derivatives: true },
    fragmentShader: `uniform float dim;varying vec3 vN,vL,vR;varying vec4 vI;${COMMON}${LIGHT}
      void main(){ vec3 n=normalize(vN); float t=fract(vI.x*7.31), h=vR.y, tower=smoothstep(.55,.7,h);
        vec3 a=t<.44?vec3(.84,.81,.75):t<.64?vec3(.80,.66,.54):t<.74?vec3(.60,.27,.20):t<.88?vec3(.74,.69,.65):t<.95?vec3(.86,.74,.68):vec3(.78,.55,.28);
        a=mix(a,mix(vec3(.62,.60,.56),vec3(.22,.33,.38),step(.45,t)),tower);
        if(vI.z>.5) a=mix(a,vec3(.78),.45); a*=mix(1.17,1.,night);
        float side=1.-step(.5,n.y);
        float across=(abs(vL.x)>.499?vL.z*vR.z:vL.x*vR.x);
        float y=vW.y/.062, fy=fwidth(y); float fl=smoothstep(.16,.3,fract(y))*(1.-smoothstep(.78,.9,fract(y)));
        float hx=across/mix(.075,.055,tower)+.5; float fx=fwidth(hx); float co=smoothstep(mix(.12,.03,tower),mix(.2,.07,tower),fract(hx))*(1.-smoothstep(mix(.8,.93,tower),mix(.88,.97,tower),fract(hx)));
        float see=(1.-smoothstep(.3,.8,max(fy,fx)))*side*(1.-vI.z*.6);
        float win=fl*co;
        // glass mirrors the sky
        vec3 v=normalize(cameraPosition-vW); float fr=pow(1.-max(0.,dot(n,v)),3.);
        vec3 glass=mix(vec3(.07,.10,.12),vec3(.45,.62,.74),.25+.6*fr+.30*tower);
        // balconies: a darker line under every floor
        a*=1.-.16*side*see*smoothstep(.86,.95,fract(y));
        // roofs: edge, garden, warm tiles
        if(side<.5){ vec2 e=(.5-abs(vL.xz))*vec2(vR.x,vR.z); float edge=smoothstep(.022,.03,min(e.x,e.y)); vec3 r=t<.2?vec3(.24,.36,.13):t<.36?vec3(.55,.30,.19):t<.6?vec3(.55,.55,.52):vec3(.68,.66,.61); a=mix(a*1.05,r,edge*(1.-vI.z*.6)); }
        float low=mix(1.,.55+.45*smoothstep(0.,.16,vW.y),side);
        vec3 c=lit(a,n,low);
        c=mix(c,mix(glass*(.55+.6*max(0.,dot(n,${SUN}))),vec3(.012,.016,.03),night),win*see*mix(.82,.9,tower));
        // far away the windows only make the walls a little darker
        c*=1.-.22*side*(1.-see)*(1.-night);
        // lights in the evening
        float room=hh(floor(vec2(hx,y))+vI.x*91.); float on=step(.62,room);
        vec3 warm=mix(vec3(1.,.46,.13),vec3(1.,.72,.40),hh(vec2(room*7.,3.)))*(.35+.9*hh(vec2(room*31.,1.)));
        c+=night*warm*(win*see*on*1.5+side*(1.-see)*.24*step(.35,hh(vec2(vI.x*37.,7.)))*hh(vec2(vI.x*53.,3.)));
        c+=night*tower*side*vec3(.9,.95,1.)*.03;
        gl_FragColor=vec4(air(show(pick(c,vI.w)),vI.y),1.); }`,
  })
  const leaves = shader({
    uniforms: { leaf: { value: 1 } },
    vertexShader: V,
    fragmentShader: `uniform float dim;varying vec3 vN,vL,vR;varying vec4 vI;${COMMON}${LIGHT}
      float h3(vec3 p){ return fract(sin(dot(p,vec3(12.9,78.2,37.7)))*43758.5); }
      float n3(vec3 p){ vec3 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); vec2 e=vec2(0,1);
        return mix(mix(mix(h3(i),h3(i+e.yxx),f.x),mix(h3(i+e.xyx),h3(i+e.yyx),f.x),f.y),mix(mix(h3(i+e.xxy),h3(i+e.yxy),f.x),mix(h3(i+e.xyy),h3(i+e.yyy),f.x),f.y),f.z); }
      void main(){ float k=n3(vL*4.+vI.x*30.)*.6+n3(vL*10.+vI.x*70.)*.4; vec3 n=normalize(vN+(k-.5)*1.1);
        vec3 a=mix(vec3(.07,.13,.07),vec3(.20,.27,.12),vI.x); float t=fract(vI.x*17.3+.21), f=.34+.62*smoothstep(.36,.62,nn(vW.xz*.16+3.)); vec3 b=t<.55?vec3(.80,.38,.42):t<.90?vec3(.87,.60,.57):vec3(.70,.17,.20); a=mix(a,b,step(fract(vI.x*41.7),f*1.0)*(1.-night*.6));
        vec3 c=lit(a,n,1.)*(.62+.85*k); gl_FragColor=vec4(air(show(pick(c,vI.w)),vI.y),1.); }`,
  })
  const plain = shader({
    side: THREE.DoubleSide,
    vertexShader: 'attribute vec3 tint;attribute vec4 info;varying vec3 vN,vC;varying vec4 vI;varying vec3 vW;void main(){vC=tint;vI=info;vec4 p=modelMatrix*vec4(position,1.);vN=normalize(mat3(modelMatrix)*normal);vW=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}',
    fragmentShader: `uniform float dim;varying vec3 vN,vC;varying vec4 vI;${COMMON}${LIGHT}
      void main(){ vec3 n=normalize(vN); vec3 c=lit(vC,n,1.); vec3 v=normalize(cameraPosition-vW); float g=pow(max(0.,dot(reflect(-v,n),${SUN})),24.)*(1.-night);
        c+=g*.25+night*vC*vI.x*1.5; gl_FragColor=vec4(air(show(pick(c,vI.w)),vI.y),1.); }`,
  })
  const all = things(plan)
  if (small) all.trees = all.trees.filter((_, i) => i % 2 === 0)
  const { boxes, trees } = meshes(THREE, all, walls, leaves, small ? 0 : 1)
  keep(boxes.geometry)
  keep(trees.geometry)
  scene.add(boxes, trees)
  mesh(specials(THREE, plan), plain)
  const big = mesh(wheel(THREE), plain)
  big.position.set(...WHEEL)
  big.rotation.y = 0.6
  const stand = new THREE.Group()
  scene.add(stand)

  mesh(
    band(THREE, plan.water, 0.008),
    shader({
      side: THREE.DoubleSide,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
      uniforms: { lamp: { value: glow } },
      vertexShader: 'varying vec3 vW;void main(){vW=position;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}',
      fragmentShader: `uniform float dim;uniform sampler2D lamp;${COMMON}
        float w(vec2 p){ return nn(p*2.+time*.25)+.5*nn(p*4.6-time*.3)+.25*nn(p*9.+time*.2); }
        void main(){ vec2 p=vW.xz*2.2; float far=1.-smoothstep(10.,55.,distance(vW,cameraPosition)); vec3 n=normalize(vec3((w(p+vec2(.06,0.))-w(p))*far*.8,1.,(w(p+vec2(0.,.06))-w(p))*far*.8));
          vec3 v=normalize(cameraPosition-vW); float f=pow(1.-max(0.,dot(n,v)),2.4);
          vec3 r=reflect(-v,n); float g=pow(max(0.,dot(r,${SUN})),90.);
          vec3 day=mix(vec3(.06,.20,.29),vec3(.72,.77,.81),clamp(f*1.05,0.,.85))*cloud(vW.xz)+g*vec3(.9,.8,.6);
          float gl=texture2D(lamp,vec2((vW.x+6.)/172.,1.-(vW.z+2.)/108.)).r; vec3 eve=mix(vec3(.07,.12,.21),vec3(.80,.50,.42),clamp(.10+f*1.1,0.,.8))+vec3(1.,.6,.25)*(gl*.5+.10*smoothstep(.62,.95,nn(p*3.+time*.5)));
          vec3 c=mix(day,eve,night); c=mix(c,mix(vec3(dot(c,vec3(.3,.6,.1))),mist,.25),dim*(layer>6.5?0.:.8));
          float s=vW.x<59.8?3.:vW.x<97.9?2.:1.;
          gl_FragColor=vec4(air(c,s),1.); }`,
    }),
  )

  /* ---- cars on the roads, boats on the lakes ---- */
  const rnd = random(31)
  const track = ([w, p]) => {
    const pts = smooth(p)
    const len = [0]
    for (let i = 1; i < pts.length; i++) len.push(len[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]))
    return { w, pts, len, all: len[len.length - 1] }
  }
  const along = (t, d) => {
    let i = 1
    while (i < t.len.length - 1 && t.len[i] < d) i++
    const [ax, ay] = t.pts[i - 1]
    const [bx, by] = t.pts[i]
    const k = (d - t.len[i - 1]) / (t.len[i] - t.len[i - 1] || 1)
    const l = Math.hypot(bx - ax, by - ay) || 1
    return [ax + (bx - ax) * k, ay + (by - ay) * k, (bx - ax) / l, (by - ay) / l]
  }
  const avenues = plan.roads.filter(([w]) => w >= 0.36).map(track)
  const highway = track(plan.highway)
  const lake = plan.water.map(track).filter((t) => t.all > 7)
  const movers = []
  const ride = (t, n, speed, lanes, kind) => {
    for (let i = 0; i < n; i++) {
      const back = i % 2 ? -1 : 1
      const lane = lanes[Math.floor(rnd() * lanes.length)]
      movers.push({ t, d: rnd() * t.all, v: speed * (0.75 + rnd() * 0.5) * back, o: back * t.w * lane, kind, c: rnd() })
    }
  }
  ride(highway, small ? 40 : 90, 3.4, [0.42, 0.62, 0.8], 0)
  for (const t of avenues) ride(t, Math.round(t.all / (small ? 9 : 4.5)), 1.5, [0.42], 0)
  for (const t of lake) ride(t, 1, 0.35, [0.25], 1)
  const carShape = new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0)
  const cars = new THREE.InstancedMesh(
    keep(carShape),
    shader({
      vertexShader: 'attribute vec4 paint;varying vec3 vN,vC,vL;varying float vK;varying vec3 vW;void main(){vC=paint.rgb;vK=paint.a;vL=position;vec4 p=instanceMatrix*vec4(position,1.);vN=normalize(mat3(instanceMatrix)*normal);vW=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}',
      fragmentShader: `uniform float dim;varying vec3 vN,vC,vL;varying float vK;${COMMON}${LIGHT}
        void main(){ vec3 c=lit(vC,normalize(vN),1.); if(vK<.5){ float g=step(.45,vL.y)*step(vL.y,.92); c=mix(c,vec3(.03,.04,.05),g*.75);
            float ends=step(.49,abs(vL.x)); c+=night*ends*(vL.x>0.?vec3(1.6,1.45,1.1):vec3(1.3,.08,.04)); }
          float s=vW.x<59.8?3.:vW.x<97.9?2.:1.; gl_FragColor=vec4(air(show(c),s),1.); }`,
    }),
    movers.length,
  )
  cars.frustumCulled = false
  const paint = new Float32Array(movers.length * 4)
  const PAINT = [[0.82, 0.82, 0.8], [0.12, 0.13, 0.15], [0.6, 0.05, 0.07], [0.45, 0.47, 0.5], [0.08, 0.2, 0.42], [0.72, 0.5, 0.08]]
  movers.forEach((m, i) => paint.set(m.kind ? [0.86, 0.84, 0.8, 1] : [...PAINT[Math.floor(m.c * PAINT.length)], 0], i * 4))
  carShape.setAttribute('paint', new THREE.InstancedBufferAttribute(paint, 4))
  scene.add(cars)
  const M = new THREE.Matrix4()
  const Q = new THREE.Quaternion()
  const UP = new THREE.Vector3(0, 1, 0)
  const P = new THREE.Vector3()
  const S = new THREE.Vector3()
  const glowAt = new Float32Array(movers.length * 3)
  const drive = (dt) => {
    movers.forEach((m, i) => {
      m.d = (m.d + m.v * dt + m.t.all) % m.t.all
      const [x, y, dx, dy] = along(m.t, m.d)
      const f = m.v < 0 ? -1 : 1
      const truck = !m.kind && m.c > 0.86
      P.set(x - dy * m.o, m.kind ? 0.012 : 0.01, y + dx * m.o)
      S.set(m.kind ? 0.3 : truck ? 0.26 : 0.15, m.kind ? 0.06 : truck ? 0.095 : 0.055, m.kind ? 0.11 : 0.07)
      cars.setMatrixAt(i, M.compose(P, Q.setFromAxisAngle(UP, -Math.atan2(dy * f, dx * f)), S))
      glowAt.set(m.kind ? [0, -9, 0] : [P.x + dx * f * 0.16, 0.05, P.z + dy * f * 0.16], i * 3)
    })
    cars.instanceMatrix.needsUpdate = true
    beams.geometry.getAttribute('position').needsUpdate = true
  }
  /* round lights in the evening: car lights and street lamps */
  const dots = (places, colour, size) => {
    const g = keep(new THREE.BufferGeometry())
    g.setAttribute('position', new THREE.BufferAttribute(places, 3))
    const o = new THREE.Points(
      g,
      shader({
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        uniforms: { px: PX },
        vertexShader: `uniform float px,night;varying float f;void main(){vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;gl_PointSize=min(${size}*px/-p.z,46.);f=night*(1.-smoothstep(60.,190.,-p.z)*.75);}`,
        fragmentShader: `varying float f;void main(){float d=length(gl_PointCoord-.5)*2.;float a=max(0.,1.-d);gl_FragColor=vec4(vec3(${colour})*(a*a*.75+smoothstep(.75,1.,a)*.8)*f,1.);}`,
      }),
    )
    o.frustumCulled = false
    scene.add(o)
    return o
  }
  const PX = { value: 900 }
  const beams = dots(glowAt, '1.,.88,.62', '.34')
  const lampAt = []
  for (const t of [...avenues, highway])
    for (let d = 0.4, i = 0; d < t.all; d += small ? 1.7 : 0.95, i++) {
      const [x, y, dx, dy] = along(t, d)
      const o = (i % 2 ? -1 : 1) * (t.w + 0.05)
      lampAt.push(x - dy * o, 0.16, y + dx * o)
    }
  for (const t of lake)
    for (let d = 0.4, i = 0; d < t.all; d += 1.1, i++) {
      const [x, y, dx, dy] = along(t, d)
      const o = (i % 2 ? -1 : 1) * (t.w + 0.14)
      lampAt.push(x - dy * o, 0.1, y + dx * o)
    }
  const lampDots = dots(new Float32Array(lampAt), '1.,.66,.30', '.52')

  /* ---- the plot the visitor points at ---- */
  const frame = (colour, alpha) => {
    const g = new THREE.Group()
    const m = keep(new THREE.MeshBasicMaterial({ color: colour, transparent: true, opacity: alpha, depthWrite: false }))
    const l = keep(new THREE.MeshBasicMaterial({ color: colour }))
    const unit = keep(new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0))
    const parts = Array.from({ length: 5 }, (_, i) => new THREE.Mesh(unit, i ? l : m))
    const beam = new THREE.Mesh(unit, keep(new THREE.MeshBasicMaterial({ color: colour, transparent: true, opacity: 0.5 })))
    g.add(...parts, beam)
    g.visible = false
    scene.add(g)
    return {
      g,
      set(p, high) {
        g.visible = !!p
        if (!p) return
        g.position.set(p.x, 0.012, p.y)
        g.rotation.y = -p.angle
        const [w, d] = [p.front, p.depth]
        const e = 0.035
        parts[0].scale.set(w, high ? 0.34 : 0.04, d)
        ;[[0, d / 2, w + e, e], [0, -d / 2, w + e, e], [w / 2, 0, e, d], [-w / 2, 0, e, d]].forEach(([x, z, a, c], i) => {
          parts[i + 1].position.set(x, 0, z)
          parts[i + 1].scale.set(a, high ? 0.05 : 0.03, c)
        })
        beam.visible = high
        beam.scale.set(0.02, 1.15, 0.02)
      },
    }
  }
  const chosen = frame(0xe11d2a, 0.42)
  const over = frame(0xffffff, 0.45)
  const ray = new THREE.Raycaster()
  const flat = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0)
  const under = (x, y) => {
    ray.setFromCamera({ x: (x / size[0]) * 2 - 1, y: 1 - (y / size[1]) * 2 }, cam)
    return ray.ray.intersectPlane(flat, P) ? [P.x, P.z] : null
  }

  /* ---- coloured areas of a filter ---- */
  const areas = {}
  const area = (name) => {
    if (areas[name]) return areas[name]
    const g = new THREE.Group()
    const m = keep(new THREE.MeshBasicMaterial({ color: LAYERS[name], transparent: true, opacity: 0, depthWrite: false }))
    const unit = keep(new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0))
    const G = { 1: [1], 2: [8], 3: [12], 4: [9, 14, 15], 5: [7], 6: [13] }[name] || []
    for (const [x, y, w, h, a, k] of plan.strips)
      if (G.includes(k)) {
        const o = new THREE.Mesh(unit, m)
        o.position.set(x, 0.01, y)
        o.rotation.y = -a
        o.scale.set(w, 0.55, h)
        g.add(o)
      }
    if (name === 'water') g.add(new THREE.Mesh(keep(band(THREE, plan.water, 0.03)), m))
    m.side = THREE.DoubleSide
    g.userData.m = m
    scene.add(g)
    return (areas[name] = g)
  }

  /* ---- camera ---- */
  let gone = false
  let ready = false
  let start = 0
  let goalNow = null // a place the visitor opened: { at, far, turn, up, shift }
  let view = 'all'
  let sector = 0 // the sector that stays in colour, 0 = all
  let dark = 0
  let filter = null
  let shape = 'wide'
  let size = [1, 1]
  let seen = true
  let raf = 0
  let last = 0
  let turned = 0 // by dragging
  let lifted = 0
  const mouse = [0, 0]
  let zoomed = 1
  const now = { zoom: 1, x: 0, z: 0, far: 0, turn: 0, up: 0, sx: 0, sy: 0, m0: 0, m1: 0, drag: 0, lift: 0 }
  let from = null
  let t0 = 0
  let long = 1900
  const goal = () => {
    // the page of a sector starts at its own place (home)
    const base = view === 'all' && home ? { ...VIEWS[shape].all, ...home } : VIEWS[shape][view]
    const v = goalNow ? { ...base, ...goalNow } : base
    const k = shape === 'wide' ? Math.max(1, 1.62 / (size[0] / size[1])) : 1
    return { x: v.at[0], z: v.at[1], far: v.far * k, turn: v.turn, up: v.up, sx: v.shift[0], sy: v.shift[1] }
  }
  const put = (o) => Object.assign(now, o)
  const place = () => {
    const a = now.turn + now.drag + now.m0 * 0.035 + (still ? 0 : Math.sin(U.time.value * 0.07) * 0.035)
    const e = Math.max(0.1, Math.min(1.25, now.up + now.lift + now.m1 * 0.018))
    const far = now.far * now.zoom
    cam.position.set(now.x + Math.sin(a) * Math.cos(e) * far, Math.sin(e) * far, now.z + Math.cos(a) * Math.cos(e) * far)
    cam.lookAt(now.x, 0, now.z)
    // move the picture beside the words
    cam.setViewOffset(size[0], size[1], -now.sx * size[0], -now.sy * size[1], size[0], size[1])
    U.haze.value.set(now.far * 1.1 + 14, now.far * 4 + 150)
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
      const t = Math.min(1, (time - t0) / long)
      const e = t < 0.5 ? 8 * t ** 4 : 1 - (-2 * t + 2) ** 4 / 2
      const to = goal()
      for (const k in to) now[k] = from[k] + (to[k] - from[k]) * e
      now.far += Math.sin(Math.PI * e) * Math.hypot(from.x - to.x, from.z - to.z) * 0.24
      if (t >= 1) from = null
      busy = true
    }
    const near = (o, k, to, v, end = 0.0005) => {
      o[k] += (to - o[k]) * Math.min(1, dt * v)
      if (Math.abs(to - o[k]) > end) busy = true
      else o[k] = to
    }
    near(now, 'drag', turned, 6)
    near(now, 'lift', lifted, 6)
    near(now, 'zoom', zoomed, 5)
    near(now, 'm0', mouse[0], 2.5)
    near(now, 'm1', mouse[1], 2.5)
    near(U.night, 'value', dark, still ? 99 : 1.6, 0.002)
    near(U.dim, 'value', filter ? 1 : 0, 4, 0.002)
    ;['x', 'y', 'z'].forEach((k, i) => near(U.focus.value, k, !sector || sector === i + 1 ? 1 : 0.28, 4, 0.002))
    const n = U.night.value
    U.mist.value.set(...HAZE_DAY.map((d, i) => d + (HAZE_EVE[i] - d) * n))
    beams.visible = lampDots.visible = n > 0.01
    for (const k in areas) {
      const m = areas[k].userData.m
      near(m, 'opacity', k === filter ? 0.52 + 0.12 * Math.sin(time * 0.004) : 0, 5, 0.01)
      areas[k].visible = m.opacity > 0.01
    }
    if (ready && U.grow.value < 1) {
      U.grow.value = Math.min(1, (time - start) / 3200)
      busy = true
    }
    if (!still || !U.time.value) {
      U.time.value += Math.max(dt, 0.0001)
      drive(dt)
      big.rotation.z += dt * 0.16
    }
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
    const ratio = Math.min(window.devicePixelRatio || 1, small ? 1.6 : 2)
    re.setPixelRatio(ratio)
    re.setSize(w, h, false)
    PX.value = h * ratio * 1.87
    cam.aspect = w / h
    cam.updateProjectionMatrix()
    if (!from) put(goal())
    wake()
  }
  const fly = (ms) => {
    turned = lifted = 0
    zoomed = 1
    from = { ...now, turn: now.turn + now.drag, up: now.up + now.lift }
    now.drag = now.lift = 0
    t0 = performance.now()
    long = ms
    if (still) {
      from = null
      put(goal())
    }
    wake()
  }
  resize()
  return {
    resize,
    /** 'all', 1, 2, 3 or 'free' */
    go(v) {
      if (v === view && !goalNow) return
      view = v
      goalNow = null
      sector = typeof v === 'number' ? v : 0
      sharper(sector)
      fly(1900)
    },
    /** close to one place of the model, or null = back to the view */
    look(p) {
      const wide = shape === 'wide'
      sector = 0
      goalNow = p && { at: [p.x, p.z], far: (p.far || 15) * (wide ? 1 : 1.3), turn: p.turn ?? 0.5, up: p.up ?? 0.4, shift: p.shift || (wide ? [0.16, 0.06] : [0, -0.12]) }
      if (p) sharper(p.x < 59.8 ? 3 : p.x < 97.9 ? 2 : 1)
      fly(1500)
    },
    evening(on) {
      dark = on ? 1 : 0
      wake()
    },
    /** colour one kind of place: '1' … '6', 'water' or null */
    show(name) {
      filter = name
      if (name) area(name)
      U.layer.value = name === 'water' ? 7 : name ? +name : U.layer.value
      wake()
    },
    /** the plot at a point of the canvas */
    plot(x, y) {
      const p = under(x, y)
      return p && plotAt(plan, p[0], p[1])
    },
    hover(p) {
      over.set(p, false)
      wake()
    },
    choose(p) {
      chosen.set(p, true)
      over.set(null)
      wake()
    },
    drag(dx, dy) {
      turned = Math.max(-1.1, Math.min(1.1, turned + dx))
      lifted = Math.max(-0.25, Math.min(0.5, lifted + dy))
      wake()
    },
    zoom(k) {
      zoomed = Math.max(0.35, Math.min(1.7, zoomed * k))
      wake()
    },
    pointer(x, y) {
      mouse[0] = x
      mouse[1] = y
      wake()
    },
    awake(v) {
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
