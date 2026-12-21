import { chromium } from 'playwright-core';
const base = 'http://localhost:4330';
const out = process.argv[2] ?? 'docs/screenshots';
const results = [];
const ok = (name, cond, extra = '') => results.push(`${cond ? 'PASS' : 'FAIL'}  ${name}${extra ? '  — ' + extra : ''}`);
const b = await chromium.launch(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : { channel: 'chrome' });

// Unrelated interaction checks model a returning visitor so the welcome offer cannot interrupt them.
const context = async (options = {}) => {
  const ctx = await b.newContext(options);
  await ctx.addInitScript(() => { try { localStorage.setItem('mako-offer-seen-v1', '1'); } catch {} });
  return ctx;
};

const fillDelivery = async p => {
  for (const [name,value] of Object.entries({email:'alex@example.test',name:'Alex Example',street:'12 Example Road',apartment:'Flat 2',city:'Lagos',region:'Lagos',postalCode:'100001',country:'Nigeria',phone:'+234 800 000 0000'})) { if(name==='country')await p.selectOption(`[data-delivery] [name="${name}"]`,{label:value});else await p.fill(`[data-delivery] [name="${name}"]`,value); }
};

// ---------- Demo commerce flow ----------
{
  const ctx = await context({ viewport: { width: 1440, height: 900 } });
  const p = await ctx.newPage();
  const errors = []; p.on('pageerror', (e) => errors.push(e.message));
  await p.goto(base + '/shop/mako-daily-5g', { waitUntil: 'networkidle' });
  ok('90-day selected by default', await p.isChecked('input[value="daily-5g-90"]'));
  if(await p.locator('[data-cart-drawer]').isVisible())await p.locator('[data-drawer-close]').click();
  await p.click('.purchase__add');
  ok('subscription add opens bag',await p.locator('[data-cart-drawer]').isVisible());
  ok('add confirmation shown', (await p.textContent('[data-purchase-status]')).includes('90-day supply'));
  ok('bag count = 1', (await p.textContent('[data-bag-count]')) === '1');
  ok('My cart illustration fills with item count',await p.locator('[data-bag-link]').evaluate(e=>Math.abs(Number(e.style.getPropertyValue('--cart-fill'))-1/6)<.001 && e.getAttribute('aria-label')==='My cart, 1 item'));
  if(await p.locator('[data-cart-drawer]').isVisible())await p.locator('[data-drawer-close]').click();
  await p.click('.purchase__add');
  ok('same supply increments qty', (await p.textContent('[data-purchase-status]')).includes('×2'));
  await p.goto(base + '/cart', { waitUntil: 'networkidle' });
  ok('bag state filled', (await p.getAttribute('[data-bag]', 'data-state')) === 'filled');
  ok('bag line image loaded', await p.$eval('.line__thumb img', (i) => i.complete && i.naturalWidth > 0));
  ok('supply label derived (90-day)', (await p.textContent('.line__supply')) === '90-day supply');
  ok('qty 2', (await p.inputValue('[data-qty]')) === '2');
  ok('subtotal $534', (await p.textContent('[data-subtotal]')) === '$534');
  await p.click('[data-dec]');
  ok('decrement → $267', (await p.textContent('[data-subtotal]')) === '$267');
  await p.fill('[data-qty]', '150'); await p.press('[data-qty]', 'Tab');
  ok('qty clamps to 99', (await p.inputValue('[data-qty]')) === '99');
  await p.fill('[data-qty]', '1'); await p.press('[data-qty]', 'Tab');
  await p.screenshot({ path: out + '/flow-cart.jpg', type: 'jpeg', quality: 60 });
  await p.click('text=Continue to checkout');
  await p.waitForLoadState('networkidle');
  ok('checkout shows item', (await p.getAttribute('[data-checkout]', 'data-state')) === 'ready' && (await p.textContent('[data-subtotal]')) === '$267');
  ok('checkout image loaded', await p.$eval('.cline__thumb img', (i) => i.complete && i.naturalWidth > 0));
  ok('no demo wording at checkout', !/demo/i.test(await p.innerText('main')));
  await p.click('[data-shipping]');
  if(await p.locator('[data-place]').isVisible())await p.click('[data-place]');
  ok('checkout rejects an empty delivery address without clearing bag', await p.getAttribute('[data-checkout]','data-state') === 'ready' && await p.evaluate(()=>localStorage.getItem('mako-demo-cart-v1') !== null));
  await fillDelivery(p);
  await p.selectOption('[data-delivery] [name="country"]','');
  await p.click('[data-shipping]');
  ok('country dropdown requires a selection',!await p.locator('[data-shipping-review]').isVisible() && await p.locator('[data-delivery] select[name="country"] option').count()===250);
  await p.selectOption('[data-delivery] [name="country"]',{label:'Nigeria'});
  await p.fill('[data-delivery] [name="street"]','   ');
  await p.click('[data-shipping]');
  if(await p.locator('[data-place]').isVisible())await p.click('[data-place]');
  ok('checkout rejects a whitespace-only street', await p.getAttribute('[data-checkout]','data-state') === 'ready');
  await fillDelivery(p);
  await p.fill('[data-delivery] [name="apartment"]','<b>Flat 2</b>');
  await p.screenshot({path:out+'/checkout-address.jpg',type:'jpeg',quality:75});
  await p.click('[data-shipping]');
  if(await p.locator('[data-place]').isVisible())await p.click('[data-place]');
  await p.waitForTimeout(600);
  ok('first-order congratulations', (await p.textContent('[data-done-title]')).includes('Congratulations'));
  await p.locator('[data-confetti]').waitFor({state:'attached'});
  ok('confetti canvas present', (await p.$$('[data-confetti]')).length === 1);
  ok('toast visible', await p.isVisible('[data-toast]'));
  await p.screenshot({ path: out + '/flow-celebrate.jpg', type: 'jpeg', quality: 60 });
  ok('confirmation includes delivery address as plain text', (await p.textContent('[data-delivery-summary]')).includes('12 Example Road') && (await p.textContent('[data-delivery-summary]')).includes('Nigeria') && await p.locator('[data-delivery-summary] b').count() === 0);
  ok('delivery address is not persisted', !(await p.evaluate(()=>JSON.stringify({...localStorage,...sessionStorage}))).includes('12 Example Road'));
  ok('bag cleared', (await p.evaluate(() => localStorage.getItem('mako-demo-cart-v1'))) === null);
  ok('first-order flag set', (await p.evaluate(() => localStorage.getItem('mako-first-demo-order-complete'))) === '1');
  await p.waitForTimeout(4600);
  await p.locator('[data-confetti]').waitFor({state:'detached',timeout:2000});
  ok('confetti gone after ~4.8s', (await p.$$('[data-confetti]')).length === 0);
  ok('toast still up at ~5.2s', await p.isVisible('[data-toast]'));
  await p.waitForTimeout(1700);
  ok('toast auto-dismissed by ~6.9s', !(await p.isVisible('[data-toast]')));
  // second order
  await p.goto(base + '/shop/mako-daily-5g', { waitUntil: 'networkidle' });
  await p.locator('.option').filter({has:p.locator('input[value="daily-5g-once"]')}).click();
  await p.click('.purchase__add');
  await p.goto(base + '/checkout', { waitUntil: 'networkidle' });
  ok('one-time adds $124', (await p.textContent('[data-subtotal]')) === '$124');
  await fillDelivery(p);
  await p.click('[data-shipping]');
  if(await p.locator('[data-place]').isVisible())await p.click('[data-place]'); await p.waitForTimeout(400);
  ok('second order: plain thank-you', (await p.textContent('[data-done-title]')).startsWith('Thank you'));
  ok('second order: no confetti/toast', (await p.$$('[data-confetti]')).length === 0 && !(await p.isVisible('[data-toast]')));
  await p.goto(base + '/cart', { waitUntil: 'networkidle' });
  ok('empty My cart illustration resets',await p.locator('[data-bag-link]').evaluate(e=>Number(e.style.getPropertyValue('--cart-fill'))===0 && e.getAttribute('aria-label')==='My cart, empty'));
  ok('empty bag state + shop link', (await p.getAttribute('[data-bag]', 'data-state')) === 'empty' && (await p.getAttribute('.bag__empty a', 'href')) === '/shop');
  ok('no page errors', errors.length === 0, errors.join('; '));
  await ctx.close();
}

// ---------- Invalid stored data ----------
{
  const ctx = await context();
  await ctx.addInitScript(() => { if (!sessionStorage.getItem('seeded')) { localStorage.setItem('mako-demo-cart-v1', JSON.stringify([{ slug: 'daily-5g-30', name: 'X', price: 'abc', quantity: 1000 }, { bogus: true }, 'str', { slug: 'unknown', name: 'U', price: -5, quantity: 1 }])); sessionStorage.setItem('seeded', '1'); } });
  const p = await ctx.newPage(); const errors = []; p.on('pageerror', (e) => errors.push(e.message));
  await p.goto(base + '/cart', { waitUntil: 'networkidle' });
  ok('invalid data sanitised (1 valid line, qty 99, catalog price)', (await p.$$('.line')).length === 1 && (await p.inputValue('[data-qty]')) === '99' && (await p.textContent('.line__unit')).includes('$99'));
  await p.evaluate(() => localStorage.setItem('mako-demo-cart-v1', '{not json'));
  await p.reload({ waitUntil: 'networkidle' });
  ok('malformed JSON → empty state', (await p.getAttribute('[data-bag]', 'data-state')) === 'empty');
  ok('no errors with invalid data', errors.length === 0, errors.join('; '));
  await ctx.close();
}

// ---------- Storage unavailable ----------
{
  const ctx = await context();
  await ctx.addInitScript(() => { Object.defineProperty(window, 'localStorage', { get() { throw new Error('blocked'); } }); });
  const p = await ctx.newPage(); const errors = []; p.on('pageerror', (e) => errors.push(e.message));
  await p.goto(base + '/shop/mako-daily-5g', { waitUntil: 'networkidle' });
  if(await p.locator('[data-cart-drawer]').isVisible())await p.locator('[data-drawer-close]').click();
  await p.click('.purchase__add');
  ok('storage blocked: add still works in-memory', (await p.textContent('[data-bag-count]')) === '1');
  await p.goto(base + '/cart', { waitUntil: 'networkidle' });
  ok('storage blocked: cart renders (empty after nav, no crash)', ['empty', 'filled'].includes(await p.getAttribute('[data-bag]', 'data-state')));
  ok('storage blocked: no page errors', errors.length === 0, errors.join('; '));
  await ctx.close();
}

