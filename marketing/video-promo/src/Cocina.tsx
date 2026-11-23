import React from 'react';
import { AbsoluteFill, Audio, interpolate, Sequence, staticFile, useCurrentFrame, useVideoConfig, Easing } from 'remotion';
import { Backdrop, C, Card, FlagCL, fontFamily, Headline, Logo, Phone, Sub, useIn, useOut } from './ui';
import voz from './cocina-voz.json';

/*
  Video TikTok de la pestaña Cocina (Pro) — voz es-CL + subtítulos palabra por palabra.
  La voz sale de scripts/voz-cocina.py (src/cocina-voz.json + public/cocina/voz-*.mp3).
  Cada escena dura lo que dura su voz + un respiro, así que si cambias el guion el video se reacomoda solo.
*/

const FPS = 30;
const VOFF = 6; // frames de silencio antes de que hable en cada escena
const TAIL = 12; // frames de respiro al final de cada escena
type Palabra = { w: string; t: number; d: number };
type Escena = { id: string; texto: string; palabras: Palabra[]; fin: number };
const ESC: Record<string, Escena> = Object.fromEntries((voz.escenas as Escena[]).map((e) => [e.id, e]));
const dur = (id: string) => Math.ceil(ESC[id].fin * FPS) + VOFF + TAIL;

const ORDEN = ['hook', 'reveal', 'gustos', 'recetas', 'receta', 'lista', 'cta'] as const;
export const COCINA_DURATION = ORDEN.reduce((a, id) => a + dur(id), 0);

const PAD = 80;
const PW = 600; // ancho del celular
const IMG_W = 1170; // ancho real de las capturas (390 px × 3)
/** px de la captura original → px dentro del celular */
const px = (y: number) => (y * PW * 0.93) / IMG_W;

/** Versión sin voz/subtítulos (para usar la voz de TikTok encima) */
const ConVoz = React.createContext(true);

/* ── Subtítulos estilo TikTok: grupos de ~3 palabras, la que suena en amarillo ── */
const Subtitulos: React.FC<{ id: string; top?: number }> = ({ id, top = 1440 }) => {
  const frame = useCurrentFrame();
  const conVoz = React.useContext(ConVoz);
  const t = (frame - VOFF) / FPS;
  const { palabras: ws, texto } = ESC[id];
  // ¿la palabra termina frase? (la voz no trae la puntuación; la saco del guion)
  let cur = 0;
  const corte = ws.map((w) => {
    const i = texto.indexOf(w.w, cur);
    if (i < 0) return false;
    cur = i + w.w.length;
    return /^[.,…?!:;]/.test(texto.slice(cur));
  });
  // agrupar: corta en la puntuación, máximo 3 palabras o 16 letras por grupo
  const grupos: Palabra[][] = [];
  const CHICA = /^(y|e|en|el|la|lo|los|las|de|del|a|al|tu|tus|te|con|que|por|un|una|se)$/i;
  ws.forEach((w, k) => {
    const g = grupos[grupos.length - 1];
    if (!g || (k > 0 && corte[k - 1])) { grupos.push([w]); return; }
    if (g.length >= 5 || g.map((x) => x.w).join(' ').length + w.w.length > 22) {
      // no dejar "y", "de", "el"… colgando al final de un grupo
      const nuevo = [w];
      while (g.length > 1 && CHICA.test(g[g.length - 1].w)) nuevo.unshift(g.pop()!);
      grupos.push(nuevo);
      return;
    }
    g.push(w);
  });
  const gi = grupos.findIndex((g, i) => t < (grupos[i + 1]?.[0].t ?? Infinity) && t >= g[0].t - 0.05);
  if (gi < 0 || !conVoz) return null;
  const g = grupos[gi];
  const start = Math.round((g[0].t) * FPS) + VOFF;
  const pop = interpolate(frame - start, [0, 4], [0.85, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.back(2)) });
  return (
    <div style={{ position: 'absolute', left: 50, right: 50, top, display: 'flex', justifyContent: 'center', zIndex: 50 }}>
      <div style={{ transform: `scale(${pop})`, textAlign: 'center', fontFamily, fontWeight: 800, fontSize: 84, lineHeight: 1.08, letterSpacing: -1.5, textTransform: 'uppercase' }}>
        {g.map((w, i) => {
          const activa = t >= w.t - 0.03 && t < w.t + w.d + 0.15;
          return (
            <span key={i} style={{ display: 'inline-block', margin: '0 12px', color: activa ? C.yellow : 'white', WebkitTextStroke: '3px #140808', paintOrder: 'stroke fill', textShadow: '0 6px 0 #140808, 0 10px 30px rgba(0,0,0,0.45)' }}>{w.w}</span>
          );
        })}
      </div>
    </div>
  );
};

