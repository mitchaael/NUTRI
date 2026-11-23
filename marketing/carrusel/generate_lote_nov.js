/**
 * Calorú — Carruseles de noviembre 2026 (TikTok modo Fotos, 9:16).
 * Texto y orden: marketing/plan-contenido-tiktok-nov.md
 *
 * Uso: node marketing/carrusel/generate_lote_nov.js
 * Sale en 1080×1350 (4:5): TikTok muestra las fotos en ~3:4 y corta las 9:16.
 */
const fs   = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const { C, FONT, EMOJI, logoB64, marca } = require('./_base');

const W = 1080, H = 1350; // 4:5 — TikTok recorta las fotos 9:16 en el feed
const OUT = __dirname;

// ─── Piezas ───────────────────────────────────────────────────────────────────

const pie = (pill = 'GRATIS') => `
  <div style="display:flex;align-items:center;justify-content:space-between;">
    <div style="display:flex;align-items:center;gap:22px;">
      ${marca(84)}
      <div>
        <div style="font-size:38px;font-weight:800;color:${C.dark};line-height:1.1;">Calorú</div>
        <div style="font-size:26px;color:${C.muted};margin-top:2px;">caloru.cl</div>
      </div>
    </div>
    <div style="background:${C.dark};color:${C.white};font-size:30px;font-weight:800;
      letter-spacing:2px;padding:22px 44px;border-radius:50px;">${pill}</div>
  </div>`;

const titular = (l1, l2, sub) => `
  <div style="font-size:80px;font-weight:800;line-height:1.04;letter-spacing:-2.5px;color:${C.dark};">${l1}</div>
  ${l2 ? `<div style="font-size:80px;font-weight:800;line-height:1.04;letter-spacing:-2.5px;color:${C.red};margin-top:4px;">${l2}</div>` : ''}
  ${sub ? `<div style="font-size:38px;font-weight:600;color:${C.body};margin-top:22px;line-height:1.3;">${sub}</div>` : ''}`;

/** Burbuja de mensaje enviado (estilo chat). */
const burbuja = (texto, size = 52) => `
  <div style="display:flex;justify-content:flex-end;">
    <div style="max-width:86%;background:${C.red};color:${C.white};font-size:${size}px;font-weight:700;
      line-height:1.25;padding:${Math.round(size*0.6)}px ${Math.round(size*0.75)}px;
      border-radius:${Math.round(size*0.9)}px ${Math.round(size*0.9)}px 12px ${Math.round(size*0.9)}px;
      box-shadow:0 14px 34px rgba(226,49,39,.25);">${texto}</div>
  </div>`;

/** Marco de teléfono dibujado. */
const telefono = (inner, bg = '#FBFAF7') => `
  <div style="margin:0 auto;width:560px;height:700px;border-radius:66px;background:${C.dark};padding:20px;
    box-shadow:0 30px 70px rgba(0,0,0,.22);">
    <div style="width:100%;height:100%;border-radius:60px;background:${bg};overflow:hidden;position:relative;
      display:flex;flex-direction:column;">
      <div style="height:64px;display:flex;justify-content:center;align-items:center;">
        <div style="width:170px;height:34px;border-radius:20px;background:${C.dark};"></div>
      </div>
      <div style="zoom:0.82;flex:1;display:flex;flex-direction:column;">${inner}</div>
    </div>
  </div>`;

const slideClaro = (top, centro, pill) => ({
  bg: C.cream,
  html: `
    <div style="height:100%;display:flex;flex-direction:column;padding:80px 76px 64px;box-sizing:border-box;">
      <div>${top}</div>
      <div style="flex:1;display:flex;flex-direction:column;justify-content:center;">${centro}</div>
      ${pie(pill)}
    </div>`,
});

