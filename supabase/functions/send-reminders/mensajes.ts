// Textos de los recordatorios. Sin dependencias, para poder probarlos fuera de Deno.
// Tono: reconocer lo que ya hizo, pedir poco ("basta con una comida") y no retar por los días perdidos.
// Sin calorías ni peso: el aviso se ve en la pantalla bloqueada.
export type Msg = { title: string; body: string };
export type Ctx = {
  nombre: string;
  obj: string | null;      // bajar | subir | mantener | recomp
  dias: number | null;     // días con comida anotada en total (tope 8); null si no tiene cuenta
  semana: number;          // días anotados de lunes a hoy
  racha: number;
  inactivo: number;        // días desde el último registro
  hoy: string;             // YYYY-MM-DD local
};

export const daysBetween = (from: string, to: string) =>
  Math.round((Date.parse(to + "T00:00:00Z") - Date.parse(from + "T00:00:00Z")) / 86_400_000);
// Lunes de la semana de una fecha
export const lunesDe = (f: string) => {
  const d = new Date(f + "T00:00:00Z");
  d.setUTCDate(d.getUTCDate() - (d.getUTCDay() + 6) % 7);
  return d.toISOString().slice(0, 10);
};

const pick = <T>(xs: T[]) => xs[Math.floor(Math.random() * xs.length)];
// "Cami, ¿qué almorzaste?" o "¿Qué almorzaste?" si no hay nombre
const con = (n: string, t: string) => n ? `${n}, ${t}` : t.replace(/^(¿?)(.)/, (_, q, c) => q + c.toUpperCase());

const PARA_QUE: Record<string, string> = {
  bajar: "Anotar te muestra qué comidas suman más de lo que creías.",
  subir: "Anotar te muestra si estás comiendo lo suficiente.",
  recomp: "Anotar te muestra si llegas a tu proteína.",
  mantener: "Anotar te ayuda a mantenerte sin hacer dieta.",
};
const paraQue = (c: Ctx) => PARA_QUE[c.obj ?? ""] ?? "Basta con una comida, toma un minuto.";
const enPrimeros7 = (c: Ctx) => c.dias !== null && c.dias >= 1 && c.dias < 7;
const nDias = (n: number) => n === 1 ? "1 día" : `${n} días`;

export function lunchMessage(c: Ctx): Msg {
  const n = c.nombre;
  if (enPrimeros7(c)) {
    if (c.dias === 1) return { title: `🌱 ${con(n, "¿vamos por tu segundo día?")}`, body: "Anota tu almuerzo y listo. No tiene que ser perfecto." };
    return { title: `🍽️ ${con(n, "¿qué almorzaste hoy?")}`, body: `Ya llevas ${c.dias} de tus primeros 7 días. ${paraQue(c)}` };
  }
  const title = pick([
    `🍽️ ${con(n, "¿qué almorzaste hoy?")}`,
    `☀️ ${con(n, "¿anotamos el almuerzo?")}`,
    `🥗 ${con(n, "tu almuerzo todavía no está anotado")}`,
  ]);
  return { title, body: c.racha > 1 ? `Suma el día ${c.racha + 1} de tu racha.` : paraQue(c) };
}

export function eveningMessage(c: Ctx): Msg {
  const n = c.nombre;
  // Pasados 3 días: volver sin culpa
  if (c.inactivo > 3) {
    if (c.hoy >= "2027-01-01" && c.hoy <= "2027-01-15") {
      return { title: `🎯 ${con(n, "¿el mismo propósito del año pasado?")}`, body: "Este año cúmplelo con nosotros. Parte con una sola comida." };
    }
    return { title: `👋 ${con(n, "te echamos de menos en Calorú")}`, body: "Lo que ya anotaste sigue ahí. Retoma hoy con una sola comida." };
  }
  // Primeros 7 días con registro (no tienen que ser seguidos)
  if (enPrimeros7(c)) {
    const dias = c.dias!;
    if (c.inactivo > 1) {
      return { title: `💪 ${con(n, "lo que ya llevas no se borra")}`, body: `Ya tienes ${nDias(dias)} de 7. Hoy basta con una comida.` };
    }
    if (dias === 1) return { title: `🌱 ${con(n, "ayer diste el primer paso")}`, body: "Anota una comida de hoy y ya son 2 días." };
    if (dias === 6) return { title: `🏆 ${con(n, "te falta uno para tus primeros 7 días")}`, body: "Anota una comida de hoy y los completas." };
    return { title: `🎯 ${con(n, `con hoy completas ${dias + 1} días`)}`, body: paraQue(c) };
  }
  if (c.inactivo === 1 && c.racha > 1) {
    const hito = [7, 14, 30, 60, 100].find((h) => h === c.racha + 1);
    return hito
      ? { title: `🔥 ${con(n, `hoy cumples ${hito} días de racha`)}`, body: "Te falta anotar una comida antes de medianoche." }
      : { title: `🔥 ${con(n, `llevas ${c.racha} días de racha`)}`, body: "Anota aunque sea una comida y sigue sumando." };
  }
  // Domingo: cerrar la semana
  if (new Date(c.hoy + "T00:00:00Z").getUTCDay() === 0 && c.semana >= 2) {
    return { title: `📅 ${con(n, `esta semana anotaste ${c.semana} días`)}`, body: "Súmale hoy y ciérrala con uno más." };
  }
  return { title: `🌙 ${con(n, "¿cómo te fue hoy con la comida?")}`, body: "Anótalo antes de dormir, toma un minuto." };
}
