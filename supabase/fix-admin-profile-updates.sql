create or replace function public.protect_profile_security_fields()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if current_user in ('postgres', 'supabase_admin')
     or coalesce(auth.role(), '') = 'service_role'
     or public.is_admin() then
    return new;
  end if;

  new.role := old.role;
  new.is_active := old.is_active;
  new.email := old.email;
  new.branch_id := old.branch_id;
  return new;
end;
$$;

-- Cambia este correo por el tuyo despues de crear/iniciar el usuario.
update public.profiles
set role = 'admin', is_active = true, branch_id = null
where lower(email) = lower('tu-correo@ejemplo.com');

select id, full_name, email, role, branch_id, is_active
from public.profiles
order by created_at desc;