/** Pastilla "NUEVO · PRO" */
const Pill: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => (
  <div style={{ display: 'inline-flex', alignItems: 'center', gap: 12, background: C.yellow, color: C.ink, fontFamily, fontWeight: 800, fontSize: 34, letterSpacing: 1.5, padding: '12px 26px', borderRadius: 999, ...style }}>{children}</div>
);

/** Celular centrado que entra desde abajo y hace scroll entre dos posiciones de la captura */
const PhoneScroll: React.FC<{ src: string; from: number; to: number; at: [number, number]; top?: number; enter?: boolean }> = ({ src, from, to, at, top = 470, enter = false }) => {
  const frame = useCurrentFrame();
  const inn = useIn(0, 15);
  const y = interpolate(frame, at, [px(from), px(to)], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.cubic) });
  return (
    <div style={{ position: 'absolute', left: (1080 - PW) / 2, top: top + (enter ? (1 - inn) * 500 : 0), opacity: enter ? inn : 1 }}>
      <Phone src={src} width={PW} scrollY={y} />
    </div>
  );
};

/* ── 1. Hook ── */
const Hook: React.FC = () => {
  const frame = useCurrentFrame();
  const out = useOut(dur('hook'), 8);
  const items = [
    { t: '🍅 Tomates', y: 820, x: 150, r: -5, d: 34, tachar: false },
    { t: '🧅 Cebolla', y: 960, x: 560, r: 4, d: 40, tachar: false },
    { t: '🍗 Pollo', y: 1100, x: 190, r: 3, d: 46, tachar: true },
    { t: '🥑 Palta', y: 1240, x: 540, r: -3, d: 52, tachar: true },
  ];
  return (
    <AbsoluteFill style={{ opacity: out }}>
      <Backdrop dark />
      <div style={{ position: 'absolute', top: 260, left: PAD, right: PAD }}>
        <Headline lines={[{ text: '¿Qué cocino' }, { text: 'hoy? 🤔', color: C.yellow }]} size={128} light />
      </div>
      {items.map((c, i) => {
        const p = useIn(c.d, 13);
        const strike = interpolate(frame, [c.d + 14, c.d + 22], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
        return (
          <Card key={i} dark style={{ left: c.x, top: c.y + Math.sin((frame + i * 17) / 16) * 7, transform: `rotate(${c.r}deg) scale(${p})`, opacity: p, fontSize: 48, fontWeight: 700 }}>
            <span style={{ position: 'relative', opacity: c.tachar ? 1 - strike * 0.5 : 1 }}>
              {c.t}
              {c.tachar && <span style={{ position: 'absolute', left: -6, right: -6, top: '52%', height: 7, borderRadius: 4, background: C.red, transform: `scaleX(${strike})`, transformOrigin: 'left' }} />}
            </span>
            {c.tachar && <div style={{ fontSize: 26, fontWeight: 600, color: '#FF8A80', marginTop: 4, opacity: strike }}>se te olvidó</div>}
          </Card>
        );
      })}
      <Subtitulos id="hook" top={1500} />
    </AbsoluteFill>
  );
};

/* ── 2. Reveal: llega Cocina ── */
const Reveal: React.FC = () => {
  const out = useOut(dur('reveal'), 8);
  const logo = useIn(0, 11);
  return (
    <AbsoluteFill style={{ opacity: out }}>
      <Backdrop />
      <AbsoluteFill style={{ alignItems: 'center', paddingTop: 300 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 30, transform: `scale(${logo})` }}>
          <Logo size={150} />
          <div style={{ fontFamily, fontWeight: 800, fontSize: 150, letterSpacing: -5, color: C.ink }}>Cocina</div>
        </div>
        <div style={{ marginTop: 40, opacity: useIn(8), transform: `scale(${useIn(8)})` }}><Pill>✨ NUEVO · CALORÚ PRO</Pill></div>
        <div style={{ fontSize: 260, marginTop: 70, transform: `scale(${useIn(14, 9)}) rotate(${(1 - useIn(14, 9)) * -40}deg)` }}>🍳</div>
      </AbsoluteFill>
      <Subtitulos id="reveal" top={1440} />
    </AbsoluteFill>
  );
};

/* ── 3. Tus gustos ── */
const Gustos: React.FC = () => {
  const out = useOut(dur('gustos'), 8);
  const chips = [
    { t: '🍞 Marraqueta', s: '14 días', x: 30, y: 760, d: 40 },
    { t: '🥑 Palta', s: '14 días', x: 690, y: 900, d: 62 },
    { t: '🍗 Pollo', s: '13 días', x: 40, y: 1060, d: 84 },
  ];
  return (
    <AbsoluteFill style={{ opacity: out }}>
      <Backdrop />
      <div style={{ position: 'absolute', top: 150, left: PAD, right: PAD }}>
        <Headline lines={[{ text: 'Aprende lo que' }, { text: 'comes de verdad', color: C.red }]} size={78} align="center" />
      </div>
      <PhoneScroll src="cocina-full.png" from={0} to={180} at={[20, 140]} top={420} enter />
      {chips.map((c, i) => {
        const p = useIn(c.d, 12);
        return (
          <Card key={i} style={{ left: c.x, top: c.y, transform: `scale(${p}) rotate(${i % 2 ? 3 : -3}deg)`, opacity: p, fontSize: 40, fontWeight: 800, padding: '18px 26px' }}>
            {c.t}
            <div style={{ fontSize: 24, fontWeight: 600, color: C.green, marginTop: 2 }}>❤️ {c.s}</div>
          </Card>
        );
      })}
      <Subtitulos id="gustos" />
    </AbsoluteFill>
  );
};

/* ── 4. Recetas para ti ── */
const Recetas: React.FC = () => {
  const out = useOut(dur('recetas'), 8);
  const kcal = useIn(30, 12);
  return (
    <AbsoluteFill style={{ opacity: out }}>
      <Backdrop />
      <div style={{ position: 'absolute', top: 150, left: PAD, right: PAD }}>
        <Headline lines={[{ text: 'Recetas' }, { text: 'a tu medida', color: C.red }]} size={92} align="center" />
      </div>
      <PhoneScroll src="cocina-full.png" from={180} to={1680} at={[0, 50]} top={420} />
      <Card style={{ right: 30, top: 700, transform: `scale(${kcal}) rotate(3deg)`, opacity: kcal, textAlign: 'center', padding: '22px 30px' }}>
        <div style={{ fontSize: 26, fontWeight: 700, color: C.muted }}>Te quedan hoy</div>
        <div style={{ fontSize: 64, fontWeight: 800, color: C.red, letterSpacing: -2 }}>1.208</div>
        <div style={{ fontSize: 26, fontWeight: 700, color: C.muted }}>kcal</div>
      </Card>
      <Subtitulos id="recetas" />
    </AbsoluteFill>
  );
};

/* ── 5. La receta abierta ── */
const Receta: React.FC = () => {
  const out = useOut(dur('receta'), 8);
  const frame = useCurrentFrame();
  const tap = useIn(70, 10);
  return (
    <AbsoluteFill style={{ opacity: out }}>
      <Backdrop />
      <div style={{ position: 'absolute', top: 150, left: PAD, right: PAD }}>
        <Headline lines={[{ text: 'Pasos, macros' }, { text: 'y listo ✓', color: C.green }]} size={88} align="center" />
      </div>
      <PhoneScroll src="cocina-full.png" from={1680} to={2850} at={[6, 45]} top={420} />
      <Card style={{ left: 26, top: 1300, transform: `scale(${tap}) rotate(-3deg)`, opacity: tap, fontSize: 38, fontWeight: 800, background: C.red, color: 'white', padding: '20px 28px' }}>
        ✓ Registrada en tu día
        <div style={{ fontSize: 24, fontWeight: 600, opacity: 0.85, marginTop: 2 }}>420 kcal · 38 g proteína</div>
      </Card>
      {/* dedo que toca "Registrar" */}
      <div style={{ position: 'absolute', left: 500, top: 1050 - Math.max(0, Math.sin((frame - 55) / 5)) * 18, fontSize: 90, opacity: interpolate(frame, [48, 56, 80, 92], [0, 1, 1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }) }}>👆</div>
      <Subtitulos id="receta" />
    </AbsoluteFill>
  );
};

/* ── 6. Lista de compras ── */
const Lista: React.FC = () => {
  const out = useOut(dur('lista'), 8);
  const n = useIn(40, 12);
  return (
    <AbsoluteFill style={{ opacity: out }}>
      <Backdrop />
      <div style={{ position: 'absolute', top: 150, left: PAD, right: PAD }}>
        <Headline lines={[{ text: 'Tu lista del súper,' }, { text: 'hecha sola 🛒', color: C.red }]} size={80} align="center" />
      </div>
      <PhoneScroll src="cocina-lista.png" from={3150} to={3800} at={[4, 100]} top={420} />
      <Card style={{ right: 26, top: 760, transform: `scale(${n}) rotate(3deg)`, opacity: n, textAlign: 'center', padding: '20px 28px' }}>
        <div style={{ fontSize: 64, fontWeight: 800, color: C.green, letterSpacing: -2 }}>10</div>
        <div style={{ fontSize: 26, fontWeight: 700, color: C.muted }}>por comprar</div>
      </Card>
      <Card style={{ left: 26, top: 1060, transform: `scale(${useIn(70, 12)}) rotate(-3deg)`, opacity: useIn(70, 12), fontSize: 34, fontWeight: 800, padding: '18px 26px' }}>
        🥬 🍗 🥛 🍞 🥫
        <div style={{ fontSize: 24, fontWeight: 600, color: C.muted, marginTop: 4 }}>ordenada por pasillo</div>
      </Card>
      <Subtitulos id="lista" />
    </AbsoluteFill>
  );
};

/* ── 7. Cierre ── */
const Cierre: React.FC = () => {
  const frame = useCurrentFrame();
  const btn = useIn(26, 12);
  const pulse = 1 + Math.sin(frame / 6) * 0.025 * btn;
  return (
    <AbsoluteFill>
      <Backdrop dark />
      <AbsoluteFill style={{ alignItems: 'center', paddingTop: 260, padding: `260px ${PAD}px 0` }}>
        <Logo size={200} style={{ transform: `scale(${useIn(0, 11)})`, marginBottom: 40 }} />
        <Headline lines={[{ text: '🍳 Cocina' }]} size={140} align="center" light delay={4} />
        <div style={{ marginTop: 26, opacity: useIn(10), transform: `scale(${useIn(10)})` }}><Pill>EN CALORÚ PRO</Pill></div>
        <Sub light align="center" delay={16}>Recetas con lo que te gusta y tu lista del súper, armadas con lo que comes.</Sub>
        <div style={{ marginTop: 60, opacity: btn, transform: `scale(${btn * pulse})`, background: 'white', color: C.red, fontFamily, fontWeight: 800, fontSize: 54, borderRadius: 999, padding: '30px 60px', boxShadow: '0 20px 60px rgba(212,32,32,0.45)', display: 'flex', alignItems: 'center', gap: 20 }}>
          ▶ Gratis en Google Play
        </div>
        <div style={{ marginTop: 28, opacity: btn, fontFamily, fontWeight: 600, fontSize: 36, color: 'rgba(255,255,255,0.7)', display: 'flex', alignItems: 'center', gap: 14 }}>
          caloru.cl · hecha en Chile <FlagCL h={30} />
        </div>
      </AbsoluteFill>
      <Subtitulos id="cta" top={1560} />
    </AbsoluteFill>
  );
};

const ESCENAS: Record<(typeof ORDEN)[number], React.FC> = { hook: Hook, reveal: Reveal, gustos: Gustos, recetas: Recetas, receta: Receta, lista: Lista, cta: Cierre };

export const CocinaPromo: React.FC<{ voz?: boolean }> = ({ voz = true }) => {
  let from = 0;
  return (
    <ConVoz.Provider value={voz}>
    <AbsoluteFill style={{ background: C.bg }}>
      {ORDEN.map((id) => {
        const S = ESCENAS[id];
        const d = dur(id);
        const el = (
          <Sequence key={id} from={from} durationInFrames={d} name={id}>
            <S />
            {voz && <Sequence from={VOFF}>
              <Audio src={staticFile(`cocina/voz-${id}.mp3`)} />
            </Sequence>}
          </Sequence>
        );
        from += d;
        return el;
      })}
    </AbsoluteFill>
    </ConVoz.Provider>
  );
};
