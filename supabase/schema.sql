-- Chloe T Math — Supabase schema
-- Run once in Supabase Dashboard → SQL Editor → New query → Run.
--
-- Column names are quoted camelCase so the app code can keep the same field
-- names it used with Firestore (studentId, linkedEmail, createdAt, ...).
--
-- Security model (enforced by Row Level Security, not by the UI):
--   * Only the teacher can create / edit / delete students, scores, AP scores, materials.
--   * A student sees only their own student record and scores.
--   * A parent sees only the child whose email they gave at signup.
--   * Nobody can choose or change their own role. Signup can only make
--     'student' or 'parent'; the teacher role is set by hand (see bottom).

-- ── TABLES ──────────────────────────────────────────────────────

create table public.users (
  id                 uuid primary key references auth.users(id) on delete cascade,
  name               text not null default '',
  email              text not null,
  role               text not null default 'student' check (role in ('student','parent','teacher')),
  grade              text,
  school             text,
  "linkedChildEmail" text,
  "createdAt"        timestamptz not null default now()
);

create table public.students (
  id            uuid primary key default gen_random_uuid(),
  name          text not null default '',
  grade         text not null default '',
  school        text not null default '',
  "linkedEmail" text unique,
  subjects      text[] not null default '{}',
  "autoCreated" boolean not null default false,
  "createdAt"   timestamptz not null default now()
);

create table public.scores (
  id          uuid primary key default gen_random_uuid(),
  "studentId" uuid not null references public.students(id) on delete cascade,
  subject     text not null,
  chapter     text not null,
  date        text not null,              -- 'YYYY-MM-DD', same as before
  got         double precision not null,
  max         double precision not null,
  note        text not null default '',
  mode        text not null default 'total',
  detail      jsonb,
  "createdBy" uuid references auth.users(id) on delete set null,
  "createdAt" timestamptz not null default now()
);
create index on public.scores ("studentId");

create table public."apScores" (
  id               uuid primary key default gen_random_uuid(),
  "studentId"      uuid not null references public.students(id) on delete cascade,
  subject          text not null,
  "examName"       text not null default 'Mock Exam',
  date             text not null,
  "mcqRaw"         jsonb not null default '{}',
  "frqRaw"         jsonb not null default '[]',
  "mcqTotal"       double precision not null default 0,
  "frqTotal"       double precision not null default 0,
  "compositeScore" double precision not null default 0,
  "apGrade"        integer,
  "createdBy"      uuid references auth.users(id) on delete set null,
  "createdAt"      timestamptz not null default now()
);
create index on public."apScores" ("studentId");

create table public.materials (
  id              uuid primary key default gen_random_uuid(),
  title           text not null,
  subject         text not null,
  chapter         text not null,
  "fileName"      text not null,
  "storagePath"   text not null,
  "allowedEmails" text[] not null default '{}',
  "createdBy"     uuid references auth.users(id) on delete set null,
  "createdAt"     timestamptz not null default now()
);

-- ── HELPERS (security definer so policies can read users safely) ──

create or replace function public.my_role() returns text
language sql stable security definer set search_path = public as $$
  select role from public.users where id = auth.uid()
$$;

create or replace function public.is_teacher() returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce((select role = 'teacher' from public.users where id = auth.uid()), false)
$$;

create or replace function public.my_email() returns text
language sql stable as $$
  select lower(coalesce(auth.jwt() ->> 'email', ''))
$$;

