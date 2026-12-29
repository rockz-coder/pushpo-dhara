/* eslint-disable @typescript-eslint/no-require-imports */
/*
 * Paints the ground pictures of the city model (plan colours x soft real light) into public/city/.
 * Only needed after a change in src/components/homeCity/model (plan.json or world.js).
 *   node scripts/city-model/bake.cjs [all|s1|s2|s3|small]      needs Google Chrome + playwright + sharp
 */
const http = require('http'), fs = require('fs'), path = require('path')
const root = path.resolve(__dirname, '../..')
const need = (m) => { for (const p of [root, 'D:/goldeneye-website', 'D:/The Bay Icon']) try { return require('module').createRequire(p + '/package.json')(m) } catch {} throw new Error(m) }
const { chromium } = need('playwright'), sharp = need('sharp')
const SUN = [0.83, 0.48, 0.24]
const TILES = { all: { x0: -6, y0: -2, w: 172, h: 108, px: 4096 }, s1: { x0: 96, y0: 16, w: 62, h: 67, px: 4096 }, s2: { x0: 58, y0: 16, w: 42, h: 71, px: 3000 }, s3: { x0: 0, y0: 17, w: 62, h: 64, px: 4096 } }
const TYPE = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json' }
;(async () => {
  const srv = http.createServer((q, s) => { const f = path.join(root, decodeURIComponent(q.url.split('?')[0])); if (!f.startsWith(root) || !fs.existsSync(f)) return s.writeHead(404).end(); s.writeHead(200, { 'content-type': TYPE[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(s) }).listen(0)
  await new Promise((r) => srv.once('listening', r))
  const b = await chromium.launch({ channel: 'chrome', args: ['--use-angle=d3d11', '--ignore-gpu-blocklist'] })
  const p = await b.newPage(); p.on('console', (m) => console.log(m.text())); p.on('pageerror', (e) => console.log('ERR', e.message))
  await p.goto(`http://localhost:${srv.address().port}/scripts/city-model/bake.html`); await p.waitForFunction('window.ready', null, { timeout: 30000 })
  console.log('houses, trees', await p.evaluate('window.count'))
  fs.mkdirSync(path.join(root, 'public/city'), { recursive: true })
  for (const n of process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(TILES)) {
    const t = Date.now(); const buf = Buffer.from(await p.evaluate((o) => window.bake(o), { ...TILES[n], sun: SUN }), 'base64')
    const out = (f, w, q) => sharp(buf).resize(w).webp({ quality: q }).toFile(path.join(root, 'public/city', f))
    const i = await out(`ground-${n}.webp`, TILES[n].px, 80); if (n === 'all') await out('ground-small.webp', 2048, 78)
    console.log(n, i.width, i.height, Math.round(i.size / 1024) + ' KB', Math.round((Date.now() - t) / 1000) + ' s')
  }
  await b.close(); srv.close()
})()