// ---------- Homepage interactions ----------
{
  const ctx = await context({ viewport: { width: 1440, height: 900 } });
  const p = await ctx.newPage(); const errors = []; p.on('pageerror', (e) => errors.push(e.message));
  await p.goto(base + '/', { waitUntil: 'networkidle' });
  for (const id of ['ritual', 'ingredients', 'community', 'faq']) ok(`anchor #${id} exists`, !!(await p.$('#' + id)));
  // offer modal
  await p.focus('[data-offer-trigger]'); await p.keyboard.press('Enter'); await p.waitForTimeout(350);
  ok('modal opens', await p.isVisible('[role="dialog"]'));
  ok('focus moved into modal', await p.evaluate(() => !!document.activeElement.closest('[role="dialog"]')));
  for (let i = 0; i < 6; i++) await p.keyboard.press('Tab');
  ok('focus trapped', await p.evaluate(() => !!document.activeElement.closest('[role="dialog"]')));
  await p.screenshot({ path: out + '/modal.jpg', type: 'jpeg', quality: 60 });
  await p.keyboard.press('Escape'); await p.waitForTimeout(400);
  ok('Escape closes modal', !(await p.isVisible('[role="dialog"]')));
  ok('focus restored to trigger', await p.evaluate(() => document.activeElement.matches('[data-offer-trigger]')));
  // FAQ
  const second = p.locator('#faq details').nth(1);
  // Let the list finish rising into view before clicking.
  await second.scrollIntoViewIfNeeded(); await p.waitForTimeout(1500);
  await second.locator('summary').click(); await p.waitForTimeout(450);
  ok('FAQ expands', await second.evaluate((d) => d.open));
  await second.locator('summary').click(); await p.waitForTimeout(450);
  ok('FAQ collapses', !(await second.evaluate((d) => d.open)));
  // Study carousel stays flat while centring and looping; only the active card shows its button.
  await p.locator('#study-track').scrollIntoViewIfNeeded(); await p.waitForTimeout(400);
  const study = () => p.evaluate(() => {
    const t = document.querySelector('#study-track'); const a = t.querySelector('.study.is-active'); const r = a.getBoundingClientRect(); const tr = t.getBoundingClientRect();
    return { x: t.scrollLeft, stat: a.querySelector('.study__stat').textContent, real: !a.inert, off: Math.abs(r.left + r.width / 2 - (tr.left + tr.width / 2)),
      ctas: [...t.querySelectorAll('.study__cta')].filter((c) => getComputedStyle(c).visibility === 'visible').map((c) => c.closest('.study') === a),
      ry: parseFloat(a.style.getPropertyValue('--ry')) || 0, nextRy: parseFloat(a.nextElementSibling.style.getPropertyValue('--ry')) || 0, prevRy: parseFloat(a.previousElementSibling.style.getPropertyValue('--ry')) || 0 };
  });
  const s0 = await study();
  ok('study carousel starts centred on the featured card', s0.stat === '+11.35 kg' && s0.real && s0.off < 2, JSON.stringify(s0));
  ok('only the centred study card shows Get started', s0.ctas.length === 1 && s0.ctas[0], JSON.stringify(s0.ctas));
  ok('all study cards stay flat', await p.locator('#study-track .study').evaluateAll(cards=>cards.every(c=>getComputedStyle(c).transform==='none')));
  await p.click('.studies [data-carousel-next]');
  await p.waitForTimeout(350);
  const s1 = await study();
  ok('study carousel scrolls smoothly while cards stay flat', s1.x > s0.x && await p.locator('#study-track .study').evaluateAll(cards=>cards.every(c=>getComputedStyle(c).transform==='none')), JSON.stringify(s1));
  // wait for the step to finish (slower on CI)
  await p.waitForFunction(() => !document.querySelector('#study-track').classList.contains('is-animating'), null, { timeout: 4000 }).catch(() => {}); await p.waitForTimeout(100);
  await p.waitForFunction(()=>[...document.querySelectorAll('#study-track .study__cta')].filter(c=>getComputedStyle(c).visibility==='visible').length===1,null,{timeout:1500});
  const s2 = await study();
  ok('study carousel lands centred on the next card, facing forward', s2.stat === '2–4 lb' && s2.real && s2.off < 2 && Math.abs(s2.ry) < 0.5 && s2.ctas.length === 1 && s2.ctas[0], JSON.stringify(s2));
  for (let i = 0; i < 3; i++) { await p.click('.studies [data-carousel-next]'); await p.waitForTimeout(1200); }
  const s3 = await study();
  ok('study carousel loops past the last card', s3.stat === '2–4 lb' && s3.real && s3.off < 2, JSON.stringify(s3));
  ok('study cards and arrows fit beneath navigation at 1440x900',await p.locator('.studies').evaluate(e=>{const header=document.querySelector('.site-header').getBoundingClientRect().height;const track=e.querySelector('#study-track').getBoundingClientRect();const controls=e.querySelector('.carousel-controls').getBoundingClientRect();return controls.bottom-track.top+header+48<=innerHeight;}));
  // autoplay steps on its own once the pointer leaves (no keyboard focus)
  await p.mouse.move(5, 5); await p.evaluate(() => document.activeElement.blur());
  await p.waitForFunction(() => document.querySelector('#study-track .study.is-active .study__stat').textContent !== '2–4 lb', null, { timeout: 12000 });
  ok('study carousel autoplays', true);
  await p.locator('.ingredients .facts').scrollIntoViewIfNeeded(); await p.waitForTimeout(300);
  ok('leaves flap', await p.$eval('.leaf__half', (e) => getComputedStyle(e).animationPlayState === 'running'));
  const clip = () => p.$eval('.athlete', (e) => parseFloat(e.style.getPropertyValue('--open')));
  const athleteAt = async (f) => { await p.evaluate((k) => { const r = document.querySelector('.athlete').getBoundingClientRect(); scrollTo({ top: scrollY + r.top + innerHeight * k, behavior: 'instant' }); }, f); await p.waitForTimeout(300); };
  await athleteAt(-0.4); const c1 = await clip(); await athleteAt(0.9); const c2 = await clip();
  ok('athlete scene opens on scroll', c1 < 0.5 && c2 === 1, `${c1}→${c2}`);
  ok('header turns light over athlete scene', !(await p.$eval('.site-header', (e) => e.classList.contains('is-on-light'))));
  await p.locator('.athlete__img').evaluate(i => i.decode());
  const photoState = await p.$eval('.athlete__media', e => getComputedStyle(e).transform);
  await p.waitForTimeout(700);
  ok('athlete photo stays stable while idle', await p.$eval('.athlete__media', e => getComputedStyle(e).transform) === photoState && await p.$eval('.athlete__img', e => getComputedStyle(e).animationName === 'none'));
  await p.waitForFunction(() => document.querySelector('[data-athlete-film]').classList.contains('is-playing'));
  ok('athlete film plays silently on a loop over the photo, without a control', await p.$eval('[data-athlete-film]', (v) => !v.paused && v.muted && v.loop && v.videoWidth === 1280) && await p.locator('[data-athlete-toggle]').count() === 0);
  await p.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }));
  await p.waitForFunction(() => document.querySelector('[data-athlete-film]').paused);
  ok('athlete film pauses off-screen', true);
  await athleteAt(0.9);
  ok('athlete photo describes the moving scene', (await p.$eval('.athlete__img', (i) => i.alt)).startsWith('Mid-stride'));
  ok('Learn more links say where they go', (await p.$$eval('.detail a, .pcamp__cta', (as) => as.map((a) => a.textContent.trim()))).every((t) => /^Learn more about \S/.test(t)));
  ok('benefit cards are focusable groups, not articles', await p.$$eval('[data-benefit]', (cs) => cs.length > 0 && cs.every((c) => c.tagName === 'DIV' && c.getAttribute('role') === 'group')));
  await p.screenshot({ path: out + '/athlete-stable-photo.jpg', type: 'jpeg', quality: 75 });
  await p.locator('.pcamp__card').scrollIntoViewIfNeeded(); await p.mouse.move(5, 5);
  const tone = () => p.$eval('.pcamp__card', (e) => e.dataset.tone);
  const t0 = await tone(); await p.waitForTimeout(4200);
  ok('product card changes by itself', t0 !== (await tone()));
  await p.click('[data-dot]:nth-child(3)');
  ok('product dots work', (await tone()) === 'forest' && (await p.locator('.pcamp__slide.is-active .pcamp__name').textContent()) === 'Your Daily Ritual Kit');
  await p.locator('.approach .cell').nth(1).hover(); await p.waitForTimeout(2000);
  ok('approach cell fills on hover', await p.locator('.approach .fill').nth(1).evaluate((e) => ['none', 'matrix(1, 0, 0, 1, 0, 0)'].includes(getComputedStyle(e).transform)));
  await p.locator('[data-grass]').scrollIntoViewIfNeeded(); await p.waitForTimeout(1500);
  const hasWind = await p.$eval('[data-grass]', (e) => e.classList.contains('is-windy'));
  if (hasWind) {
    const wind = () => p.$eval('[data-grass]', (e) => e.dataset.windTime);
    const w1 = await wind(); await p.waitForTimeout(400);
    ok('footer grass moves', w1 !== (await wind()));
  } else ok('footer grass falls back to the photo (no WebGL here)', await p.$eval('.fields__img', (e) => getComputedStyle(e).opacity === '1'));
  // marquee
  await p.mouse.move(5, 5);
  await p.locator('#community').scrollIntoViewIfNeeded(); await p.waitForTimeout(300);
  const tx = async () => p.$eval('#community [data-marquee-track]', (t) => new DOMMatrix(getComputedStyle(t).transform).m41);
  const m1 = await tx(); await p.waitForTimeout(1000); const m2 = await tx();
  ok('marquee moves ~100px/s', Math.abs((m1 - m2) - 100) < 30, `${(m1 - m2).toFixed(1)}px in 1s`);
  ok('marquee clones aria-hidden + inert', await p.$$eval('#community [data-marquee-group]', (g) => g.length > 1 && g.slice(1).every((x) => x.getAttribute('aria-hidden') === 'true' && x.inert)));
  await (async()=>{const bb=await p.locator('#community [data-marquee-viewport]').boundingBox(); await p.mouse.move(bb.x+bb.width/2, bb.y+bb.height/2);})(); const h1 = await tx(); await p.waitForTimeout(600); const h2 = await tx();
  ok('marquee pauses on hover', Math.abs(h1 - h2) < 0.5);
  await p.mouse.move(5, 5); await p.waitForTimeout(400);
  const q1 = await tx(); await p.waitForTimeout(500);
  ok('marquee resumes after hover', q1 - (await tx()) > 5);
  ok('no legacy ambient pause controls', (await p.locator('[data-motion-toggle], [data-marquee-toggle]').count()) === 0);
  // Ritual cards reveal the actual Framer product panel, without zooming the athlete photo.
  const card = p.locator('.benefit').first(); await card.scrollIntoViewIfNeeded();
  const box1 = await card.boundingBox(); await card.hover(); await p.waitForTimeout(800);
  const box2 = await card.boundingBox();
  const imgScale = await card.locator('.zoom-card__media img').evaluate((i) => new DOMMatrix(getComputedStyle(i).transform).a);
  ok('card reveals product without photo zoom or layout shift', Math.abs(box1.width - box2.width) < 0.5 && imgScale === 1 && await card.locator('.benefit__product').evaluate(e => getComputedStyle(e).opacity === '1'), `scale ${imgScale.toFixed(3)}`);
  await card.locator('.benefit__product-title').hover(); await p.waitForTimeout(100);
  ok('product reveal stays over its text', await card.locator('.benefit__product').evaluate(e => getComputedStyle(e).opacity === '1'));
  await p.mouse.move(5, 5); await card.focus(); await p.waitForTimeout(500);
  ok('keyboard focus reveals product and Shop now', await card.locator('.benefit__cta').isVisible());
  ok('ritual shop links use base path', (await card.locator('.benefit__cta').getAttribute('href')).endsWith('/shop/mako-daily-5g'));
  // Homepage styling and keyboard-accessible card interactions.
  ok('winning CTA uses light green',await p.locator('.winning__cta').evaluate(e=>getComputedStyle(e).backgroundColor==='rgb(184, 217, 78)'));
  ok('hero tighter leading', await p.$eval('#hero-title', e => parseFloat(getComputedStyle(e).lineHeight) / parseFloat(getComputedStyle(e).fontSize) < 1.08));
  ok('hero forest tint is 15%', await p.$eval('.hero__media', e => /(?:0\.15|15%)/.test(getComputedStyle(e, '::before').backgroundColor)));
  ok('hero forest tint', await p.$eval('.hero__media', e => getComputedStyle(e, '::before').backgroundColor !== 'rgba(0, 0, 0, 0)'));
  ok('header stays pinned after scrolling', await p.$eval('.site-header', e => Math.abs(e.getBoundingClientRect().top) < 1 && e.classList.contains('is-scrolled')));
  await p.locator('.bag').focus();
  await p.hover('.bag');
  ok('bag hover animates icon', await p.$eval('.bag__icon', e => getComputedStyle(e).animationName === 'bag-sway'));
  ok('sticky header stays transparent', await p.$eval('.site-header', e => getComputedStyle(e).backgroundColor === 'rgba(0, 0, 0, 0)'));
  ok('header controls adapt after hero', await p.$eval('.site-header', e => e.classList.contains('is-on-light')));
  ok('bag uses accessible icon', await p.locator('.bag svg[aria-hidden="true"]').count() === 1);
  ok('story glass footer', await p.$eval('.story__foot', e => getComputedStyle(e).backdropFilter.includes('blur')));
  ok('winning section has green pattern', await p.$eval('.winning', e => getComputedStyle(e).backgroundColor === 'rgb(184, 217, 78)' && getComputedStyle(e, '::before').backgroundImage.includes('url(')));
  const story = p.locator('.story').first();
  await story.locator('a').focus(); await p.waitForTimeout(700);
  ok('story keyboard focus zooms image', await story.locator('img').evaluate(e => new DOMMatrix(getComputedStyle(e).transform).a > 1.05));
  await p.screenshot({ path: out + '/homepage-glass.jpg', type: 'jpeg', quality: 75 });
  ok('winning athlete sits on a cream card', await p.$eval('.winning__visual', (e) => getComputedStyle(e).backgroundColor === 'rgb(247, 241, 223)' && getComputedStyle(e).borderRadius === '24px'));
  await p.hover('.winning__visual'); await p.waitForTimeout(500);
  ok('winning card stays cream on hover', (await p.$eval('.winning__visual', (e) => getComputedStyle(e).backgroundColor)) === 'rgb(247, 241, 223)');
  await p.waitForFunction(() => document.querySelector('.winning').dataset.playing === 'true');
  const doodleBefore = await p.$eval('.winning', e => getComputedStyle(e, '::before').transform);
  const foregroundBefore = await p.$eval('.winning__row', e => getComputedStyle(e).transform);
  await p.waitForTimeout(750);
  ok('contour rotates slowly without rotating the content', await p.$eval('.winning', e => getComputedStyle(e, '::before').animationDuration === '180s' && getComputedStyle(e, '::before').animationPlayState === 'running') && doodleBefore !== await p.$eval('.winning', e => getComputedStyle(e, '::before').transform) && foregroundBefore === await p.$eval('.winning__row', e => getComputedStyle(e).transform));
  // button hover scale
  await p.hover('.hero .btn'); await p.waitForTimeout(300);
  ok('button hover scale 1.04', Math.abs((await p.$eval('.hero .btn', (e) => new DOMMatrix(getComputedStyle(e).transform).a)) - 1.04) < 0.002);
  ok('no page errors (home)', errors.length === 0, errors.join('; '));
  await ctx.close();
}

