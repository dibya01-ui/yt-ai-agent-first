// Renders each <section> of a slide file to 1080x1350 JPEGs.
// node creative/render-theme.js <file.html> <out-dir> [theme]
const { chromium } = require('playwright');
const path = require('path');
const [, , file, out, theme = ''] = process.argv;
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1080, height: 1350 } });
  await p.goto('file://' + path.resolve(file) + (theme ? '?theme=' + theme : ''), { waitUntil: 'networkidle' });
  await p.evaluate(() => document.fonts.ready);
  const s = await p.$$('section');
  for (let i = 0; i < s.length; i++) {
    const over = await s[i].evaluate(e => e.scrollHeight - e.clientHeight);
    if (over > 0) console.log(theme, 'slide', i + 1, 'overflows by', over);
    await s[i].screenshot({ path: path.join(out, `${theme}-${i + 1}.jpg`), type: 'jpeg', quality: 92 });
  }
  const n = await p.evaluate(() => [...document.fonts].filter(f => f.status === 'loaded').length);
  console.log(theme, 'fonts loaded:', n);
  await b.close();
})();
