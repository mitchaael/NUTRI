-- ═══════════════════════════════════════════════════════════════════════
-- Qué suscripción de Mercado Pago (preapproval) es de qué usuario.
-- Al consultar una suscripción, MP a veces devuelve payer_email vacío, y el
-- webhook no podía saber a quién activarle Pro. create-subscription guarda
-- aquí el id apenas MP lo crea, y mp-webhook lo busca primero aquí.
-- Solo el servidor (service_role) lee y escribe.
-- ═══════════════════════════════════════════════════════════════════════
create table if not exists public.mp_subscriptions (
  preapproval_id text primary key,
  user_id        uuid not null references auth.users(id) on delete cascade,
  plan           text,
  created_at     timestamptz not null default now()
);

create index if not exists idx_mp_subscriptions_user on public.mp_subscriptions(user_id);

alter table public.mp_subscriptions enable row level security;
revoke all on public.mp_subscriptions from anon, authenticated;
grant select, insert, update, delete on public.mp_subscriptions to service_role;
