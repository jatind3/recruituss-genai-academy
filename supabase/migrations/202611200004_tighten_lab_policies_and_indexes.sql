-- Tighten lab RLS policy shape and index lab ownership/reviewer foreign keys.
drop policy if exists "Admins manage academy labs" on public.academy_labs;
drop policy if exists "Published academy labs are readable" on public.academy_labs;
create policy "Published labs or admin read" on public.academy_labs for select to authenticated
using (status = 'published' or (select public.is_academy_admin()));
create policy "Admins insert academy labs" on public.academy_labs for insert to authenticated
with check ((select public.is_academy_admin()));
create policy "Admins update academy labs" on public.academy_labs for update to authenticated
using ((select public.is_academy_admin())) with check ((select public.is_academy_admin()));
create policy "Admins delete academy labs" on public.academy_labs for delete to authenticated
using ((select public.is_academy_admin()));

drop policy if exists "Admins manage lab tasks" on public.academy_lab_tasks;
drop policy if exists "Published lab tasks are readable" on public.academy_lab_tasks;
create policy "Published tasks or admin read" on public.academy_lab_tasks for select to authenticated
using (exists (select 1 from public.academy_labs l where l.id = lab_id and l.status = 'published') or (select public.is_academy_admin()));
create policy "Admins insert lab tasks" on public.academy_lab_tasks for insert to authenticated
with check ((select public.is_academy_admin()));
create policy "Admins update lab tasks" on public.academy_lab_tasks for update to authenticated
using ((select public.is_academy_admin())) with check ((select public.is_academy_admin()));
create policy "Admins delete lab tasks" on public.academy_lab_tasks for delete to authenticated
using ((select public.is_academy_admin()));

drop policy if exists "Only admins read private lab keys" on public.academy_lab_task_keys;
drop policy if exists "Only admins manage private lab keys" on public.academy_lab_task_keys;
create policy "Only admins read private lab keys" on public.academy_lab_task_keys for select to authenticated
using ((select public.is_academy_admin()));
create policy "Only admins insert private lab keys" on public.academy_lab_task_keys for insert to authenticated
with check ((select public.is_academy_admin()));
create policy "Only admins update private lab keys" on public.academy_lab_task_keys for update to authenticated
using ((select public.is_academy_admin())) with check ((select public.is_academy_admin()));
create policy "Only admins delete private lab keys" on public.academy_lab_task_keys for delete to authenticated
using ((select public.is_academy_admin()));

drop policy if exists "Learners read own academy lab attempts" on public.academy_lab_attempts;
drop policy if exists "Learners submit own academy lab attempts" on public.academy_lab_attempts;
drop policy if exists "Admins grade academy lab attempts" on public.academy_lab_attempts;
create policy "Read own or admin academy lab attempts" on public.academy_lab_attempts for select to authenticated
using ((select auth.uid()) = user_id or (select public.is_academy_admin()));
create policy "Insert own academy lab attempts" on public.academy_lab_attempts for insert to authenticated
with check ((select auth.uid()) = user_id and status = 'submitted' and score is null and max_score is null and graded_by is null and graded_at is null);
create policy "Admins grade academy lab attempts" on public.academy_lab_attempts for update to authenticated
using ((select public.is_academy_admin())) with check ((select public.is_academy_admin()));

create index if not exists academy_labs_created_by_idx on public.academy_labs(created_by);
create index if not exists academy_lab_attempts_graded_by_idx on public.academy_lab_attempts(graded_by);

create or replace function private.submit_academy_lab_attempt(
  p_lab_id uuid,
  p_answers jsonb default '{}'::jsonb,
  p_code_submission text default ''
) returns jsonb
language plpgsql
security definer
set search_path = ''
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
    where t.lab_id = p_lab_id order by t.position
  loop
    if v_task.task_type = 'quiz' then
      if v_task.expected_answer is null then raise exception 'Lab quiz key is not configured'; end if;
      v_total := v_total + 1; v_max := v_max + v_task.points;
      if lower(trim(coalesce(p_answers ->> v_task.id::text,''))) = lower(trim(v_task.expected_answer)) then
        v_correct := v_correct + 1; v_score := v_score + v_task.points;
      end if;
    else v_has_manual := true;
    end if;
  end loop;
  if v_total = 0 and not v_has_manual then raise exception 'This lab has no activities yet'; end if;
  if v_has_manual and length(trim(coalesce(p_code_submission,''))) = 0 then raise exception 'Include your code or written submission before submitting'; end if;
  insert into public.academy_lab_attempts(user_id,lab_id,answers,code_submission,score,max_score,status,feedback,graded_at)
  values (v_user,p_lab_id,coalesce(p_answers,'{}'::jsonb),coalesce(p_code_submission,''),
    case when v_has_manual then null else v_score end,
    case when v_has_manual then null else v_max end,
    case when v_has_manual then 'submitted' else 'graded' end,
    case when v_has_manual then null else pg_catalog.format('Automatically scored %s of %s quiz points.',v_score,v_max) end,
    case when v_has_manual then null else now() end
  ) returning id into v_attempt;
  return jsonb_build_object('attempt_id',v_attempt,'score',case when v_has_manual then null else v_score end,
    'max_score',case when v_has_manual then null else v_max end,
    'status',case when v_has_manual then 'submitted' else 'graded' end,
    'correct',v_correct,'questions',v_total);
end;
$$;
