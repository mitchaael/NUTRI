-- El Pro del paciente vinculado depende de que su nutricionista tenga el plan vigente.
-- Si el paciente paga su propio Pro, eso no cambia (se evalúa aparte con su propio perfil).
-- El paciente no puede leer el perfil del nutri (RLS), así que se expone solo un booleano.

create or replace function public.nutri_activo(p_nutri uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
     where id = p_nutri
       and subscription_status = 'nutricionista'
       and (subscription_expires_at is null or subscription_expires_at > now())
  );
$$;

-- ¿El nutricionista vinculado al usuario actual tiene el plan vigente?
create or replace function public.mi_nutri_activo()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(
    (select public.nutri_activo(linked_nutricionista_id)
       from public.profiles
      where id = auth.uid() and linked_nutricionista_id is not null),
    false);
$$;

-- link_nutricionista ahora también dice si ese nutri tiene el plan vigente
create or replace function public.link_nutricionista(p_code text)
returns json
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_code text := upper(trim(coalesce(p_code, '')));
  v_nutri record;
begin
  if v_uid is null then raise exception 'no autenticado'; end if;
  select nutricionista_id, nombre into v_nutri from public.nutricionista_codes where code = v_code;
  if not found then return null; end if;
  insert into public.profiles (id, linked_nutricionista_id, linked_nutricionista_nombre, updated_at)
  values (v_uid, v_nutri.nutricionista_id, v_nutri.nombre, now())
  on conflict (id) do update
    set linked_nutricionista_id = excluded.linked_nutricionista_id,
        linked_nutricionista_nombre = excluded.linked_nutricionista_nombre,
        updated_at = now();
  return json_build_object(
    'nutricionista_id', v_nutri.nutricionista_id,
    'nombre', v_nutri.nombre,
    'activo', public.nutri_activo(v_nutri.nutricionista_id));
end;
$$;

revoke all on function public.nutri_activo(uuid) from public, anon, authenticated;
grant execute on function public.nutri_activo(uuid) to service_role;
revoke all on function public.mi_nutri_activo() from public, anon;
grant execute on function public.mi_nutri_activo() to authenticated;
revoke all on function public.link_nutricionista(text) from public, anon;
grant execute on function public.link_nutricionista(text) to authenticated;
