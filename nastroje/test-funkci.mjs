import { chromium } from 'playwright';
import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
const ROOT = fileURLToPath(new URL('../web', import.meta.url));
const types = { '.html':'text/html; charset=utf-8', '.css':'text/css', '.js':'text/javascript', '.webp':'image/webp', '.jpg':'image/jpeg', '.png':'image/png', '.svg':'image/svg+xml', '.woff2':'font/woff2' };
const OUT = process.argv[2] || fileURLToPath(new URL('../screenshoty', import.meta.url));
const b = await chromium.launch({ channel: 'chrome' });
const ctx = await b.newContext({ viewport: { width: 390, height: 844 } });
let formMode = 'ok', posted = null;
await ctx.route('http://irena.test/**', r => { let p = new URL(r.request().url()).pathname; if (p.endsWith('/')) p += 'index.html'; let f = path.join(ROOT, p); if (!fs.existsSync(f)) f += '.html'; r.fulfill({ path: f, contentType: types[path.extname(f)] }); });
await ctx.route('https://formspree.io/**', r => { posted = r.request().postData(); r.fulfill({ status: formMode === 'ok' ? 200 : 500, contentType: 'application/json', body: '{}' }); });
const page = await ctx.newPage();
const errs = []; page.on('pageerror', e => errs.push(e.message)); page.on('console', m => m.type() === 'error' && errs.push(m.text()));
const log = (k, v) => console.log((v ? 'OK   ' : 'FAIL ') + k);
await page.goto('http://irena.test/', { waitUntil: 'networkidle' });

// cookie bar
log('cookie bar visible on first visit', await page.isVisible('#cookies'));
await page.screenshot({ path: OUT + '/cookies-390.png' });
await page.keyboard.press('Tab'); await page.keyboard.press('Tab');
const f1 = await page.evaluate(() => document.activeElement.textContent.trim());
log('Tab reaches cookie bar early (focused: ' + f1 + ')', /zásad|Přijmout/.test(f1));
await page.focus('[data-cookies="nastaveni"]'); await page.keyboard.press('Enter');
log('settings open via keyboard', await page.isVisible('#cookies-volby'));
await page.screenshot({ path: OUT + '/cookies-nastaveni-390.png' });
await page.keyboard.press('Space'); // toggle analytics (focused)
await page.focus('[data-cookies="ulozit"]'); await page.keyboard.press('Enter');
const stored = await page.evaluate(() => JSON.parse(localStorage.getItem('cookie-souhlas')));
log('saved choice analyticke=true videa=false', stored && stored.analyticke === true && stored.videa === false && !(await page.isVisible('#cookies')));
log('consent mode default+update in dataLayer', await page.evaluate(() => dataLayer.filter(a => a[0]==='consent').map(a=>a[1]).join(',') === 'default,update'));
await page.focus('[data-cookies-nastaveni]'); await page.keyboard.press('Enter');
log('footer link reopens settings with saved state', await page.isVisible('#cookies-volby') && await page.isChecked('#cookies-analyticke'));
await page.focus('[data-cookies="odmitnout"]'); await page.keyboard.press('Enter');
log('reject hides bar', !(await page.isVisible('#cookies')));

// FAQ
const sum = page.locator('.faq summary').first();
await sum.focus(); await page.keyboard.press('Enter');
log('FAQ opens with Enter', await page.evaluate(() => document.querySelector('.faq details').open));
await page.keyboard.press('Enter');
log('FAQ closes with Enter', !(await page.evaluate(() => document.querySelector('.faq details').open)));
// references
const rs = page.locator('#reference summary').first();
await rs.focus(); await page.keyboard.press('Space');
log('reference opens with Space', await page.evaluate(() => document.querySelector('#reference details').open));

// company preselect
await page.click('[data-typ="firma"]');
log('company button preselects select', (await page.inputValue('#f-zajem')) === 'Firemní koučink nebo workshop');

// form
await page.focus('#f-jmeno'); await page.keyboard.type('Test Testová');
await page.keyboard.press('Tab'); await page.keyboard.type('test@example.com');
await page.keyboard.press('Tab'); await page.keyboard.press('Tab'); await page.keyboard.press('Tab');
await page.keyboard.type('Zkušební zpráva');
await page.keyboard.press('Tab'); // link in consent
await page.keyboard.press('Tab'); // submit button
log('Tab order reaches submit', await page.evaluate(() => document.activeElement.type === 'submit'));
await page.keyboard.press('Enter'); await page.waitForTimeout(500);
log('success message: ' + (await page.textContent('.formular__stav')), /Děkuji/.test(await page.textContent('.formular__stav')) && /Test/.test(posted || ''));
formMode = 'err';
await page.fill('#f-jmeno', 'A'); await page.fill('#f-email', 'a@b.cz'); await page.fill('#f-zprava', 'x');
await page.click('.formular button[type=submit]'); await page.waitForTimeout(500);
log('error message shown', /nepodařilo/.test(await page.textContent('.formular__stav')));
await page.screenshot({ path: OUT + '/form-chyba-390.png', clip: await page.locator('.formular').boundingBox() });
// empty required -> no submit
await page.fill('#f-jmeno', ''); posted = null; await page.click('.formular button[type=submit]'); await page.waitForTimeout(300);
log('required fields block empty submit', posted === null);

// anchors exist
const missing = await page.evaluate(() => [...document.querySelectorAll('a[href^="#"]')].map(a => a.getAttribute('href')).filter(h => h.length > 1 && !document.querySelector(h)));
log('all anchor links have targets ' + JSON.stringify(missing), missing.length === 0);
log('exactly one H1', (await page.locator('h1').count()) === 1);
const ld = await page.evaluate(() => { try { JSON.parse(document.querySelector('script[type="application/ld+json"]').textContent); return true; } catch (e) { return e.message; } });
log('JSON-LD parses', ld === true);
log('no console errors ' + JSON.stringify(errs), errs.length === 0);
await b.close();