-- Student ids the current user may read: own record (student) or child's record (parent).
create or replace function public.can_see_student(sid uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select public.is_teacher() or exists (
    select 1 from public.students s
    where s.id = sid
      and s."linkedEmail" is not null
      and s."linkedEmail" in (
        public.my_email(),
        (select lower(u."linkedChildEmail") from public.users u
          where u.id = auth.uid() and u.role = 'parent')
      )
  )
$$;

-- ── SIGNUP TRIGGER ──────────────────────────────────────────────
-- Creates the profile (and the student record for students) from signup
-- metadata. Role is limited to student/parent here, whatever the client sends.

create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
declare
  meta  jsonb := coalesce(new.raw_user_meta_data, '{}'::jsonb);
  r     text  := case when meta->>'role' = 'parent' then 'parent' else 'student' end;
  em    text  := lower(new.email);
begin
  insert into public.users (id, name, email, role, grade, school, "linkedChildEmail")
  values (
    new.id,
    coalesce(nullif(meta->>'name', ''), em),
    em,
    r,
    case when r = 'student' then nullif(meta->>'grade', '')  end,
    case when r = 'student' then nullif(meta->>'school', '') end,
    case when r = 'parent'  then lower(nullif(meta->>'linkedChildEmail', '')) end
  );

  if r = 'student' then
    insert into public.students (name, grade, school, "linkedEmail", "autoCreated")
    values (
      coalesce(nullif(meta->>'name', ''), em),
      coalesce(meta->>'grade', ''),
      coalesce(meta->>'school', ''),
      em,
      true
    )
    on conflict ("linkedEmail") do nothing;
  end if;
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ── GRANTS (Data API access; RLS below decides which rows) ──────

grant usage on schema public to anon, authenticated;
grant select on public.users to authenticated;
grant select, insert, update, delete on public.students, public.scores,
  public."apScores", public.materials to authenticated;

-- ── ROW LEVEL SECURITY ──────────────────────────────────────────

alter table public.users      enable row level security;
alter table public.students   enable row level security;
alter table public.scores     enable row level security;
alter table public."apScores" enable row level security;
alter table public.materials  enable row level security;

-- users: read own profile; teacher reads all. No client writes (trigger only).
create policy users_select on public.users for select to authenticated
  using (id = auth.uid() or public.is_teacher());

-- students
create policy students_select on public.students for select to authenticated
  using (public.can_see_student(id));
create policy students_teacher_insert on public.students for insert to authenticated
  with check (public.is_teacher());
create policy students_teacher_update on public.students for update to authenticated
  using (public.is_teacher()) with check (public.is_teacher());
create policy students_teacher_delete on public.students for delete to authenticated
  using (public.is_teacher());

-- scores
create policy scores_select on public.scores for select to authenticated
  using (public.can_see_student("studentId"));
create policy scores_teacher_insert on public.scores for insert to authenticated
  with check (public.is_teacher());
create policy scores_teacher_update on public.scores for update to authenticated
  using (public.is_teacher()) with check (public.is_teacher());
create policy scores_teacher_delete on public.scores for delete to authenticated
  using (public.is_teacher());

-- apScores
create policy ap_select on public."apScores" for select to authenticated
  using (public.can_see_student("studentId"));
create policy ap_teacher_insert on public."apScores" for insert to authenticated
  with check (public.is_teacher());
create policy ap_teacher_update on public."apScores" for update to authenticated
  using (public.is_teacher()) with check (public.is_teacher());
create policy ap_teacher_delete on public."apScores" for delete to authenticated
  using (public.is_teacher());

-- materials: teacher all; others only when their email is in allowedEmails
create policy materials_select on public.materials for select to authenticated
  using (public.is_teacher() or public.my_email() = any ("allowedEmails"));
create policy materials_teacher_insert on public.materials for insert to authenticated
  with check (public.is_teacher());
create policy materials_teacher_update on public.materials for update to authenticated
  using (public.is_teacher()) with check (public.is_teacher());
create policy materials_teacher_delete on public.materials for delete to authenticated
  using (public.is_teacher());

-- ── REALTIME (live updates like Firestore onSnapshot; RLS still applies) ──

alter publication supabase_realtime add table
  public.students, public.scores, public."apScores", public.materials;

-- ── STORAGE: private bucket for test PDFs ──────────────────────

insert into storage.buckets (id, name, public)
values ('materials', 'materials', false)
on conflict (id) do nothing;

create policy materials_files_teacher_all on storage.objects for all to authenticated
  using (bucket_id = 'materials' and public.is_teacher())
  with check (bucket_id = 'materials' and public.is_teacher());

create policy materials_files_allowed_read on storage.objects for select to authenticated
  using (
    bucket_id = 'materials'
    and exists (
      select 1 from public.materials m
      where m."storagePath" = storage.objects.name
        and public.my_email() = any (m."allowedEmails")
    )
  );

-- ── MAKE YOURSELF THE TEACHER ───────────────────────────────────
-- After signing up in the app with your own email, run this once
-- (replace the email):
--
--   update public.users set role = 'teacher' where email = 'you@example.com';
--   delete from public.students where "linkedEmail" = 'you@example.com';
