const SUPABASE_URL = Deno.env.get("SUPABASE_URL");
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
const MP_ACCESS_TOKEN = Deno.env.get("MP_ACCESS_TOKEN");
const MP_WEBHOOK_SECRET = Deno.env.get("MP_WEBHOOK_SECRET");

// Días extra después de la fecha del próximo cobro, por si MP se demora en cobrar.
const GRACE_DAYS = 3;

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// Firma según la doc de MP: "id:<data.id>;request-id:<x-request-id>;ts:<ts>;"
// (se omite la parte que no venga; el id alfanumérico va en minúsculas).
async function verifyMPSignature(req: Request, dataId: string): Promise<boolean> {
  const xSignature = req.headers.get("x-signature");
  const xRequestId = req.headers.get("x-request-id");
  if (!xSignature || !MP_WEBHOOK_SECRET) return false;

  const parts: Record<string, string> = {};
  for (const p of xSignature.split(",")) {
    const [k, ...v] = p.split("=");
    if (k) parts[k.trim()] = v.join("=").trim();
  }
  const ts = parts["ts"];
  const v1 = parts["v1"];
  if (!ts || !v1) return false;

  const id = /^[a-z0-9]+$/i.test(dataId) ? dataId.toLowerCase() : dataId;
  let manifest = "";
  if (id) manifest += `id:${id};`;
  if (xRequestId) manifest += `request-id:${xRequestId};`;
  manifest += `ts:${ts};`;

  const key = await crypto.subtle.importKey(
    "raw", new TextEncoder().encode(MP_WEBHOOK_SECRET),
    { name: "HMAC", hash: "SHA-256" }, false, ["sign"]
  );
  const sig = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(manifest));
  const computed = Array.from(new Uint8Array(sig)).map(b => b.toString(16).padStart(2, "0")).join("");
  return computed === v1;
}

const corsHeaders = {
  "Access-Control-Allow-Origin": "https://caloru.cl",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-signature, x-request-id",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const supabaseHeaders = {
  "apikey": SUPABASE_SERVICE_ROLE_KEY!,
  "Authorization": `Bearer ${SUPABASE_SERVICE_ROLE_KEY}`,
  "Content-Type": "application/json",
};

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });

async function mpGet(path: string) {
  const res = await fetch(`https://api.mercadopago.com${path}`, {
    headers: { "Authorization": `Bearer ${MP_ACCESS_TOKEN}` },
  });
  if (!res.ok) throw new Error(`MP ${path} -> ${res.status}: ${await res.text()}`);
  return res.json();
}

