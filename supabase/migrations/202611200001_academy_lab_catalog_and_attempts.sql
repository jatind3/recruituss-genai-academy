-- Database-backed academy lab catalogue with private answer keys and immutable learner attempts.
create table if not exists public.academy_labs (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  title text not null,
  summary text not null default '',
  category text not null default 'GenAI Engineering',
  difficulty text not null default 'foundation' check (difficulty in ('foundation','intermediate','advanced')),
  language text not null default 'agnostic',
  duration_minutes integer not null default 30 check (duration_minutes between 5 and 360),
  instructions text not null default '',
  starter_code text not null default '',
  status text not null default 'draft' check (status in ('draft','published','archived')),
  position integer not null default 0,
  created_by uuid references auth.users(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table if not exists public.academy_lab_tasks (
  id uuid primary key default gen_random_uuid(),
  lab_id uuid not null references public.academy_labs(id) on delete cascade,
  title text not null,
  prompt text not null,
  task_type text not null default 'quiz' check (task_type in ('quiz','code','reflection')),
  options jsonb not null default '[]'::jsonb,
  points integer not null default 1 check (points between 1 and 100),
  position integer not null default 0,
  created_at timestamptz not null default now()
);
create table if not exists public.academy_lab_task_keys (
  task_id uuid primary key references public.academy_lab_tasks(id) on delete cascade,
  expected_answer text not null,
  explanation text not null default '',
  updated_at timestamptz not null default now()
);
create table if not exists public.academy_lab_attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  lab_id uuid not null references public.academy_labs(id) on delete restrict,
  answers jsonb not null default '{}'::jsonb,
  code_submission text not null default '',
  score numeric(7,2),
  max_score numeric(7,2),
  status text not null default 'submitted' check (status in ('submitted','graded','returned')),
  feedback text,
  graded_by uuid references auth.users(id),
  submitted_at timestamptz not null default now(),
  graded_at timestamptz,
  constraint academy_lab_attempts_score_range check (
    (score is null and max_score is null) or
    (score is not null and max_score is not null and score >= 0 and max_score > 0 and score <= max_score)
  )
);
create index if not exists academy_labs_status_position_idx on public.academy_labs(status, position);
create index if not exists academy_lab_tasks_lab_position_idx on public.academy_lab_tasks(lab_id, position);
create index if not exists academy_lab_attempts_user_time_idx on public.academy_lab_attempts(user_id, submitted_at desc);
create index if not exists academy_lab_attempts_lab_time_idx on public.academy_lab_attempts(lab_id, submitted_at desc);

alter table public.academy_labs enable row level security;
alter table public.academy_lab_tasks enable row level security;
alter table public.academy_lab_task_keys enable row level security;
alter table public.academy_lab_attempts enable row level security;

drop policy if exists "Published academy labs are readable" on public.academy_labs;
create policy "Published academy labs are readable" on public.academy_labs for select to authenticated
using (status = 'published' or public.is_academy_admin());
drop policy if exists "Admins manage academy labs" on public.academy_labs;
create policy "Admins manage academy labs" on public.academy_labs for all to authenticated
using (public.is_academy_admin()) with check (public.is_academy_admin());

drop policy if exists "Published lab tasks are readable" on public.academy_lab_tasks;
create policy "Published lab tasks are readable" on public.academy_lab_tasks for select to authenticated
using (exists (select 1 from public.academy_labs l where l.id = lab_id and l.status = 'published') or public.is_academy_admin());
drop policy if exists "Admins manage lab tasks" on public.academy_lab_tasks;
create policy "Admins manage lab tasks" on public.academy_lab_tasks for all to authenticated
using (public.is_academy_admin()) with check (public.is_academy_admin());

drop policy if exists "Only admins read private lab keys" on public.academy_lab_task_keys;
create policy "Only admins read private lab keys" on public.academy_lab_task_keys for select to authenticated
using (public.is_academy_admin());
drop policy if exists "Only admins manage private lab keys" on public.academy_lab_task_keys;
create policy "Only admins manage private lab keys" on public.academy_lab_task_keys for all to authenticated
using (public.is_academy_admin()) with check (public.is_academy_admin());

drop policy if exists "Learners read own academy lab attempts" on public.academy_lab_attempts;
create policy "Learners read own academy lab attempts" on public.academy_lab_attempts for select to authenticated
using (user_id = auth.uid() or public.is_academy_admin());
drop policy if exists "Learners submit own academy lab attempts" on public.academy_lab_attempts;
create policy "Learners submit own academy lab attempts" on public.academy_lab_attempts for insert to authenticated
with check (user_id = auth.uid() and status = 'submitted' and score is null and max_score is null and graded_by is null and graded_at is null);
drop policy if exists "Admins grade academy lab attempts" on public.academy_lab_attempts;
create policy "Admins grade academy lab attempts" on public.academy_lab_attempts for update to authenticated
using (public.is_academy_admin()) with check (public.is_academy_admin());

grant select on public.academy_labs, public.academy_lab_tasks, public.academy_lab_attempts to authenticated;
grant insert on public.academy_lab_attempts to authenticated;
grant select, insert, update, delete on public.academy_labs, public.academy_lab_tasks, public.academy_lab_task_keys to authenticated;
grant update on public.academy_lab_attempts to authenticated;
