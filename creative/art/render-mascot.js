// Renders the mascot poses to transparent PNGs: node render-mascot.js <folder with node_modules/three> [pose ...]
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const lib = path.resolve(process.argv[2]);
const poses = process.argv.length > 3 ? process.argv.slice(3) : ['sky', 'chalk', 'film'];
const type = { '.js': 'text/javascript', '.html': 'text/html' };
const srv = http.createServer((q, s) => {
  const u = decodeURIComponent(q.url.split('?')[0]);
  const base = u.startsWith('/node_modules/three/') ? lib : __dirname;
  const f = path.join(base, path.normalize(u));
  if (!f.startsWith(base) || !fs.existsSync(f)) { s.writeHead(404); return s.end(); }
  s.writeHead(200, { 'content-type': type[path.extname(f)] || 'application/octet-stream' });
  fs.createReadStream(f).pipe(s);
}).listen(0, async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  await Promise.all(poses.map(async c => {
    const p = await b.newPage({ viewport: { width: 1080, height: 1350 } });
    p.on('pageerror', e => console.log(c, e.message));
    await p.goto(`http://localhost:${srv.address().port}/mascot.html?pose=${c}`);
    await p.waitForFunction(() => document.title === 'done', null, { timeout: 45000 });
    const d = await p.evaluate(() => document.querySelector('canvas').toDataURL('image/png'));
    fs.writeFileSync(path.join(__dirname, `mascot-${c}.png`), Buffer.from(d.split(',')[1], 'base64'));
    console.log(c, 'rendered');
  })).catch(e => console.log(e.message));
  await b.close(); srv.close();
});