// 1) mp_subscriptions (lo guarda create-subscription), 2) external_reference
// (id del usuario), 3) email exacto. MP a veces devuelve payer_email vacío.
async function findUserId(preapprovalId: string, externalRef: string | undefined, payerEmail: string | undefined): Promise<string | null> {
  const subRes = await fetch(
    `${SUPABASE_URL}/rest/v1/mp_subscriptions?preapproval_id=eq.${encodeURIComponent(preapprovalId)}&select=user_id`,
    { headers: supabaseHeaders }
  );
  if (!subRes.ok) throw new Error(`mp_subscriptions -> ${subRes.status}: ${await subRes.text()}`);
  const rows = await subRes.json();
  if (rows?.[0]?.user_id) return rows[0].user_id;

  if (externalRef && UUID_RE.test(externalRef)) return externalRef;
  if (!payerEmail) return null;
  const res = await fetch(`${SUPABASE_URL}/rest/v1/rpc/get_user_id_by_email`, {
    method: "POST",
    headers: supabaseHeaders,
    body: JSON.stringify({ p_email: payerEmail }),
  });
  if (!res.ok) throw new Error(`get_user_id_by_email -> ${res.status}: ${await res.text()}`);
  const id = await res.json();
  return typeof id === "string" ? id : null;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const url = new URL(req.url);
    const body = await req.json().catch(() => ({}));

    // Webhooks nuevos: type = "subscription_preapproval" / "subscription_authorized_payment".
    // IPN antiguo: topic = "preapproval". El id viene en ?data.id= y/o en el body.
    const topic: string = body.type || body.topic || url.searchParams.get("type") || url.searchParams.get("topic") || "";
    const resourceId = String(url.searchParams.get("data.id") || body.data?.id || url.searchParams.get("id") || body.id || "");
    console.log(`MP Webhook received: type=${topic || "unknown"} id=${resourceId || "-"}`);

    if (!topic || !resourceId) return json({ ok: true, msg: "ignored - no topic/id" });

    if (!(await verifyMPSignature(req, resourceId))) {
      console.error("MP Webhook: firma inválida rechazada", topic, resourceId);
      return json({ error: "Firma inválida" }, 401);
    }

    // Llevar cualquier evento de suscripción a su preapproval
    let preapprovalId: string;
    if (topic === "preapproval" || topic === "subscription_preapproval") {
      preapprovalId = resourceId;
    } else if (topic === "subscription_authorized_payment" || topic === "authorized_payment") {
      // Cobro mensual/anual de una suscripción → refrescar su preapproval para extender la fecha
      const ap = await mpGet(`/authorized_payments/${resourceId}`);
      preapprovalId = ap.preapproval_id;
      if (!preapprovalId) return json({ ok: true, msg: "authorized_payment sin preapproval_id" });
    } else if (topic === "payment") {
      // A veces MP solo avisa el cobro como "payment": si viene de una suscripción,
      // refrescar esa suscripción. Los pagos sueltos se ignoran.
      const pay = await mpGet(`/v1/payments/${resourceId}`);
      const subId = pay.metadata?.preapproval_id
        || pay.point_of_interaction?.transaction_data?.subscription_id;
      if (!subId) return json({ ok: true, msg: "payment sin suscripción" });
      if (pay.status !== "approved") return json({ ok: true, msg: `payment ${pay.status}` });
      preapprovalId = String(subId);
    } else {
      return json({ ok: true, msg: `ignored topic: ${topic}` });
    }

    // Anti-replay: un mismo envío (x-request-id) solo se procesa una vez.
    // Igual el proceso es idempotente: siempre se aplica el estado real que entrega MP.
    const webhookKey = `${topic}:${resourceId}:${req.headers.get("x-request-id") || "-"}`;
    const existingRes = await fetch(
      `${SUPABASE_URL}/rest/v1/processed_webhooks?webhook_key=eq.${encodeURIComponent(webhookKey)}&select=id`,
      { headers: supabaseHeaders }
    );
    if (existingRes.ok && (await existingRes.json())?.length > 0) {
      console.log("MP Webhook: envío ya procesado:", webhookKey);
      return json({ ok: true, msg: "already processed" });
    }

    const subscription = await mpGet(`/preapproval/${preapprovalId}`);
    const status: string = subscription.status;          // pending | authorized | paused | cancelled
    const payerEmail: string | undefined = subscription.payer_email;
    const subscriptionId: string = subscription.id;
    const reason: string = subscription.reason || "";    // "Caloru Pro Mensual" o "Caloru Pro Anual"
    console.log("MP subscription status:", status, "reason:", reason);

    const userId = await findUserId(subscriptionId, subscription.external_reference, payerEmail);
    if (!userId) {
      console.error("Usuario no encontrado para la suscripción", subscriptionId,
        "email:", payerEmail || "(vacío)", "ext_ref:", subscription.external_reference || "(vacío)");
      return json({ error: "Usuario no encontrado", subscription: subscriptionId }, 404);
    }

    // Plan según el reason
    const reasonL = reason.toLowerCase();
    const isNutricionista = reasonL.includes("nutricionista");
    const isMonthly = reasonL.includes("mensual");
    // El tier del nutricionista queda en subscription_plan para que el
    // panel limite la cantidad de pacientes según lo contratado.
    const plan = isNutricionista
      ? (reasonL.includes("ilimitado") ? "nutricionista_ilim"
        : reasonL.includes("15")       ? "nutricionista15"
        : "nutricionista")
      : isMonthly ? "monthly" : "yearly";

    let updateData: Record<string, string | null>;
    let profileFilter = `id=eq.${userId}`;

    if (status === "authorized") {
      // Pro hasta el próximo cobro + margen. Cada cobro trae un next_payment_date
      // nuevo, así que la fecha se extiende sola mientras la suscripción siga pagando.
      const now = new Date();
      let expiresAt = subscription.next_payment_date ? new Date(subscription.next_payment_date) : null;
      if (!expiresAt || isNaN(expiresAt.getTime()) || expiresAt <= now) {
        expiresAt = new Date(now);
        if (plan === "yearly") expiresAt.setFullYear(expiresAt.getFullYear() + 1);
        else expiresAt.setMonth(expiresAt.getMonth() + 1);
      }
      expiresAt.setDate(expiresAt.getDate() + GRACE_DAYS);

      // No acortar: si ya tiene Pro hasta más adelante (días de regalo, referidos), se respeta.
      const curRes = await fetch(
        `${SUPABASE_URL}/rest/v1/profiles?id=eq.${userId}&select=subscription_expires_at`,
        { headers: supabaseHeaders }
      );
      if (curRes.ok) {
        const cur = (await curRes.json())?.[0]?.subscription_expires_at;
        const curDate = cur ? new Date(cur) : null;
        if (curDate && !isNaN(curDate.getTime()) && curDate > expiresAt) expiresAt = curDate;
      }

      updateData = {
        subscription_status: isNutricionista ? "nutricionista" : "pro",
        subscription_plan: plan,
        subscription_id: subscriptionId,
        subscription_expires_at: expiresAt.toISOString(),
      };
    } else if (status === "cancelled" || status === "paused") {
      // Volver a free, pero solo si esta es su suscripción vigente (o no tiene otra):
      // cancelar una suscripción vieja no debe quitarle una nueva.
      updateData = {
        subscription_status: "free",
        subscription_plan: null,
        subscription_id: null,
        subscription_expires_at: null,
      };
      profileFilter += `&or=(subscription_id.is.null,subscription_id.eq.${encodeURIComponent(subscriptionId)})`;
    } else {
      // pending u otro: todavía no hay pago
      return json({ ok: true, msg: `ignored status: ${status}` });
    }

    const updateRes = await fetch(`${SUPABASE_URL}/rest/v1/profiles?${profileFilter}`, {
      method: "PATCH",
      headers: { ...supabaseHeaders, "Prefer": "return=representation" },
      body: JSON.stringify(updateData),
    });
    if (!updateRes.ok) {
      const errText = await updateRes.text();
      console.error("Error updating profile:", errText);
      return json({ error: "Error actualizando perfil" }, 502);
    }
    const updated = await updateRes.json();
    console.log(`✅ Usuario ${userId} (${status}) -> ${updated?.length ? updateData.subscription_status : "sin cambios"}`);

    // Si era un nutricionista que canceló → revocar Pro de todos sus pacientes vinculados
    if (isNutricionista && (status === "cancelled" || status === "paused") && updated?.length) {
      const revokeRes = await fetch(
        `${SUPABASE_URL}/rest/v1/profiles?linked_nutricionista_id=eq.${userId}`,
        {
          method: "PATCH",
          headers: supabaseHeaders,
          body: JSON.stringify({ linked_nutricionista_id: null, linked_nutricionista_nombre: null }),
        }
      );
      if (revokeRes.ok) console.log(`✅ Pro revocado para pacientes del nutricionista ${userId}`);
      else console.error("Error revocando Pro de pacientes:", await revokeRes.text());
    }

    // Registrar el envío recién al terminar bien: si algo falla, MP reintenta y se vuelve a procesar.
    await fetch(`${SUPABASE_URL}/rest/v1/processed_webhooks`, {
      method: "POST",
      headers: { ...supabaseHeaders, "Prefer": "return=minimal,resolution=ignore-duplicates" },
      body: JSON.stringify({ webhook_key: webhookKey, processed_at: new Date().toISOString() }),
    });

    return json({ ok: true, status: updateData.subscription_status });

  } catch (err) {
    console.error("Webhook error:", err);
    return json({ error: (err as Error).message || "Error interno" }, 500);
  }
});
