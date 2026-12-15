begin;

create table public.site_members (
  user_id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null default '' check (char_length(display_name) <= 120),
  role text not null default 'reader' check (role in ('reader', 'admin')),
  active boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.site_files (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 1 and 180),
  description text not null default '' check (char_length(description) <= 1200),
  category text not null default 'documento' check (category in ('documento', 'relatorio', 'analise')),
  original_name text not null check (char_length(original_name) between 1 and 180),
  storage_path text not null unique check (char_length(storage_path) between 1 and 500 and storage_path !~ '(^|/)\.\.(/|$)'),
  size_bytes bigint not null check (size_bytes between 0 and 26214400),
  published boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.site_file_grants (
  file_id uuid not null references public.site_files(id) on delete cascade,
  user_id uuid not null references public.site_members(user_id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (file_id, user_id)
);
create index site_file_grants_user on public.site_file_grants(user_id, file_id);
create index site_files_created on public.site_files(created_at desc, id);

alter table public.site_members enable row level security;
alter table public.site_files enable row level security;
alter table public.site_file_grants enable row level security;

revoke all on public.site_members, public.site_files, public.site_file_grants from public, anon, authenticated;
grant select on public.site_members, public.site_files, public.site_file_grants to authenticated;
grant all on public.site_members, public.site_files, public.site_file_grants to service_role;

-- SECURITY DEFINER reads only protected tables with an explicit, empty search_path.
-- Users cannot edit membership, roles, grants or publication state through the API.
create function public.site_can_read_file(target_file uuid)
returns boolean language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.site_members m
    join public.site_files f on f.id = target_file and f.published
    where m.user_id = (select auth.uid()) and m.active
      and (m.role = 'admin' or exists (
        select 1 from public.site_file_grants g
        where g.file_id = f.id and g.user_id = m.user_id
      ))
  );
$$;
revoke all on function public.site_can_read_file(uuid) from public, anon;
grant execute on function public.site_can_read_file(uuid) to authenticated;

create policy site_member_self on public.site_members
for select to authenticated using (user_id = (select auth.uid()) and active);

create policy site_file_read on public.site_files
for select to authenticated using (public.site_can_read_file(id));

create policy site_grant_self on public.site_file_grants
for select to authenticated using (
  user_id = (select auth.uid()) and exists (
    select 1 from public.site_members m where m.user_id = (select auth.uid()) and m.active
  )
);

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'site-files', 'site-files', false, 26214400,
  array[
    'application/pdf', 'text/csv', 'text/plain', 'image/png', 'image/jpeg',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/vnd.openxmlformats-officedocument.presentationml.presentation'
  ]
);

-- Private downloads and listing both require permission on published metadata.
-- No INSERT/UPDATE/DELETE policy is granted to web users, including site admins.
create policy site_storage_read on storage.objects
for select to authenticated using (
  bucket_id = 'site-files' and exists (
    select 1 from public.site_files f
    where f.storage_path = storage.objects.name and public.site_can_read_file(f.id)
  )
);

commit;
