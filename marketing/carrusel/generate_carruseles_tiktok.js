/**
 * Calorú — Generador de carruseles TikTok / Instagram
 *
 * Reconstruye el sistema visual de Desktop\Caloru_carrusel (fondo crema,
 * titular negro con segunda línea roja, pie con logo + pill GRATIS) y lo deja
 * versionado en el repo, que el script original se perdió.
 *
 * Renderiza 3 carruseles listos para subir:
 *   once/        6 slides
 *   marraqueta/  6 slides
 *   sopaipilla/  7 slides
 *
 * Uso:  node marketing/carrusel/generate_carruseles_tiktok.js
 *
 * Formato: 1080×1350 (4:5) exportado @2x → 2160×2700. Sirve para TikTok e
 * Instagram. Para 9:16 puro de TikTok, cambia H a 1920 más abajo.
 */
const fs   = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const OUTDIR = __dirname;
const TMPDIR = path.join(__dirname, '.tmp');
const LOGO   = path.join(__dirname, '..', '..', 'public', 'icon-512.png');

const W = 1080;
const H = 1350;   // ← 1920 para 9:16 nativo de TikTok

if (!fs.existsSync(TMPDIR)) fs.mkdirSync(TMPDIR, { recursive: true });
const logoB64 = 'data:image/png;base64,' + fs.readFileSync(LOGO).toString('base64');

// ─── Paleta ───────────────────────────────────────────────────────────────────
const C = {
  red:   '#E23127',
  dark:  '#111111',
  cream: '#F2EFE9',
  body:  '#5C5952',
  muted: '#8A8378',
  white: '#FFFFFF',
  line:  '#E0DAD1',
  ok:    '#1C6E3A',
  warn:  '#B8860B',
};

const FONT  = `'Segoe UI', system-ui, -apple-system, 'Helvetica Neue', Arial, sans-serif`;
const EMOJI = `'Segoe UI Emoji', 'Apple Color Emoji', sans-serif`;

// ─── Piezas reutilizables ─────────────────────────────────────────────────────

/** Titular a dos tonos: primera línea negra, segunda roja. */
const titular = (l1, l2, sub) => `
  <div>
    <div style="font-size:82px;font-weight:800;line-height:1.04;letter-spacing:-2.5px;color:${C.dark};">${l1}</div>
    ${l2 ? `<div style="font-size:82px;font-weight:800;line-height:1.04;letter-spacing:-2.5px;color:${C.red};">${l2}</div>` : ''}
    ${sub ? `<div style="font-size:34px;font-weight:600;color:${C.body};margin-top:26px;line-height:1.3;">${sub}</div>` : ''}
  </div>`;

/** Pie de página: logo + caloru.cl a la izquierda, pill GRATIS a la derecha. */
const pie = (pill = 'GRATIS') => `
  <div style="display:flex;align-items:center;justify-content:space-between;">
    <div style="display:flex;align-items:center;gap:22px;">
      <div style="width:84px;height:84px;border-radius:50%;background:${C.red};flex:none;
        display:flex;align-items:center;justify-content:center;color:${C.white};
        font-size:56px;font-weight:800;line-height:1;padding-bottom:6px;">C</div>
      <div>
        <div style="font-size:38px;font-weight:800;color:${C.dark};line-height:1.1;">Calorú</div>
        <div style="font-size:26px;color:${C.muted};margin-top:2px;">caloru.cl</div>
      </div>
    </div>
    <div style="background:${C.dark};color:${C.white};font-size:30px;font-weight:800;
      letter-spacing:2px;padding:22px 44px;border-radius:50px;">${pill}</div>
  </div>`;

/** Barra de búsqueda estilo app. */
const buscador = (query, tono = 'neutral') => `
  <div style="background:${C.white};border:3px solid ${tono === 'red' ? C.red : C.line};
    border-radius:30px;padding:44px 44px;display:flex;align-items:center;gap:28px;
    box-shadow:0 14px 40px rgba(0,0,0,.06);">
    <span style="font-family:${EMOJI};font-size:52px;">🔍</span>
    <span style="font-size:56px;font-weight:700;color:${C.dark};">${query}</span>
  </div>`;

