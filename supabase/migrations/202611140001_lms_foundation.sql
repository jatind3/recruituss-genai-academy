-- RecruitUSS GenAI Academy: LMS foundation
-- Apply only to a NEW, dedicated Supabase project for this academy.
-- Do not run against the legacy RecruitUSS/J2D project.

create extension if not exists pgcrypto;

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  role text not null default 'student' check (role in ('student','admin','instructor')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, display_name, role)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'name', new.raw_user_meta_data ->> 'full_name'),
    'student'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute procedure public.handle_new_user();

create or replace function public.is_academy_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role in ('admin','instructor')
  );
$$;

create table if not exists public.modules (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  title text not null,
  description text,
  level text,
  sort_order integer not null default 0,
  status text not null default 'draft' check (status in ('draft','review','published','archived')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.units (
  id uuid primary key default gen_random_uuid(),
  module_id uuid not null references public.modules(id) on delete cascade,
  code text not null unique,
  title text not null,
  objective text,
  expected_capability text,
  sort_order integer not null default 0,
  status text not null default 'draft' check (status in ('draft','review','published','archived')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.subtopics (
  id uuid primary key default gen_random_uuid(),
  unit_id uuid not null references public.units(id) on delete cascade,
  code text not null unique,
  title text not null,
  learning_objective text,
  coverage text,
  expected_outcome text,
  sort_order integer not null default 0,
  status text not null default 'draft' check (status in ('draft','review','published','archived')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.lessons (
  id uuid primary key default gen_random_uuid(),
  subtopic_id uuid not null references public.subtopics(id) on delete cascade,
  title text not null,
  content_markdown text not null default '',
  estimated_minutes integer,
  learning_objectives jsonb not null default '[]'::jsonb,
  resources jsonb not null default '[]'::jsonb,
  sort_order integer not null default 0,
  status text not null default 'draft' check (status in ('draft','review','published','archived')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.question_bank (
  id uuid primary key default gen_random_uuid(),
  external_id text unique,
  subtopic_id uuid not null references public.subtopics(id) on delete cascade,
  category text not null,
  difficulty text not null check (difficulty in ('Beginner','Intermediate','Advanced')),
  question text not null,
  expected_answer text,
  explanation text,
  scenario_context text,
  evaluation_rubric text,
  points integer not null default 1 check (points >= 0),
  status text not null default 'draft' check (status in ('draft','review','approved','published','archived')),
  source_workbook text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.exercises (
  id uuid primary key default gen_random_uuid(),
  external_id text unique,
  subtopic_id uuid not null references public.subtopics(id) on delete cascade,
  title text not null,
  exercise_type text,
  difficulty text check (difficulty in ('Beginner','Intermediate','Advanced')),
  instructions text,
  deliverable text,
  solution text,
  code_tested boolean not null default false,
  rubric text,
  status text not null default 'draft' check (status in ('draft','review','approved','published','archived')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.enrollments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  module_id uuid not null references public.modules(id) on delete cascade,
  enrolled_at timestamptz not null default now(),
  unique(user_id, module_id)
);

create table if not exists public.lesson_progress (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  lesson_id uuid not null references public.lessons(id) on delete cascade,
  status text not null default 'not_started' check (status in ('not_started','in_progress','completed')),
  completion_percent integer not null default 0 check (completion_percent between 0 and 100),
  last_position jsonb not null default '{}'::jsonb,
  started_at timestamptz,
  completed_at timestamptz,
  updated_at timestamptz not null default now(),
  unique(user_id, lesson_id)
);

create table if not exists public.assessment_attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  subtopic_id uuid references public.subtopics(id) on delete set null,
  assessment_type text not null default 'practice',
  answers jsonb not null default '[]'::jsonb,
  score numeric(7,2),
  max_score numeric(7,2),
  submitted_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists idx_units_module_sort on public.units(module_id, sort_order);
create index if not exists idx_subtopics_unit_sort on public.subtopics(unit_id, sort_order);
create index if not exists idx_lessons_subtopic_sort on public.lessons(subtopic_id, sort_order);
create index if not exists idx_questions_subtopic_status on public.question_bank(subtopic_id, status);
create index if not exists idx_progress_user on public.lesson_progress(user_id);
create index if not exists idx_attempts_user on public.assessment_attempts(user_id);

do $$
declare
  t text;
begin
  foreach t in array array['profiles','modules','units','subtopics','lessons','question_bank','exercises','lesson_progress'] loop
    execute format('drop trigger if exists set_updated_at on public.%I', t);
    execute format('create trigger set_updated_at before update on public.%I for each row execute procedure public.set_updated_at()', t);
  end loop;
end;
$$;

alter table public.profiles enable row level security;
alter table public.modules enable row level security;
alter table public.units enable row level security;
alter table public.subtopics enable row level security;
alter table public.lessons enable row level security;
alter table public.question_bank enable row level security;
alter table public.exercises enable row level security;
alter table public.enrollments enable row level security;
alter table public.lesson_progress enable row level security;
alter table public.assessment_attempts enable row level security;

drop policy if exists "profile read self or admin" on public.profiles;
create policy "profile read self or admin" on public.profiles
for select using (id = auth.uid() or public.is_academy_admin());

drop policy if exists "profile update self or admin" on public.profiles;
create policy "profile update self or admin" on public.profiles
for update using (id = auth.uid() or public.is_academy_admin())
with check (id = auth.uid() or public.is_academy_admin());

-- A student can update their own display name, but must not be able to self-promote.
create or replace function public.prevent_profile_role_escalation()
returns trigger
language plpgsql
as $$
begin
  if new.role is distinct from old.role and not public.is_academy_admin() then
    raise exception 'Only an academy admin can change profile roles';
  end if;
  return new;
end;
$$;
drop trigger if exists prevent_profile_role_escalation on public.profiles;
create trigger prevent_profile_role_escalation
before update on public.profiles
for each row execute procedure public.prevent_profile_role_escalation();

do $$
declare t text;
begin
  foreach t in array array['modules','units','subtopics','lessons','question_bank','exercises'] loop
    execute format('drop policy if exists "published curriculum read" on public.%I', t);
    execute format('create policy "published curriculum read" on public.%I for select using (status = ''published'' or public.is_academy_admin())', t);
    execute format('drop policy if exists "admin manage curriculum" on public.%I', t);
    execute format('create policy "admin manage curriculum" on public.%I for all using (public.is_academy_admin()) with check (public.is_academy_admin())', t);
  end loop;
end;
$$;

drop policy if exists "enrollment read own or admin" on public.enrollments;
create policy "enrollment read own or admin" on public.enrollments
for select using (user_id = auth.uid() or public.is_academy_admin());
drop policy if exists "enrollment manage admin" on public.enrollments;
create policy "enrollment manage admin" on public.enrollments
for all using (public.is_academy_admin()) with check (public.is_academy_admin());

drop policy if exists "progress read own or admin" on public.lesson_progress;
create policy "progress read own or admin" on public.lesson_progress
for select using (user_id = auth.uid() or public.is_academy_admin());
drop policy if exists "progress insert own" on public.lesson_progress;
create policy "progress insert own" on public.lesson_progress
for insert with check (user_id = auth.uid());
drop policy if exists "progress update own or admin" on public.lesson_progress;
create policy "progress update own or admin" on public.lesson_progress
for update using (user_id = auth.uid() or public.is_academy_admin())
with check (user_id = auth.uid() or public.is_academy_admin());

drop policy if exists "attempts read own or admin" on public.assessment_attempts;
create policy "attempts read own or admin" on public.assessment_attempts
for select using (user_id = auth.uid() or public.is_academy_admin());
drop policy if exists "attempts insert own" on public.assessment_attempts;
create policy "attempts insert own" on public.assessment_attempts
for insert with check (user_id = auth.uid());
drop policy if exists "attempts update own or admin" on public.assessment_attempts;
create policy "attempts update own or admin" on public.assessment_attempts
for update using (user_id = auth.uid() or public.is_academy_admin())
with check (user_id = auth.uid() or public.is_academy_admin());

-- IMPORTANT: assign the first administrator manually after signup, using the Supabase SQL editor:
-- update public.profiles set role = 'admin' where id = '<AUTH_USER_UUID>';