const slideCTA = () => ({
  bg: C.red,
  html: `
    <div style="position:relative;height:100%;overflow:hidden;">
      <div style="position:absolute;width:640px;height:640px;border-radius:50%;background:rgba(255,255,255,.06);top:-200px;right:-180px;"></div>
      <div style="position:absolute;width:420px;height:420px;border-radius:50%;background:rgba(0,0,0,.05);bottom:-140px;left:-120px;"></div>
      <div style="position:relative;height:100%;display:flex;flex-direction:column;align-items:center;
        justify-content:center;text-align:center;padding:80px 76px;box-sizing:border-box;color:${C.white};">
        <div style="width:180px;height:180px;border-radius:44px;overflow:hidden;background:${C.white};box-shadow:0 18px 50px rgba(0,0,0,.22);">
          <img src="${logoB64}" style="width:100%;height:100%;display:block;"/>
        </div>
        <div style="font-size:104px;font-weight:800;letter-spacing:-3px;margin-top:44px;line-height:1;">Calorú</div>
        <div style="font-size:44px;opacity:.9;margin-top:22px;">Tu nutrición, a tu ritmo</div>
        <div style="margin-top:56px;background:${C.dark};color:${C.white};font-size:44px;font-weight:800;
          padding:36px 64px;border-radius:70px;display:flex;align-items:center;gap:22px;box-shadow:0 16px 40px rgba(0,0,0,.25);">
          <span style="font-family:${EMOJI};">📲</span> Gratis en Google Play
        </div>
        <div style="margin-top:46px;font-size:52px;font-weight:800;letter-spacing:-1px;">caloru.cl</div>
        <div style="font-size:32px;opacity:.8;margin-top:16px;">iPhone: entra a caloru.cl y agrégala a tu inicio</div>
      </div>
    </div>`,
});

// ─── #1 Escríbele lo que comiste ──────────────────────────────────────────────
// Valores de la base de Calorú (App.jsx): Completo italiano 480 kcal (16P/42C/28G),
// Coca-Cola lata 350 ml 140 kcal (0P/39C/0G). La IA estima; por eso el "aprox.".

const fila = (emoji, nombre, det, kcal) => `
  <div style="display:flex;align-items:center;gap:22px;padding:24px 0;border-bottom:2px solid ${C.line};">
    <div style="font-family:${EMOJI};font-size:54px;">${emoji}</div>
    <div style="flex:1;">
      <div style="font-size:34px;font-weight:800;color:${C.dark};">${nombre}</div>
      <div style="font-size:24px;color:${C.muted};margin-top:4px;">${det}</div>
    </div>
    <div style="font-size:34px;font-weight:800;color:${C.dark};">${kcal}</div>
  </div>`;

const macro = (n, l) => `
  <div style="flex:1;background:${C.white};border-radius:22px;padding:20px 0;text-align:center;border:2px solid ${C.line};">
    <div style="font-size:40px;font-weight:800;color:${C.dark};">${n}</div>
    <div style="font-size:22px;color:${C.muted};margin-top:2px;">${l}</div>
  </div>`;

const paso = (n, t) => `
  <div style="display:flex;align-items:center;gap:34px;background:${C.white};border-radius:34px;padding:28px 40px;
    border:2px solid ${C.line};margin-bottom:22px;">
    <div style="width:96px;height:96px;border-radius:50%;background:${C.red};color:${C.white};flex:none;
      display:flex;align-items:center;justify-content:center;font-size:52px;font-weight:800;">${n}</div>
    <div style="font-size:52px;font-weight:800;color:${C.dark};">${t}</div>
  </div>`;

const escribele = [
  slideClaro(
    titular('Le escribí lo que comí a una app.', 'Mira lo que hizo.'),
    `<div style="margin-top:40px;">${burbuja('2 completos italianos y una coca', 64)}
      <div style="text-align:right;font-size:26px;color:${C.muted};margin-top:16px;">Enviado ✓✓</div></div>`),
  slideClaro(
    titular('Sin buscar producto por producto.', null, 'Como mandar un WhatsApp.'),
    telefono(`
      <div style="padding:30px 40px 0;">
        <div style="font-size:24px;font-weight:800;letter-spacing:3px;color:${C.muted};">ALMUERZO</div>
        <div style="font-size:46px;font-weight:800;color:${C.dark};margin-top:8px;line-height:1.1;">¿Qué comiste?</div>
        <div style="font-size:26px;color:${C.muted};margin-top:10px;">Escríbelo como se lo dirías a alguien</div>
      </div>
      <div style="flex:1;"></div>
      <div style="padding:0 30px 40px;">
        <div style="background:${C.white};border:3px solid ${C.red};border-radius:30px;padding:28px 30px;
          font-size:36px;font-weight:600;color:${C.dark};line-height:1.3;">2 completos italianos y una coca<span style="color:${C.red};">|</span></div>
        <div style="margin-top:20px;background:${C.red};color:${C.white};border-radius:26px;padding:26px;text-align:center;
          font-size:34px;font-weight:800;">Calcular ✨</div>
      </div>`)),
  slideClaro(
    titular('Y lo registró solo.', 'Calorías y macros, al tiro.'),
    telefono(`
      <div style="padding:24px 40px 0;flex:1;display:flex;flex-direction:column;">
        <div style="font-size:24px;font-weight:800;letter-spacing:3px;color:${C.muted};">RESULTADO</div>
        ${fila('🌭', 'Completo italiano', '× 2 unidades', '960 kcal')}
        ${fila('🥤', 'Coca-Cola', 'lata 350 ml', '140 kcal')}
        <div style="display:flex;justify-content:space-between;align-items:baseline;margin-top:30px;">
          <div style="font-size:32px;font-weight:800;color:${C.dark};">Total</div>
          <div style="font-size:66px;font-weight:800;color:${C.red};letter-spacing:-2px;">1.100 <span style="font-size:32px;">kcal</span></div>
        </div>
        <div style="display:flex;gap:14px;margin-top:22px;">
          ${macro('32 g', 'Proteína')}${macro('123 g', 'Carbos')}${macro('56 g', 'Grasas')}
        </div>
        <div style="font-size:22px;color:${C.muted};margin-top:18px;text-align:center;">Valores aproximados</div>
      </div>`)),
  slideClaro(
    titular('Pruébalo con lo que sea.', null, 'Funciona con lo que comes de verdad.'),
    `<div style="display:flex;flex-direction:column;gap:30px;margin-top:10px;">
      ${burbuja('pan con palta y un té', 54)}
      ${burbuja('un plato de cazuela', 54)}
      ${burbuja('2 empanadas de pino', 54)}
    </div>`),
  slideClaro(
    titular('Sin pesa.', 'Sin buscar.', 'Escribes, revisas y listo.'),
    `<div style="margin-top:20px;">${paso(1, 'Escribes')}${paso(2, 'Se calcula')}${paso(3, 'Listo')}</div>`,
    'GRATIS PARA PARTIR'),
  slideCTA(),
];

