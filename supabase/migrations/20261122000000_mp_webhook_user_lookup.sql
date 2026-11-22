-- ═══════════════════════════════════════════════════════════════════════
-- mp-webhook buscaba al pagador con /auth/v1/admin/users?email=..., pero esa
-- API no filtra por email: devolvía la lista general y tomaba al primero, así
-- que un pago podía activar Pro a otra persona. Esta función busca por email
-- exacto y solo la puede llamar el servidor (service_role).
-- ═══════════════════════════════════════════════════════════════════════
create or replace function public.get_user_id_by_email(p_email text)
returns uuid
language sql
stable
security definer
set search_path = auth, public
as $$
  select id from auth.users
   where lower(email) = lower(trim(p_email))
   order by created_at
   limit 1;
$$;

revoke all on function public.get_user_id_by_email(text) from public, anon, authenticated;
grant execute on function public.get_user_id_by_email(text) to service_role;