// Taller research cards retain reachable arrow controls at each viewport.
{
  const ctx=await context({reducedMotion:'reduce'});const p=await ctx.newPage();
  for(const [width,height] of [[1467,756],[1146,756],[900,600],[390,844]]){
    await p.setViewportSize({width,height});await p.goto(base+'/',{waitUntil:'networkidle'});
    ok(`study cards have the taller framing at ${width}x${height}`,await p.locator('.study').first().evaluate(e=>e.getBoundingClientRect().height>=(innerWidth>900?420:360)));
    await p.locator('.studies .carousel-controls').scrollIntoViewIfNeeded();
    ok(`study arrows remain reachable at ${width}x${height}`,await p.locator('.studies .carousel-controls').evaluate(e=>{const r=e.getBoundingClientRect();return r.top>=document.querySelector('.site-header').getBoundingClientRect().height && r.bottom<=innerHeight;}));
  }
  await ctx.close();
}
// ---------- Product page panel + gallery ----------
{
  const ctx = await context({ viewport: { width: 1440, height: 900 } });
  const p = await ctx.newPage();
  await p.goto(base + '/shop/mako-daily-5g', { waitUntil: 'networkidle' });
  const panel = await p.$eval('[data-panel]', (e) => ({ sh: e.scrollHeight, ch: e.clientHeight, ov: getComputedStyle(e).overflowY }));
  ok('desktop panel is an inner scroll region', panel.sh > panel.ch && panel.ov === 'auto', JSON.stringify(panel));
  await p.hover('[data-panel]'); await p.waitForTimeout(200);
  const g0 = await p.$eval('.product__gallery', (e) => e.getBoundingClientRect().top);
  // Wait for the scroll to land rather than a fixed pause (slower CI machines take longer).
  await p.mouse.wheel(0, 600);
  await p.waitForFunction(() => document.querySelector('[data-panel]').scrollTop > 0, null, { timeout: 2000 }).catch(async () => {
    await p.hover('[data-panel]'); await p.mouse.wheel(0, 600);
    await p.waitForFunction(() => document.querySelector('[data-panel]').scrollTop > 0, null, { timeout: 2000 }).catch(() => {});
  });
  await p.waitForTimeout(150);
  const st = await p.$eval('[data-panel]', (e) => e.scrollTop); const g1 = await p.$eval('.product__gallery', (e) => e.getBoundingClientRect().top);
  ok('wheel scrolls panel, gallery stays put', st > 0 && Math.abs(g0 - g1) < 1, `panel ${st}, gallery ${g0}→${g1}`);
  const thumbs = await p.$eval('.gallery__thumbs', (e) => { const r = e.getBoundingClientRect(); return r.bottom <= innerHeight && r.height > 60; });
  ok('thumbnail strip fully visible', thumbs);
  // hover add button not clipped
  await p.$eval('[data-panel]', (e) => e.querySelector('.purchase__add').scrollIntoView({ block: 'center' }));
  await p.hover('.purchase__add'); await p.waitForTimeout(300);
  const clip = await p.evaluate(() => { const b = document.querySelector('.purchase__add').getBoundingClientRect(); const pr = document.querySelector('[data-panel]').getBoundingClientRect(); return { l: b.left - pr.left, r: pr.right - b.right }; });
  ok('scaled add-to-cart clears panel edges', clip.l > 2 && clip.r > 2, JSON.stringify(clip));
  // gallery
  await p.click('[data-gallery-next]'); await p.waitForTimeout(450);
  const mid = await p.$$eval('[data-gallery-slide]', (s) => s.map((x) => +getComputedStyle(x).opacity));
  ok('gallery crossfades (both layers partially visible mid-way)', mid[0] > 0.05 && mid[0] < 0.95 && mid[1] > 0.05, mid.map((v) => v.toFixed(2)).join(','));
  await p.waitForTimeout(700);
  const st2 = await p.$$eval('[data-gallery-slide]', (s) => s.map((x) => [x.classList.contains('is-active'), x.getAttribute('aria-hidden'), getComputedStyle(x).pointerEvents]));
  ok('active slide 2; inactive aria-hidden + no pointer events', st2[1][0] && st2[0][1] === 'true' && st2[0][2] === 'none' && st2[1][1] === null, JSON.stringify(st2));
  ok('thumb 2 pressed', (await p.getAttribute('[data-gallery-thumb="1"]', 'aria-pressed')) === 'true');
  await p.click('[data-gallery-thumb="2"]'); await p.waitForTimeout(1000);
  ok('thumb selects slide 3', await p.$eval('[data-gallery-slide]:nth-of-type(3)', (x) => x.classList.contains('is-active')));
  ok('shaker and lifestyle fit completely inside the gallery', await p.$$eval('.gallery__img', images => images.slice(1).every(image => {
    const r = image.getBoundingClientRect(), frame = image.closest('[data-gallery-stage]').getBoundingClientRect();
    return getComputedStyle(image).objectFit === 'contain' && r.left >= frame.left && r.right <= frame.right && r.top >= frame.top && r.bottom <= frame.bottom;
  })));
  ok('all gallery images loaded', await p.$$eval('.gallery__img', (i) => i.every((x) => x.complete && x.naturalWidth > 0)));
  await p.screenshot({ path: out + '/shop-desktop.jpg', type: 'jpeg', quality: 60 });
  await ctx.close();
  // phone: no nested scroll
  const m = await b.newPage({ viewport: { width: 390, height: 844 } });
  await m.goto(base + '/shop/mako-daily-5g', { waitUntil: 'networkidle' });
  const mp = await m.$eval('[data-panel]', (e) => ({ ov: getComputedStyle(e).overflowY, eq: e.scrollHeight <= e.clientHeight + 1 }));
  ok('phone: panel not a nested scroller', mp.ov === 'visible' && mp.eq, JSON.stringify(mp));
  await m.close();
}

// ---------- Hero entrance ----------
{
  const ctx = await context({ viewport: { width: 1440, height: 900 } });
  const p = await ctx.newPage(); const errors = []; p.on('pageerror', (e) => errors.push(e.message));
  // Hold the hero photo back so the pre-reveal state can be observed.
  await p.route(/hero-athlete/, async (r) => { await new Promise((res) => setTimeout(res, 900)); await r.continue(); });
  await p.goto(base + '/', { waitUntil: 'domcontentloaded' });
  const pre = await p.$eval('[data-hero]', (h) => ({ anim: document.documentElement.classList.contains('do-anim'), revealed: h.classList.contains('is-revealed'), img: getComputedStyle(h.querySelector('img')).opacity, title: getComputedStyle(h.querySelector('.hero__title')).opacity, scale: new DOMMatrix(getComputedStyle(h.querySelector('img')).transform).a }));
  ok('hero: hidden until photo decodes (opacity 0, scale 1.1)', pre.anim && !pre.revealed && pre.img === '0' && pre.title === '0' && Math.abs(pre.scale - 1.1) < 0.001, JSON.stringify(pre));
  await p.waitForSelector('[data-hero].is-revealed', { timeout: 4000 });
  const timing = await p.$eval('[data-hero]', (h) => [h.querySelector('img'), ...h.querySelectorAll('.hero__reveal')].map((e) => { const cs = getComputedStyle(e); return cs.transitionDuration.split(',')[0] + '@' + cs.transitionDelay.split(',')[0]; }).join(' '));
  ok('hero: photo 1.2s, copy 0.7s staggered', timing === '1.2s@0s 0.7s@0.25s 0.7s@0.36s 0.7s@0.47s', timing);
  await p.waitForTimeout(1500);
  const post = await p.$eval('[data-hero]', (h) => [h.querySelector('img'), ...h.querySelectorAll('.hero__reveal')].every((e) => getComputedStyle(e).opacity === '1' && new DOMMatrix(getComputedStyle(e).transform).isIdentity));
  ok('hero: photo and copy settle fully visible', post);
  ok('hero: no errors', errors.length === 0, errors.join('; '));
  await ctx.close();

  // If the photo fails, the hero still reveals.
  const ctx2 = await context();
  const p2 = await ctx2.newPage();
  await p2.route(/hero-athlete/, (r) => r.abort());
  await p2.goto(base + '/', { waitUntil: 'domcontentloaded' });
  ok('hero: reveals even if the photo fails', await p2.waitForSelector('[data-hero].is-revealed', { timeout: 3500 }).then(() => true, () => false));
  await ctx2.close();
}

