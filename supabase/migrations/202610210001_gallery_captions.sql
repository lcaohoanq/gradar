-- Paths are the URL-encoded paths relative to public/gallery, without a leading slash.
create table public.gallery_captions (
  file_path text primary key check (char_length(file_path) between 1 and 1000),
  caption text not null check (char_length(caption) <= 500)
);
alter table public.gallery_captions enable row level security;
revoke all on public.gallery_captions from public, anon, authenticated;

-- Only published captions and image paths are public. Direct table access stays revoked.
create function public.get_gallery_captions()
returns table (file_path text, caption text)
language sql security definer set search_path = public, pg_temp
as $$
  select g.file_path, g.caption from public.gallery_captions g;
$$;

create function public.set_gallery_caption(p_access_token text, p_file_path text, p_caption text)
returns table (file_path text, caption text)
language plpgsql security definer set search_path = public, pg_temp
as $$
begin
  if not exists (
    select 1 from public.admin_access_tokens t
    where t.active and t.access_token_hash = extensions.digest(p_access_token, 'sha256')
  ) then
    raise exception 'invalid dashboard link' using errcode = '28000';
  end if;
  if p_file_path is null or char_length(p_file_path) not between 1 and 1000
    or p_file_path ~ '(^/|(^|/)\.{1,2}(/|$)|[?#])'
    or p_file_path !~* '\.(avif|gif|jpe?g|png|webp)$'
    or p_caption is null or char_length(p_caption) > 500
  then
    raise exception 'invalid caption fields' using errcode = '22023';
  end if;
  if trim(p_caption) = '' then
    delete from public.gallery_captions g where g.file_path = p_file_path;
  else
    insert into public.gallery_captions values (p_file_path, trim(p_caption))
      on conflict on constraint gallery_captions_pkey do update set caption = excluded.caption;
  end if;
  return query select p_file_path, trim(p_caption);
end;
$$;

revoke all on function public.get_gallery_captions() from public, anon, authenticated;
revoke all on function public.set_gallery_caption(text,text,text) from public, anon, authenticated;
grant execute on function public.get_gallery_captions() to anon;
grant execute on function public.set_gallery_caption(text,text,text) to anon;
