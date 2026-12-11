import { chromium } from 'playwright';
import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
const ROOT = fileURLToPath(new URL('../web', import.meta.url));
const out = process.argv[2] || fileURLToPath(new URL('../screenshoty', import.meta.url)); const pageUrl = '/' + (process.argv[3] || '').replace(/^index$/, '');
const widths = (process.argv[4] || '390,768,1440,2560').split(',').map(Number);
const types = { '.html':'text/html; charset=utf-8', '.css':'text/css', '.js':'text/javascript', '.webp':'image/webp', '.jpg':'image/jpeg', '.png':'image/png', '.svg':'image/svg+xml', '.woff2':'font/woff2', '.txt':'text/plain', '.xml':'application/xml' };
async function route(r) {
  const u = new URL(r.request().url());
  let p = decodeURIComponent(u.pathname); if (p.endsWith('/')) p += 'index.html';
  let f = path.join(ROOT, p);
  if (!fs.existsSync(f) && fs.existsSync(f + '.html')) f += '.html';
  if (!fs.existsSync(f)) return r.fulfill({ status: 404, path: path.join(ROOT, '404.html'), contentType: types['.html'] });
  r.fulfill({ status: 200, path: f, contentType: types[path.extname(f)] || 'application/octet-stream' });
}
const browser = await chromium.launch({ channel: 'chrome' });
for (const w of widths) {
  const h = w < 800 ? 844 : (w === 2560 ? 1440 : 900);
  const ctx = await browser.newContext({ viewport: { width: w, height: h } });
  await ctx.route('http://irena.test/**', route);
  await ctx.addInitScript(() => { if (!location.search.includes('cookies')) localStorage.setItem('cookie-souhlas', JSON.stringify({analyticke:false,videa:false})); });
  const page = await ctx.newPage();
  const errs = [];
  page.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') errs.push(m.type()+': '+m.text()); });
  page.on('pageerror', e => errs.push('pageerror: ' + e.message));
  await page.goto('http://irena.test' + pageUrl, { waitUntil: 'networkidle' });
  await page.evaluate(() => document.querySelectorAll('.odhal').forEach(e => e.classList.add('je-videt')));
  // trigger lazy images
  await page.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 600) { window.scrollTo(0, y); await new Promise(r => setTimeout(r, 40)); } window.scrollTo(0, 0); });
  await page.waitForTimeout(800);
  const ov = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  const name = pageUrl.replace(/[^a-z0-9]+/gi, '_').replace(/^_|_$/g,'') || 'index';
  if (process.env.SEKCE) { await page.addStyleTag({content:".nav{position:static !important}"}); const els = await page.$$("main > section, footer"); let i=0; for (const el of els) { await el.scrollIntoViewIfNeeded(); await page.waitForFunction(e => [...e.querySelectorAll("img")].every(i => i.complete && i.naturalWidth), el, {timeout: 8000}).catch(()=>console.log("img not loaded in", i)); const id = (await el.getAttribute('id')) || (i===0?'hero':'paticka'); await el.screenshot({ path: `${out}/s${String(i).padStart(2,'0')}-${id}-${w}.png` }); i++; } }
  await page.evaluate(() => Promise.all([...document.images].map(i => { i.loading = "eager"; return i.decode().catch(()=>{}); })));
  await page.waitForTimeout(300);
  await page.screenshot({ path: `${out}/${name}-full-${w}.png`, fullPage: true });
  console.log(name, w, 'overflowX', ov, errs.length ? errs : 'no console errors');
  await ctx.close();
}
await browser.close();
