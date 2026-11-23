// Abre la app con el seed y lista botones visibles + captura. Uso: node explore.mjs <out.png> [clickText...]
import puppeteer from 'puppeteer-core';
import fs from 'fs';
const seed = JSON.parse(fs.readFileSync(new URL('./seed.json', import.meta.url)));
const [out, ...clicks] = process.argv.slice(2);
const browser = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true });
const page = await browser.newPage();
await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 3, isMobile: true, hasTouch: true });
await page.evaluateOnNewDocument((s) => {
  if (sessionStorage.getItem('seeded')) return;
  localStorage.clear();
  for (const [k, v] of Object.entries(s)) localStorage.setItem('caloru_' + k, JSON.stringify(v));
  sessionStorage.setItem('seeded', '1');
}, seed);
await page.goto('http://localhost:5173/', { waitUntil: 'networkidle2' });
await new Promise((r) => setTimeout(r, 3500));
for (const t of clicks) {
  if (t.startsWith('wait:')) { await new Promise((r) => setTimeout(r, +t.slice(5))); continue; }
  if (t.startsWith('type:')) { const [sel, txt] = t.slice(5).split('|'); await page.type(sel, txt, { delay: 40 }); await new Promise((r) => setTimeout(r, 1200)); continue; }
  if (t.startsWith('scroll:')) { await page.evaluate((y) => { document.querySelectorAll('*').forEach(e => { if (e.scrollHeight > e.clientHeight + 50 && getComputedStyle(e).overflowY !== 'visible') e.scrollTop = y; }); window.scrollTo(0, y); }, +t.slice(7)); await new Promise((r) => setTimeout(r, 600)); continue; }
  const ok = await page.evaluate((txt) => {
    const els = [...document.querySelectorAll('button,[role=button],div,span')].filter((e) => e.offsetParent && e.textContent.trim() === txt);
    const el = els.find((e) => e.tagName === 'BUTTON') || els[els.length - 1];
    if (el) { (el.closest('button') || el).click(); return true; }
    return false;
  }, t);
  console.log('click', t, ok);
  await new Promise((r) => setTimeout(r, 1200));
}
const btns = await page.evaluate(() => [...document.querySelectorAll('button')].filter((b) => b.offsetParent).map((b) => b.textContent.trim().slice(0, 40)).filter(Boolean));
console.log(JSON.stringify(btns));
await page.screenshot({ path: out });
await browser.close();
