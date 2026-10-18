create extension if not exists pg_net with schema extensions;

create or replace function public.queue_rsvp_notification()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  webhook_secret text;
  guest_slug text;
  guest_name text;
begin
  select decrypted_secret into webhook_secret
  from vault.decrypted_secrets
  where name = 'rsvp_webhook_secret';

  if webhook_secret is null then
    return new;
  end if;

  select slug, display_name into guest_slug, guest_name
  from public.invitation_guests
  where id = new.guest_id;

  perform net.http_post(
    url := 'https://tnzqawyybncszatyxfqc.supabase.co/functions/v1/notify-rsvp',
    headers := jsonb_build_object(
      'Content-Type', 'application/json',
      'x-webhook-secret', webhook_secret
    ),
    body := jsonb_build_object(
      'event', case when tg_op = 'INSERT' then 'created' else 'updated' end,
      'guestSlug', guest_slug,
      'displayName', guest_name,
      'status', new.status,
      'partySize', new.party_size,
      'message', new.message,
      'updatedAt', new.updated_at
    )
  );

  return new;
end;
$$;

revoke all on function public.queue_rsvp_notification() from public;

create trigger notify_after_rsvp_change
after insert or update on public.rsvps
for each row execute function public.queue_rsvp_notification();
