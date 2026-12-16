-- =====================================================================
-- RPI IELTS Academic Practice Platform: database setup for Supabase
-- Paste this whole file into Supabase > SQL Editor > New query > Run.
-- It is safe to run again: it only creates what is missing and
-- replaces the security rules with the versions below.
-- =====================================================================

-- 1. Who may sign in, and who is an administrator --------------------

create table if not exists public.settings (
  key   text primary key,
  value text not null
);
-- Only these email domains can create an account (comma-separated).
insert into public.settings(key, value) values ('allowed_domains', 'rpi.edu.sa')
  on conflict (key) do nothing;

create table if not exists public.admins (
  email    text primary key check (email = lower(email)),
  added_at timestamptz not null default now()
);
-- >>> Put the administrators' emails here (lower case). Add more lines for more admins.
insert into public.admins(email) values ('mohamed.taglawey@rpi.edu.sa')
  on conflict (email) do nothing;

-- 2. Records: one row per document, addressed by a path ----------------
--    results/<user id>               a person's practice record
--    results/<user id>/subs/<id>     their full answers for one test
--    marks/<user id>                 teacher marks, feedback and readiness decisions
--    course/<id>                     lessons added by teachers

create table if not exists public.docs (
  path       text primary key check (path ~ '^[A-Za-z0-9_-]+(/[A-Za-z0-9_-]+)*$' and length(path) <= 300),
  parent     text generated always as (case when position('/' in path) > 0 then regexp_replace(path, '/[^/]+$', '') else '' end) stored,
  data       jsonb not null default '{}'::jsonb,
  version    bigint not null default 1,
  owner      uuid default auth.uid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  updated_by uuid default auth.uid()
);
create index if not exists docs_parent_idx on public.docs(parent);

-- Safety copies: a snapshot of each record at most once an hour while it changes,
-- kept for 90 days, plus every deletion. If a save ever goes wrong, an earlier
-- version can be restored. Admins can read it; nobody can edit it.
create table if not exists public.docs_history (
  id         bigint generated always as identity primary key,
  path       text not null,
  data       jsonb,
  version    bigint,
  action     text not null,
  changed_at timestamptz not null default now(),
  changed_by uuid
);
create index if not exists docs_history_path_idx on public.docs_history(path, changed_at desc);

create table if not exists public.profiles (
  id         uuid primary key references auth.users(id) on delete cascade,
  email      text not null,
  name       text not null default '',
  created_at timestamptz not null default now(),
  last_seen  timestamptz
);

-- 3. Helper functions ---------------------------------------------------

create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.admins a where a.email = lower(coalesce(auth.jwt() ->> 'email', '')));
$$;

create or replace function public.email_allowed(p_email text) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (
    select 1
    from public.settings s, unnest(string_to_array(s.value, ',')) d
    where s.key = 'allowed_domains'
      and lower(p_email) like '%@' || lower(trim(d))
  );
$$;

-- Whether the signed-in person may read / write a document.
create or replace function public.can_read(p_path text) returns boolean
language sql stable set search_path = public as $$
  select auth.uid() is not null and public.email_allowed(coalesce(auth.jwt() ->> 'email', '')) and (
       public.is_admin()
    or p_path = 'results/'  || auth.uid()::text or p_path like 'results/'  || auth.uid()::text || '/%'
    or p_path = 'progress/' || auth.uid()::text or p_path like 'progress/' || auth.uid()::text || '/%'
    or p_path = 'marks/'    || auth.uid()::text
    or p_path like 'course/%'
  );
$$;

create or replace function public.can_write(p_path text) returns boolean
language sql stable set search_path = public as $$
  select auth.uid() is not null and public.email_allowed(coalesce(auth.jwt() ->> 'email', '')) and (
       public.is_admin()
    or p_path = 'results/'  || auth.uid()::text or p_path like 'results/'  || auth.uid()::text || '/%'
    or p_path = 'progress/' || auth.uid()::text or p_path like 'progress/' || auth.uid()::text || '/%'
  );
$$;

-- 4. Only allowed email domains can create accounts ----------------------

create or replace function public.check_signup_domain() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if new.email is null or not public.email_allowed(new.email) then
    raise exception 'Only RPI email addresses can use this platform.' using errcode = '42501';
  end if;
  return new;
end $$;

drop trigger if exists rpi_only_signup on auth.users;
create trigger rpi_only_signup before insert on auth.users
  for each row execute function public.check_signup_domain();

create or replace function public.create_profile() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles(id, email, name)
  values (new.id, lower(new.email), coalesce(new.raw_user_meta_data ->> 'full_name', split_part(new.email, '@', 1)))
  on conflict (id) do nothing;
  return new;
end $$;

drop trigger if exists rpi_create_profile on auth.users;
create trigger rpi_create_profile after insert on auth.users
  for each row execute function public.create_profile();

-- 5. Keep version numbers, timestamps and the safety copy up to date -----

create or replace function public.docs_stamp() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if tg_op = 'INSERT' then
    new.version    := 1;
    new.owner      := coalesce(new.owner, auth.uid());
    new.created_at := now();
  else
    new.version    := old.version + 1;
    new.owner      := old.owner;
    new.created_at := old.created_at;
  end if;
  new.updated_at := now();
  new.updated_by := auth.uid();
  return new;
end $$;

drop trigger if exists docs_stamp on public.docs;
create trigger docs_stamp before insert or update on public.docs
  for each row execute function public.docs_stamp();

