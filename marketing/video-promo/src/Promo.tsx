import React from 'react';
import { AbsoluteFill, interpolate, Sequence, useCurrentFrame } from 'remotion';
import { Backdrop, C, Card, FlagCL, fontFamily, Headline, Logo, Phone, Sub, useIn, useOut } from './ui';

// Duración de cada escena (frames a 30 fps)
const D = { hook: 120, problem: 90, reveal: 90, search: 150, dia: 150, ia: 150, racha: 150, multi: 120, cta: 150 };
export const PROMO_DURATION = Object.values(D).reduce((a, b) => a + b, 0);

const PAD = 90; // margen lateral

/* ── 1. Hook: las apps gringas no tienen tu comida ── */
const Hook: React.FC = () => {
  const frame = useCurrentFrame();
  const out = useOut(D.hook);
  const chips = [
    { t: '🌭 Completo italiano', x: 80, y: 1000, r: -6, d: 20 },
    { t: '🫓 Marraqueta', x: 560, y: 1130, r: 5, d: 26 },
    { t: '🍲 Cazuela de vacuno', x: 140, y: 1290, r: 3, d: 32 },
    { t: '🫕 Pastel de choclo', x: 520, y: 1450, r: -4, d: 38 },
    { t: '🥟 Empanada de pino', x: 110, y: 1600, r: -2, d: 44 },
  ];
  return (
    <AbsoluteFill style={{ opacity: out }}>
      <Backdrop />
      <div style={{ position: 'absolute', top: 330, left: PAD, right: PAD }}>
        <Headline lines={[{ text: '¿Cuentas calorías' }, { text: 'con apps gringas?', color: C.red }]} size={100} />
      </div>
      {chips.map((c, i) => {
        const p = useIn(c.d, 13);
        const strike = interpolate(frame, [c.d + 22, c.d + 34], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
        const float = Math.sin((frame + i * 20) / 18) * 8;
        return (
          <Card key={i} style={{ left: c.x, top: c.y + float, transform: `rotate(${c.r}deg) scale(${p})`, opacity: p, fontSize: 44, fontWeight: 700, padding: '24px 34px' }}>
            <span style={{ position: 'relative' }}>
              {c.t}
              <span style={{ position: 'absolute', left: -6, right: -6, top: '52%', height: 7, borderRadius: 4, background: C.red, transform: `scaleX(${strike})`, transformOrigin: 'left' }} />
            </span>
            <div style={{ fontSize: 28, fontWeight: 600, color: C.red, marginTop: 6, opacity: strike }}>No encontrado</div>
          </Card>
        );
      })}
    </AbsoluteFill>
  );
};

/* ── 2. Problema ── */
const Problem: React.FC = () => {
  const out = useOut(D.problem);
  return (
    <AbsoluteFill style={{ opacity: out }}>
      <Backdrop />
      <AbsoluteFill style={{ justifyContent: 'center', padding: PAD }}>
        <Headline lines={[{ text: 'Si no está' }, { text: 'tu comida,' }, { text: 'no te sirve.', color: C.red }]} size={124} />
        <Sub delay={18}>Terminas anotando “hamburguesa genérica” y adivinando.</Sub>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/* ── 3. Aparece Calorú ── */
const Reveal: React.FC = () => {
  const logo = useIn(0, 11);
  const out = useOut(D.reveal);
  return (
    <AbsoluteFill style={{ opacity: out }}>
      <Backdrop />
      <AbsoluteFill style={{ justifyContent: 'center', alignItems: 'center' }}>
        <div style={{ fontFamily, fontSize: 52, fontWeight: 600, color: C.muted, opacity: useIn(4) }}>Conoce</div>
        <Logo size={300} style={{ margin: '40px 0', transform: `scale(${logo}) rotate(${(1 - logo) * -90}deg)`, boxShadow: '0 40px 90px rgba(156,18,18,0.30)' }} />
        <Headline lines={[{ text: 'Calorú' }]} size={170} align="center" delay={8} />
        <Sub delay={20} align="center">Tu nutrición, a tu ritmo.</Sub>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/* ── Plantilla: titular arriba, celular abajo, tarjetas flotando ── */
const Feature: React.FC<{
  duration: number;
  lines: { text: string; color?: string }[];
  sub: React.ReactNode;
  screen: string;
  scroll?: [number, number];
  children?: React.ReactNode;
}> = ({ duration, lines, sub, screen, scroll, children }) => {
  const frame = useCurrentFrame();
  const phone = useIn(6, 15);
  const out = useOut(duration);
  const scrollY = scroll ? interpolate(frame, [40, duration - 20], scroll, { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }) : 0;
  return (
    <AbsoluteFill style={{ opacity: out }}>
      <Backdrop />
      <div style={{ position: 'absolute', top: 200, left: PAD, right: PAD }}>
        <Headline lines={lines} size={92} />
        <Sub>{sub}</Sub>
      </div>
      <div style={{ position: 'absolute', left: 230, top: 760 + (1 - phone) * 700, transform: `rotate(${(1 - phone) * 8}deg)` }}>
        <Phone src={screen} width={620} scrollY={scrollY} />
      </div>
      {children}
    </AbsoluteFill>
  );
};

const Pop: React.FC<{ delay: number; children: (p: number) => React.ReactNode }> = ({ delay, children }) => {
  const p = useIn(delay, 12);
  return <>{children(p)}</>;
};

/* ── 4. Buscador con productos chilenos ── */
const Search: React.FC = () => (
  <Feature duration={D.search} screen="search.png" lines={[{ text: 'Busca lo que' }, { text: 'de verdad comes.', color: C.red }]} sub="475+ productos chilenos reales, con marca y todo.">
    <Pop delay={34}>
      {(p) => (
        <Card style={{ left: 60, top: 1290, opacity: p, transform: `scale(${0.6 + p * 0.4}) rotate(-3deg)`, width: 520 }}>
          <div style={{ fontSize: 30, color: C.muted, fontWeight: 600 }}>Comida rápida · Doggi’s</div>
          <div style={{ fontSize: 46, fontWeight: 800, margin: '6px 0 14px' }}>🌭 Completo Doggi’s</div>
          <div style={{ display: 'flex', gap: 12, fontSize: 30, fontWeight: 700 }}>
            <span style={{ fontSize: 40, fontWeight: 800, marginRight: 8 }}>490 kcal</span>
            <span style={{ background: '#FDE8E8', color: C.red, borderRadius: 12, padding: '6px 12px' }}>P 14g</span>
            <span style={{ background: '#FEF6DA', color: '#B88A00', borderRadius: 12, padding: '6px 12px' }}>C 46g</span>
          </div>
        </Card>
      )}
    </Pop>
  </Feature>
);

/* ── 5. Mi día: macros ── */
const Dia: React.FC = () => (
  <Feature duration={D.dia} screen="dia.png" scroll={[0, 380]} lines={[{ text: 'Tus macros,' }, { text: 'clariiitos.', color: C.red }]} sub="Calorías, proteínas, carbos y grasas de cada comida.">
    <Pop delay={30}>
      {(p) => (
        <Card style={{ right: 50, top: 1060, opacity: p, transform: `translateX(${(1 - p) * 200}px) rotate(3deg)`, width: 430 }}>
          <div style={{ fontSize: 30, color: C.muted, fontWeight: 600 }}>Hoy llevas</div>
          <div style={{ fontSize: 84, fontWeight: 800, letterSpacing: -2 }}>865 <span style={{ fontSize: 40, color: C.muted }}>/ 1.684</span></div>
          <div style={{ height: 16, borderRadius: 8, background: '#F3E3E3', marginTop: 10 }}>
            <div style={{ height: '100%', width: `${51 * p}%`, borderRadius: 8, background: `linear-gradient(90deg, ${C.red}, ${C.yellow})` }} />
          </div>
          <div style={{ fontSize: 30, color: C.green, fontWeight: 700, marginTop: 14 }}>819 kcal restantes</div>
        </Card>
      )}
    </Pop>
  </Feature>
);

/* ── 6. IA: escribe lo que comiste ── */
const IA: React.FC = () => {
  const frame = useCurrentFrame();
  const msg = 'me comí un completo con todo y una bebida zero';
  const typed = msg.slice(0, Math.max(0, Math.floor((frame - 40) / 1.4)));
  return (
    <Feature duration={D.ia} screen="add.png" lines={[{ text: 'Escribe lo que comiste.' }, { text: 'La IA anota por ti.', color: C.red }]} sub="Sin buscar uno por uno. Gratis, todos los días.">
      <Pop delay={30}>
        {(p) => (
          <Card style={{ left: 60, top: 1230, opacity: p, transform: `scale(${0.7 + p * 0.3})`, width: 640, padding: '30px 36px' }}>
            <div style={{ fontSize: 28, color: C.muted, fontWeight: 600, marginBottom: 10 }}>✍️ Escribe lo que comiste</div>
            <div style={{ fontSize: 40, fontWeight: 600, minHeight: 100 }}>
              {typed}
              <span style={{ opacity: Math.floor(frame / 8) % 2 ? 1 : 0, color: C.red }}>|</span>
            </div>
          </Card>
        )}
      </Pop>
      <Pop delay={110}>
        {(p) => (
          <Card dark style={{ right: 60, top: 1520, opacity: p, transform: `translateY(${(1 - p) * 60}px)`, width: 520 }}>
            <div style={{ fontSize: 30, fontWeight: 700, color: C.yellow }}>✓ Anotado en Almuerzo</div>
            <div style={{ fontSize: 34, marginTop: 10 }}>🌭 Completo italiano · 480 kcal</div>
            <div style={{ fontSize: 34, marginTop: 4 }}>🥤 Bebida zero · 2 kcal</div>
          </Card>
        )}
      </Pop>
    </Feature>
  );
};

/* ── 7. Racha y semana ── */
const Racha: React.FC = () => {
  const frame = useCurrentFrame();
  const n = Math.round(interpolate(frame, [30, 70], [0, 23], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }));
  return (
    <Feature duration={D.racha} screen="stats.png" lines={[{ text: 'Tu racha,' }, { text: 'a tu ritmo.', color: C.red }]} sub="Tu semana de un vistazo. Y si fallas un día, tienes un salvavidas.">
      <Pop delay={26}>
        {(p) => (
          <Card style={{ left: 50, top: 1180, opacity: p, transform: `scale(${p}) rotate(-4deg)`, textAlign: 'center', width: 330 }}>
            <div style={{ fontSize: 110, lineHeight: 1 }}>🔥</div>
            <div style={{ fontSize: 110, fontWeight: 800, color: C.red, letterSpacing: -3, lineHeight: 1.05 }}>{n}</div>
            <div style={{ fontSize: 34, fontWeight: 700, color: C.muted }}>días seguidos</div>
          </Card>
        )}
      </Pop>
    </Feature>
  );
};

/* ── 8. Tres celulares ── */
const Multi: React.FC = () => {
  const out = useOut(D.multi);
  const a = useIn(14, 15), b = useIn(4, 15), c = useIn(20, 15);
  return (
    <AbsoluteFill style={{ opacity: out }}>
      <Backdrop />
      <div style={{ position: 'absolute', top: 210, left: PAD, right: PAD }}>
        <Headline lines={[{ text: 'Menos adivinar.' }, { text: 'Más comer rico.', color: C.red }]} size={100} />
      </div>
      <div style={{ position: 'absolute', left: -40, top: 860 + (1 - a) * 900, transform: 'rotate(-9deg)' }}><Phone src="search.png" width={470} /></div>
      <div style={{ position: 'absolute', right: -40, top: 860 + (1 - c) * 900, transform: 'rotate(9deg)' }}><Phone src="stats.png" width={470} /></div>
      <div style={{ position: 'absolute', left: 260, top: 720 + (1 - b) * 900 }}><Phone src="home2.png" width={560} /></div>
    </AbsoluteFill>
  );
};

/* Iconos dibujados (sin logos oficiales de terceros) */
const PlayIcon: React.FC = () => (
  <svg width="74" height="80" viewBox="0 0 24 26">
    <path d="M1 1.5 L13.5 13 L1 24.5 Z" fill="#34A853" />
    <path d="M1 1.5 L17.5 10.6 L13.5 13 Z" fill="#4285F4" />
    <path d="M1 24.5 L17.5 15.4 L13.5 13 Z" fill="#EA4335" />
    <path d="M17.5 10.6 L22.5 13 L17.5 15.4 L13.5 13 Z" fill="#FBBC04" />
  </svg>
);
const PhoneIcon: React.FC = () => (
  <svg width="74" height="80" viewBox="0 0 24 26">
    <rect x="5" y="1" width="14" height="24" rx="3.5" fill="none" stroke="white" strokeWidth="2" />
    <rect x="9.5" y="3.2" width="5" height="1.6" rx="0.8" fill="white" />
  </svg>
);

const StoreBadge: React.FC<{ icon: React.ReactNode; top: string; main: string; accent?: boolean }> = ({ icon, top, main, accent }) => (
  <div style={{ display: 'flex', alignItems: 'center', gap: 34, padding: '26px 46px', borderRadius: 34, background: accent ? C.red : '#000', border: accent ? 'none' : '3px solid rgba(255,255,255,0.35)', boxShadow: accent ? '0 20px 60px rgba(212,32,32,0.45)' : '0 20px 50px rgba(0,0,0,0.4)', fontFamily, color: 'white' }}>
    {icon}
    <div>
      <div style={{ fontSize: 32, fontWeight: 600, opacity: 0.85 }}>{top}</div>
      <div style={{ fontSize: 64, fontWeight: 800, letterSpacing: -1, lineHeight: 1.05 }}>{main}</div>
    </div>
  </div>
);

/* ── 9. Cierre ── */
export const CTA: React.FC = () => {
  const btn = useIn(34, 12);
  const frame = useCurrentFrame();
  const pulse = 1 + Math.sin(frame / 6) * 0.025 * btn;
  return (
    <AbsoluteFill>
      <Backdrop dark />
      <AbsoluteFill style={{ justifyContent: 'center', alignItems: 'center', padding: PAD }}>
        <Logo size={240} style={{ transform: `scale(${useIn(0, 11)})`, marginBottom: 50 }} />
        <Headline lines={[{ text: 'Calorú' }]} size={170} align="center" light delay={6} />
        <div style={{ height: 30 }} />
        <Headline lines={[{ text: 'Hecha para chilenos,' }, { text: 'por chilenos', color: C.yellow }]} size={70} align="center" light delay={14} />
        <div style={{ marginTop: 24, opacity: useIn(24) }}><FlagCL h={56} /></div>
        <Sub light align="center" delay={26}>Gratis. Empieza hoy, sin complicarte.</Sub>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 26, marginTop: 60, width: 760, opacity: btn, transform: `scale(${btn * pulse})` }}>
          <StoreBadge icon={<PlayIcon />} top="Android · Disponible en" main="Google Play" />
          <StoreBadge icon={<PhoneIcon />} top="iPhone · Úsala desde" main="caloru.cl" accent />
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

export const Promo: React.FC = () => {
  const scenes: [React.FC, number][] = [[Hook, D.hook], [Problem, D.problem], [Reveal, D.reveal], [Search, D.search], [Dia, D.dia], [IA, D.ia], [Racha, D.racha], [Multi, D.multi], [CTA, D.cta]];
  let from = 0;
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      {scenes.map(([S, d], i) => {
        const el = (
          <Sequence key={i} from={from} durationInFrames={d}>
            <S />
          </Sequence>
        );
        from += d;
        return el;
      })}
    </AbsoluteFill>
  );
};
