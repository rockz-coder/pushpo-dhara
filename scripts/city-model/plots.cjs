/* eslint-disable @typescript-eslint/no-require-imports */
/*
 * Makes the six plot pictures of the plot chooser: public/city/plot-3.webp … plot-20.webp and plots.json (places of the measures).
 *   node scripts/city-model/plots.cjs [sizes…]      needs Google Chrome + playwright + sharp
 */
const http = require('http'), fs = require('fs'), path = require('path')
const root = path.resolve(__dirname, '../..')
const need = (m) => { for (const p of [root, 'D:/goldeneye-website', 'D:/The Bay Icon']) try { return require('module').createRequire(p + '/package.json')(m) } catch {} throw new Error(m) }
const { chromium } = need('playwright'), sharp = need('sharp')
const PLOT = { 3: [36, 60], 4: [40, 72], 5: [50, 72], 6: [60, 72], 10: [72, 100], 20: [144, 100] }
const TYPE = { '.html': 'text/html', '.js': 'text/javascript' }
;(async () => {
  const srv = http.createServer((q, s) => { const f = path.join(root, decodeURIComponent(q.url.split('?')[0])); if (!f.startsWith(root) || !fs.existsSync(f)) return s.writeHead(404).end(); s.writeHead(200, { 'content-type': TYPE[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(s) }).listen(0)
  await new Promise((r) => srv.once('listening', r))
  const b = await chromium.launch({ channel: 'chrome', args: ['--use-angle=d3d11', '--ignore-gpu-blocklist'] })
  const p = await b.newPage(); p.on('console', (m) => /404/.test(m.text()) || console.log(m.text().slice(0, 500))); p.on('pageerror', (e) => console.log('ERR', e.message))
  await p.goto(`http://localhost:${srv.address().port}/scripts/city-model/plots.html`); await p.waitForFunction('window.ready', null, { timeout: 30000 })
  const json = path.join(root, 'src/components/homeCity/model/plots.json'); const all = fs.existsSync(json) ? JSON.parse(fs.readFileSync(json)) : {}
  for (const k of process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(PLOT)) {
    const t = Date.now(); const { url, marks } = await p.evaluate((o) => window.shot(o), { W: PLOT[k][0], D: PLOT[k][1], k: +k, w: 1800, h: 1240, bg: '#eef0ea' })
    const i = await sharp(Buffer.from(url.split(',')[1], 'base64')).webp({ quality: 88, smartSubsample: true }).toFile(path.join(root, `public/city/plot-${k}.webp`)); all[k] = marks
    console.log(k, Math.round(i.size / 1024) + ' KB', Math.round((Date.now() - t) / 1000) + ' s')
  }
  fs.writeFileSync(json, JSON.stringify(all)); await b.close(); srv.close()
})()
