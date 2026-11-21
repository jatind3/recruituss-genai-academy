create table if not exists public.learner_skill_mastery (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  skill_code text not null,
  skill_name text not null,
  mastery_score numeric(5,2) not null default 0 check (mastery_score >= 0 and mastery_score <= 100),
  mastery_level text not null default 'not_assessed' check (mastery_level in ('not_assessed','foundation','developing','proficient','expert')),
  evidence_count integer not null default 0 check (evidence_count >= 0),
  next_recommendation text,
  last_assessed_at timestamptz,
  updated_at timestamptz not null default now(),
  unique(user_id, skill_code)
);
create index if not exists idx_learner_skill_mastery_user on public.learner_skill_mastery(user_id);
alter table public.learner_skill_mastery enable row level security;
grant select, insert, update on public.learner_skill_mastery to authenticated;
drop policy if exists "Learners read own skill mastery" on public.learner_skill_mastery;
create policy "Learners read own skill mastery" on public.learner_skill_mastery for select to authenticated
using ((select auth.uid()) = user_id or (select public.is_academy_admin()));
drop policy if exists "Admins manage learner skill mastery" on public.learner_skill_mastery;
create policy "Admins manage learner skill mastery" on public.learner_skill_mastery for all to authenticated
using ((select public.is_academy_admin())) with check ((select public.is_academy_admin()));
