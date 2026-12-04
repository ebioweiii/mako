import { chromium } from 'playwright-core';
import sharp from 'sharp';
import { readdir } from 'node:fs/promises';

const originals = new Map();
for (const file of await readdir('src/assets/mako')) {
  if (!/\.(png|jpe?g)$/.test(file)) continue;
  originals.set(file.replace(/\.[^.]+$/, ''), await sharp('src/assets/mako/' + file).metadata());
}
const browser = await chromium.launch(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : { channel: 'chrome' });
const base = process.env.TEST_BASE_URL ?? 'http://localhost:4330';
let failures = 0;
const cache = new Map();
try {
  for (const width of [390, 1440]) {
    const page = await browser.newPage({ viewport: { width, height: 900 }, deviceScaleFactor: 2, reducedMotion: 'reduce' });
    for (const route of ['/', '/shop/mako-daily-5g']) {
      await page.goto(base + route, { waitUntil: 'networkidle' });
      const photos = page.locator('.zoom-card img, .benefit > .zoom-card__media img, .winning__img, .athlete__img, .pcamp__img, .faqs__media img, .gallery__slide.is-active img');
      for (const photo of await photos.all()) {
        if (await photo.evaluate(image => !!image.closest('[aria-hidden="true"]'))) continue;
        await photo.scrollIntoViewIfNeeded();
        await photo.evaluate(async image => { await image.decode(); });
        // Allow a responsive source to settle after scrolling/lazy loading.
        await page.waitForTimeout(80);
        const image = await photo.evaluate(image => {
          const box = image.getBoundingClientRect();
          return { src: image.currentSrc, width: box.width, height: box.height,
            fit: getComputedStyle(image).objectFit,
            zoom: !!image.closest('.zoom-card'), sizes: image.sizes, srcset: image.srcset };
        });
        const name = [...originals.keys()].find(name => image.src.includes('/' + name + '.'));
        if (!name) throw new Error('Unregistered photo: ' + image.src);
        const source = originals.get(name);
        if (!cache.has(image.src)) {
          const response = await page.request.get(image.src);
          cache.set(image.src, await sharp(await response.body()).metadata());
        }
        const encoded = cache.get(image.src);
        const rasterWidth = image.fit === 'cover'
          ? Math.max(image.width, image.height * source.width / source.height)
          : Math.min(image.width, image.height * source.width / source.height);
        const needed = Math.min(source.width, rasterWidth * 2 * (image.zoom ? 1.06 : 1));
        const candidates = [...image.srcset.matchAll(/ (\d+)w/g)].map(match => Number(match[1]));
        const pass = encoded.width >= needed * 0.95 && Math.max(...candidates) <= source.width;
        if (!pass) failures++;
        console.log(`${pass ? 'PASS' : 'FAIL'} ${width} ${name}: selected ${encoded.width}px, need ${Math.ceil(needed)}px (source ${source.width}px)`);
      }
    }
    await page.close();
  }
} finally { await browser.close(); }
if (failures) process.exitCode = 1;