// ---------- Hero film + press marquee ----------
{
  const ctx = await context({ viewport: { width: 1440, height: 900 } });
  const p = await ctx.newPage(); const errors = []; p.on('pageerror', (e) => errors.push(e.message));
  await p.goto(base + '/', { waitUntil: 'networkidle' });
  await p.waitForFunction(() => { const v = document.querySelector('[data-hero-video]'); return v && !v.paused && v.currentTime > 0.3; }, null, { timeout: 8000 }).catch(() => {});
  const film = await p.$eval('[data-hero]', (h) => { const v = h.querySelector('video'); return { playing: !v.paused, muted: v.muted, loop: v.loop, inline: v.playsInline, shown: h.querySelector('[data-hero-film]').classList.contains('is-playing') }; });
  ok('hero film plays muted, looped, inline', film.playing && film.muted && film.loop && film.inline && film.shown, JSON.stringify(film));
  await p.getByRole('button',{name:'Pause background video',exact:true}).click();
  const pausedTime = await p.locator('[data-hero-video]').evaluate(v=>v.currentTime);
  await p.waitForTimeout(300);
  ok('hero pause freezes the film and exposes Play',await p.locator('[data-hero-video]').evaluate((v,t)=>v.paused && Math.abs(v.currentTime-t)<.1,pausedTime) && await p.getByRole('button',{name:'Play background video',exact:true}).isVisible());
  await p.locator('.ingredients').scrollIntoViewIfNeeded();
  await p.locator('.hero').scrollIntoViewIfNeeded();await p.waitForTimeout(300);
  ok('hero remembers manual pause after leaving and returning',await p.locator('[data-hero-video]').evaluate(v=>v.paused));
  await p.getByRole('button',{name:'Play background video',exact:true}).click();
  await p.waitForFunction(()=>!document.querySelector('[data-hero-video]').paused);
  ok('hero Play resumes the film',true);


  await p.locator('.press').scrollIntoViewIfNeeded(); await p.mouse.move(5, 5);
  const px = () => p.$eval('.press [data-marquee-track]', (t) => new DOMMatrix(getComputedStyle(t).transform).m41);
  const a = await px(); await p.waitForTimeout(1000); const c = await px();
  ok('press marquee drifts left ~110px/s', a - c > 75 && a - c < 145, `${(a - c).toFixed(1)}px in 1s`);
  ok('press marquee clones aria-hidden + inert', await p.$$eval('.press [data-marquee-group]', (g) => g.length > 1 && g.slice(1).every((x) => x.getAttribute('aria-hidden') === 'true' && x.inert)));
  const bb = await p.locator('.press [data-marquee-viewport]').boundingBox(); await p.mouse.move(bb.x + bb.width / 2, bb.y + bb.height / 2);
  const h1 = await px(); await p.waitForTimeout(500); const h2 = await px();
  ok('press marquee pauses on hover', Math.abs(h1 - h2) < 0.5);
  ok('film + press: no errors', errors.length === 0, errors.join('; '));
  await ctx.close();
}

// ---------- Science row on wide screens ----------
{
  const p = await b.newPage({ viewport: { width: 2560, height: 1100 } });
  await p.goto(base + '/', { waitUntil: 'networkidle' });
  const row = await p.evaluate(() => {
    const head = document.querySelector('.science__head').getBoundingClientRect();
    const cards = [...document.querySelectorAll('#science-track > li')].map((c) => c.getBoundingClientRect());
    const last = cards.at(-1);
    return { aligned: Math.abs(cards[0].left - head.left) < 30 && Math.abs(last.right - head.right) < 30, even: cards.every((c) => Math.abs(c.width - cards[0].width) < 1), arrows: getComputedStyle(document.querySelector('.science .carousel-controls')).display };
  });
  ok('wide screens: science cards fill the row under the heading', row.aligned && row.even && row.arrows === 'none', JSON.stringify(row));
  await p.close();
}

// ---------- Section entrances (reveal.ts) ----------
{
  const ctx = await context({ viewport: { width: 1440, height: 900 } });
  const p = await ctx.newPage(); const errors = []; p.on('pageerror', (e) => errors.push(e.message));
  await p.goto(base + '/why-mako', { waitUntil: 'networkidle' });
  await p.waitForTimeout(1500);
  const top = await p.evaluate(() => ({ onScreen: [...document.querySelectorAll('.rv')].filter((e) => e.getBoundingClientRect().top < innerHeight * 0.85).length, below: document.querySelectorAll('.rv').length }));
  ok('entrances: content on screen at load has arrived', top.onScreen === 0 && top.below > 5, JSON.stringify(top));
  const target = p.locator('.brand-cta__inner > *').first();
  ok('entrances: content below the fold waits, hidden and lowered', await target.evaluate((e) => e.classList.contains('rv') && getComputedStyle(e).opacity === '0' && new DOMMatrix(getComputedStyle(e).transform).m42 === 48));
  await target.evaluate((e) => scrollTo({ top: scrollY + e.getBoundingClientRect().top - innerHeight / 2, behavior: 'instant' }));
  await p.waitForFunction((e) => e.classList.contains('rv-in'), await target.elementHandle(), { timeout: 4000 });
  // The observer staggers a batch by up to 480ms; sample 400ms into this element’s animation.
  const entranceDelay = await target.evaluate((e) => parseFloat(getComputedStyle(e).getPropertyValue('--rv-delay')) || 0);
  await p.waitForTimeout(entranceDelay + 400);
  const mid = await target.evaluate((e) => [+getComputedStyle(e).opacity, new DOMMatrix(getComputedStyle(e).transform).m42]);
  ok('entrances: it rises and fades in', mid[0] > 0.3 && mid[1] < 30, JSON.stringify(mid));
  await p.waitForTimeout(1200);
  ok('entrances: classes clear once arrived', await target.evaluate((e) => !e.classList.contains('rv') && !e.classList.contains('rv-in') && getComputedStyle(e).transform === 'none'));
  await p.keyboard.press('End');
  ok('entrances: whole page has arrived after scrolling', await p.waitForFunction(() => document.querySelectorAll('.rv').length === 0, null, { timeout: 4000 }).then(() => true, () => false));
  await p.goto(base + '/', { waitUntil: 'networkidle' });
  ok('entrances: study section enters with the page', await p.evaluate(() => ['.studies__track', '.studies .carousel-controls'].every((s) => document.querySelector(s).classList.contains('rv'))));
  ok('entrances: no errors', errors.length === 0, errors.join('; '));
  await ctx.close();
}

// ---------- Smooth scroll ----------
{
  const ctx = await context({ viewport: { width: 1440, height: 900 } });
  const p = await ctx.newPage(); const errors = []; p.on('pageerror', (e) => errors.push(e.message));
  await p.goto(base + '/', { waitUntil: 'networkidle' });
  await p.mouse.move(700, 500); await p.mouse.wheel(0, 900);
  await p.waitForTimeout(90); const y1 = await p.evaluate(() => scrollY);
  await p.waitForTimeout(1600); const y2 = await p.evaluate(() => scrollY);
  ok('wheel scroll glides', y1 < 850 && Math.abs(y2 - 900) < 5, `${y1}→${y2}`);
  for (let i = 0; i < 22; i++) { await p.mouse.wheel(0, 600); await p.waitForTimeout(220); }
  await p.waitForTimeout(1500);
  const hidden = await p.evaluate(() => [...document.querySelectorAll('main *, .approach *')].filter((e) => (e.style.opacity !== '' && Number(e.style.opacity) < 1) || e.classList.contains('rv')).map((e) => e.className));
  ok('every section has appeared after scrolling', hidden.length === 0, hidden.join(', '));
  await p.evaluate(() => scrollTo({ top: 0, behavior: 'instant' })); await p.waitForTimeout(400);
  await p.locator('a[href$="#find"]:visible').first().focus();
  await p.locator('a[href$="#find"]:visible').first().click(); await p.waitForTimeout(3000);
  ok('header anchor glides to its target', await p.$eval('#find', (e) => e.getBoundingClientRect().top < innerHeight && e.getBoundingClientRect().top > -5));
  ok('smooth scroll: no errors', errors.length === 0, errors.join('; '));
  await ctx.close();
}

// ---------- Reduced motion ----------
{
  const ctx = await context({ viewport: { width: 1280, height: 800 }, reducedMotion: 'reduce' });
  const p = await ctx.newPage(); const errors = []; p.on('pageerror', (e) => errors.push(e.message));
  await p.goto(base + '/', { waitUntil: 'domcontentloaded' });
  ok('RM: hero visible immediately, no entrance', await p.$eval('[data-hero]', (h) => !document.documentElement.classList.contains('do-anim') && getComputedStyle(h.querySelector('.hero__title')).opacity === '1' && getComputedStyle(h.querySelector('.hero__title')).transform === 'none'));
  await p.waitForLoadState('networkidle'); await p.waitForTimeout(600);
  ok('RM: hero playback control stays hidden',!(await p.locator('[data-hero-toggle]').isVisible()));
  ok('RM: hero film does not play, still shown', await p.$eval('[data-hero]', (h) => h.querySelector('video').paused && !h.querySelector('[data-hero-film]').classList.contains('is-playing')));
  await p.locator('[data-athlete]').scrollIntoViewIfNeeded();
  ok('RM: athlete is a still photo', await p.$eval('[data-athlete]', e => e.querySelector('video').paused && getComputedStyle(e.querySelector('video')).display === 'none' && getComputedStyle(e.querySelector('.athlete__img')).animationName === 'none'));
  const pr1 = await p.$eval('.press [data-marquee-track]', (t) => getComputedStyle(t).transform); await p.waitForTimeout(600);
  ok('RM: press marquee does not autoplay', pr1 === (await p.$eval('.press [data-marquee-track]', (t) => getComputedStyle(t).transform)));
  await p.locator('#community').scrollIntoViewIfNeeded();
  const t1 = await p.$eval('#community [data-marquee-track]', (t) => getComputedStyle(t).transform); await p.waitForTimeout(800);
  const t2 = await p.$eval('#community [data-marquee-track]', (t) => getComputedStyle(t).transform);
  ok('RM: marquee does not autoplay', t1 === t2 && (await p.$eval('#community [data-marquee-viewport]', (e) => getComputedStyle(e).overflowX === 'auto')));
  ok('RM: new motion is off', await p.evaluate(() => !document.querySelector('.fields__wind') && getComputedStyle(document.querySelector('.leaf__half')).animationName === 'none' && getComputedStyle(document.querySelector('.athlete__img')).animationName === 'none' && document.querySelector('.studies').dataset.autoplay === 'false' && !document.documentElement.dataset.smooth && !document.documentElement.classList.contains('lenis')));
  ok('RM: footer marquee stopped', (await p.$eval('.marquee__track:not([data-marquee-track])', (e) => getComputedStyle(e).animationName)) === 'none');
  ok('RM: contour stays still', await p.$eval('.winning', e => getComputedStyle(e, '::before').animationName === 'none'));
  await p.hover('.hero .btn'); await p.waitForTimeout(100);
  await p.locator('.bag').focus();
  await p.hover('.bag');
  ok('RM: bag motion disabled', await p.$eval('.bag__icon', e => getComputedStyle(e).animationName === 'none'));
  await p.hover('.hero .btn');
  ok('RM: no button scaling', (await p.$eval('.hero .btn', (e) => new DOMMatrix(getComputedStyle(e).transform).a)) === 1);
  const rmBefore = await p.$eval('#study-track .is-active .study__stat', (e) => e.textContent);
  await p.click('.studies [data-carousel-next]'); await p.waitForTimeout(80);
  ok('RM: study carousel steps instantly, cards stay flat', await p.evaluate((b) => { const t = document.querySelector('#study-track'); const a = t.querySelector('.is-active'); const r = a.getBoundingClientRect(); return a.querySelector('.study__stat').textContent !== b && Math.abs(r.left + r.width / 2 - innerWidth / 2) < 2 && [...t.children].every((c) => getComputedStyle(c).transform === 'none'); }, rmBefore));
  ok('RM: study carousel does not autoplay', await p.$eval('.studies', (e) => e.dataset.autoplay === 'false'));
  ok('RM: no section entrances', await p.evaluate(() => !document.querySelector('.rv')));
  ok('RM: no errors', errors.length === 0, errors.join('; '));
  await ctx.close();
}

// ---------- Touch product reveal ----------
{
  const ctx = await context({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, reducedMotion: 'reduce' });
  const p = await ctx.newPage();
  await p.goto(base + '/', { waitUntil: 'networkidle' });
  await p.locator('[data-benefit-preview]').first().tap();
  const card = p.locator('[data-benefit]').first();
  ok('touch button reveals product', await card.locator('.benefit__product').evaluate(e => getComputedStyle(e).opacity === '1'));
  ok('RM: product reveal has no transition', await card.locator('.benefit__product').evaluate(e => getComputedStyle(e).transitionDuration === '0s'));
  await card.locator('.benefit__cta').tap();
  await p.waitForURL('**/shop/mako-daily-5g');
  ok('touch Shop now opens product page', new URL(p.url()).pathname.endsWith('/shop/mako-daily-5g'));
  await ctx.close();
}

