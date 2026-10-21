-- Run after the RSVP/dashboard migrations and 202610210001 in a disposable database.
begin;
insert into public.admin_access_tokens(label, access_token_hash)
values ('Caption test', extensions.digest('admin-test', 'sha256'));
set local role anon;
do $$
begin
  begin
    perform * from public.set_gallery_caption('wrong', 'photo.jpg', 'no');
    raise exception 'invalid key accepted';
  exception when invalid_authorization_specification then null;
  end;
  begin
    perform * from public.gallery_captions;
    raise exception 'direct table read accepted';
  exception when insufficient_privilege then null;
  end;
  begin
    insert into public.gallery_captions values ('photo.jpg', 'bypass');
    raise exception 'direct table write accepted';
  exception when insufficient_privilege then null;
  end;
  begin
    perform * from public.set_gallery_caption('admin-test', '../photo.jpg', 'bad path');
    raise exception 'traversal accepted';
  exception when invalid_parameter_value then null;
  end;
  begin
    perform * from public.set_gallery_caption('admin-test', 'photo.jpg', repeat('a', 501));
    raise exception 'long caption accepted';
  exception when invalid_parameter_value then null;
  end;
  perform * from public.set_gallery_caption('admin-test', 'nested/Ng%C3%A0y%20vui.JPG', 'Ngày vui ❤️');
  assert (select caption from public.get_gallery_captions() where file_path = 'nested/Ng%C3%A0y%20vui.JPG') = 'Ngày vui ❤️';
  perform * from public.set_gallery_caption('admin-test', 'nested/Ng%C3%A0y%20vui.JPG', '  Cập nhật  ');
  assert (select caption from public.get_gallery_captions() where file_path = 'nested/Ng%C3%A0y%20vui.JPG') = 'Cập nhật';
  perform * from public.set_gallery_caption('admin-test', 'nested/Ng%C3%A0y%20vui.JPG', '');
  assert not exists (select 1 from public.get_gallery_captions() where file_path = 'nested/Ng%C3%A0y%20vui.JPG');
end;
$$;
reset role;
update public.admin_access_tokens set active = false where label = 'Caption test';
set local role anon;
do $$
begin
  begin
    perform * from public.set_gallery_caption('admin-test', 'photo.jpg', 'no');
    raise exception 'inactive key accepted';
  exception when invalid_authorization_specification then null;
  end;
end;
$$;
rollback;
