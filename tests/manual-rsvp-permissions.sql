-- Run after 202610290001_manual_rsvp.sql in a disposable database.
begin;
insert into public.admin_access_tokens(label, access_token_hash)
values ('Manual test', extensions.digest('admin-manual-test', 'sha256'));
insert into public.invitation_guests(slug, display_name, access_token_hash)
values ('manual-test', 'Manual Test', extensions.digest('guest-manual-test', 'sha256'));
set local role anon;
do $$
begin
  begin
    perform * from public.manual_rsvps;
    raise exception 'direct manual RSVP read unexpectedly succeeded';
  exception when insufficient_privilege then null;
  end;
  begin
    perform public.set_manual_rsvp('wrong', 'manual-test', 'attending', 2, 'Message');
    raise exception 'unauthorized write unexpectedly succeeded';
  exception when invalid_authorization_specification then null;
  end;
  begin
    perform public.clear_manual_rsvp('wrong', 'manual-test');
    raise exception 'unauthorized clear unexpectedly succeeded';
  exception when invalid_authorization_specification then null;
  end;
  begin
    perform public.set_manual_rsvp('admin-manual-test', 'manual-test', 'attending', 0, 'Message');
    raise exception 'invalid party size unexpectedly accepted';
  exception when invalid_parameter_value then null;
  end;
  perform public.submit_guest_rsvp('manual-test', 'guest-manual-test', 'declined', 1, 'Website reply');
  assert (select count(*) from public.get_rsvp_dashboard('admin-manual-test')
    where guest_slug = 'manual-test' and source = 'website' and status = 'declined') = 1,
    'website reply must appear in dashboard';
  perform public.set_manual_rsvp('admin-manual-test', 'manual-test', 'attending', 2, 'Message');
  perform public.set_manual_rsvp('admin-manual-test', 'manual-test', 'attending', 3, 'Latest message');
  assert (select count(*) from public.get_rsvp_dashboard('admin-manual-test')
    where guest_slug = 'manual-test' and source = 'manual' and party_size = 3) = 1,
    'newer manual reply must take precedence';
  perform public.clear_manual_rsvp('admin-manual-test', 'manual-test');
  assert (select count(*) from public.get_rsvp_dashboard('admin-manual-test')
    where guest_slug = 'manual-test' and source = 'website' and status = 'declined') = 1,
    'clearing manual reply must restore website reply';
end;
$$;
rollback;
