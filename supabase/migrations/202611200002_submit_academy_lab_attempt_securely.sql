-- Server-authoritative submission: private answer keys never leave the database.
create schema if not exists private;

grant usage on schema private to authenticated;

create or replace function private.submit_academy_lab_attempt(
  p_lab_id uuid,
  p_answers jsonb default '{}'::jsonb,
  p_code_submission text default ''
) returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_user uuid := auth.uid();
  v_lab public.academy_labs%rowtype;
  v_task record;
  v_score numeric := 0;
  v_max numeric := 0;
  v_has_manual boolean := false;
  v_correct integer := 0;
  v_total integer := 0;
  v_attempt uuid;
begin
  if v_user is null then raise exception 'Authentication required'; end if;
  select * into v_lab from public.academy_labs where id = p_lab_id and status = 'published';
  if not found then raise exception 'This lab is not available'; end if;
  if jsonb_typeof(coalesce(p_answers, '{}'::jsonb)) <> 'object' then raise exception 'Answers must be an object'; end if;
  if length(coalesce(p_code_submission,'')) > 50000 then raise exception 'Code submission is too large'; end if;

  for v_task in
    select t.id, t.task_type, t.points, k.expected_answer
    from public.academy_lab_tasks t
    left join public.academy_lab_task_keys k on k.task_id = t.id
    where t.lab_id = p_lab_id
    order by t.position
  loop
    if v_task.task_type = 'quiz' then
      if v_task.expected_answer is null then raise exception 'Lab quiz key is not configured'; end if;
      v_total := v_total + 1;
      v_max := v_max + v_task.points;
      if lower(trim(coalesce(p_answers ->> v_task.id::text,''))) = lower(trim(v_task.expected_answer)) then
        v_correct := v_correct + 1;
        v_score := v_score + v_task.points;
      end if;
    else
      v_has_manual := true;
    end if;
  end loop;
  if v_total = 0 and not v_has_manual then raise exception 'This lab has no activities yet'; end if;
  if v_has_manual and length(trim(coalesce(p_code_submission,''))) = 0 then
    raise exception 'Include your code or written submission before submitting';
  end if;

  insert into public.academy_lab_attempts(user_id,lab_id,answers,code_submission,score,max_score,status,feedback,graded_at)
  values (
    v_user,p_lab_id,coalesce(p_answers,'{}'::jsonb),coalesce(p_code_submission,''),
    case when v_has_manual then null else v_score end,
    case when v_has_manual then null else v_max end,
    case when v_has_manual then 'submitted' else 'graded' end,
    case when v_has_manual then null else format('Automatically scored %s of %s quiz points.',v_score,v_max) end,
    case when v_has_manual then null else now() end
  ) returning id into v_attempt;
  return jsonb_build_object('attempt_id',v_attempt,'score',case when v_has_manual then null else v_score end,
    'max_score',case when v_has_manual then null else v_max end,
    'status',case when v_has_manual then 'submitted' else 'graded' end,
    'correct',v_correct,'questions',v_total);
end;
$$;
revoke all on function private.submit_academy_lab_attempt(uuid,jsonb,text) from public, anon;
grant execute on function private.submit_academy_lab_attempt(uuid,jsonb,text) to authenticated;

-- Public RPC is only an invoker wrapper; privileged key access stays in the private schema.
create or replace function public.submit_academy_lab_attempt(
  p_lab_id uuid,
  p_answers jsonb default '{}'::jsonb,
  p_code_submission text default ''
) returns jsonb
language sql
security invoker
set search_path = ''
as $$
  select private.submit_academy_lab_attempt(p_lab_id, p_answers, p_code_submission);
$$;
revoke all on function public.submit_academy_lab_attempt(uuid,jsonb,text) from public, anon;
grant execute on function public.submit_academy_lab_attempt(uuid,jsonb,text) to authenticated;