// ─── #2 No me pidió ni el correo ──────────────────────────────────────────────
// Flujo real (App.jsx Onboarding): "Empezar gratis →" → datos y objetivo → plan → app,
// sin login (guestMode). La cuenta se pide recién para IA por texto / guardar en la nube.
// Cazuela de vacuno: 280 kcal por 350 g (base Calorú, id 367).

const campoTachado = (label) => `
  <div style="position:relative;margin-bottom:26px;">
    <div style="font-size:28px;font-weight:700;color:${C.muted};margin-bottom:10px;">${label}</div>
    <div style="height:84px;border-radius:22px;background:${C.white};border:2px solid ${C.line};"></div>
  </div>`;

const opcion = (emoji, t, on) => `
  <div style="display:flex;align-items:center;gap:20px;padding:24px 26px;border-radius:24px;margin-bottom:16px;
    background:${on ? '#FDECEA' : C.white};border:3px solid ${on ? C.red : C.line};">
    <span style="font-family:${EMOJI};font-size:40px;">${emoji}</span>
    <span style="font-size:34px;font-weight:800;color:${C.dark};">${t}</span>
  </div>`;

const sinCorreo = [
  slideClaro(
    titular('Bajé una app de calorías', 'y no me pidió ni el correo.'),
    `<div style="position:relative;margin:20px 40px 0;background:#FBFAF7;border-radius:36px;padding:40px 44px 20px;
        box-shadow:0 20px 50px rgba(0,0,0,.08);">
      <div style="font-size:40px;font-weight:800;color:${C.dark};margin-bottom:28px;">Crear cuenta</div>
      ${campoTachado('Correo')}${campoTachado('Contraseña')}
      <div style="position:absolute;left:-20px;right:-20px;top:50%;height:14px;background:${C.red};border-radius:8px;transform:rotate(-12deg);"></div>
    </div>`),
  slideClaro(
    titular('Paso 1', 'Tocas "Empezar gratis".'),
    telefono(`
      <div style="flex:1;padding:40px 40px 50px;display:flex;flex-direction:column;align-items:center;text-align:center;">
        <img src="${logoB64}" style="width:120px;height:120px;border-radius:30px;"/>
        <div style="font-size:24px;font-weight:800;letter-spacing:3px;color:${C.red};margin-top:40px;">LA APP DE NUTRICIÓN</div>
        <div style="font-size:58px;font-weight:800;color:${C.white};line-height:1.1;margin-top:14px;">Hecha para<br/>los <span style="color:${C.red};">chilenos</span></div>
        <div style="flex:1;"></div>
        <div style="width:100%;background:${C.red};color:${C.white};border-radius:26px;padding:30px;font-size:36px;font-weight:800;">Empezar gratis →</div>
      </div>`, '#0D0D0D')),
  slideClaro(
    titular('Paso 2', 'Le dices tu meta.', 'Peso, altura y objetivo. Un minuto.'),
    telefono(`
      <div style="padding:20px 36px 0;">
        <div style="font-size:44px;font-weight:800;color:${C.dark};line-height:1.1;">¿Cuál es tu objetivo?</div>
        <div style="font-size:26px;color:${C.muted};margin:10px 0 30px;">Ajustamos tus metas diarias</div>
        ${opcion('🔥', 'Bajar de peso', true)}${opcion('⚖️', 'Mantener peso', false)}${opcion('📈', 'Ganar masa muscular', false)}
      </div>`)),
  slideClaro(
    titular('Paso 3', 'Registras tu almuerzo.'),
    telefono(`
      <div style="padding:20px 36px 0;">
        <div style="display:flex;align-items:center;gap:16px;background:${C.white};border:3px solid ${C.red};border-radius:26px;padding:24px 26px;">
          <span style="font-family:${EMOJI};font-size:34px;">🔍</span>
          <span style="font-size:36px;font-weight:600;color:${C.dark};">cazuela</span>
        </div>
        <div style="margin-top:26px;background:${C.white};border:2px solid ${C.line};border-radius:26px;padding:26px;display:flex;align-items:center;gap:20px;">
          <span style="font-family:${EMOJI};font-size:52px;">🍲</span>
          <div style="flex:1;"><div style="font-size:32px;font-weight:800;color:${C.dark};">Cazuela de vacuno</div>
            <div style="font-size:24px;color:${C.muted};margin-top:4px;">1 plato · 350 g</div></div>
          <div style="font-size:32px;font-weight:800;color:${C.dark};">280 kcal</div>
        </div>
        <div style="margin-top:40px;font-size:26px;font-weight:800;letter-spacing:3px;color:${C.muted};">TU DÍA</div>
        <div style="margin-top:14px;height:30px;border-radius:16px;background:${C.line};overflow:hidden;">
          <div style="width:16%;height:100%;background:${C.red};border-radius:16px;"></div></div>
        <div style="margin-top:12px;font-size:26px;color:${C.body};">Almuerzo registrado ✓</div>
      </div>`)),
  slideClaro(
    titular('¿Y la cuenta?', 'Cuando tú quieras.', 'Para guardar en la nube o usar la IA, ahí recién la creas.'),
    `<div style="display:flex;align-items:center;gap:24px;margin-top:20px;">
      <div style="flex:1;background:${C.white};border:3px solid ${C.red};border-radius:30px;padding:36px 24px;text-align:center;">
        <div style="font-size:36px;font-weight:800;color:${C.dark};">Usar sin cuenta</div>
        <div style="font-size:26px;color:${C.muted};margin-top:8px;">desde el día 1</div></div>
      <div style="font-size:60px;color:${C.red};font-weight:800;">→</div>
      <div style="flex:1;background:${C.white};border:2px dashed ${C.muted};border-radius:30px;padding:36px 24px;text-align:center;">
        <div style="font-size:36px;font-weight:800;color:${C.dark};">Crear cuenta</div>
        <div style="font-size:26px;color:${C.muted};margin-top:8px;">opcional</div></div>
    </div>`),
  slideCTA(),
];