/** Fila de resultado. estado: 'ok' | 'bad' | 'warn' */
const resultado = (titulo, sub, estado) => {
  const icon = { ok: '✅', bad: '❌', warn: '⚠️' }[estado] || '•';
  const color = { ok: C.ok, bad: C.red, warn: C.warn }[estado] || C.muted;
  return `
  <div style="background:${C.white};border-radius:28px;padding:46px 44px;display:flex;
    align-items:center;gap:32px;box-shadow:0 10px 30px rgba(0,0,0,.05);">
    <span style="font-family:${EMOJI};font-size:56px;flex:none;">${icon}</span>
    <div style="flex:1;">
      <div style="font-size:52px;font-weight:800;color:${estado === 'ok' ? C.dark : color};line-height:1.15;">${titulo}</div>
      ${sub ? `<div style="font-size:33px;color:${C.muted};margin-top:10px;line-height:1.25;">${sub}</div>` : ''}
    </div>
  </div>`;
};

/** Tabs de comida. `activa` la destaca en rojo; null = ninguna. */
const tabsComida = (comidas, activa) => `
  <div style="display:flex;gap:18px;flex-wrap:wrap;">
    ${comidas.map(c => {
      const on = c === activa;
      return `<div style="background:${on ? C.red : C.white};color:${on ? C.white : C.muted};
        border:3px solid ${on ? C.red : C.line};font-size:42px;font-weight:${on ? 800 : 600};
        padding:28px 46px;border-radius:60px;">${c}</div>`;
    }).join('')}
  </div>`;

/** Chips de productos. */
const chips = arr => `
  <div style="display:flex;gap:18px;flex-wrap:wrap;">
    ${arr.map(t => `<div style="background:${C.white};border:2px solid ${C.line};color:${C.dark};
      font-size:40px;font-weight:600;padding:26px 42px;border-radius:60px;">${t}</div>`).join('')}
  </div>`;

/** Cita grande entre comillas. */
const cita = texto => `
  <div style="background:${C.white};border-radius:36px;padding:76px 60px;
    box-shadow:0 16px 44px rgba(0,0,0,.06);position:relative;">
    <div style="position:absolute;top:-10px;left:46px;font-size:170px;font-weight:800;color:${C.red};opacity:.15;">“</div>
    <div style="font-size:62px;font-weight:700;color:${C.dark};line-height:1.25;position:relative;">${texto}</div>
  </div>`;

/** Número grande de paso (App 1, App 2…). */
const paso = (n, total) => `
  <div style="display:flex;align-items:baseline;gap:16px;">
    <span style="font-size:150px;font-weight:800;color:${C.red};letter-spacing:-6px;line-height:1;">${n}</span>
    <span style="font-size:44px;font-weight:700;color:${C.muted};">/ ${total}</span>
  </div>`;

// ─── Layouts de slide ─────────────────────────────────────────────────────────

/** Slide crema estándar: titular arriba, contenido al medio, pie abajo. */
const slideCrema = (contenidoTitular, medio, pill) => ({
  bg: C.cream,
  html: `
    <div style="height:100%;display:flex;flex-direction:column;padding:86px 76px 70px;box-sizing:border-box;">
      ${contenidoTitular}
      <div style="flex:1;display:flex;flex-direction:column;justify-content:center;gap:28px;margin:56px 0;">
        ${medio || ''}
      </div>
      ${pie(pill)}
    </div>`,
});

/** Slide final rojo con el CTA de Google Play. */
const slideCTA = (titulo, bajada) => ({
  bg: C.red,
  html: `
    <div style="position:relative;height:100%;overflow:hidden;">
      <div style="position:absolute;width:520px;height:520px;border-radius:50%;background:rgba(255,255,255,.06);top:-180px;right:-150px;"></div>
      <div style="position:absolute;width:340px;height:340px;border-radius:50%;background:rgba(0,0,0,.05);bottom:-110px;left:-100px;"></div>
      <div style="position:relative;height:100%;display:flex;flex-direction:column;align-items:center;
        justify-content:center;text-align:center;padding:80px 76px;box-sizing:border-box;color:${C.white};">
        <div style="width:180px;height:180px;border-radius:44px;overflow:hidden;background:${C.white};
          box-shadow:0 18px 50px rgba(0,0,0,.22);">
          <img src="${logoB64}" style="width:100%;height:100%;display:block;"/>
        </div>
        <div style="font-size:76px;font-weight:800;letter-spacing:-2px;margin-top:52px;line-height:1.08;">${titulo}</div>
        <div style="font-size:34px;opacity:.9;margin-top:24px;line-height:1.35;max-width:820px;">${bajada}</div>
        <div style="margin-top:56px;background:${C.dark};color:${C.white};font-size:38px;font-weight:800;
          padding:32px 58px;border-radius:60px;display:flex;align-items:center;gap:20px;
          box-shadow:0 16px 40px rgba(0,0,0,.25);">
          <span style="font-family:${EMOJI};">📲</span> Ya en Google Play
        </div>
        <div style="margin-top:34px;font-size:44px;font-weight:800;letter-spacing:-1px;">caloru.cl</div>
        <div style="font-size:27px;opacity:.75;margin-top:14px;">En iPhone: entra a caloru.cl y agrégala a tu inicio</div>
      </div>
    </div>`,
});

// ─── CARRUSEL 1 · LA ONCE ─────────────────────────────────────────────────────
const once = [
  slideCrema(
    titular('Ninguna app sabe', 'qué es la once.', 'Y acá tomamos once todos los días.'),
    [
      tabsComida(['Breakfast', 'Lunch', 'Dinner'], null),
      resultado('¿Y la once dónde va?', 'En las apps gringas, simplemente no existe', 'bad'),
    ].join(''),
  ),
  slideCrema(
    titular('Breakfast, lunch,', 'dinner.', ''),
    cita('¿Y dónde registro el pan con palta de las siete de la tarde?'),
  ),
  slideCrema(
    titular('Calorú sí tiene', 'la once.', 'Cuatro comidas, como come Chile.'),
    [
      tabsComida(['Desayuno', 'Almuerzo', 'Once', 'Cena'], 'Once'),
      resultado('Once registrada', 'Calorías y macros, sin tener que inventar la categoría', 'ok'),
    ].join(''),
  ),
  slideCrema(
    titular('La once no es', '"una merienda".', 'Es una comida, y todos lo sabemos.'),
    cita('Una app chilena no tiene que traducir tus horarios.'),
  ),
  slideCrema(
    titular('Y lo que le pones,', 'también está.', '400+ productos chilenos reales.'),
    chips(['Marraqueta', 'Palta', 'Quesillo', 'Kuchen', 'Té con leche', 'Manjar', 'Hallulla', 'Huevo', 'Jamón']),
  ),
  slideCTA('Tu once, contada de verdad.', 'App chilena, gratis para partir. Descárgala hoy.'),
];

// ─── CARRUSEL 2 · MARRAQUETA ──────────────────────────────────────────────────
const marraqueta = [
  slideCrema(
    titular('Busqué "marraqueta"', 'en una app gringa.', 'Miren lo que me tiró.'),
    [buscador('marraqueta'), resultado('French bread', 'Lo más parecido que supo encontrar', 'bad')].join(''),
  ),
  slideCrema(
    titular('French bread.', '', 'Gracias, supongo.'),
    cita('La marraqueta no es pan francés. Es la marraqueta.'),
  ),
  slideCrema(
    titular('Probé con', '"completo italiano".', 'Peor todavía.'),
    [buscador('completo italiano'), resultado('Hot dog with avocado', 'No. Simplemente no.', 'bad')].join(''),
  ),
  slideCrema(
    titular('En Calorú aparecen', 'al tiro.', 'Con los nombres que usamos acá.'),
    [
      resultado('Marraqueta', 'Panadería · Pan', 'ok'),
      resultado('Completo italiano', 'Platos chilenos', 'ok'),
      resultado('Sopaipilla', 'Platos chilenos', 'ok'),
    ].join(''),
  ),
  slideCrema(
    titular('No es que sean', 'malas apps.', 'Es que no cocinan como nosotros.'),
    chips(['Marraqueta', 'Sopaipilla', 'Completo', 'Cazuela', 'Pebre', 'Chorrillana', 'Mote con huesillo']),
  ),
  slideCTA('Búscalo como lo dices.', '400+ productos chilenos reales. Gratis para partir.'),
];

// ─── CARRUSEL 3 · SOPAIPILLA ──────────────────────────────────────────────────
const sopaipilla = [
  slideCrema(
    titular('Le pedí a 3 apps', 'una sopaipilla.', 'Solo una supo qué era.'),
    cita('3 apps · 1 sopaipilla · 1 sola respuesta decente'),
  ),
  slideCrema(
    titular('App 1', '', 'Escribí "sopaipilla" y no apareció nada.'),
    [paso(1, 3), buscador('sopaipilla'), resultado('Sin resultados', 'Me ofreció "fried dough"', 'bad')].join(''),
  ),
  slideCrema(
    titular('App 2', '', 'Apareció, pero subida por un usuario random.'),
    [paso(2, 3), resultado('Datos que no cuadran', 'Nadie revisó ese número antes de publicarlo', 'warn')].join(''),
  ),
  slideCrema(
    titular('App 3: Calorú', '', 'Sopaipilla, con datos revisados.'),
    [paso(3, 3), resultado('Sopaipilla', 'Platos chilenos · calorías y macros', 'ok')].join(''),
  ),
  slideCrema(
    titular('La diferencia es', 'simple.', 'Las otras traducen. Calorú fue hecha acá.'),
    cita('Una app chilena no necesita adivinar qué comemos.'),
  ),
  slideCrema(
    titular('Y no es solo la', 'sopaipilla.', '400+ productos chilenos reales.'),
    chips(['Cazuela', 'Porotos con riendas', 'Charquicán', 'Empanada de pino', 'Completo', 'Sopaipilla']),
  ),
  slideCTA('Hecha en Chile, para Chile.', 'Ya disponible en Google Play. Gratis para partir.'),
];

// ─── Render ───────────────────────────────────────────────────────────────────
function page(slide) {
  return `<!doctype html><html><head><meta charset="utf-8"><style>
    *{margin:0;padding:0;box-sizing:border-box;}
    html,body{width:${W}px;height:${H}px;}
    body{font-family:${FONT};-webkit-font-smoothing:antialiased;text-rendering:optimizeLegibility;}
    .slide{position:relative;width:${W}px;height:${H}px;overflow:hidden;background:${slide.bg};}
  </style></head><body><div class="slide">${slide.html}</div></body></html>`;
}

function render(nombre, slides) {
  const dir = path.join(OUTDIR, nombre);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  console.log(`\n📁 ${nombre}/`);
  slides.forEach((slide, i) => {
    const n     = String(i + 1).padStart(2, '0');
    const htmlF = path.join(TMPDIR, `${nombre}_${n}.html`);
    const outF  = path.join(dir, `${nombre}_${n}.png`);
    fs.writeFileSync(htmlF, page(slide));
    execFileSync(CHROME, [
      '--headless=new', '--disable-gpu', '--hide-scrollbars',
      '--force-device-scale-factor=2',
      `--window-size=${W},${H}`,
      '--default-background-color=00000000',
      `--screenshot=${outF}`,
      '--virtual-time-budget=1500',
      'file:///' + htmlF.replace(/\\/g, '/'),
    ], { stdio: 'ignore' });
    console.log(`   ✅ ${nombre}_${n}.png`);
  });
}

console.log('Generando carruseles Calorú — TikTok / Instagram');
render('once', once);
render('marraqueta', marraqueta);
render('sopaipilla', sopaipilla);
fs.rmSync(TMPDIR, { recursive: true, force: true });
console.log(`\n🎉 Listo. 19 slides en marketing/carrusel/ (${W * 2}×${H * 2} @2x)`);
