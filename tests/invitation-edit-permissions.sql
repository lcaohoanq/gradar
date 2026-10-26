-- Run after RSVP/dashboard, invitation-management and update-invitation migrations.
-- Use a disposable database. All test data is rolled back.
begin;
insert into public.admin_access_tokens(label, access_token_hash)
values ('Edit test', extensions.digest('edit-admin', 'sha256')),
       ('Disabled edit test', extensions.digest('disabled-admin', 'sha256'));
update public.admin_access_tokens set active = false where label = 'Disabled edit test';
set local role anon;
select * from public.create_invitation('edit-admin', 'edit-guest', 'Khách', 'Chào bạn,', 'Lời mời cũ.', repeat('e',43));
select * from public.submit_guest_rsvp('edit-guest', repeat('e',43), 'attending', 2, 'Hẹn gặp bạn!');
reset role;
create temporary table before_guest as select id, slug, access_token_hash, invitation_token, active, created_at
  from public.invitation_guests where slug = 'edit-guest';
create temporary table before_rsvp as select * from public.rsvps where guest_id = (select id from before_guest);
set local role anon;

do $$
declare
  bad_token text;
  bad_fields text[];
begin
  foreach bad_token in array array['wrong', repeat('e',43), 'disabled-admin', '', null] loop
    begin
      perform * from public.update_invitation(bad_token, 'edit-guest', 'Changed', 'Hello', 'Changed');
      raise exception 'unauthorized edit unexpectedly succeeded';
    exception when invalid_authorization_specification then null;
    end;
  end loop;
  begin
    update public.invitation_guests set greeting = 'Changed' where slug = 'edit-guest';
    raise exception 'direct guest update unexpectedly succeeded';
  exception when insufficient_privilege then null;
  end;
  foreach bad_fields slice 1 in array array[
    array['demo', 'Name', 'Hello', 'Message'],
    array[null, 'Name', 'Hello', 'Message'],
    array['bad_slug', 'Name', 'Hello', 'Message'],
    array[repeat('a',81), 'Name', 'Hello', 'Message'],
    array['edit-guest', ' ', 'Hello', 'Message'],
    array['edit-guest', null, 'Hello', 'Message'],
    array['edit-guest', repeat('a',101), 'Hello', 'Message'],
    array['edit-guest', 'Name', ' ', 'Message'],
    array['edit-guest', 'Name', null, 'Message'],
    array['edit-guest', 'Name', repeat('a',201), 'Message'],
    array['edit-guest', 'Name', 'Hello', ' '],
    array['edit-guest', 'Name', 'Hello', null],
    array['edit-guest', 'Name', 'Hello', repeat('a',2001)]
  ] loop
    begin
      perform * from public.update_invitation('edit-admin', bad_fields[1], bad_fields[2], bad_fields[3], bad_fields[4]);
      raise exception 'invalid fields unexpectedly accepted';
    exception when invalid_parameter_value then null;
    end;
  end loop;
  begin
    perform * from public.update_invitation('edit-admin', 'missing-guest', 'Name', 'Hello', 'Message');
    raise exception 'missing guest unexpectedly accepted';
  exception when no_data_found then null;
  end;
  assert (select invitation_message from public.get_invitation('edit-guest', repeat('e',43))) = 'Lời mời cũ.',
    'rejected edits must leave existing wording intact';

  assert (select count(*) from public.update_invitation('edit-admin', 'edit-guest', ' Duy Khiêm ', ' Gửi Khiêm, ', E' Dòng một.\nDòng hai. ')
    where display_name = 'Duy Khiêm' and greeting = 'Gửi Khiêm,' and invitation_message = E'Dòng một.\nDòng hai.') = 1,
    'successful edit must return the trimmed profile';
  assert (select count(*) from public.get_invitation('edit-guest', repeat('e',43))
    where display_name = 'Duy Khiêm' and greeting = 'Gửi Khiêm,' and invitation_message = E'Dòng một.\nDòng hai.') = 1,
    'the original guest link must read the revised wording';
  assert (select count(*) from public.get_guest_rsvp('edit-guest', repeat('e',43))
    where status = 'attending' and party_size = 2 and message = 'Hẹn gặp bạn!') = 1,
    'the original guest link must retain RSVP';
  assert (select count(*) from public.get_invitation_links('edit-admin')
    where guest_slug = 'edit-guest' and access_token = repeat('e',43)) = 1,
    'the original private key must be retained';
  assert (select count(*) from public.get_rsvp_dashboard('edit-admin')
    where guest_slug = 'edit-guest' and display_name = 'Duy Khiêm' and status = 'attending') = 1,
    'dashboard must show the revised name and the existing RSVP';
end;
$$;
reset role;
do $$
begin
  assert not exists (
    (select id, slug, access_token_hash, invitation_token, active, created_at from public.invitation_guests where slug = 'edit-guest')
    except select * from before_guest
  ), 'editing must not change identity, tokens or creation metadata';
  assert not exists ((select * from public.rsvps where guest_id = (select id from before_guest)) except select * from before_rsvp),
    'editing must not change any RSVP column or timestamp';
  assert not has_function_privilege('authenticated', 'public.update_invitation(text,text,text,text,text)', 'execute'),
    'authenticated role must not gain execution rights';
end;
$$;
update public.invitation_guests set active = false where slug = 'edit-guest';
set local role anon;
do $$
begin
  begin
    perform * from public.update_invitation('edit-admin', 'edit-guest', 'Name', 'Hello', 'Message');
    raise exception 'inactive guest unexpectedly editable';
  exception when no_data_found then null;
  end;
end;
$$;
reset role;
rollback;
