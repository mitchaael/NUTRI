/**
 * Videos informativos cortos (9:16). Todos los números salen de la base de alimentos de Calorú
 * (App.jsx), por porción estándar. Si cambian en la app, actualizarlos acá.
 */
import React from 'react';
import { AbsoluteFill, interpolate, Sequence, useCurrentFrame } from 'remotion';
import { CTA } from './Promo';
import { Backdrop, C, Card, fontFamily, Headline, Sub, useIn, useOut } from './ui';

const PAD = 90;
const CTA_LEN = 130;
const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
const fmt = (n: number) => Math.round(n).toLocaleString('es-CL');

const Fuente: React.FC<{ light?: boolean; children?: React.ReactNode }> = ({ light, children }) => (
  <div style={{ position: 'absolute', left: PAD, right: PAD, bottom: 70, fontFamily, fontSize: 26, color: light ? 'rgba(255,255,255,0.5)' : C.muted, textAlign: 'center' }}>
    {children ?? 'Porción estándar según la base de Calorú. Valores aproximados.'}
  </div>
);

/** Arma un video: escena principal + cierre con tiendas. */
const withCTA = (Main: React.FC, mainLen: number) => {
  const V: React.FC = () => (
    <AbsoluteFill style={{ background: C.bg }}>
      <Sequence durationInFrames={mainLen}><Main /></Sequence>
      <Sequence from={mainLen} durationInFrames={CTA_LEN}><CTA /></Sequence>
    </AbsoluteFill>
  );
  return { component: V, duration: mainLen + CTA_LEN };
};

/* ═══ 1. Ranking: comida chilena de menos a más calorías ═══ */
const RANK = [
  { e: '🌽', n: 'Humita', p: '200 g', k: 210 },
  { e: '🍲', n: 'Cazuela de pollo', p: '400 g', k: 245 },
  { e: '🥔', n: 'Charquicán', p: '350 g', k: 290 },
  { e: '🫘', n: 'Porotos con riendas', p: '350 g', k: 320 },
  { e: '🫕', n: 'Pastel de choclo', p: '300 g', k: 360 },
  { e: '🥟', n: 'Empanada de pino', p: '150 g', k: 360 },
  { e: '🌭', n: 'Completo italiano', p: '250 g', k: 480 },
  { e: '🍟', n: 'Chorrillana individual', p: '450 g', k: 820 },
];
const R_HOOK = 70, R_STEP = 54, R_HOLD = 70;
const RANK_LEN = R_HOOK + RANK.length * R_STEP + R_HOLD;

const RankingMain: React.FC = () => {
  const frame = useCurrentFrame();
  const out = useOut(RANK_LEN);
  const max = 820;
  return (
    <AbsoluteFill style={{ opacity: out }}>
      <Backdrop />
      <div style={{ position: 'absolute', top: 150, left: PAD, right: PAD }}>
        <Headline lines={[{ text: 'Comida chilena,' }, { text: 'de menos a más', color: C.red }, { text: 'calorías', color: C.red }]} size={92} />
        <Sub delay={20}>Espera a ver la última.</Sub>
      </div>
      <div style={{ position: 'absolute', top: 600, left: 50, right: 150, display: 'flex', flexDirection: 'column', gap: 14 }}>
        {RANK.map((r, i) => {
          const start = R_HOOK + i * R_STEP;
          const p = useIn(start, 14);
          const grow = interpolate(frame, [start + 4, start + 34], [0, 1], clamp);
          const last = i === RANK.length - 1;
          const shake = last ? Math.sin(frame * 1.3) * interpolate(frame, [start + 30, start + 40, start + 60], [0, 6, 0], clamp) : 0;
          return (
            <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 22, background: last ? C.red : 'white', color: last ? 'white' : C.ink, borderRadius: 28, padding: '12px 24px', boxShadow: '0 14px 34px rgba(80,10,10,0.12)', opacity: p, transform: `translateX(${(1 - p) * -120}px) rotate(${shake}deg)`, fontFamily, position: 'relative', overflow: 'hidden' }}>
              <div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: `${(r.k / max) * 100 * grow}%`, background: last ? 'rgba(0,0,0,0.15)' : 'rgba(212,32,32,0.08)' }} />
              <div style={{ fontSize: 34, fontWeight: 800, width: 44, color: last ? 'white' : C.red, position: 'relative' }}>{i + 1}</div>
              <div style={{ fontSize: 54, position: 'relative' }}>{r.e}</div>
              <div style={{ flex: 1, position: 'relative' }}>
                <div style={{ fontSize: 38, fontWeight: 700, lineHeight: 1.1 }}>{r.n}</div>
                <div style={{ fontSize: 26, opacity: 0.7 }}>{r.p}</div>
              </div>
              <div style={{ fontSize: 46, fontWeight: 800, position: 'relative' }}>{fmt(r.k * grow)}<span style={{ fontSize: 26, fontWeight: 600 }}> kcal</span></div>
            </div>
          );
        })}
      </div>
      <Fuente />
    </AbsoluteFill>
  );
};
export const Ranking = withCTA(RankingMain, RANK_LEN);