// ─── Render ───────────────────────────────────────────────────────────────────

const pagina = (s) => `<!doctype html><html><head><meta charset="utf-8"><style>
  *{margin:0;padding:0;box-sizing:border-box;}
  html,body{width:${W}px;height:${H}px;}
  body{font-family:${FONT};-webkit-font-smoothing:antialiased;}
  .slide{position:relative;width:${W}px;height:${H}px;overflow:hidden;background:${s.bg};}
</style></head><body><div class="slide">${s.html}</div></body></html>`;

function render(nombre, slides) {
  const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
  const dir = path.join(OUT, nombre), tmp = path.join(OUT, '.tmp');
  fs.mkdirSync(dir, { recursive: true }); fs.mkdirSync(tmp, { recursive: true });
  slides.forEach((s, i) => {
    const n = String(i + 1).padStart(2, '0');
    const h = path.join(tmp, `${nombre}_${n}.html`);
    fs.writeFileSync(h, pagina(s));
    execFileSync(CHROME, ['--headless=new', '--disable-gpu', '--hide-scrollbars', '--force-device-scale-factor=1',
      `--window-size=${W},${H}`, `--screenshot=${path.join(dir, `${nombre}_${n}.png`)}`, '--virtual-time-budget=1500',
      'file:///' + h.replace(/\\/g, '/')], { stdio: 'ignore' });
    console.log(`✅ ${nombre}_${n}.png`);
  });
  fs.rmSync(tmp, { recursive: true, force: true });
}

const quiero = process.argv.slice(2);
const sets = { escribele, 'sin-correo': sinCorreo };
for (const [n, s] of Object.entries(sets)) if (!quiero.length || quiero.includes(n)) render(n, s);