// ---------- Legacy route + touch ----------
{
  const p = await b.newPage();
  const r = await p.goto(base + '/shop/daily-5g-90', { waitUntil: 'networkidle' });
  ok('legacy /shop/:product → product page', new URL(p.url()).pathname.replace(/\/$/, '') === '/shop/mako-daily-5g', p.url());
  await p.close();
}

// ---------- Distinct catalogue, search, pagination and mixed-product order ----------
{
  const ctx = await context({ viewport: { width: 1440, height: 900 } });
  const p = await ctx.newPage(); const errors = []; p.on('pageerror', e => errors.push(e.message));
  await p.goto(base + '/shop', { waitUntil: 'networkidle' });
  ok('catalogue contains six distinct products', await p.locator('.scard').count() === 6 && new Set(await p.locator('.scard__name').allTextContents()).size === 6);
  ok('first page shows three of six products', await p.locator('.scard:visible').count() === 3 && (await p.textContent('[data-shop-count]')).includes('1–3 of 6'));
  ok('six distinct product images loaded', await p.$$eval('.scard__img', images => images.every(i => i.complete && i.naturalWidth > 0) && new Set(images.map(i => i.currentSrc)).size === 6));
  { const oneLine = []; for (const w of [320, 360, 390, 768, 1024, 1440, 1920, 3440]) { await p.setViewportSize({ width: w, height: 900 }); oneLine.push(await p.$eval('.shopall__title', (h) => { const r = document.createRange(); r.selectNodeContents(h); const b = r.getBoundingClientRect(); return new Set([...r.getClientRects()].map((x) => Math.round(x.top))).size === 1 && b.left >= 8 && b.right <= innerWidth - 8; })); } await p.setViewportSize({ width: 1440, height: 900 });
    ok('shop heading "Find your daily ritual." stays on one line from 320px to 3440px', oneLine.every(Boolean)); }
  ok('shop heading omits removed demo line', !(await p.innerText('.shopall__head')).includes('Demo collection'));
  ok('product count accompanies pagination below the grid', await p.locator('[data-shop-count]').evaluate(e => e.parentElement.matches('[data-shop-footer]') && e.getBoundingClientRect().top >= document.querySelector('#shop-products').getBoundingClientRect().bottom));
  await p.hover('.scard:nth-child(2)'); await p.waitForTimeout(750);
  ok('shop image hover zoom stays inside card', await p.$eval('.scard:nth-child(2) .scard__img', e => Math.abs(new DOMMatrix(getComputedStyle(e).transform).a - 1.06) < .002));
  await p.screenshot({ path: out + '/shop-all.jpg', type:'jpeg', quality:80 });
  // let the pagination row finish its entrance before clicking it
  await p.$eval('[data-shop-footer]', (e) => scrollTo({ top: scrollY + e.getBoundingClientRect().top - innerHeight / 2, behavior: 'instant' }));
  await p.waitForFunction(() => !document.querySelector('[data-shop-footer]').classList.contains('rv'), null, { timeout: 4000 });
  await p.click('[data-shop-next]');
  ok('pagination shows remaining products', await p.locator('.scard:visible').first().innerText().then(t => t.includes('Strawberry Matcha')) && (await p.textContent('[data-shop-count]')).includes('4–6 of 6') && new URL(p.url()).searchParams.get('page') === '2');
  await p.reload({ waitUntil:'networkidle' });
  ok('page selection survives refresh', await p.locator('.scard:visible').count() === 3 && await p.locator('[data-shop-page="2"]').getAttribute('aria-current') === 'page');
  await p.locator('[data-shop-search]').fill('  VANILLA  ');
  ok('search is case-insensitive and covers all pages', await p.locator('.scard:visible').count() === 1 && (await p.locator('.scard:visible').innerText()).includes('Vanilla Matcha') && !new URL(p.url()).searchParams.has('page'));
  await p.locator('[data-shop-search]').fill('<script>missing</script>');
  ok('unmatched search shows safe empty state', await p.locator('.scard:visible').count() === 0 && await p.locator('[data-shop-empty]').isVisible());
  await p.click('[data-shop-reset]');
  ok('clear search restores first page and input focus', await p.locator('.scard:visible').count() === 3 && await p.locator('[data-shop-search]').evaluate(e => e === document.activeElement));
  await p.selectOption('[data-shop-size]','6');
  ok('show six retains its product count', await p.locator('[data-shop-count]').isVisible() && (await p.textContent('[data-shop-count]')).includes('1–6 of 6'));
  ok('show six displays full collection without redundant pagination', await p.locator('.scard:visible').count() === 6 && !(await p.locator('[data-shop-pagination]').isVisible()));
  await p.click('[data-shop-add="daily-5g-30"]');
  await p.locator('[data-drawer-close]').click();
  ok('original Daily 5G still adds from catalogue', await p.textContent('[data-bag-count]') === '1');
  await p.click('[data-shop-add="strawberry-matcha-once"]');
  await p.locator('[data-drawer-close]').click();
  await p.getByRole('heading', {name:'Steel Shaker',exact:true}).getByRole('link').click();
  await p.waitForURL('**/shop/steel-shaker');
  ok('distinct product opens its own detail page', (await p.locator('h1').innerText()) === 'Steel Shaker' && (await p.locator('.detail__price').innerText()).includes('$22'));
  await p.locator('[data-single-product] button').click();
  ok('new product detail adds correct item', await p.textContent('[data-bag-count]') === '3' && (await p.textContent('[data-product-status]')).includes('Added'));
  ok('product detail has no demo collection notice', !(await p.locator('main').innerText()).includes('Demo collection'));
  ok('add button aligns with price', await p.evaluate(()=>Math.abs(document.querySelector('.detail__price').getBoundingClientRect().left-document.querySelector('[data-single-product] button').getBoundingClientRect().left)<1));
  await p.goto(base + '/cart',{waitUntil:'networkidle'});
  ok('mixed bag keeps distinct products and prices', await p.locator('.line').count() === 3 && await p.textContent('[data-subtotal]') === '$130');
  ok('mixed bag uses matching product photos', await p.$$eval('.line__thumb img', images => images.every(i => i.complete && i.naturalWidth > 0) && new Set(images.map(i => i.currentSrc)).size === 3));
  await p.goto(base + '/checkout',{waitUntil:'networkidle'});
  ok('checkout keeps mixed products and thumbnails', await p.locator('.cline').count() === 3 && await p.textContent('[data-subtotal]') === '$130' && await p.$$eval('.cline__thumb img', images => new Set(images.map(i => i.currentSrc)).size === 3));
  await fillDelivery(p);
  await p.click('[data-shipping]');
  if(await p.locator('[data-place]').isVisible())await p.click('[data-place]');
  ok('mixed-product demo order completes and clears bag', await p.locator('[data-done]').isVisible() && await p.evaluate(() => localStorage.getItem('mako-demo-cart-v1') === null));
  await p.goto(base + '/shop',{waitUntil:'networkidle'});
  await p.locator('.scard').first().locator('.scard__name a').click();
  await p.waitForURL('**/shop/mako-daily-5g?supply=daily-5g-30');
  ok('original product still opens on selected supply', await p.isChecked('input[value="daily-5g-30"]'));
  ok('catalogue and new details have no page errors', errors.length === 0, errors.join('; '));
  await ctx.close();
}
{
  const ctx=await context({viewport:{width:390,height:844},reducedMotion:'reduce'});
  const p=await ctx.newPage(); await p.goto(base+'/shop?q=strawberry&page=999',{waitUntil:'networkidle'});
  ok('mobile deep-link search clamps invalid page', await p.locator('.scard:visible').count() === 1 && !new URL(p.url()).searchParams.has('page'));
  await p.locator('.scard:visible .scard__name a').click();
  ok('mobile product page image loaded', await p.locator('.detail__media img').evaluate(i=>i.complete && i.naturalWidth>0));
  await p.screenshot({path:out+'/shop-product-mobile.jpg',type:'jpeg',quality:80});
  for (const width of [768,900]) {
    await p.setViewportSize({width,height:1000});
    // A new srcset candidate can briefly clear natural dimensions after a resize.
    await p.waitForFunction(() => {
      const image=document.querySelector('.detail__media img');
      return image?.complete && image.naturalWidth>0 && image.naturalHeight>0;
    });
    // the photo is lazy: wait until it has actually loaded before measuring it
    await p.locator('.detail__media img').scrollIntoViewIfNeeded();
    await p.waitForFunction(() => { const i = document.querySelector('.detail__media img'); return i.complete && i.naturalWidth > 0; }, null, { timeout: 10000 });
    const photograph=await p.locator('.detail__media img').evaluate(image => {
      const r=image.getBoundingClientRect();
      return { width:r.width, height:r.height, naturalWidth:image.naturalWidth, naturalHeight:image.naturalHeight };
    });
    ok(`tablet ${width}: drink photograph is not cropped`, Math.abs(photograph.width/photograph.height-photograph.naturalWidth/photograph.naturalHeight)<.02, JSON.stringify(photograph));
  }

  await ctx.close();
}
{
  const ctx=await b.newContext({javaScriptEnabled:false});const p=await ctx.newPage();
  await p.goto(base+'/why-mako',{waitUntil:'networkidle'});
  ok('no JS: nothing waits on an entrance', await p.evaluate(() => !document.querySelector('.rv') && [...document.querySelectorAll('main h2')].every((h) => getComputedStyle(h).opacity === '1')));
  await p.goto(base+'/',{waitUntil:'networkidle'});
  ok('no JS: study row scrolls and the featured card keeps Get started', await p.$eval('#study-track', (t) => getComputedStyle(t).overflowX === 'auto' && [...t.querySelectorAll('.study__cta')].filter((c) => getComputedStyle(c).visibility === 'visible').length === 1 && t.children.length === 3));
  await p.goto(base+'/shop',{waitUntil:'networkidle'});
  ok('no JS: all six products and detail links remain available',await p.locator('.scard:visible').count() === 6 && !(await p.locator('[data-shop-controls]').isVisible()));
  await p.goto(base+'/shop/vanilla-matcha',{waitUntil:'networkidle'});
  ok('no JS: detail form retains cart fallback', await p.locator('[data-single-product]').getAttribute('action') === '/cart' && await p.locator('input[name="add"]').inputValue() === 'vanilla-matcha-once');
  await ctx.close();
}

