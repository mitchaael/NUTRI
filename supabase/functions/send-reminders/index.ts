// Envía los recordatorios diarios de Calorú (push con la app cerrada).
// La llama pg_cron cada hora (minuto 30) con el header x-cron-secret.
//
// Reglas (en la hora local de cada dispositivo):
//   13:30 → "¿Qué almorzaste?"  si no ha registrado hoy y estuvo activo hace ≤ 2 días
//   20:30 → racha en riesgo / recordatorio suave  si no ha registrado hoy y estuvo activo hace ≤ 14 días
//           (pasados 3 días sin registrar, solo cada 3 días)
// Máximo 2 avisos al día. Después de 14 días sin registrar, silencio, salvo un único
// saludo de Año Nuevo el 4 de enero de 2027 (VUELTA_2027).
// Los textos (mensajes.ts) usan el primer nombre, el objetivo y los días anotados si tiene
// cuenta; si no, la racha. No llevan ofertas: la gente aceptó recordatorios, no publicidad.
import webpush from "npm:web-push@3.6.7";
import { daysBetween, eveningMessage, lunchMessage, lunesDe, type Msg } from "./mensajes.ts";

const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SERVICE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const VAPID_PUBLIC = Deno.env.get("VAPID_PUBLIC_KEY");
const VAPID_PRIVATE = Deno.env.get("VAPID_PRIVATE_KEY");
const VAPID_SUBJECT = Deno.env.get("VAPID_SUBJECT") || "mailto:caloruapp@gmail.com";
const CRON_SECRET = Deno.env.get("CRON_SECRET");

const sbHeaders = {
  "apikey": SERVICE_KEY,
  "Authorization": `Bearer ${SERVICE_KEY}`,
  "Content-Type": "application/json",
};
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });

type Device = {
  id: string;
  user_id: string | null;
  subscription: webpush.PushSubscription;
  tz: string;
  last_log_date: string | null;
  streak: number;
  lunch_sent_on: string | null;
  evening_sent_on: string | null;
};

// Fecha (YYYY-MM-DD) y hora local de una zona horaria
function localNow(tz: string): { date: string; hour: number } {
  try {
    const parts = new Intl.DateTimeFormat("en-CA", {
      timeZone: tz, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", hourCycle: "h23",
    }).formatToParts(new Date());
    const get = (t: string) => parts.find((p) => p.type === t)?.value ?? "";
    return { date: `${get("year")}-${get("month")}-${get("day")}`, hour: Number(get("hour")) };
  } catch {
    return localNow("America/Santiago");
  }
}

const VUELTA_2027 = "2027-01-04";

type Perfil = { nombre: string; obj: string | null };
// Primer nombre y objetivo de quienes tienen cuenta. Si falla, los avisos salen igual, sin nombre.
async function leerPerfiles(devices: Device[]): Promise<Map<string, Perfil>> {
  const out = new Map<string, Perfil>();
  const ids = [...new Set(devices.map((d) => d.user_id).filter(Boolean))];
  if (!ids.length) return out;
  try {
    const r = await fetch(`${SUPABASE_URL}/rest/v1/profiles?id=in.(${ids.join(",")})&select=id,nombre,obj`, { headers: sbHeaders });
    if (r.ok) for (const p of await r.json()) {
      const n = String(p.nombre ?? "").trim().split(/\s+/)[0].slice(0, 16);
      out.set(p.id, { nombre: n.charAt(0).toUpperCase() + n.slice(1), obj: p.obj ?? null }); // "fernanda" → "Fernanda"
    }
  } catch { /* sin nombre */ }
  return out;
}

// Últimos 8 días con comida anotada, del más nuevo al más viejo. null si no hay cuenta o falla.
async function diasAnotados(userId: string | null): Promise<string[] | null> {
  if (!userId) return null;
  try {
    const r = await fetch(
      `${SUPABASE_URL}/rest/v1/daily_logs?user_id=eq.${userId}&log=neq.%5B%5D&select=date&order=date.desc&limit=8`,
      { headers: sbHeaders },
    );
    return r.ok ? (await r.json()).map((x: { date: string }) => x.date) : null;
  } catch {
    return null;
  }
}

