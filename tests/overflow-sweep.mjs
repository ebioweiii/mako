import { chromium } from 'playwright-core';
const base = 'http://localhost:4330';
const widths = [360, 390, 768, 1024, 1280, 1440, 1920, 2560, 3440];
const pages = ['/', '/why-mako', '/science', '/blog', '/blog/routine-reset', '/blog/matcha-meets-muscle', '/blog/5g-explained', '/blog/daily-ritual', '/shop', '/shop/mako-daily-5g', '/shop/strawberry-matcha', '/shop/steel-shaker', '/cart', '/checkout'];
let failures = 0;
const b = await chromium.launch(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : { channel: 'chrome' });
for (const w of widths) {
  const p = await b.newPage({ viewport: { width: w, height: w > 2000 ? 1440 : w < 800 ? 844 : 900 } });
  for (const path of pages) {
    await p.goto(base + path, { waitUntil: 'networkidle' });
    const r = await p.evaluate(() => {
      const doc = document.documentElement;
      const over = doc.scrollWidth - doc.clientWidth;
      const offenders = [];
      if (over > 0) for (const el of document.querySelectorAll('body *')) { const rc = el.getBoundingClientRect(); if (rc.right > doc.clientWidth + 1 && rc.width > 0) { let a = el, clipped = false; while ((a = a.parentElement)) { const o = getComputedStyle(a).overflowX; if (o !== 'visible') { clipped = true; break; } } if (!clipped) offenders.push(el.tagName + '.' + el.className.toString().slice(0, 40) + ' ' + Math.round(rc.right)); } }
      return { over, offenders: offenders.slice(0, 5) };
    });
    console.log(w, path, r.over, r.offenders.join(' | '));
    if (r.over > 0) failures++;
  }
  await p.close();
}
await b.close();
if (failures) {
  console.error(`\n${failures} page/width combination(s) overflow horizontally`);
  process.exitCode = 1;
}
