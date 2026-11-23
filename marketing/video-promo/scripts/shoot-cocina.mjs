// Capturas reales de la pestaña Cocina para el video (Chrome headless vía CDP, sin dependencias).
// Requiere: dev server en :5173 y, SOLO mientras se captura, Cocina con isPro forzado en App.jsx.
// Uso: node scripts/shoot-cocina.mjs
import { spawn } from 'node:child_process';
import { writeFileSync, mkdirSync } from 'node:fs';
import path from 'node:path';
import os from 'node:os';

const URL0 = 'http://localhost:5173/';
const OUT = path.resolve('public/screens');
mkdirSync(OUT, { recursive: true });
const PORT = 9335;
const chrome = spawn('C:/Program Files/Google/Chrome/Application/chrome.exe', [
  '--headless=new', `--remote-debugging-port=${PORT}`, '--no-first-run', '--no-default-browser-check',
  `--user-data-dir=${path.join(os.tmpdir(), 'caloru-shoot-cocina')}`, '--hide-scrollbars', '--force-color-profile=srgb', 'about:blank',
], { stdio: 'ignore' });
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
let ws, id = 0; const pending = new Map();
const send = (method, params = {}) => new Promise((res, rej) => { const i = ++id; pending.set(i, { res, rej }); ws.send(JSON.stringify({ id: i, method, params })); });
const ev = async (expr) => { const r = await send('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw new Error(JSON.stringify(r.exceptionDetails).slice(0, 400)); return r.result.value; };

// Captura la página completa (alto real del contenido) a 390 px de ancho × 3
async function shotFull(name) {
  const h = await ev('Math.ceil(document.documentElement.scrollHeight)');
  await send('Emulation.setDeviceMetricsOverride', { width: 390, height: h, deviceScaleFactor: 3, mobile: true });
  await sleep(700);
  const r = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true });
  writeFileSync(path.join(OUT, name + '.png'), Buffer.from(r.data, 'base64'));
  await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 3, mobile: true });
  await sleep(400);
  console.log('saved', name, h + 'px');
}

