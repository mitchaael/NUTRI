const corsHeaders = {
  "Access-Control-Allow-Origin": "https://caloru.cl",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const MP_ACCESS_TOKEN      = Deno.env.get("MP_ACCESS_TOKEN");
const MP_ACCESS_TOKEN_TEST = Deno.env.get("MP_ACCESS_TOKEN_TEST");
const SUPABASE_URL         = Deno.env.get("SUPABASE_URL");
const SUPABASE_ANON_KEY    = Deno.env.get("SUPABASE_ANON_KEY");

// Oferta de Año Nuevo 2027 (hora de Santiago). Mismas fechas y precio que ANIO_NUEVO en App.jsx.
// Mercado Pago renueva cada año por el mismo monto con que se creó la suscripción.
function precioAnual(): number {
  const hoy = new Date().toLocaleDateString("en-CA", { timeZone: "America/Santiago" });
  return hoy >= "2027-01-01" && hoy <= "2027-01-31" ? 19900 : 24900;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const { plan, back_url } = await req.json();

    // test_mode se controla desde el servidor, no desde el cliente
    const test_mode = Deno.env.get("MP_ENV") === "sandbox";

    // Validar back_url contra lista blanca (previene open redirect)
    const ALLOWED_BACK_URLS = ["https://caloru.cl", "https://caloru.cl/pro", "https://www.caloru.cl"];
    const safeBackUrl = ALLOWED_BACK_URLS.includes(back_url) ? back_url : "https://caloru.cl";

    // Obtener email del JWT verificado — no confiar en el body
    const authHeader = req.headers.get("authorization") || "";
    const userRes = await fetch(`${SUPABASE_URL}/auth/v1/user`, {
      headers: { "apikey": SUPABASE_ANON_KEY!, "Authorization": authHeader },
    });
    const userData = await userRes.json();
    const user_email = userData?.email;
    const user_id = userData?.id;
    if (!user_email || !user_id) {
      return new Response(
        JSON.stringify({ error: "No se pudo obtener el email del usuario autenticado" }),
        { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Usar token de prueba si se solicita explícitamente
    const token = test_mode ? MP_ACCESS_TOKEN_TEST : MP_ACCESS_TOKEN;

    if (!token) {
      return new Response(
        JSON.stringify({ error: "MP_ACCESS_TOKEN no configurado" }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const planConfig: Record<string, { reason: string; frequency: number; transaction_amount: number }> = {
      monthly: {
        reason: "Caloru Pro Mensual",
        frequency: 1,
        transaction_amount: 3900,
      },
      yearly: {
        reason: "Caloru Pro Anual",
        frequency: 12,
        transaction_amount: precioAnual(),
      },
      // Tiers por cantidad de pacientes
      nutricionista: {
        reason: "Caloru Nutricionista Mensual",
        frequency: 1,
        transaction_amount: 10000,
      },
      nutricionista15: {
        reason: "Caloru Nutricionista 15 Mensual",
        frequency: 1,
        transaction_amount: 15000,
      },
      nutricionista_ilim: {
        reason: "Caloru Nutricionista Ilimitado Mensual",
        frequency: 1,
        transaction_amount: 20000,
      },
    };

    const selectedPlan = planConfig[plan];
    if (!selectedPlan) {
      return new Response(
        JSON.stringify({ error: "Plan invalido" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const response = await fetch("https://api.mercadopago.com/preapproval", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        reason: selectedPlan.reason,
        payer_email: user_email,
        // mp-webhook usa esto para saber a qué cuenta activarle Pro
        external_reference: user_id,
        auto_recurring: {
          frequency: selectedPlan.frequency,
          frequency_type: "months",
          transaction_amount: selectedPlan.transaction_amount,
          currency_id: "CLP",
        },
        back_url: safeBackUrl,
      }),
    });

    const data = await response.json();
    console.log("MP response status:", response.status, "id:", data.id);

    if (!response.ok) {
      return new Response(
        JSON.stringify({ error: data.message || "Error de Mercado Pago", detail: data }),
        { status: response.status, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Recordar de quién es esta suscripción: el webhook la busca aquí,
    // porque MP a veces no devuelve el email del pagador.
    const SERVICE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    if (data.id && SERVICE_KEY) {
      const saveRes = await fetch(`${SUPABASE_URL}/rest/v1/mp_subscriptions`, {
        method: "POST",
        headers: {
          "apikey": SERVICE_KEY,
          "Authorization": `Bearer ${SERVICE_KEY}`,
          "Content-Type": "application/json",
          "Prefer": "return=minimal,resolution=merge-duplicates",
        },
        body: JSON.stringify({ preapproval_id: data.id, user_id, plan }),
      });
      if (!saveRes.ok) console.error("No se pudo guardar mp_subscriptions:", await saveRes.text());
    }

    return new Response(
      JSON.stringify({
        init_point: data.init_point,
        id: data.id,
        status: data.status,
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );

  } catch (error) {
    console.error("Error:", error);
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
