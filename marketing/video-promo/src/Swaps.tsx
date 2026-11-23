/**
 * Carrusel 4:5 "Mismo antojo, versión más liviana". Cada frame = un slide (se renderiza con --sequence).
 * Números de la base de alimentos de Calorú, por porción estándar.
 */
import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { Backdrop, C, FlagCL, fontFamily, Logo } from './ui';

const SWAPS = [
  { a: { e: '🥟', n: 'Empanada de queso frita', k: 395 }, b: { e: '🥟', n: 'Empanada de queso horneada', k: 310 }, tip: 'Mismo queso derretido. Al horno.' },
  { a: { e: '🥤', n: 'Bebida cola, lata 350 ml', k: 148 }, b: { e: '🥤', n: 'Bebida cola zero, lata 350 ml', k: 2 }, tip: 'El mismo gusto con el almuerzo.' },
  { a: { e: '🍟', n: 'Chorrillana individual, para ti solo', k: 820 }, b: { e: '🍟', n: 'La misma chorrillana, compartida entre 2', k: 410 }, tip: 'Es para compartir. Literal.' },
  { a: { e: '🥫', n: 'Mayonesa en el completo (1 cda)', k: 100 }, b: { e: '🍅', n: 'Pebre en el completo (50 g)', k: 28 }, tip: 'Más chileno, imposible.' },
];
export const SWAPS_SLIDES = SWAPS.length + 2;

const Pie: React.FC<{ n: number }> = ({ n }) => (
  <div style={{ position: 'absolute', left: 80, right: 80, bottom: 56, display: 'flex', alignItems: 'center', gap: 18, fontFamily, fontSize: 26, color: C.muted }}>
    <Logo size={52} />
    <div style={{ flex: 1 }}>Porción estándar según la base de Calorú · valores aproximados</div>
    <div style={{ fontWeight: 700 }}>{n}/{SWAPS_SLIDES}</div>
  </div>
);

const Food: React.FC<{ f: { e: string; n: string; k: number }; good?: boolean }> = ({ f, good }) => (
  <div style={{ display: 'flex', alignItems: 'center', gap: 26, background: good ? 'white' : 'rgba(255,255,255,0.55)', borderRadius: 34, padding: '30px 36px', boxShadow: good ? `0 0 0 5px ${C.green}, 0 24px 50px rgba(30,90,40,0.18)` : 'none', border: good ? 'none' : '3px dashed rgba(26,20,20,0.15)' }}>
    <div style={{ fontSize: 76 }}>{f.e}</div>
    <div style={{ flex: 1, fontSize: 40, fontWeight: 700, lineHeight: 1.15, color: good ? C.ink : C.muted }}>{f.n}</div>
    <div style={{ fontSize: 58, fontWeight: 800, color: good ? C.green : C.muted, whiteSpace: 'nowrap', textDecoration: good ? 'none' : 'line-through' }}>{f.k}<span style={{ fontSize: 28 }}> kcal</span></div>
  </div>
);

export const Swaps: React.FC = () => {
  const i = useCurrentFrame();
  if (i === 0) {
    return (
      <AbsoluteFill style={{ fontFamily }}>
        <Backdrop />
        <AbsoluteFill style={{ padding: 90, justifyContent: 'center' }}>
          <div style={{ alignSelf: 'flex-start', background: C.red, color: 'white', fontWeight: 800, fontSize: 30, padding: '12px 26px', borderRadius: 999, marginBottom: 40, letterSpacing: 1 }}>GUÁRDALO</div>
          <div style={{ fontSize: 120, fontWeight: 800, letterSpacing: -4, lineHeight: 1.02, color: C.ink }}>Mismo antojo.</div>
          <div style={{ fontSize: 120, fontWeight: 800, letterSpacing: -4, lineHeight: 1.02, color: C.red }}>Versión más liviana.</div>
          <div style={{ fontSize: 44, color: C.muted, marginTop: 40, lineHeight: 1.3 }}>4 cambios chilenos que no te quitan nada.</div>
        </AbsoluteFill>
        <Pie n={1} />
      </AbsoluteFill>
    );
  }
  if (i <= SWAPS.length) {
    const s = SWAPS[i - 1];
    return (
      <AbsoluteFill style={{ fontFamily }}>
        <Backdrop />
        <AbsoluteFill style={{ padding: '120px 80px', justifyContent: 'center', gap: 26 }}>
          <div style={{ fontSize: 34, fontWeight: 800, color: C.red, letterSpacing: 1 }}>CAMBIO {i}</div>
          <Food f={s.a} />
          <div style={{ display: 'flex', alignItems: 'center', gap: 20, paddingLeft: 40 }}>
            <div style={{ fontSize: 70, color: C.ink }}>↓</div>
            <div style={{ background: C.green, color: 'white', fontWeight: 800, fontSize: 44, borderRadius: 999, padding: '10px 30px' }}>−{s.a.k - s.b.k} kcal</div>
          </div>
          <Food f={s.b} good />
          <div style={{ fontSize: 50, fontWeight: 800, color: C.ink, marginTop: 30 }}>{s.tip}</div>
        </AbsoluteFill>
        <Pie n={i + 1} />
      </AbsoluteFill>
    );
  }
  return (
    <AbsoluteFill style={{ fontFamily, background: C.red, color: 'white', alignItems: 'center', justifyContent: 'center', textAlign: 'center', padding: 90 }}>
      <Logo size={200} style={{ marginBottom: 40 }} />
      <div style={{ fontSize: 120, fontWeight: 800, letterSpacing: -4 }}>Calorú</div>
      <div style={{ fontSize: 46, fontWeight: 600, marginTop: 10, opacity: 0.9 }}>Tu comida real, tus calorías claras.</div>
      <div style={{ marginTop: 22 }}><FlagCL h={50} /></div>
      <div style={{ marginTop: 60, background: 'white', color: C.red, fontWeight: 800, fontSize: 52, padding: '24px 56px', borderRadius: 999 }}>Gratis en Google Play</div>
      <div style={{ marginTop: 26, fontSize: 40, fontWeight: 600 }}>iPhone: entra a caloru.cl</div>
    </AbsoluteFill>
  );
};
