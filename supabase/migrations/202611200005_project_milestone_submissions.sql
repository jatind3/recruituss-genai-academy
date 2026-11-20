-- Versioned milestone evidence on the existing project submission model.
alter table public.submissions
  add column if not exists milestone_code text,
  add column if not exists milestone_title text,
  add column if not exists version integer not null default 1 check (version > 0),
  add column if not exists evidence jsonb not null default '{}'::jsonb;

create index if not exists submissions_user_project_milestone_idx
  on public.submissions(user_id,project_id,milestone_code,version desc);
create index if not exists submissions_milestone_status_idx
  on public.submissions(project_id,milestone_code,status);

create or replace function private.submit_project_milestone(
  p_project_id uuid,
  p_milestone_code text,
  p_milestone_title text,
  p_answer text,
  p_submission_url text,
  p_evidence jsonb default '{}'::jsonb
) returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user uuid := auth.uid();
  v_project public.projects%rowtype;
  v_version integer;
  v_submission uuid;
begin
  if v_user is null then raise exception 'Authentication required'; end if;
  if length(trim(coalesce(p_answer,''))) < 20 then raise exception 'Add a meaningful implementation summary (at least 20 characters)'; end if;
  if length(coalesce(p_answer,'')) > 10000 then raise exception 'Submission summary is too long'; end if;
  if length(coalesce(p_submission_url,'')) > 2000 then raise exception 'Submission URL is too long'; end if;
  select * into v_project from public.projects where id=p_project_id and published=true;
  if not found then raise exception 'Project is not available'; end if;
  if not exists (
    select 1 from jsonb_array_elements(coalesce(v_project.milestones,'[]'::jsonb)) m
    where m->>'id'=p_milestone_code and m->>'title'=p_milestone_title
  ) then raise exception 'Milestone does not belong to this project'; end if;
  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtext(v_user::text),pg_catalog.hashtext(p_project_id::text||p_milestone_code));
  select coalesce(max(version),0)+1 into v_version from public.submissions
    where user_id=v_user and project_id=p_project_id and milestone_code=p_milestone_code;
  insert into public.submissions(user_id,project_id,milestone_code,milestone_title,version,answer,submission_url,evidence,status,submitted_at)
  values(v_user,p_project_id,p_milestone_code,p_milestone_title,v_version,trim(p_answer),nullif(trim(coalesce(p_submission_url,'')),''),coalesce(p_evidence,'{}'::jsonb),'submitted',now())
  returning id into v_submission;
  return jsonb_build_object('submission_id',v_submission,'version',v_version,'status','submitted');
end;
$$;
revoke all on function private.submit_project_milestone(uuid,text,text,text,text,jsonb) from public,anon;
grant execute on function private.submit_project_milestone(uuid,text,text,text,text,jsonb) to authenticated;

create or replace function public.submit_project_milestone(
  p_project_id uuid,
  p_milestone_code text,
  p_milestone_title text,
  p_answer text,
  p_submission_url text,
  p_evidence jsonb default '{}'::jsonb
) returns jsonb
language sql
security invoker
set search_path = ''
as $$
  select private.submit_project_milestone(p_project_id,p_milestone_code,p_milestone_title,p_answer,p_submission_url,p_evidence);
$$;
revoke all on function public.submit_project_milestone(uuid,text,text,text,text,jsonb) from public,anon;
grant execute on function public.submit_project_milestone(uuid,text,text,text,text,jsonb) to authenticated;
