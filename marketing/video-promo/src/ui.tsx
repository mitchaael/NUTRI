import React from 'react';
import { Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { loadFont } from '@remotion/google-fonts/Sora';

export const { fontFamily } = loadFont('normal', { weights: ['400', '600', '700', '800'], subsets: ['latin', 'latin-ext'] });

export const C = {
  red: '#D42020',
  redDark: '#9C1212',
  yellow: '#F5C21A',
  green: '#28B044',
  ink: '#1A1414',
  muted: '#6B6363',
  bg: '#FFF6F1',
  night: '#1B0E0E',
};

/** 0→1 con resorte, empezando en `delay` frames. */
export const useIn = (delay = 0, damping = 16) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({ frame: frame - delay, fps, config: { damping, mass: 0.8 } });
};

/** 1→0 en los últimos `len` frames de la escena. */
export const useOut = (duration: number, len = 10) => {
  const frame = useCurrentFrame();
  return interpolate(frame, [duration - len, duration], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
};

/** Fondo claro con manchas suaves de color de marca, que flotan lento. */
export const Backdrop: React.FC<{ dark?: boolean }> = ({ dark }) => {
  const frame = useCurrentFrame();
  const drift = (s: number) => Math.sin(frame / 50 + s) * 30;
  return (
    <div style={{ position: 'absolute', inset: 0, background: dark ? C.night : C.bg, overflow: 'hidden' }}>
      <div style={{ position: 'absolute', width: 900, height: 900, borderRadius: '50%', left: -380 + drift(1), top: -300 + drift(2), background: dark ? 'rgba(212,32,32,0.35)' : 'rgba(212,32,32,0.10)', filter: 'blur(60px)' }} />
      <div style={{ position: 'absolute', width: 800, height: 800, borderRadius: '50%', right: -360 + drift(3), bottom: -200 + drift(4), background: dark ? 'rgba(245,194,26,0.18)' : 'rgba(245,194,26,0.16)', filter: 'blur(70px)' }} />
      {/* anillo del logo, gigante, como marca de agua */}
      <div style={{ position: 'absolute', width: 1300, height: 1300, right: -700, top: 520 + drift(5) * 0.5, borderRadius: '50%', border: `150px solid ${dark ? 'rgba(255,255,255,0.04)' : 'rgba(212,32,32,0.05)'}` }} />
    </div>
  );
};

/** Celular con una captura real de Calorú adentro. */
export const Phone: React.FC<{ src: string; width?: number; style?: React.CSSProperties; scrollY?: number }> = ({ src, width = 620, style, scrollY = 0 }) => {
  const h = width * 2.16;
  const pad = width * 0.035;
  return (
    <div style={{ width, height: h, borderRadius: width * 0.16, background: '#141010', padding: pad, boxShadow: '0 60px 120px rgba(80,10,10,0.28), 0 10px 30px rgba(0,0,0,0.18)', position: 'relative', ...style }}>
      <div style={{ width: '100%', height: '100%', borderRadius: width * 0.13, overflow: 'hidden', background: 'white', position: 'relative' }}>
        {/* barra de estado: la captura no la trae y así la isla no tapa el header de la app */}
        <div style={{ position: 'relative', zIndex: 2, height: width * 0.13, background: 'white', display: 'flex', alignItems: 'center', padding: `${width * 0.02}px ${width * 0.1}px 0`, fontFamily, fontWeight: 700, fontSize: width * 0.04, color: C.ink }}>9:41</div>
        <Img src={staticFile(`screens/${src}`)} style={{ width: '100%', display: 'block', transform: `translateY(${-scrollY}px)` }} />
      </div>
      <div style={{ position: 'absolute', top: pad + width * 0.03, left: '50%', transform: 'translateX(-50%)', width: width * 0.3, height: width * 0.085, borderRadius: 999, background: '#141010' }} />
    </div>
  );
};

/** Tarjeta flotante blanca (la que "sale" del celular). */
export const Card: React.FC<{ children: React.ReactNode; style?: React.CSSProperties; dark?: boolean }> = ({ children, style, dark }) => (
  <div style={{ position: 'absolute', background: dark ? '#2A1616' : 'white', color: dark ? 'white' : C.ink, borderRadius: 34, padding: '28px 34px', boxShadow: '0 30px 70px rgba(80,10,10,0.22)', fontFamily, ...style }}>{children}</div>
);

/** Titular: línea negra + línea roja, entrando palabra por palabra. */
export const Headline: React.FC<{ lines: { text: string; color?: string }[]; delay?: number; size?: number; align?: 'left' | 'center'; light?: boolean }> = ({ lines, delay = 0, size = 92, align = 'left', light }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  let i = 0;
  return (
    <div style={{ fontFamily, fontWeight: 800, fontSize: size, lineHeight: 1.06, letterSpacing: -2.5, textAlign: align }}>
      {lines.map((l, li) => (
        <div key={li}>
          {l.text.split(' ').map((w, wi) => {
            const p = spring({ frame: frame - delay - i++ * 3, fps, config: { damping: 18 } });
            return (
              <span key={wi} style={{ display: 'inline-block', marginRight: size * 0.24, color: l.color ?? (light ? 'white' : C.ink), opacity: p, transform: `translateY(${(1 - p) * 40}px)` }}>{w}</span>
            );
          })}
        </div>
      ))}
    </div>
  );
};

export const Sub: React.FC<{ children: React.ReactNode; delay?: number; light?: boolean; align?: 'left' | 'center' }> = ({ children, delay = 12, light, align = 'left' }) => {
  const p = useIn(delay);
  return (
    <div style={{ fontFamily, fontWeight: 400, fontSize: 40, lineHeight: 1.35, color: light ? 'rgba(255,255,255,0.75)' : C.muted, marginTop: 26, opacity: p, transform: `translateY(${(1 - p) * 20}px)`, textAlign: align }}>{children}</div>
  );
};

/** Bandera de Chile en SVG (el emoji 🇨🇱 sale como "CL" en Windows). */
export const FlagCL: React.FC<{ h: number }> = ({ h }) => (
  <svg width={h * 1.5} height={h} viewBox="0 0 30 20" style={{ display: 'inline-block', verticalAlign: '-0.08em', borderRadius: h * 0.1 }}>
    <rect width="30" height="20" fill="#D52B1E" />
    <rect width="30" height="10" fill="#fff" />
    <rect width="10" height="10" fill="#0039A6" />
    <polygon fill="#fff" points="5,2.2 5.9,4.6 8.4,4.6 6.4,6.1 7.1,8.5 5,7.1 2.9,8.5 3.6,6.1 1.6,4.6 4.1,4.6" />
  </svg>
);

export const Logo: React.FC<{ size: number; style?: React.CSSProperties }> = ({ size, style }) => (
  <Img src={staticFile('logo.svg')} style={{ width: size, height: size, borderRadius: size * 0.22, ...style }} />
);