// ---------- Why Mako and Science editorial pages ----------
{
  const ctx=await context({viewport:{width:1440,height:1000}});const p=await ctx.newPage();const errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.goto(base+'/shop',{waitUntil:'networkidle'});
  await p.locator('.nav').getByRole('link',{name:'Why Mako?',exact:true}).click();
  await p.waitForURL('**/why-mako');
  ok('Why Mako navigation opens a dedicated page',await p.locator('h1').count()===1 && (await p.locator('h1').innerText()).includes('show up'));
  ok('Why Mako navigation has current-page state',await p.locator('.nav a[aria-current="page"]').getAttribute('href')==='/why-mako');
  ok('Why Mako hero: full-bleed photo behind the copy, like the home hero', await p.evaluate(() => { const h = document.querySelector('[data-why-hero]'); const i = h.querySelector('img'); const r = h.getBoundingClientRect(); return Math.abs(r.width - innerWidth) < 2 && i.complete && i.naturalWidth > 0 && getComputedStyle(i).objectFit === 'cover' && h.querySelector('h1').getBoundingClientRect().top < i.getBoundingClientRect().bottom; }));
  await p.waitForFunction(() => document.querySelector('[data-why-hero]').classList.contains('is-revealed'));
  ok('Why Mako hero: entrance finishes with the copy shown', await p.waitForFunction(() => getComputedStyle(document.querySelector('.why-hero__actions')).opacity === '1', null, { timeout: 4000 }).then(() => true, () => false));
  ok('Why Mako hero: header sits over it with the page tab in lime', await p.evaluate(() => document.querySelector('.site-header').classList.contains('site-header--overlay') && getComputedStyle(document.querySelector('.nav__link[aria-current=page]')).backgroundColor === 'rgb(184, 217, 78)'));
  ok('daily ritual steps have a real anchor',await p.locator('#daily-ritual .why-steps__row > li').count()===3);
  await p.screenshot({path:out+'/why-mako-desktop.jpg',type:'jpeg',quality:80});
  ok('Why Mako CTA uses three illustrated matcha objects', await p.locator('.brand-cta--illustrated .brand-cta__float--illo img').evaluateAll(a => a.length === 3 && a.every(i => /drink|whisk|leaves/.test(i.getAttribute('src')))));
  ok('closing banner: paired photos and faded white line grid frame a compact centred CTA', await p.locator('.brand-cta').evaluate((e) => { const photos = e.querySelectorAll('.brand-cta__float--photo img'); const btns = [...e.querySelectorAll('.brand-cta__actions a')]; return photos.length === 4 && getComputedStyle(e,'::before').backgroundImage.includes('linear-gradient') && getComputedStyle(e,'::before').maskImage.includes('linear-gradient') && e.getBoundingClientRect().height<=520 && Math.abs(e.querySelector('.brand-cta__float--b').getBoundingClientRect().width-e.querySelector('.brand-cta__float--d').getBoundingClientRect().width)<1 && getComputedStyle(e).backgroundColor === 'rgb(184, 217, 78)' && getComputedStyle(e.querySelector('.brand-cta__inner')).textAlign === 'center' && btns.length === 2 && btns[0].getAttribute('href') === '/science' && btns[1].getAttribute('href') === '/shop'; }));
  ok('closing banner: no scattered piece covers the heading or buttons (desktop)', await p.locator('.brand-cta').evaluate((e) => { const ov = (a, b) => a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom; const text = [e.querySelector('h2'), ...e.querySelectorAll('.brand-cta__actions a')].map((x) => x.getBoundingClientRect()); return [...e.querySelectorAll('.brand-cta__float')].every((f) => { const r = f.getBoundingClientRect(); return r.width === 0 || text.every((t) => !ov(r, t)); }); }));
  // ritual timeline (pattern from daytwo.app): rail fills with scroll, leaf markers pop as the tip passes
  const tl = () => p.evaluate(() => ({ p: +document.querySelector('.ritual-timeline__rail').style.getPropertyValue('--p'), hits: [...document.querySelectorAll('[data-ritual-mark]')].map((m) => m.classList.contains('is-hit')), live: document.querySelector('[data-ritual-timeline]').hasAttribute('data-live') }));
  ok('ritual timeline: three steps, each with the Mako leaf marker and its photo', await p.evaluate(() => document.querySelectorAll('.ritual-timeline__step').length === 3 && document.querySelectorAll('.ritual-timeline__mark svg').length === 3 && [...document.querySelectorAll('.ritual-timeline__window img')].every((i) => i.alt.length > 10)));
  ok('ritual timeline: heading uses two lines and photos fill their panels', await p.evaluate(() => document.querySelectorAll('#why-principles > span').length === 2 && [...document.querySelectorAll('.ritual-timeline__window img')].every(i => getComputedStyle(i).objectFit === 'cover' && Math.abs(i.getBoundingClientRect().width - i.parentElement.clientWidth) < 2)));
  ok('ritual timeline: heading stays pinned while the steps scroll', await p.$eval('.ritual-timeline__head', (e) => getComputedStyle(e).position === 'sticky'));
  const tlTop = await p.$eval('[data-ritual-timeline]', (e) => e.getBoundingClientRect().top + scrollY);
  await p.evaluate((y) => scrollTo({ top: y + 200, behavior: 'instant' }), tlTop); await p.waitForTimeout(250);
  const t1 = await tl();
  await p.evaluate((y) => scrollTo({ top: y + 900, behavior: 'instant' }), tlTop); await p.waitForTimeout(250);
  const t2 = await tl();
  ok('ritual timeline: rail fills as the page scrolls', t1.live && t1.p > 0 && t1.p < 1 && t2.p > t1.p, JSON.stringify([t1, t2]));
  const inOrder = (h) => h.every((v, i) => i === 0 || !v || h[i - 1]); // lit markers are always the top ones
  const lit = (h) => h.filter(Boolean).length;
  ok('ritual timeline: markers light up in order as the tip passes them', inOrder(t1.hits) && inOrder(t2.hits) && lit(t1.hits) >= 1 && lit(t1.hits) < 3 && lit(t2.hits) > lit(t1.hits), JSON.stringify([t1.hits, t2.hits]));
  await p.waitForTimeout(150);
  ok('ritual timeline: a passed marker ripples', await p.$eval('[data-ritual-mark].is-hit .ritual-timeline__wave', (e) => getComputedStyle(e).animationName === 'ritual-wave'));
  await p.evaluate((y) => scrollTo({ top: y - 600, behavior: 'instant' }), tlTop); await p.waitForTimeout(250);
  ok('ritual timeline: scrolling back resets the markers', (await tl()).hits.every((h) => !h));
  // everyday-athlete moments: centred head, three cards, ASCII matcha leaves drifting behind
  ok('moments: centred heading over three cards, each with a line and a photo', await p.evaluate(() => getComputedStyle(document.querySelector('.why-moments__head')).textAlign === 'center' && [...document.querySelectorAll('.why-moments__card')].length === 3 && [...document.querySelectorAll('.why-moments__card')].every((c) => c.querySelector('h3') && c.querySelector('p').textContent.length > 10 && c.querySelector('img').alt.length > 10)));
  await p.$eval('.why-moments', (e) => scrollTo({ top: e.getBoundingClientRect().top + scrollY - 100, behavior: 'instant' }));
  await p.waitForFunction(() => document.querySelector('.why-moments').dataset.playing === 'true'); await p.waitForTimeout(600);
  const field = () => p.evaluate(() => {
    const c = document.querySelector('.why-moments__field'); const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data;
    let painted = 0, sum = 0; for (let i = 3; i < d.length; i += 4 * 7) { if (d[i] > 0) { painted++; sum += i; } }
    return { painted, sum };
  });
  const f1 = await field(); await p.waitForTimeout(700); const f2 = await field();
  ok('moments: letter-tile matcha shapes are drawn and drift', f1.painted > 200 && f2.sum !== f1.sum, JSON.stringify([f1.painted, f2.painted]));
  ok('moments: the pond ends well before the next section', await p.evaluate(() => { const pond = document.querySelector('.why-moments__pond').getBoundingClientRect(); const sec = document.querySelector('.why-moments').getBoundingClientRect(); return sec.bottom - pond.bottom >= 60; }));
  ok('moments: the pond sits behind the cards', await p.evaluate(() => { const pond = document.querySelector('.why-moments__pond'); const card = document.querySelector('.why-moments__card'); const r = card.getBoundingClientRect(); const hit = document.elementFromPoint(r.left + r.width / 2, r.top + 40); return getComputedStyle(pond).zIndex === '-1' && card.contains(hit); }));
  ok('why-mako timeline uses milk background without grid lines', await p.locator('.why-pond').evaluate(e=>getComputedStyle(e).backgroundColor==='rgb(247, 241, 223)' && !e.querySelector('.why-pond__grid')));
  ok('moments: photos zoom only their image layer on hover', await p.locator('.why-moments__window').first().evaluate((e) => getComputedStyle(e.querySelector('img')).transitionProperty.includes('transform')));
  ok('why-mako: ritual steps are three numbered cards in flat brand colours', await p.evaluate(() => { const c = [...document.querySelectorAll('.why-steps__card')]; const cs = c.map((x) => getComputedStyle(x)); return c.length === 3 && cs.every((x) => x.backgroundImage === 'none') && JSON.stringify(cs.map(x=>x.backgroundColor)) === JSON.stringify(['rgb(184, 217, 78)','rgb(36, 58, 41)','rgb(184, 217, 78)']) && c.map((x) => x.querySelector('.why-steps__n').textContent).join() === '01,02,03' && c.every((x) => x.querySelector('.why-steps__side')); }));
  ok('why-mako: each step photo sits in a clover shape below its text and loads', await p.evaluate(async () => { document.querySelector('#daily-ritual').scrollIntoView(); const cards = [...document.querySelectorAll('.why-steps__card')]; const imgs = cards.map((c) => c.querySelector('.why-steps__photo img')); await Promise.all(imgs.map((i) => i.decode().catch(() => {}))); return imgs.every((i) => i.naturalWidth > 0 && i.alt.length > 10) && cards.every((c) => { const ph = c.querySelector('.why-steps__photo'); return getComputedStyle(ph).maskImage.includes('circle') && ph.getBoundingClientRect().top >= c.querySelector('p').getBoundingClientRect().bottom; }); }));
  ok('why-mako: closing heading keeps "what goes in?" together', await p.$eval('.brand-cta h2', (h) => { const t = h.firstChild; const top = (w) => { const k = t.textContent.indexOf(w); const r = document.createRange(); r.setStart(t, k); r.setEnd(t, k + w.length); return Math.round(r.getBoundingClientRect().top); }; return top('what') === top('in?') && top('Curious') < top('what'); }));
  await p.locator('.why-story').evaluate(e => scrollTo({top:e.getBoundingClientRect().top+scrollY,behavior:'instant'}));
  await p.waitForFunction(()=>document.querySelector('.site-header').classList.contains('is-over-dark'));
  ok('Why Mako navigation stays legible over the forest section',await p.locator('.site-header').evaluate(e=>getComputedStyle(e).color==='rgb(247, 241, 223)'));

  await p.locator('.nav').getByRole('link',{name:'Science',exact:true}).click();await p.waitForURL('**/science');
  ok('Science navigation opens its own page',await p.locator('h1').count()===1 && await p.locator('#matcha, #creatine').count()===2);
  ok('Science navigation has current-page state',await p.locator('.nav a[aria-current="page"]').getAttribute('href')==='/science');
  await p.waitForFunction(()=>document.querySelector('[data-science-hero]').classList.contains('is-revealed'));
  ok('Science hero uses a loaded full-width image and legible overlay header',await p.evaluate(()=>{const h=document.querySelector('[data-science-hero]');const i=h.querySelector('img');return i.complete && i.naturalWidth>0 && h.getBoundingClientRect().width===innerWidth && document.querySelector('.site-header').classList.contains('site-header--overlay');}));
  ok('Science evidence reuses the three-step sticky timeline',await p.evaluate(()=>document.querySelector('#evidence-title').closest('[data-ritual-timeline]').querySelectorAll('.ritual-timeline__step').length===3 && getComputedStyle(document.querySelector('.ritual-timeline__head')).position==='sticky'));
  const evidenceTop=await p.$eval('[data-ritual-timeline]',e=>e.getBoundingClientRect().top+scrollY);
  await p.evaluate(y=>scrollTo({top:y+200,behavior:'instant'}),evidenceTop);await p.waitForTimeout(250);
  const scienceP1=await p.$eval('.ritual-timeline__rail',e=>+e.style.getPropertyValue('--p'));
  await p.evaluate(y=>scrollTo({top:y+850,behavior:'instant'}),evidenceTop);await p.waitForTimeout(250);
  const scienceP2=await p.$eval('.ritual-timeline__rail',e=>+e.style.getPropertyValue('--p'));
  ok('Science evidence rail advances with scroll',scienceP1>0 && scienceP2>scienceP1 && scienceP2<=1);
  await p.evaluate(()=>scrollTo({top:0,behavior:'instant'}));
  ok('Science ingredient links retain their research references',await p.locator('.ingredient-guide > a[target="_blank"]').evaluateAll(links=>links.length===2 && links.every(a=>/^https:\/\//.test(a.href) && a.rel.includes('noopener'))));
  ok('Science omits the removed source section and Sources jump',await p.locator('#sources, .science-jumps a[href="#sources"]').count()===0);
  ok('Science ingredient cards omit the numbered note row and retain source links',await p.locator('.formula__grid').evaluate(e=>!e.querySelector('.ingredient-guide__top') && e.querySelectorAll('.ingredient-guide > .brand-link').length===2));
  ok('Science shares the compact illustrated CTA with faded side grids',await p.locator('.brand-cta').evaluate(e=>e.classList.contains('brand-cta--illustrated') && e.clientHeight<=520 && getComputedStyle(e,'::before').maskImage.includes('linear-gradient')));
  ok('new Science copy excludes old unsupported statistics and unrelated copy',!/10–20%|11\.35|AG1|gummy|cycle support/i.test(await p.locator('main').innerText()));
  await p.locator('.science-jumps a[href="#creatine"]').click();
  await p.waitForFunction(()=>{const y=document.querySelector('#creatine').getBoundingClientRect().top;return y>0&&y<250;});
  ok('ingredient jump lands below sticky navigation',await p.locator('#creatine').evaluate(e=>e.getBoundingClientRect().top>=document.querySelector('.site-header').getBoundingClientRect().height));
  const faq=p.locator('[data-faq] details').nth(1);await faq.locator('summary').focus();await p.keyboard.press('Enter');await p.waitForTimeout(350);
  ok('Science FAQ opens with keyboard',await faq.getAttribute('open')!==null);
  await p.locator('.brand-cta').scrollIntoViewIfNeeded();await p.waitForFunction(()=>document.querySelector('.brand-cta').dataset.playing==='true');
  ok('closing banner: matcha floats bob only while on screen',await p.locator('.brand-cta').evaluate(e=>{const f=[...e.querySelectorAll('.brand-cta__float')];return f.length>=5 && f.every(x=>getComputedStyle(x).animationName==='brand-cta-bob' && getComputedStyle(x).animationPlayState==='running');}));
  ok('Science shop CTA uses the shop route',await p.locator('.brand-cta a').first().getAttribute('href')==='/shop');
  await p.evaluate(()=>scrollTo({top:0,behavior:'instant'}));await p.screenshot({path:out+'/science-desktop.jpg',type:'jpeg',quality:80});
  ok('new brand pages have no page errors',errors.length===0,errors.join('; '));await ctx.close();
}
// The tablet height cap must not shrink the hero's automatic width.
{
  const ctx=await context({reducedMotion:'reduce'});const p=await ctx.newPage();
  for(const [width,height] of [[390,844],[768,600],[820,1180],[900,600],[1024,768],[1440,900]]){
    await p.setViewportSize({width,height});await p.goto(base+'/science',{waitUntil:'networkidle'});
    await p.locator('[data-science-hero] img').evaluate(i=>i.decode());
    ok(`Science hero image covers full width at ${width}x${height}`,await p.evaluate(()=>{const h=document.querySelector('[data-science-hero]').getBoundingClientRect();return ['.science-hero__media','.science-hero picture','.science-hero img'].every(s=>{const r=document.querySelector(s).getBoundingClientRect();return Math.abs(r.left-h.left)<1 && Math.abs(r.right-h.right)<1;});}));
  }
  await ctx.close();
}
for(const mode of ['no-js','reduced-motion']){
  const ctx=await b.newContext({viewport:{width:390,height:844},javaScriptEnabled:mode!=='no-js',reducedMotion:'reduce'});const p=await ctx.newPage();
  for(const route of ['/why-mako','/science']){
    await p.goto(base+route,{waitUntil:'networkidle'});
    ok(`${mode}: ${route} content and CTA remain available`,await p.locator('h1').isVisible() && await p.locator('.brand-cta a').first().getAttribute('href')!==null);
    if(route==='/why-mako') {
      await p.$eval('.why-moments',e=>scrollTo({top:e.getBoundingClientRect().top+scrollY,behavior:'instant'}));await p.waitForTimeout(300);
      ok(`${mode}: moments cards and copy are all there`,await p.locator('.why-moments__card').count()===3 && await p.locator('.why-moments__head h2').isVisible());
      if(mode==='reduced-motion'){const snap=()=>p.$eval('.why-moments__field',c=>c.toDataURL().length+':'+c.toDataURL().slice(-60));const a=await snap();await p.waitForTimeout(600);ok('reduced-motion: matcha leaves hold still',a===await snap());}
    }
    ok(`${mode}: ${route} timeline rail shows full and still`,await p.evaluate(()=>{const f=document.querySelector('.ritual-timeline__fill');return new DOMMatrix(getComputedStyle(f).transform).d===1 && getComputedStyle(document.querySelector('.ritual-timeline__front')).opacity==='0' && !document.querySelector('.ritual-timeline__mark.is-hit');}));
    ok(`${mode}: ${route} banner floats stay still`,await p.locator('.brand-cta').evaluate(e=>[...e.querySelectorAll('.brand-cta__float')].every(x=>getComputedStyle(x).animationName==='none' || getComputedStyle(x).animationPlayState==='paused')));
    await p.screenshot({path:out+route+'-'+mode+'.jpg',type:'jpeg',quality:80});
    if(route==='/science') {
      await p.setViewportSize({width:360,height:844});
      ok(`${mode}: Science cards fit at 360px`,await p.locator('.science-guide').evaluateAll(cards=>cards.every(card=>{const r=card.getBoundingClientRect();return r.left>=0&&r.right<=innerWidth;})));
      await p.setViewportSize({width:390,height:844});
    }

  }
  await ctx.close();
}

// ---------- Athlete photo stands in wherever the film doesn't run ----------
for (const mode of ['data-saver', 'autoplay-denied', 'no-js', 'phone']) {
  const ctx = await context({ viewport: mode === 'phone' ? { width: 390, height: 844 } : { width: 1280, height: 800 }, javaScriptEnabled: mode !== 'no-js' });
  if (mode === 'data-saver') await ctx.addInitScript(() => Object.defineProperty(navigator, 'connection', { value: { saveData: true } }));
  if (mode === 'autoplay-denied') await ctx.addInitScript(() => { HTMLMediaElement.prototype.play = function () { return Promise.reject(new DOMException('Autoplay denied', 'NotAllowedError')); }; });
  const p = await ctx.newPage();
  // A denied hero autoplay leaves its preload request open; test the
  // athlete's actual media state rather than waiting for all page traffic.
  await p.goto(base + '/', { waitUntil: 'domcontentloaded' });
  await p.locator('[data-athlete]').scrollIntoViewIfNeeded();
  await p.locator('.athlete__img').evaluate(i => i.decode());
  await p.waitForTimeout(400);
  ok(`stable athlete photo: ${mode}`, await p.$eval('[data-athlete]', e => e.querySelector('video').paused && getComputedStyle(e.querySelector('video')).opacity === '0' && !e.querySelector('[data-athlete-toggle]') && e.querySelector('.athlete__img').naturalWidth > 0));
  await ctx.close();
}

// ---------- Search engines may index every page except the demo bag and checkout ----------
for (const [route, hidden] of [['/', false], ['/shop', false], ['/shop/mako-daily-5g', false], ['/why-mako', false], ['/science', false], ['/blog', false], ['/cart', true], ['/checkout', true]]) {
  const html = await (await fetch(base + route)).text();
  const robots = html.match(/<meta name="robots" content="([^"]*)"/)?.[1] ?? null;
  ok(`indexing: ${route} ${hidden ? 'stays out of search' : 'can be indexed'}`, hidden ? robots === 'noindex' : robots === null, String(robots));
}

// ---------- The shared footer behaves like the homepage on every route ----------
let footerReference;
for (const route of ['/', '/shop', '/shop/mako-daily-5g', '/cart', '/checkout', '/why-mako', '/science']) {
  const ctx = await context({ viewport: { width: 1280, height: 900 } });
  const p = await ctx.newPage();
  await p.goto(base + route, { waitUntil: 'domcontentloaded' });
  await p.evaluate(() => scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' }));
  await p.waitForFunction(() => document.querySelector('.site-footer').dataset.playing === 'true');
  await p.locator('.fields__img').evaluate(i => i.decode());
  await p.waitForTimeout(1500);
  const signature = await p.$eval('.site-footer', e => {
    const c = e.querySelector('.cols');
    return JSON.stringify({ links: [...e.querySelectorAll('a')].map(a => [a.textContent, a.getAttribute('href')]), columns: getComputedStyle(c).gridTemplateColumns, marquee: e.querySelector('.marquee').getAttribute('aria-label'), gate: e.querySelector('.torii img').getAttribute('src'), field: e.querySelector('.fields__img').getAttribute('src') });
  });
  footerReference ??= signature;
  ok(`footer layout and links match home: ${route}`, signature === footerReference);
  ok(`footer marquee runs: ${route}`, await p.$eval('.site-footer .marquee__track', e => getComputedStyle(e).animationPlayState === 'running'));
  const windy = await p.$eval('[data-grass]', e => e.classList.contains('is-windy'));
  if (windy) {
    const t1 = await p.$eval('[data-grass]', e => e.dataset.windTime);
    await p.waitForTimeout(350);
    ok(`footer grass moves: ${route}`, t1 !== await p.$eval('[data-grass]', e => e.dataset.windTime));
  } else ok(`footer photo fallback visible: ${route}`, await p.$eval('.fields__img', e => getComputedStyle(e).opacity === '1'));
  await p.setViewportSize({ width: 1280, height: 450 });
  await p.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }));
  await p.waitForFunction(() => document.querySelector('.site-footer').dataset.playing === 'false');
  ok(`footer pauses off screen: ${route}`, await p.$eval('.site-footer .marquee__track', e => getComputedStyle(e).animationPlayState === 'paused'));
  await ctx.close();
}

