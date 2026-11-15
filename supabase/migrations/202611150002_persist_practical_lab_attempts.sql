-- Persist authenticated learner attempts for practical labs.
create table if not exists public.practical_lab_attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  subtopic_id uuid not null references public.curriculum_subtopics(id) on delete cascade,
  lab_code text not null,
  score integer not null check (score >= 0),
  total_questions integer not null check (total_questions > 0),
  answers jsonb not null default '{}'::jsonb,
  reflection text,
  passed boolean not null default false,
  attempted_at timestamptz not null default now()
);
create index if not exists practical_lab_attempts_user_topic_time_idx
  on public.practical_lab_attempts(user_id, subtopic_id, attempted_at desc);
alter table public.practical_lab_attempts enable row level security;
drop policy if exists "Learners read own lab attempts" on public.practical_lab_attempts;
create policy "Learners read own lab attempts" on public.practical_lab_attempts
  for select to authenticated using (user_id = auth.uid() or public.is_academy_admin());
drop policy if exists "Learners insert own lab attempts" on public.practical_lab_attempts;
create policy "Learners insert own lab attempts" on public.practical_lab_attempts
  for insert to authenticated with check (user_id = auth.uid());
