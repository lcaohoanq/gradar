-- Keep message replies separate from guest-submitted RSVPs so either can be
-- corrected without deleting the other. The newest reply is the dashboard view.
create table public.manual_rsvps (
  guest_id bigint primary key references public.invitation_guests(id) on delete cascade,
  status text not null check (status in ('attending', 'declined', 'maybe')),
  party_size integer not null default 1 check (party_size >= 1),
  message text not null default '' check (char_length(message) <= 500),
  updated_at timestamptz not null default now()
);

alter table public.manual_rsvps enable row level security;
revoke all on table public.manual_rsvps from anon, authenticated;

-- The result shape changes to include the source of the effective reply.
drop function public.get_rsvp_dashboard(text);
create function public.get_rsvp_dashboard(p_access_token text)
returns table (
  guest_slug text, display_name text, status text, party_size integer,
  message text, responded_at timestamptz, updated_at timestamptz, source text
)
language plpgsql security definer set search_path = public, pg_temp
as $$
begin
  if not exists (
    select 1 from public.admin_access_tokens t
    where t.active and t.access_token_hash = extensions.digest(p_access_token, 'sha256')
  ) then
    raise exception 'invalid dashboard link' using errcode = '28000';
  end if;

  return query
  select g.slug, g.display_name,
    case when m.updated_at >= coalesce(r.updated_at, '-infinity'::timestamptz) then m.status else r.status end,
    case when m.updated_at >= coalesce(r.updated_at, '-infinity'::timestamptz) then m.party_size else r.party_size end,
    case when m.updated_at >= coalesce(r.updated_at, '-infinity'::timestamptz) then m.message else r.message end,
    case when m.updated_at >= coalesce(r.updated_at, '-infinity'::timestamptz) then m.updated_at else r.responded_at end,
    greatest(m.updated_at, r.updated_at),
    case when m.updated_at >= coalesce(r.updated_at, '-infinity'::timestamptz) then 'manual'::text
         when r.guest_id is not null then 'website'::text else null::text end
  from public.invitation_guests g
  left join public.rsvps r on r.guest_id = g.id
  left join public.manual_rsvps m on m.guest_id = g.id
  where g.active
  order by g.display_name;
end;
$$;

create function public.set_manual_rsvp(
  p_access_token text, p_slug text, p_status text,
  p_party_size integer, p_message text default ''
)
returns void language plpgsql security definer set search_path = public, pg_temp
as $$
declare matched_guest_id bigint;
begin
  if not exists (
    select 1 from public.admin_access_tokens t
    where t.active and t.access_token_hash = extensions.digest(p_access_token, 'sha256')
  ) then
    raise exception 'invalid dashboard link' using errcode = '28000';
  end if;
  if p_status is null or p_status not in ('attending', 'declined', 'maybe')
    or p_party_size is null or p_party_size < 1
    or p_message is null or char_length(trim(p_message)) > 500
  then
    raise exception 'invalid manual RSVP' using errcode = '22023';
  end if;
  select g.id into matched_guest_id from public.invitation_guests g
    where g.slug = p_slug and g.active;
  if matched_guest_id is null then
    raise exception 'invitation not found' using errcode = 'P0002';
  end if;
  insert into public.manual_rsvps as m (guest_id, status, party_size, message)
  values (matched_guest_id, p_status, p_party_size, trim(p_message))
  on conflict (guest_id) do update set
    status = excluded.status, party_size = excluded.party_size,
    message = excluded.message, updated_at = now();
end;
$$;

create function public.clear_manual_rsvp(p_access_token text, p_slug text)
returns void language plpgsql security definer set search_path = public, pg_temp
as $$
begin
  if not exists (
    select 1 from public.admin_access_tokens t
    where t.active and t.access_token_hash = extensions.digest(p_access_token, 'sha256')
  ) then
    raise exception 'invalid dashboard link' using errcode = '28000';
  end if;
  delete from public.manual_rsvps m using public.invitation_guests g
  where m.guest_id = g.id and g.slug = p_slug and g.active;
end;
$$;

revoke all on function public.get_rsvp_dashboard(text) from public, anon, authenticated;
revoke all on function public.set_manual_rsvp(text,text,text,integer,text) from public, anon, authenticated;
revoke all on function public.clear_manual_rsvp(text,text) from public, anon, authenticated;
grant execute on function public.get_rsvp_dashboard(text) to anon;
grant execute on function public.set_manual_rsvp(text,text,text,integer,text) to anon;
grant execute on function public.clear_manual_rsvp(text,text) to anon;
notify pgrst, 'reload schema';