// ---------- First-visit offer ----------
// A first visit to Why Mako (overlay header like home) does not pop the offer.
{
  const ctx = await b.newContext({ viewport: { width: 1440, height: 900 } });
  const q = await ctx.newPage(); await q.goto(base + '/why-mako', { waitUntil: 'networkidle' }); await q.waitForTimeout(500);
  ok('Why Mako first visit: the offer popup does not open on its own', (await q.$eval('[data-offer]', (o) => o.dataset.autoOpen)) !== 'true' && !(await q.isVisible('[data-offer]')));
  await ctx.close();
}
{
  const ctx = await b.newContext({ viewport: { width: 1440, height: 900 } });
  const p = await ctx.newPage(); const errors = []; p.on('pageerror', e => errors.push(e.message));
  await p.goto(base + '/', { waitUntil: 'networkidle' });
  ok('first visit: offer waits rather than opening immediately', !(await p.isVisible('[data-offer]')));
  await p.waitForSelector('[data-offer].is-open', { timeout: 10000 });
  ok('first visit: offer opens automatically and is remembered', await p.evaluate(() => localStorage.getItem('mako-offer-seen-v1') === '1'));
  ok('modal background is inert', await p.$eval('main', e => e.inert));
  ok('products fall into modal', await p.$eval('.offer__tubs', e => getComputedStyle(e).animationName === 'offer-drop') && await p.$eval('.offer__shaker', e => getComputedStyle(e).animationName === 'shaker-drop'));
  await p.waitForTimeout(1800);
  ok('falling products settle', await p.$eval('.offer__tubs', e => e.getAnimations().every(a => a.playState === 'finished')));
  await p.click('.offer__x'); await p.waitForTimeout(300);
  ok('close icon releases background', !(await p.isVisible('[data-offer]')) && !(await p.$eval('main', e => e.inert)));
  await p.reload({ waitUntil: 'networkidle' }); await p.waitForTimeout(8300);
  ok('returning visit: offer stays closed', !(await p.isVisible('[data-offer]')));
  await p.click('[data-offer-trigger]'); await p.waitForTimeout(100);
  ok('returning visitor can reopen and replay animation', await p.isVisible('[data-offer]') && await p.$eval('.offer__tubs', e => e.getAnimations().some(a => a.playState === 'running')));
  await p.click('.offer__dismiss'); await p.waitForTimeout(300);
  await p.click('[data-offer-trigger]'); await p.waitForTimeout(300);
  await p.mouse.click(20, 20); await p.waitForTimeout(300);
  ok('backdrop dismisses offer', !(await p.isVisible('[data-offer]')));
  ok('offer produces no page errors', errors.length === 0, errors.join('; '));
  await ctx.close();
}
{
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' });
  await ctx.addInitScript(() => localStorage.setItem('mako-first-demo-order-complete', '1'));
  const p = await ctx.newPage();
  await p.goto(base + '/', { waitUntil: 'networkidle' }); await p.waitForTimeout(8300);
  ok('completed first order suppresses automatic offer', !(await p.isVisible('[data-offer]')));
  await p.click('[data-offer-trigger]');
  ok('reduced motion: products appear without falling', await p.$eval('.offer__tubs', e => getComputedStyle(e).animationName === 'none'));
  ok('mobile modal fits the screen', await p.$eval('[role=dialog]', e => { const r = e.getBoundingClientRect(); return r.left >= 0 && r.right <= innerWidth && r.top >= 0 && r.bottom <= innerHeight; }));
  await p.locator('.offer__dismiss').scrollIntoViewIfNeeded();
  await p.click('.offer__dismiss');
  ok('mobile dismiss remains reachable', !(await p.isVisible('[data-offer]')));
  await ctx.close();
}
{
  const ctx = await b.newContext();
  await ctx.addInitScript(() => { Object.defineProperty(window, 'localStorage', { get() { throw new Error('blocked'); } }); });
  const p = await ctx.newPage(); const errors = []; p.on('pageerror', e => errors.push(e.message));
  await p.goto(base + '/shop', { waitUntil: 'networkidle' }); await p.waitForTimeout(8300);
  ok('shop never auto-opens the welcome offer', !(await p.isVisible('[data-offer]')));
  await p.click('[data-offer-trigger]');
  ok('blocked localStorage: offer uses session fallback', await p.evaluate(() => sessionStorage.getItem('mako-offer-seen-v1') === '1'));
  ok('blocked storage: modal has no page errors', errors.length === 0, errors.join('; '));
  await ctx.close();
}