/* ═══ 2. ¿Cuánto suma tu once? ═══ */
const ONCE = [
  { e: '🥖', n: 'Marraqueta', p: '1 unidad (80 g)', k: 230 },
  { e: '🥑', n: 'Palta', p: '80 g', k: 130 },
  { e: '🧀', n: 'Quesillo', p: '50 g', k: 90 },
  { e: '🍵', n: 'Té', p: '1 taza', k: 2 },
];
const KUCHEN = { e: '🍰', n: 'Kuchen', p: '1 trozo (80 g)', k: 340 };
const O_HOOK = 60, O_STEP = 45, O_KUCHEN = O_HOOK + ONCE.length * O_STEP + 75, O_END = O_KUCHEN + 80;
const ONCE_LEN = O_END + 90;

const OnceMain: React.FC = () => {
  const frame = useCurrentFrame();
  const out = useOut(ONCE_LEN);
  const items = [...ONCE, KUCHEN];
  const starts = [...ONCE.map((_, i) => O_HOOK + i * O_STEP), O_KUCHEN];
  const total = items.reduce((s, it, i) => s + it.k * interpolate(frame, [starts[i] + 6, starts[i] + 26], [0, 1], clamp), 0);
  const msg = useIn(O_END, 14);
  return (
    <AbsoluteFill style={{ opacity: out }}>
      <Backdrop />
      <div style={{ position: 'absolute', top: 150, left: PAD, right: PAD }}>
        <Headline lines={[{ text: '¿Cuánto suma' }, { text: 'tu once?', color: C.red }]} size={110} />
      </div>
      {/* Contador */}
      <div style={{ position: 'absolute', top: 470, left: PAD, right: PAD, fontFamily, display: 'flex', alignItems: 'baseline', gap: 16 }}>
        <div style={{ fontSize: 150, fontWeight: 800, letterSpacing: -5, color: frame > O_KUCHEN + 6 ? C.red : C.ink }}>{fmt(total)}</div>
        <div style={{ fontSize: 50, fontWeight: 700, color: C.muted }}>kcal</div>
      </div>
      <div style={{ position: 'absolute', top: 700, left: 50, right: 150, display: 'flex', flexDirection: 'column', gap: 14 }}>
        {items.map((it, i) => {
          const p = useIn(starts[i], 13);
          const extra = i === items.length - 1;
          return (
            <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 24, background: extra ? C.night : 'white', color: extra ? 'white' : C.ink, borderRadius: 30, padding: '16px 28px', boxShadow: '0 14px 34px rgba(80,10,10,0.12)', opacity: p, transform: `translateY(${(1 - p) * 80}px) scale(${0.9 + p * 0.1})`, fontFamily }}>
              <div style={{ fontSize: 64 }}>{it.e}</div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 42, fontWeight: 700 }}>{extra ? '+ ' : ''}{it.n}</div>
                <div style={{ fontSize: 28, opacity: 0.65 }}>{it.p}</div>
              </div>
              <div style={{ fontSize: 48, fontWeight: 800, color: extra ? C.yellow : C.red }}>+{it.k}</div>
            </div>
          );
        })}
      </div>
      {/* "¿y si es domingo?" */}
      <div style={{ position: 'absolute', top: 1235, left: PAD, right: PAD, fontFamily, fontSize: 44, fontWeight: 700, color: C.muted, opacity: interpolate(frame, [O_KUCHEN - 40, O_KUCHEN - 25, O_KUCHEN, O_KUCHEN + 10], [0, 1, 1, 0], clamp) }}>¿Y si es once de domingo?</div>
      <Card style={{ left: 50, right: 150, top: 1380, opacity: msg, transform: `translateY(${(1 - msg) * 60}px)`, background: C.red, color: 'white', textAlign: 'center', fontSize: 46, fontWeight: 800, lineHeight: 1.2 }}>
        La once es una comida más.<div style={{ fontSize: 36, fontWeight: 600, opacity: 0.9, marginTop: 8 }}>No un “picoteo”. Anótala.</div>
      </Card>
      <Fuente />
    </AbsoluteFill>
  );
};
export const Once = withCTA(OnceMain, ONCE_LEN);

