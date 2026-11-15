-- Learner assessment submissions and instructor grading
create table if not exists public.curriculum_assessment_attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  subtopic_id uuid not null references public.curriculum_subtopics(id) on delete cascade,
  assessment_code text not null,
  question_ids uuid[] not null,
  answers jsonb not null default '{}'::jsonb,
  status text not null default 'submitted' check (status in ('submitted','graded','returned')),
  score numeric,
  max_score numeric not null,
  feedback text,
  submitted_at timestamptz not null default now(),
  graded_at timestamptz,
  graded_by uuid references auth.users(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint assessment_score_range check (score is null or (score >= 0 and score <= max_score))
);
create index if not exists curriculum_assessment_attempts_user_idx on public.curriculum_assessment_attempts(user_id, submitted_at desc);
create index if not exists curriculum_assessment_attempts_subtopic_idx on public.curriculum_assessment_attempts(subtopic_id, submitted_at desc);
alter table public.curriculum_assessment_attempts enable row level security;
drop policy if exists assessment_attempts_own_read on public.curriculum_assessment_attempts;
create policy assessment_attempts_own_read on public.curriculum_assessment_attempts for select to authenticated using (user_id = (select auth.uid()) or (select public.is_academy_admin()));
drop policy if exists assessment_attempts_own_insert on public.curriculum_assessment_attempts;
create policy assessment_attempts_own_insert on public.curriculum_assessment_attempts for insert to authenticated with check (user_id = (select auth.uid()) and status = 'submitted' and score is null and graded_by is null);
drop policy if exists assessment_attempts_admin_update on public.curriculum_assessment_attempts;
create policy assessment_attempts_admin_update on public.curriculum_assessment_attempts for update to authenticated using ((select public.is_academy_admin())) with check ((select public.is_academy_admin()));
grant select, insert, update on public.curriculum_assessment_attempts to authenticated;