Deno.serve(async (req) => {
  if (!CRON_SECRET || req.headers.get("x-cron-secret") !== CRON_SECRET) {
    return json({ error: "No autorizado" }, 401);
  }
  if (!VAPID_PUBLIC || !VAPID_PRIVATE) return json({ error: "VAPID no configurado" }, 500);
  webpush.setVapidDetails(VAPID_SUBJECT, VAPID_PUBLIC, VAPID_PRIVATE);

  const res = await fetch(
    `${SUPABASE_URL}/rest/v1/reminder_devices?enabled=eq.true&select=id,user_id,subscription,tz,last_log_date,streak,lunch_sent_on,evening_sent_on`,
    { headers: sbHeaders },
  );
  if (!res.ok) return json({ error: "No se pudo leer dispositivos" }, 500);
  const devices: Device[] = await res.json();

  const perfiles = await leerPerfiles(devices);

  let sent = 0, removed = 0;
  for (const d of devices) {
    const { date: today, hour } = localNow(d.tz);
    const field = hour === 13 ? "lunch_sent_on" : hour === 20 ? "evening_sent_on" : null;
    if (!field || d[field] === today || d.last_log_date === today) continue;

    // La cuenta puede tener registros hechos en otro dispositivo: manda el más reciente
    const fechas = await diasAnotados(d.user_id);
    const enServidor = fechas?.[0] ?? null;
    const otroEquipo = enServidor !== null && (!d.last_log_date || enServidor > d.last_log_date);
    const ultimo = otroEquipo ? enServidor : d.last_log_date;
    if (ultimo && ultimo >= today) continue;           // ya registró hoy
    const inactivo = ultimo ? daysBetween(ultimo, today) : 99;
    const vuelta = today === VUELTA_2027 && ultimo !== null;
    if (inactivo > 14 && !vuelta) continue;            // no insistir más

    const perfil = perfiles.get(d.user_id ?? "");
    const lunes = lunesDe(today);
    const ctx = {
      nombre: perfil?.nombre ?? "", obj: perfil?.obj ?? null,
      dias: fechas?.length ? fechas.length : null,
      semana: fechas?.filter((f) => f >= lunes).length ?? 0,
      racha: otroEquipo ? 0 : d.streak,                // la racha guardada quedó vieja
      inactivo, hoy: today,
    };
    let payload: Msg | null = null;
    if (field === "lunch_sent_on") {
      if (inactivo <= 2) payload = lunchMessage(ctx);
    } else if (inactivo <= 3 || inactivo % 3 === 0 || vuelta) {
      payload = eveningMessage(ctx);
    }
    if (!payload) continue;

    try {
      await webpush.sendNotification(d.subscription, JSON.stringify({
        ...payload, icon: "/icon-192.png", tag: "caloru-reminder", url: "/",
      }));
      sent++;
      await fetch(`${SUPABASE_URL}/rest/v1/reminder_devices?id=eq.${d.id}`, {
        method: "PATCH", headers: sbHeaders, body: JSON.stringify({ [field]: today }),
      });
    } catch (e) {
      const code = (e as { statusCode?: number })?.statusCode;
      if (code === 404 || code === 410) {
        // El usuario quitó el permiso o desinstaló: borrar el dispositivo
        await fetch(`${SUPABASE_URL}/rest/v1/reminder_devices?id=eq.${d.id}`, { method: "DELETE", headers: sbHeaders });
        removed++;
      } else {
        console.error("send-reminders: fallo al enviar", d.id, code);
      }
    }
  }
  return json({ ok: true, revisados: devices.length, enviados: sent, borrados: removed });
});