/* ═══ 3. Mismo pan, más del doble de proteína ═══ */
const DES = [
  { t: 'Hallulla con palta', items: ['🫓 Hallulla', '🥑 Palta (80 g)', '🍵 Té'], k: 332, prot: 7.5 },
  { t: 'Hallulla con huevo', items: ['🫓 Hallulla', '🍳 2 huevos revueltos', '🍵 Té'], k: 382, prot: 19 },
];
const D_LEN = 330;

const DesayunoMain: React.FC = () => {
  const frame = useCurrentFrame();
  const out = useOut(D_LEN);
  const num = interpolate(frame, [110, 170], [0, 1], clamp);
  const verdict = useIn(200, 13);
  return (
    <AbsoluteFill style={{ opacity: out }}>
      <Backdrop />
      <div style={{ position: 'absolute', top: 150, left: PAD, right: PAD }}>
        <Headline lines={[{ text: 'Mismo pan.' }, { text: 'Más del doble', color: C.red }, { text: 'de proteína.', color: C.red }]} size={100} />
      </div>
      <div style={{ position: 'absolute', top: 620, left: 40, right: 130, display: 'flex', gap: 24 }}>
        {DES.map((d, i) => {
          const p = useIn(30 + i * 22, 14);
          const win = i === 1;
          return (
            <div key={i} style={{ flex: 1, background: 'white', borderRadius: 40, padding: '36px 30px', boxShadow: win ? `0 0 0 ${6 * verdict}px ${C.red}, 0 24px 60px rgba(80,10,10,0.18)` : '0 24px 60px rgba(80,10,10,0.12)', opacity: p, transform: `translateY(${(1 - p) * 100}px)`, fontFamily, color: C.ink }}>
              <div style={{ fontSize: 30, fontWeight: 700, color: C.muted, marginBottom: 18 }}>Opción {i === 0 ? 'A' : 'B'}</div>
              <div style={{ fontSize: 44, fontWeight: 800, lineHeight: 1.1, minHeight: 100 }}>{d.t}</div>
              <div style={{ margin: '22px 0 30px', display: 'flex', flexDirection: 'column', gap: 10 }}>
                {d.items.map((it, j) => <div key={j} style={{ fontSize: 31 }}>{it}</div>)}
              </div>
              <div style={{ fontSize: 28, color: C.muted, fontWeight: 600 }}>Proteína</div>
              <div style={{ fontSize: 96, fontWeight: 800, letterSpacing: -4, color: win ? C.red : C.ink, lineHeight: 1 }}>{(d.prot * num).toFixed(num < 1 ? 0 : d.prot % 1 ? 1 : 0).replace('.', ',')}<span style={{ fontSize: 50 }}> g</span></div>
              <div style={{ height: 18, borderRadius: 9, background: '#F3E3E3', margin: '18px 0 26px' }}>
                <div style={{ height: '100%', width: `${(d.prot / 19) * 100 * num}%`, borderRadius: 9, background: win ? C.red : '#C9B9B9' }} />
              </div>
              <div style={{ fontSize: 30, color: C.muted, fontWeight: 600 }}>{fmt(d.k * num)} kcal</div>
            </div>
          );
        })}
      </div>
      <Card style={{ left: 40, right: 130, top: 1360, opacity: verdict, transform: `scale(${0.8 + verdict * 0.2})`, textAlign: 'center', fontSize: 44, fontWeight: 800, lineHeight: 1.25 }}>
        No cambies todo el desayuno.<div style={{ color: C.red }}>Súmale una cosa.</div>
      </Card>
      <Fuente />
    </AbsoluteFill>
  );
};
export const Desayuno = withCTA(DesayunoMain, D_LEN);
