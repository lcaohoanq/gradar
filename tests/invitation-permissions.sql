-- Run after migrations 001, 002, 003 and 202610190001 in a disposable database.
begin;
insert into public.admin_access_tokens(label, access_token_hash)
values ('Local test', extensions.digest('admin-test', 'sha256'));
set local role anon;

do $$
declare
  test_token text := repeat('a', 43);
  result_count integer;
begin
  begin
    perform * from public.create_invitation('wrong', 'an', 'An', 'An ơi,', 'Hẹn gặp An!', test_token);
    raise exception 'unauthorized create unexpectedly succeeded';
  exception when invalid_authorization_specification then null;
  end;
  begin
    perform * from public.get_invitation_links('wrong');
    raise exception 'unauthorized list unexpectedly succeeded';
  exception when invalid_authorization_specification then null;
  end;
  begin
    perform * from public.invitation_guests;
    raise exception 'direct guest read unexpectedly succeeded';
  exception when insufficient_privilege then null;
  end;
  begin
    perform * from public.create_invitation('admin-test', 'demo', 'An', 'An ơi,', 'Hẹn gặp An!', test_token);
    raise exception 'reserved slug unexpectedly accepted';
  exception when invalid_parameter_value then null;
  end;
  begin
    perform * from public.create_invitation('admin-test', 'an', ' ', 'An ơi,', 'Hẹn gặp An!', test_token);
    raise exception 'blank name unexpectedly accepted';
  exception when invalid_parameter_value then null;
  end;
  begin
    perform * from public.create_invitation('admin-test', 'an', 'An', 'An ơi,', 'Hẹn gặp An!', 'short');
    raise exception 'short token unexpectedly accepted';
  exception when invalid_parameter_value then null;
  end;

  perform * from public.create_invitation('admin-test', 'an', 'An', 'An ơi,', 'Hẹn gặp An!', test_token);
  perform * from public.create_invitation('admin-test', 'an', 'An', 'An ơi,', 'Hẹn gặp An!', test_token);
  select count(*) into result_count from public.get_invitation_links('admin-test') where guest_slug = 'an' and access_token = test_token;
  assert result_count = 1, 'creation retry must retain exactly one invitation';
  begin
    perform * from public.create_invitation('admin-test', 'an', 'Other', 'Hello', 'Message', repeat('b',43));
    raise exception 'duplicate slug unexpectedly accepted';
  exception when unique_violation then null;
  end;
  select count(*) into result_count from public.get_invitation('an', 'wrong');
  assert result_count = 0, 'invalid token must not expose the guest profile';
  select count(*) into result_count from public.get_invitation('an', test_token)
    where display_name = 'An' and greeting = 'An ơi,' and invitation_message = 'Hẹn gặp An!';
  assert result_count = 1, 'valid private link must resolve personalized content';
  begin
    perform * from public.get_invitation_links(test_token);
    raise exception 'guest token unexpectedly granted dashboard access';
  exception when invalid_authorization_specification then null;
  end;
  perform * from public.submit_guest_rsvp('an', test_token, 'attending', 2, 'Hẹn gặp!');
  select count(*) into result_count from public.get_guest_rsvp('an', test_token)
    where status = 'attending' and party_size = 2 and message = 'Hẹn gặp!';
  assert result_count = 1, 'new guest RSVP must persist';
  perform * from public.submit_guest_rsvp('an', test_token, 'declined', 1, 'Mình bận rồi');
  select count(*) into result_count from public.get_rsvp_dashboard('admin-test')
    where guest_slug = 'an' and status = 'declined' and message = 'Mình bận rồi';
  assert result_count = 1, 'updated RSVP must appear in the dashboard';
end;
$$;
reset role;
update public.invitation_guests set active = false where slug = 'an';
set local role anon;
do $$
begin
  assert (select count(*) from public.get_invitation('an', repeat('a', 43))) = 0, 'disabled guest must not resolve';
  assert (select count(*) from public.get_invitation_links('admin-test') where guest_slug = 'an') = 0, 'disabled guest must not be listed';
end;
$$;
rollback;
