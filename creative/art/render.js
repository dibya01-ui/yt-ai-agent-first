// Renders the 3D cups to creative/art/*.jpg
// node creative/art/render.js <folder that contains node_modules/three>
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const lib = path.resolve(process.argv[2]);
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
  await Promise.all(['good', 'bad'].map(async c => {
    const p = await b.newPage({ viewport: { width: 1000, height: 1014 } });
    p.on('pageerror', e => console.log(c, e.message));
    await p.goto(`http://localhost:${srv.address().port}/cups.html?cup=${c}`);
    await p.waitForFunction(() => document.title === 'done', null, { timeout: 45000 });
    await p.locator('canvas').screenshot({ path: path.join(__dirname, c + '.jpg'), type: 'jpeg', quality: 92 });
    console.log(c, 'rendered');
  })).catch(e => console.log(e.message));
  await b.close(); srv.close();
});
