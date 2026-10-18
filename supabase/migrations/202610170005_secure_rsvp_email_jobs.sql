create table public.rsvp_email_jobs (
  id uuid primary key default gen_random_uuid(),
  event text not null check (event in ('created', 'updated')),
  guest_slug text not null,
  display_name text not null,
  status text not null check (status in ('attending', 'declined', 'maybe')),
  party_size integer not null check (party_size >= 1),
  message text not null default '' check (char_length(message) <= 500),
  response_updated_at timestamptz not null,
  attempts integer not null default 0,
  claimed_at timestamptz,
  delivered_at timestamptz,
  created_at timestamptz not null default now()
);

alter table public.rsvp_email_jobs enable row level security;
revoke all on table public.rsvp_email_jobs from anon, authenticated;

create or replace function public.claim_rsvp_email_job(p_job_id uuid)
returns table (
  job_id uuid,
  event text,
  guest_slug text,
  display_name text,
  status text,
  party_size integer,
  message text,
  updated_at timestamptz,
  resend_api_key text,
  notification_to text,
  from_email text
)
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  return query
  update public.rsvp_email_jobs as job
  set claimed_at = now(), attempts = job.attempts + 1
  where job.id = p_job_id
    and job.delivered_at is null
    and (job.claimed_at is null or job.claimed_at < now() - interval '5 minutes')
  returning
    job.id,
    job.event,
    job.guest_slug,
    job.display_name,
    job.status,
    job.party_size,
    job.message,
    job.response_updated_at,
    (select decrypted_secret from vault.decrypted_secrets where name = 'resend_api_key'),
    (select decrypted_secret from vault.decrypted_secrets where name = 'rsvp_notification_to'),
    (select decrypted_secret from vault.decrypted_secrets where name = 'rsvp_from_email');
end;
$$;

create or replace function public.finish_rsvp_email_job(
  p_job_id uuid,
  p_delivered boolean
)
returns void
language sql
security definer
set search_path = public, pg_temp
as $$
  update public.rsvp_email_jobs
  set delivered_at = case when p_delivered then now() else delivered_at end,
      claimed_at = case when p_delivered then claimed_at else null end
  where id = p_job_id;
$$;

revoke all on function public.claim_rsvp_email_job(uuid) from public, anon, authenticated;
revoke all on function public.finish_rsvp_email_job(uuid, boolean) from public, anon, authenticated;
grant execute on function public.claim_rsvp_email_job(uuid) to service_role;
grant execute on function public.finish_rsvp_email_job(uuid, boolean) to service_role;

create or replace function public.queue_rsvp_notification()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  job_id uuid;
  guest_slug text;
  guest_name text;
begin
  select slug, display_name into guest_slug, guest_name
  from public.invitation_guests
  where id = new.guest_id;

  insert into public.rsvp_email_jobs (
    event,
    guest_slug,
    display_name,
    status,
    party_size,
    message,
    response_updated_at
  )
  values (
    case when tg_op = 'INSERT' then 'created' else 'updated' end,
    guest_slug,
    guest_name,
    new.status,
    new.party_size,
    new.message,
    new.updated_at
  )
  returning id into job_id;

  perform net.http_post(
    url := 'https://tnzqawyybncszatyxfqc.supabase.co/functions/v1/notify-rsvp',
    headers := jsonb_build_object('Content-Type', 'application/json'),
    body := jsonb_build_object('jobId', job_id)
  );

  return new;
end;
$$;

revoke all on function public.queue_rsvp_notification() from public;
