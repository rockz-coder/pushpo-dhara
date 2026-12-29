/* eslint-disable @typescript-eslint/no-require-imports */
/*
 * Takes the pictures of "Explore the projects" from the city model: public/city/place-<id>-day|eve.webp
 *   node scripts/city-model/pictures.cjs [ids…]      needs Google Chrome + playwright + sharp
 */
const http = require('http'), fs = require('fs'), path = require('path')
const root = path.resolve(__dirname, '../..')
const need = (m) => { for (const p of [root, 'D:/goldeneye-website', 'D:/The Bay Icon']) try { return require('module').createRequire(p + '/package.json')(m) } catch {} throw new Error(m) }
const { chromium } = need('playwright'), sharp = need('sharp')
const TYPE = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.webp': 'image/webp' }
const places = require(path.join(root, 'src/components/homeCity/model/places.json')).filter((p) => p.picture)
const only = process.argv.slice(2)
;(async () => {
  const srv = http.createServer((q, s) => { const f = path.join(root, decodeURIComponent(q.url.split('?')[0])); if (!f.startsWith(root) || !fs.existsSync(f)) return s.writeHead(404).end(); s.writeHead(200, { 'content-type': TYPE[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(s) }).listen(0)
  await new Promise((r) => srv.once('listening', r))
  const b = await chromium.launch({ channel: 'chrome', args: ['--use-angle=d3d11', '--ignore-gpu-blocklist'] })
  const p = await b.newPage({ viewport: { width: 1600, height: 1000 }, deviceScaleFactor: 1.5 }); p.on('pageerror', (e) => console.log('ERR', e.message))
  await p.goto(`http://localhost:${srv.address().port}/scripts/city-model/look.html`); await p.waitForFunction('window.city'); await p.waitForTimeout(1500)
  for (const o of places.filter((x) => !only.length || only.includes(x.id)))
    for (const light of ['day', 'eve']) {
      await p.evaluate(([o, e]) => { city.evening(e); city.look({ ...o, shift: [0, 0.02] }) }, [o, light === 'eve']); await p.waitForTimeout(light === 'day' ? 1300 : 500)
      const shot = await p.screenshot()
      await sharp(shot).resize(360).webp({ quality: 74 }).toFile(path.join(root, `public/city/thumb-${o.id}-${light}.webp`))
      const i = await sharp(shot).resize(1600).webp({ quality: 78 }).toFile(path.join(root, `public/city/place-${o.id}-${light}.webp`))
      console.log(o.id, light, Math.round(i.size / 1024) + ' KB')
    }
  await b.close(); srv.close()
})()