create or replace function public.docs_keep_history() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if tg_op = 'DELETE' then
    insert into public.docs_history(path, data, version, action, changed_by) values (old.path, old.data, old.version, 'delete', auth.uid());
    return old;
  end if;
  -- one snapshot per record per hour is enough to restore from, and keeps the database small
  if not exists (select 1 from public.docs_history h where h.path = new.path and h.action <> 'delete' and h.changed_at > now() - interval '1 hour') then
    insert into public.docs_history(path, data, version, action, changed_by) values (new.path, new.data, new.version, lower(tg_op), auth.uid());
    delete from public.docs_history h where h.path = new.path and h.changed_at < now() - interval '90 days';
  end if;
  return new;
end $$;

drop trigger if exists docs_keep_history on public.docs;
create trigger docs_keep_history after insert or update or delete on public.docs
  for each row execute function public.docs_keep_history();

-- 6. Safe saving: a save only replaces what the device last read ---------
-- If someone saved the same record from another device in between, the save
-- is refused with "conflict" and the platform re-reads, merges and saves again.

create or replace function public.put_doc(p_path text, p_data jsonb, p_expected bigint default null)
returns bigint
language plpgsql security invoker set search_path = public as $$
declare v bigint;
begin
  if not public.can_write(p_path) then
    raise exception 'permission denied' using errcode = '42501';
  end if;
  if octet_length(p_data::text) > 1500000 then
    raise exception 'record too large' using errcode = '54000';
  end if;
  if p_expected is null then
    insert into public.docs(path, data) values (p_path, p_data)
      on conflict (path) do update set data = excluded.data
      returning version into v;
    return v;
  end if;
  update public.docs set data = p_data where path = p_path and version = p_expected returning version into v;
  if v is null then
    if exists (select 1 from public.docs where path = p_path) then
      raise exception 'conflict' using errcode = '40001';
    end if;
    insert into public.docs(path, data) values (p_path, p_data) returning version into v;
  end if;
  return v;
end $$;

-- Cheap check used before saving: the current version of a record, without downloading it.
create or replace function public.doc_version(p_path text) returns bigint
language sql stable security invoker set search_path = public as $$
  select version from public.docs where path = p_path;
$$;

-- Record a visit (keeps profiles.last_seen fresh for the admin).
create or replace function public.touch_profile(p_name text default null) returns void
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then return; end if;
  insert into public.profiles(id, email, name, last_seen)
  values (auth.uid(), lower(coalesce(auth.jwt() ->> 'email', '')), coalesce(nullif(p_name, ''), split_part(coalesce(auth.jwt() ->> 'email', ''), '@', 1)), now())
  on conflict (id) do update set last_seen = now(), name = coalesce(nullif(p_name, ''), public.profiles.name);
end $$;

-- 7. Row-level security: enforced by the database for every request ------

alter table public.docs         enable row level security;
alter table public.docs_history enable row level security;
alter table public.profiles     enable row level security;
alter table public.admins       enable row level security;
alter table public.settings     enable row level security;

drop policy if exists docs_select on public.docs;
drop policy if exists docs_insert on public.docs;
drop policy if exists docs_update on public.docs;
drop policy if exists docs_delete on public.docs;
create policy docs_select on public.docs for select to authenticated using (public.can_read(path));
create policy docs_insert on public.docs for insert to authenticated with check (public.can_write(path));
create policy docs_update on public.docs for update to authenticated using (public.can_write(path)) with check (public.can_write(path));
create policy docs_delete on public.docs for delete to authenticated using (public.is_admin());

drop policy if exists history_select on public.docs_history;
create policy history_select on public.docs_history for select to authenticated using (public.is_admin());

drop policy if exists profiles_select on public.profiles;
create policy profiles_select on public.profiles for select to authenticated using (id = auth.uid() or public.is_admin());

drop policy if exists admins_select on public.admins;
create policy admins_select on public.admins for select to authenticated using (public.is_admin());

drop policy if exists settings_select on public.settings;
create policy settings_select on public.settings for select to authenticated using (true);

revoke all on public.docs, public.docs_history, public.profiles, public.admins, public.settings from anon;
grant select, insert, update, delete on public.docs to authenticated;
grant select on public.docs_history, public.profiles, public.admins, public.settings to authenticated;
revoke execute on function public.put_doc(text, jsonb, bigint), public.touch_profile(text), public.doc_version(text) from public, anon;
grant execute on function public.put_doc(text, jsonb, bigint), public.touch_profile(text), public.doc_version(text), public.is_admin(), public.email_allowed(text) to authenticated;

-- Done. Check: Table Editor should now show docs, docs_history, profiles, admins and settings.

-- 8. AI grading log: a daily limit per person protects the AI budget ------
create table if not exists public.grading_log (
  id      bigint generated always as identity primary key,
  user_id uuid not null default auth.uid(),
  at      timestamptz not null default now(),
  ok      boolean not null default true
);
create index if not exists grading_log_user_idx on public.grading_log(user_id, at desc);
alter table public.grading_log enable row level security;
drop policy if exists grading_insert on public.grading_log;
drop policy if exists grading_select on public.grading_log;
create policy grading_insert on public.grading_log for insert to authenticated with check (user_id = auth.uid());
create policy grading_select on public.grading_log for select to authenticated using (user_id = auth.uid() or public.is_admin());
grant select, insert on public.grading_log to authenticated;
-- How many Writing/Speaking gradings each person may request per day.
insert into public.settings(key, value) values ('daily_grading_limit', '30') on conflict (key) do nothing;
