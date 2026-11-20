-- Evidence-based XP and streak ledger. Learners can read their own totals; only trusted triggers write.
create table if not exists public.learner_xp_events (
 id uuid primary key default gen_random_uuid(),
 user_id uuid not null references auth.users(id) on delete cascade,
 source_type text not null check (source_type in ('lab_attempt','project_review','assessment_grade','world_grade')),
 source_id uuid not null,
 xp integer not null check (xp between 1 and 500),
 description text not null,
 created_at timestamptz not null default now(),
 unique(source_type,source_id)
);
create table if not exists public.learner_activity_days (
 user_id uuid not null references auth.users(id) on delete cascade,
 activity_date date not null,
 xp_earned integer not null default 0 check (xp_earned >= 0),
 primary key(user_id,activity_date)
);
create index if not exists learner_xp_events_user_time_idx on public.learner_xp_events(user_id,created_at desc);
create index if not exists learner_activity_days_user_date_idx on public.learner_activity_days(user_id,activity_date desc);
alter table public.learner_xp_events enable row level security;
alter table public.learner_activity_days enable row level security;
revoke all on public.learner_xp_events,public.learner_activity_days from anon,authenticated;
grant select on public.learner_xp_events,public.learner_activity_days to authenticated;
drop policy if exists "Learners read own XP events" on public.learner_xp_events;
create policy "Learners read own XP events" on public.learner_xp_events for select to authenticated
using ((select auth.uid())=user_id or (select public.is_academy_admin()));
drop policy if exists "Learners read own activity days" on public.learner_activity_days;
create policy "Learners read own activity days" on public.learner_activity_days for select to authenticated
using ((select auth.uid())=user_id or (select public.is_academy_admin()));

create or replace function private.award_learner_xp(p_user_id uuid,p_source_type text,p_source_id uuid,p_xp integer,p_description text)
returns void language plpgsql security definer set search_path=''
as $$
declare v_inserted uuid;
begin
 if p_user_id is null or p_source_id is null or p_xp < 1 or p_xp > 500 then return; end if;
 insert into public.learner_xp_events(user_id,source_type,source_id,xp,description)
 values(p_user_id,p_source_type,p_source_id,p_xp,left(coalesce(p_description,'Verified learning activity'),200))
 on conflict(source_type,source_id) do nothing returning id into v_inserted;
 if v_inserted is not null then
  insert into public.learner_activity_days(user_id,activity_date,xp_earned)
  values(p_user_id,(now() at time zone 'UTC')::date,p_xp)
  on conflict(user_id,activity_date) do update set xp_earned=public.learner_activity_days.xp_earned+excluded.xp_earned;
 end if;
end;
$$;
revoke all on function private.award_learner_xp(uuid,text,uuid,integer,text) from public,anon,authenticated;

create or replace function private.award_lab_attempt_xp()
returns trigger language plpgsql security definer set search_path=''
as $$
declare v_xp integer;
begin
 if new.status='graded' and new.score is not null and new.max_score>0 then
  v_xp:=5+round((new.score/new.max_score)*45)::integer;
  perform private.award_learner_xp(new.user_id,'lab_attempt',new.id,v_xp,'Practical lab assessed: '||coalesce(new.feedback,'quiz score recorded'));
 end if;
 return new;
end;
$$;
drop trigger if exists academy_lab_attempt_xp on public.academy_lab_attempts;
create trigger academy_lab_attempt_xp after insert or update of status,score,max_score on public.academy_lab_attempts
for each row execute function private.award_lab_attempt_xp();

create or replace function private.award_project_review_xp()
returns trigger language plpgsql security definer set search_path=''
as $$
declare v_xp integer;
begin
 if new.status='reviewed' and new.score is not null then
  v_xp:=10+round((new.score/100)*40)::integer;
  perform private.award_learner_xp(new.user_id,'project_review',new.id,v_xp,'Project milestone reviewed: '||coalesce(new.milestone_title,'project evidence'));
 end if;
 return new;
end;
$$;
drop trigger if exists project_review_xp on public.submissions;
create trigger project_review_xp after update of status,score on public.submissions
for each row execute function private.award_project_review_xp();

create or replace function private.award_assessment_xp()
returns trigger language plpgsql security definer set search_path=''
as $$
declare v_xp integer;
begin
 if new.status='graded' and new.score is not null and new.max_score>0 then
  v_xp:=5+round((new.score/new.max_score)*35)::integer;
  perform private.award_learner_xp(new.user_id,'assessment_grade',new.id,v_xp,'Curriculum assessment graded');
 end if;
 return new;
end;
$$;
drop trigger if exists curriculum_assessment_xp on public.curriculum_assessment_attempts;
create trigger curriculum_assessment_xp after update of status,score on public.curriculum_assessment_attempts
for each row execute function private.award_assessment_xp();

create or replace function private.award_world_attempt_xp()
returns trigger language plpgsql security definer set search_path=''
as $$
declare v_xp integer;
begin
 if new.status='graded' and new.score is not null and new.max_score>0 then
  v_xp:=5+round((new.score/new.max_score)*35)::integer;
  perform private.award_learner_xp(new.user_id,'world_grade',new.id,v_xp,'Learning world activity graded');
 end if;
 return new;
end;
$$;
drop trigger if exists learning_world_xp on public.learning_world_attempts;
create trigger learning_world_xp after update of status,score on public.learning_world_attempts
for each row execute function private.award_world_attempt_xp();
