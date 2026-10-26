-- Editing wording must retain the guest identity, private link and RSVP.
create function public.update_invitation(
  p_access_token text, p_slug text, p_display_name text,
  p_greeting text, p_message text
)
returns table (guest_slug text, display_name text, greeting text, invitation_message text)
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
  then
    raise exception 'invalid invitation fields' using errcode = '22023';
  end if;

  return query
  update public.invitation_guests as g
  set display_name = trim(p_display_name),
      greeting = trim(p_greeting),
      invitation_message = trim(p_message)
  where g.slug = p_slug and g.active
  returning g.slug, g.display_name, g.greeting, g.invitation_message;

  if not found then
    raise exception 'invitation not found' using errcode = 'P0002';
  end if;
end;
$$;

revoke all on function public.update_invitation(text,text,text,text,text) from public, anon, authenticated;
grant execute on function public.update_invitation(text,text,text,text,text) to anon;
notify pgrst, 'reload schema';
