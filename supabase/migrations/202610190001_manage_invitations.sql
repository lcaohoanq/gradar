alter table public.invitation_guests
  add column greeting text not null default '',
  add column invitation_message text not null default '' check (char_length(invitation_message) <= 2000),
  add column invitation_token text unique;

-- These columns remain private under the table's existing RLS and revoked grants.
create function public.create_invitation(
  p_access_token text, p_slug text, p_display_name text,
  p_greeting text, p_message text, p_guest_token text
)
returns table (guest_slug text, access_token text)
language plpgsql security definer set search_path = public, pg_temp
as $$
begin
  if not exists (
    select 1 from public.admin_access_tokens t
    where t.active and t.access_token_hash = extensions.digest(p_access_token, 'sha256')
  ) then
    raise exception 'invalid dashboard link' using errcode = '28000';
  end if;
  if p_slug is null or p_slug !~ '^[a-z0-9]+(-[a-z0-9]+)*$'
    or char_length(p_slug) > 80 or p_slug = 'demo'
    or p_display_name is null or char_length(trim(p_display_name)) not between 1 and 100
    or p_greeting is null or char_length(trim(p_greeting)) not between 1 and 200
    or p_message is null or char_length(trim(p_message)) not between 1 and 2000
    or p_guest_token is null or p_guest_token !~ '^[A-Za-z0-9_-]{43}$'
  then
    raise exception 'invalid invitation fields' using errcode = '22023';
  end if;

  -- Repeating a request after a lost response must not create another guest.
  if exists (
    select 1 from public.invitation_guests g
    where g.invitation_token = p_guest_token and g.slug = p_slug
      and g.display_name = trim(p_display_name) and g.greeting = trim(p_greeting)
      and g.invitation_message = trim(p_message) and g.active
  ) then
    return query select p_slug, p_guest_token;
    return;
  end if;
  insert into public.invitation_guests
    (slug, display_name, greeting, invitation_message, access_token_hash, invitation_token)
  values (p_slug, trim(p_display_name), trim(p_greeting), trim(p_message),
    extensions.digest(p_guest_token, 'sha256'), p_guest_token);
  return query select p_slug, p_guest_token;
end;
$$;

create function public.get_invitation(p_slug text, p_access_token text)
returns table (guest_slug text, display_name text, greeting text, invitation_message text)
language sql security definer set search_path = public, pg_temp
as $$
  select g.slug, g.display_name, g.greeting, g.invitation_message
  from public.invitation_guests g
  where g.slug = p_slug and g.active
    and g.access_token_hash = extensions.digest(p_access_token, 'sha256');
$$;

create function public.get_invitation_links(p_access_token text)
returns table (guest_slug text, access_token text)
language plpgsql security definer set search_path = public, pg_temp
as $$
begin
  if not exists (
    select 1 from public.admin_access_tokens t
    where t.active and t.access_token_hash = extensions.digest(p_access_token, 'sha256')
  ) then
    raise exception 'invalid dashboard link' using errcode = '28000';
  end if;
  return query select g.slug, g.invitation_token from public.invitation_guests g
    where g.active and g.invitation_token is not null;
end;
$$;

revoke all on function public.create_invitation(text,text,text,text,text,text) from public, anon, authenticated;
revoke all on function public.get_invitation(text,text) from public, anon, authenticated;
revoke all on function public.get_invitation_links(text) from public, anon, authenticated;
grant execute on function public.create_invitation(text,text,text,text,text,text) to anon;
grant execute on function public.get_invitation(text,text) to anon;
grant execute on function public.get_invitation_links(text) to anon;