const dk = (i) => { const d = new Date(); d.setDate(d.getDate() - i); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const F = (id, nombre, marca, cat, porcion, cal, prot, carbs, grasas, emoji) => ({ id, nombre, marca, cat, porcion, cal, prot, carbs, grasas, fibra: 0, azucar: 0, sodio: 0, emoji });
const marraqueta = F(80, 'Marraqueta', 'Artesanal', 'Panes', 80, 230, 7, 44, 2.5, '🍞');
const palta = F(180, 'Palta Hass', 'Natural', 'Frutas', 80, 130, 1.5, 7, 12, '🥑');
const pollo = F(40, 'Pechuga de pollo Ariztía', 'Ariztía', 'Carnes', 100, 110, 23, 0, 1.5, '🍗');
const huevo = F(265, 'Huevo entero grande', 'Natural', 'Huevos', 60, 70, 6, 0.5, 5, '🥚');
const yogurt = F(15, 'Yogurt griego Danone', 'Danone', 'Lácteos', 150, 135, 10, 13, 4, '🥣');
const cazuela = F(431, 'Cazuela de pollo', 'Artesanal', 'Comidas CL', 400, 245, 22, 26, 6, '🍲');
const porotos = F(500, 'Porotos verdes', 'Natural', 'Verduras', 100, 31, 2, 7, 0.2, '🫛');
const it = (o, comida, qty = 1) => ({ ...o, comida, qty, grams: null, uid: Math.random() });

const recetas = [
  { id: 'r1', nombre: 'Pollo al merkén con puré de zapallo', emoji: '🍗', tiempo: '25 min', porciones: 2, porcion_g: 350, calorias: 420, prot: 38, carbs: 30, grasas: 14,
    por_que: 'Usa la pechuga que comes casi todos los días, con un toque bien chileno.',
    ingredientes: [{ item: 'Pechuga de pollo', cantidad: '400 g' }, { item: 'Zapallo camote', cantidad: '500 g' }, { item: 'Merkén', cantidad: '1 cdta' }, { item: 'Aceite de oliva', cantidad: '1 cda' }, { item: 'Cebolla', cantidad: '1/2' }],
    pasos: ['Sazona el pollo con merkén, sal y un chorrito de limón.', 'Cuece el zapallo 15 min y muélelo con un poco de leche.', 'Dora el pollo 6 min por lado y sirve sobre el puré.'] },
  { id: 'r2', nombre: 'Marraqueta con palta y huevo pochado', emoji: '🥑', tiempo: '10 min', porciones: 1, porcion_g: 220, calorias: 390, prot: 16, carbs: 42, grasas: 18,
    por_que: 'Tu desayuno favorito, con más proteína.', ingredientes: [{ item: 'Marraqueta', cantidad: '1' }, { item: 'Palta Hass', cantidad: '1/2' }, { item: 'Huevo', cantidad: '1' }], pasos: ['Tuesta la marraqueta.', 'Pocha el huevo 3 min.', 'Arma con la palta molida.'] },
  { id: 'r3', nombre: 'Porotos verdes salteados con huevo', emoji: '🫛', tiempo: '15 min', porciones: 2, porcion_g: 300, calorias: 260, prot: 17, carbs: 14, grasas: 15,
    por_que: 'Liviano para la cena y con lo que ya tienes.', ingredientes: [{ item: 'Porotos verdes', cantidad: '400 g' }, { item: 'Huevo', cantidad: '3' }], pasos: ['Saltea los porotos.', 'Agrega el huevo batido.', 'Sal y merkén a gusto.'] },
];

try {
  let targets;
  for (let k = 0; k < 120; k++) { try { targets = await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json(); break; } catch { await sleep(250); } }
  ws = new WebSocket(targets.find(t => t.type === 'page').webSocketDebuggerUrl);
  await new Promise(r => ws.addEventListener('open', r));
  ws.addEventListener('message', (e) => { const m = JSON.parse(e.data); if (m.id && pending.has(m.id)) { const p = pending.get(m.id); pending.delete(m.id); m.error ? p.rej(new Error(m.error.message)) : p.res(m.result); } });
  await send('Page.enable'); await send('Runtime.enable');
  await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 3, mobile: true });
  await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-color-scheme', value: 'light' }] });
  await send('Page.navigate', { url: URL0 }); await sleep(2500);

  const tk = dk(0);
  const S = {
    onboarded: true, guestMode: true, nombre: 'Cata', obj: 'bajar', accountType: 'personal',
    perfil: { peso: 64, altura: 163, edad: 29, sexo: 'F', act: '1.55' },
    ['log_' + tk]: [it(marraqueta, 'Desayuno'), it(palta, 'Desayuno'), it(pollo, 'Almuerzo')], ['agua_' + tk]: 5, waterGoal: 8,
    streak: { days: 12, last: tk, graceWeek: '' }, xpTotal: 640, lastVisit: tk, firstLog: true,
    weekHidden: true, inviteHidden: true, reviewAsked: true, reminderAsk: { n: 2, at: Date.now() }, photoCreditsWelcome: true,
    darkMode: false, autoTheme: false, ['insight_' + tk]: '', nutriTourDone: true,
    milestones_shown: { streak7: true, streak14: true, foods_50: true, goal_7: true, first_scan: true },
    achievements_shown: ['streak_3', 'streak_7', 'streak_12'],
    cocina_gustos: { gustos: ['Marraqueta', 'Palta Hass', 'Pechuga de pollo', 'Cazuela', 'Merkén', 'Pastel de choclo'], evitar: ['Cilantro'] },
    cocina_sugeridas: { dia: tk, items: recetas },
  };
  for (let i = 1; i <= 13; i++) S['log_' + dk(i)] = [it(marraqueta, 'Desayuno'), it(palta, 'Desayuno'), it(pollo, 'Almuerzo'), ...(i % 2 ? [it(cazuela, 'Almuerzo')] : [it(yogurt, 'Once')]), ...(i % 3 === 0 ? [it(huevo, 'Cena', 2), it(porotos, 'Cena')] : [])];
  await ev(`(()=>{localStorage.clear(); const S=${JSON.stringify(S)}; for(const [k,v] of Object.entries(S)) localStorage.setItem('caloru_'+k, JSON.stringify(v)); return true;})()`);
  await send('Page.reload'); await sleep(5000);
  // Emojis estilo celular (Windows no trae bien varios)
  await ev(`(()=>{const l=document.createElement('link');l.rel='stylesheet';l.href='https://fonts.googleapis.com/css2?family=Noto+Color+Emoji&display=block';document.head.appendChild(l);const st=document.createElement('style');st.textContent="*{font-family:'Sora','Nunito','Noto Color Emoji',sans-serif !important}";document.head.appendChild(st);return true;})()`);
  await sleep(3000);
  const closeModals = () => ev(`(()=>{const t=['Ahora no','Lo hago después','Cerrar','¡Genial!','Continuar','Seguir']; let n=0; document.querySelectorAll('button').forEach(b=>{ if(t.some(x=>b.textContent.trim().startsWith(x))){ b.click(); n++; } }); return n;})()`);
  await closeModals(); await sleep(600);

  // 1) Inicio con la tarjeta "Tu cocina"
  await shotFull('cocina-inicio');
  // 2) Pestaña Cocina con la primera receta abierta
  await ev(`[...document.querySelectorAll('nav button')].find(b=>b.getAttribute('aria-label')==='Cocina').click()`); await sleep(1200);
  await ev(`(()=>{const h=[...document.querySelectorAll('#root button[aria-expanded]')]; h[0]&&h[0].click(); return h.length;})()`); await sleep(600);
  await shotFull('cocina-full');
  // 3) Mandar ingredientes a la lista + "lo que más como", marcar 2 comprados
  await ev(`(()=>{const b=[...document.querySelectorAll('#root button')].find(x=>x.innerText.trim()==='🛒 A la lista'); b&&b.click(); return !!b;})()`); await sleep(400);
  await ev(`(()=>{const b=[...document.querySelectorAll('#root button')].find(x=>x.innerText.includes('Lo que más como')); b&&b.click(); return !!b;})()`); await sleep(400);
  await ev(`(()=>{const h=[...document.querySelectorAll('#root button[aria-expanded="true"]')]; h.forEach(x=>x.click()); return h.length;})()`); await sleep(400);
  await ev(`(()=>{const c=[...document.querySelectorAll('[role=checkbox]')]; [c[0],c[3]].forEach(x=>x&&x.click()); return c.length;})()`); await sleep(500);
  await shotFull('cocina-lista');
} catch (e) { console.error('ERROR', e); process.exitCode = 1; }
finally { try { ws && ws.close(); } catch {} chrome.kill(); }
