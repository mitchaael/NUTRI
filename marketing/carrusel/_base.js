/**
 * Calorú — Base compartida de los generadores de carruseles.
 * Paleta, tipografía, piezas de UI y el render con Chrome headless.
 */
const fs   = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const LOGO   = path.join(__dirname, '..', '..', 'public', 'icon-512.png');

const W = 1080;
const H = 1350;

const C = {
  red:      '#E23127',
  redSoft:  '#F8D9D6',
  dark:     '#111111',
  charcoal: '#171614',
  cream:    '#F2EFE9',
  body:     '#5C5952',
  muted:    '#8A8378',
  white:    '#FFFFFF',
  line:     '#E0DAD1',
  ok:       '#1C6E3A',
  warn:     '#B8860B',
};

const FONT  = `'Segoe UI', system-ui, -apple-system, 'Helvetica Neue', Arial, sans-serif`;
const EMOJI = `'Segoe UI Emoji', 'Apple Color Emoji', sans-serif`;

const logoB64 = 'data:image/png;base64,' + fs.readFileSync(LOGO).toString('base64');

/** Marca circular roja con la C. Se dibuja, no se importa, para poder invertirla. */
const marca = (size = 84) => `
  <div style="width:${size}px;height:${size}px;border-radius:50%;background:${C.red};flex:none;
    display:flex;align-items:center;justify-content:center;color:${C.white};
    font-size:${Math.round(size * 0.66)}px;font-weight:800;line-height:1;padding-bottom:${Math.round(size * 0.07)}px;">C</div>`;

/** Pie sobre fondo claro. */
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

/** Etiqueta de pilar, arriba del titular. */
const kicker = (texto, color = C.red) => `
  <div style="display:flex;align-items:center;gap:18px;margin-bottom:30px;">
    <div style="width:56px;height:6px;background:${color};border-radius:4px;"></div>
    <div style="font-size:26px;font-weight:800;letter-spacing:4px;text-transform:uppercase;color:${color};">${texto}</div>
  </div>`;

/** Slide final rojo con el CTA de Google Play. Igual en todas las plantillas. */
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

/** Envuelve un slide en la página HTML de 1080×1350. */
function page(slide) {
  return `<!doctype html><html><head><meta charset="utf-8"><style>
    *{margin:0;padding:0;box-sizing:border-box;}
    html,body{width:${W}px;height:${H}px;}
    body{font-family:${FONT};-webkit-font-smoothing:antialiased;text-rendering:optimizeLegibility;}
    .slide{position:relative;width:${W}px;height:${H}px;overflow:hidden;background:${slide.bg};}
  </style></head><body><div class="slide">${slide.html}</div></body></html>`;
}

/**
 * Renderiza un carrusel a PNG.
 * scale 2 → 2160×2700 (calidad para Instagram y archivo).
 * scale 1 → 1080×1350 (lo que exige TikTok: debe caber en 1080×1920).
 */
function render(outRoot, nombre, slides, scale = 2) {
  const dir    = path.join(outRoot, nombre);
  const tmpDir = path.join(outRoot, '.tmp');
  if (!fs.existsSync(dir))    fs.mkdirSync(dir, { recursive: true });
  if (!fs.existsSync(tmpDir)) fs.mkdirSync(tmpDir, { recursive: true });

  console.log(`\n📁 ${nombre}/`);
  slides.forEach((slide, i) => {
    const n     = String(i + 1).padStart(2, '0');
    const htmlF = path.join(tmpDir, `${nombre}_${n}.html`);
    const outF  = path.join(dir, `${nombre}_${n}.png`);
    fs.writeFileSync(htmlF, page(slide));
    execFileSync(CHROME, [
      '--headless=new', '--disable-gpu', '--hide-scrollbars',
      `--force-device-scale-factor=${scale}`,
      `--window-size=${W},${H}`,
      '--default-background-color=00000000',
      `--screenshot=${outF}`,
      '--virtual-time-budget=1500',
      'file:///' + htmlF.replace(/\\/g, '/'),
    ], { stdio: 'ignore' });
    console.log(`   ✅ ${nombre}_${n}.png`);
  });
  fs.rmSync(tmpDir, { recursive: true, force: true });
}

module.exports = { C, FONT, EMOJI, W, H, logoB64, marca, pie, kicker, slideCTA, page, render };