// Scroll-only navigation preserves keyboard access and stable layout.
{
  const ctx = await context({ viewport:{width:1467,height:756}, reducedMotion:'reduce' });
  const p = await ctx.newPage();
  await p.goto(base+'/',{waitUntil:'networkidle'});
  const opacity = () => p.locator('.site-header .bar').evaluate(e=>getComputedStyle(e).opacity);
  ok('navigation is visible while idle',await opacity()==='1');
  ok('desktop first viewport includes press logos',await p.locator('.press__logo').first().evaluate(e=>e.getBoundingClientRect().bottom<=innerHeight));
  ok('ingredient guides link to matching Science sections',JSON.stringify(await p.locator('.ingredients .details a').evaluateAll(a=>a.map(x=>x.getAttribute('href'))))===JSON.stringify(['/science#creatine','/science#matcha']));
  ok('ingredient guides have distinct relevant copy',await p.locator('.ingredients .details').evaluate(e=>!e.textContent.includes('AG1') && new Set([...e.querySelectorAll('article p')].map(x=>x.textContent)).size===2));
  ok('secondary green surfaces share the research button colour',await p.evaluate(()=>getComputedStyle(document.documentElement).getPropertyValue('--secondary-green').trim()==='#b8d94e' && getComputedStyle(document.querySelector('.study__cta')).backgroundColor==='rgb(184, 217, 78)'));

  ok('hero copy sits above its bottom edge with breathing room',await p.locator('.hero').evaluate(e=>{const h=e.getBoundingClientRect(),c=e.querySelector('.hero__copy').getBoundingClientRect();return h.bottom-c.bottom>=40&&h.bottom-c.bottom<=73&&c.top>h.top+h.height*.2;}));
  await p.evaluate(()=>scrollTo({top:300,behavior:'instant'}));
  await p.waitForFunction(()=>!document.querySelector('.site-header').classList.contains('is-nav-active'));
  ok('scrolling down hides navigation',await opacity()==='0');
  await p.waitForTimeout(1200);
  ok('navigation shows after scrolling stops',await opacity()==='1');
  await p.evaluate(()=>scrollTo({top:200,behavior:'instant'}));await p.waitForTimeout(100);
  ok('scrolling back up reveals navigation',await opacity()==='1');
  await p.locator('.nav__link').first().focus();
  await p.waitForTimeout(1200);
  ok('keyboard focus reveals and holds navigation',await opacity()==='1');
  await p.evaluate(()=>document.activeElement.blur());await p.waitForTimeout(1200);
  ok('navigation remains available after focus leaves',await opacity()==='1');
  await ctx.close();
  const plain=await b.newContext({javaScriptEnabled:false});const reader=await plain.newPage();
  await reader.goto(base+'/');
  ok('navigation stays visible without JavaScript',await reader.locator('.site-header .bar').evaluate(e=>getComputedStyle(e).opacity==='1'));
  await plain.close();
}


// Journal cards navigate to real reading pages, including clicks on the image.
{
  const ctx = await context({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
  const p = await ctx.newPage();
  await p.goto(base + '/');
  const story = p.locator('.story').first();
  await story.scrollIntoViewIfNeeded();
  await story.click({ position: { x: 40, y: 40 } });
  await p.waitForURL('**/blog/routine-reset');
  ok('homepage story image opens full article', await p.locator('.journal h1').textContent() === 'Why Your Routine May Need a Reset');
  await p.goto(base + '/blog');
  ok('journal listing has all four article cards',await p.locator('.journal-card').count()===4);
  const destinations=await p.locator('.journal-card').evaluateAll(cards=>cards.map(c=>c.getAttribute('href')));
  for(const path of destinations) { const response=await p.goto(base+path); ok(`journal route ${path} resolves`,response.status()===200 && await p.locator('.journal__body').count()===1); }
  await p.goto(base + '/science');
  const links = await p.locator('.science-guide').evaluateAll(cards=>cards.map(c=>c.getAttribute('href')));
  ok('all Science reading cards link to unique articles', links.length === 3 && new Set(links).size === 3 && links.every(h=>h.startsWith('/blog/')));
  await p.locator('.science-guide').first().click({ position: { x: 40, y: 40 } });
  await p.waitForURL('**/blog/matcha-meets-muscle');
  ok('Science reading card image opens full article', await p.locator('.journal__body section').count() === 3);
  await ctx.close();
  const plain = await b.newContext({ javaScriptEnabled: false, viewport: { width: 390, height: 844 } });
  const reader = await plain.newPage();
  for (const slug of ['routine-reset','matcha-meets-muscle','5g-explained','daily-ritual']) {
    const response = await reader.goto(base + '/blog/' + slug);
    ok(`article ${slug} is readable without JavaScript`, response.status() === 200 && await reader.locator('.journal__body p').count() >= 6);
  }
  await plain.close();
}

// Claimed first-order prices remain consistent through the local checkout.
{
  const ctx=await context({viewport:{width:1440,height:900},reducedMotion:'reduce'});const p=await ctx.newPage();
  await p.goto(base+'/science',{waitUntil:'networkidle'});await p.click('[data-offer-trigger]');await p.click('[data-offer-claim]');
  await p.waitForURL('**/shop?offer=welcome25');
  ok('claim opens discounted shop with offer pills',await p.locator('.scard:visible [data-offer-sticker]:visible').count()===3 && await p.locator('.scard [data-offer-price]').first().textContent()==='$74.25');
  await p.locator('.scard').nth(1).locator('[data-shop-add]').click();
  ok('add opens side bag with checkout action',await p.locator('[data-cart-drawer]').isVisible() && await p.locator('[data-drawer-continue]').isVisible());
  ok('reduced motion skips drawer entrance animation',await p.locator('[data-cart-drawer]').evaluate(e=>getComputedStyle(e).animationName==='none'));
  await p.locator('[data-drawer-checkout] a').click();await p.waitForURL('**/cart');
  ok('claimed offer carries to bag',await p.textContent('[data-subtotal]')==='$6');
  await p.goto(base+'/checkout',{waitUntil:'networkidle'});ok('claimed offer carries to checkout',await p.textContent('[data-subtotal]')==='$6');
  await fillDelivery(p);await p.click('[data-shipping]');await p.click('[data-place]');ok('offer confirmation retains discounted total',await p.textContent('[data-done-total]')==='$6');
  await p.goto(base+'/shop?offer=welcome25',{waitUntil:'networkidle'});
  ok('completed first order cannot claim again',await p.locator('[data-offer-sticker]:visible').count()===0 && await p.locator('.scard [data-offer-price]').first().textContent()==='$99');
  await p.goto(base+'/blog/5g-explained',{waitUntil:'networkidle'});
  ok('5G lead is high-resolution and uncropped',await p.locator('.journal__image').evaluate(i=>getComputedStyle(i).objectFit==='contain' && i.getAttribute('srcset').includes('2748w')));
  ok('related reading uses shared photo/glass story cards',await p.locator('.journal-related .story').count()===3 && await p.locator('.journal-related .story__foot').count()===3);
  await ctx.close();
}
{
  const ctx=await context({viewport:{width:1440,height:900}});const p=await ctx.newPage();await p.goto(base+'/shop/iced-matcha-latte',{waitUntil:'networkidle'});await p.locator('[data-single-product] button').click();
  ok('product add opens accessible side bag',await p.locator('[data-cart-drawer]').isVisible());
  await p.keyboard.press('Escape');
  ok('Escape closes bag and restores add-button focus',!(await p.locator('[data-cart-drawer]').isVisible()) && await p.locator('[data-single-product] button').evaluate(e=>e===document.activeElement));
  await ctx.close();
}

// Drawer edits and review remain usable on a small screen.
{
  const ctx=await context({viewport:{width:390,height:844},reducedMotion:'reduce'});
  const p=await ctx.newPage();
  await p.goto(base+'/shop/mako-daily-5g',{waitUntil:'networkidle'});
  await p.locator('.purchase__add').click();
  await p.locator('[data-drawer-action="plus"]').click();
  ok('drawer quantity updates total',await p.textContent('[data-drawer-total]')==='$534');
  await p.locator('[data-drawer-lines] select').selectOption('daily-5g-once');
  ok('drawer plan switch preserves quantity',await p.textContent('[data-drawer-total]')==='$248');
  await p.locator('[data-drawer-email]').fill('alex@example.test');
  await p.locator('[data-drawer-continue]').click();await p.waitForURL('**/checkout');
  ok('drawer email transfers once',await p.inputValue('[data-delivery] [name="email"]')==='alex@example.test' && await p.evaluate(()=>sessionStorage.getItem('mako-checkout-contact'))===null);
  ok('confirm unavailable before shipping review',!await p.locator('[data-place]').isVisible());
  await fillDelivery(p);await p.click('[data-shipping]');
  ok('shipping review contains entered address',await p.locator('[data-shipping-review]').innerText().then(t=>t.includes('12 Example Road')));
  await p.locator('[data-edit-delivery]').click();
  ok('editing preserves delivery details',await p.inputValue('[data-delivery] [name="street"]')==='12 Example Road');
  await p.click('[data-shipping]');await p.click('[data-place]');
  ok('first order includes first-cup tips',await p.locator('[data-first-ritual]').isVisible());
  await p.locator('[data-journey-next]').click();
  ok('matcha tracking explicitly previews next stage',await p.textContent('[data-journey-status]')==='Preview: Preparing');
  await ctx.close();
}

await b.close();
console.log(results.join('\n'));
console.log(`\n${results.filter((r) => r.startsWith('PASS')).length}/${results.length} passed`);
if (results.some((r) => r.startsWith('FAIL'))) process.exitCode = 1;
