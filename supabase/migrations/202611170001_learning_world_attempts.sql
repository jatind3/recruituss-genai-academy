create table if not exists public.learning_world_attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  world_code text not null check (world_code in ('knowledge_universe','challenge_arena','digital_twin_lab','job_simulator')),
  activity_code text not null,
  mode text not null default 'independent' check (mode in ('independent','mentor','assessment')),
  difficulty text not null default 'foundation' check (difficulty in ('foundation','expert')),
  response jsonb not null default '{}'::jsonb,
  status text not null default 'submitted' check (status in ('submitted','graded','returned')),
  score numeric(6,2),
  max_score numeric(6,2),
  feedback text,
  graded_by uuid references auth.users(id),
  submitted_at timestamptz not null default now(),
  graded_at timestamptz,
  created_at timestamptz not null default now(),
  constraint learning_world_attempts_score_range check (
    (score is null and max_score is null) or
    (score is not null and max_score is not null and score >= 0 and max_score > 0 and score <= max_score)
  )
);
create index if not exists idx_learning_world_attempts_user_time on public.learning_world_attempts(user_id, submitted_at desc);
create index if not exists idx_learning_world_attempts_world_activity on public.learning_world_attempts(world_code, activity_code, submitted_at desc);
alter table public.learning_world_attempts enable row level security;
grant select, insert, update on public.learning_world_attempts to authenticated;
drop policy if exists "Learners read own learning world attempts" on public.learning_world_attempts;
create policy "Learners read own learning world attempts" on public.learning_world_attempts for select to authenticated
using ((select auth.uid()) = user_id or (select public.is_academy_admin()));
drop policy if exists "Learners submit own learning world attempts" on public.learning_world_attempts;
create policy "Learners submit own learning world attempts" on public.learning_world_attempts for insert to authenticated
with check ((select auth.uid()) = user_id and status = 'submitted' and score is null and max_score is null and graded_by is null and graded_at is null);
drop policy if exists "Admins grade learning world attempts" on public.learning_world_attempts;
create policy "Admins grade learning world attempts" on public.learning_world_attempts for update to authenticated
using ((select public.is_academy_admin())) with check ((select public.is_academy_admin()));
