-- Keep the existing signup trigger and its grants. Public profile details are
-- a separate choice from sharing an identity with Google for sign-in.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = pg_catalog, public, extensions, pg_temp
as $$
begin
  if new.raw_app_meta_data ->> 'provider' = 'google' then
    insert into public.profiles (id, email)
    values (new.id, new.email);
  else
    insert into public.profiles (id, first_name, last_name, avatar_url, email)
    values (
      new.id, new.raw_user_meta_data ->> 'first_name', new.raw_user_meta_data ->> 'last_name',
      new.raw_user_meta_data ->> 'avatar_url', new.email
    );
  end if;
  return new;
end;
$$;

revoke all on function public.handle_new_user() from public, anon, authenticated;
grant execute on function public.handle_new_user() to service_role;
