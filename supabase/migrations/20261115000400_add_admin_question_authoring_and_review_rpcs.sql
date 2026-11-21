create or replace function public.admin_create_question_bank_item(
  p_question_code text,
  p_subtopic_id uuid,
  p_category text,
  p_question_type text,
  p_difficulty text,
  p_prompt text,
  p_options jsonb default '[]'::jsonb,
  p_points numeric default 1,
  p_position integer default 0,
  p_expected_answer text default null,
  p_explanation text default null,
  p_hints jsonb default '[]'::jsonb,
  p_scenario_context text default null,
  p_evaluation_rubric text default null,
  p_reference_solution text default null
)
returns uuid language plpgsql security definer set search_path = ''
as $$
declare v_id uuid;
begin
  if not public.is_academy_admin() then raise exception 'Administrator access required' using errcode='42501'; end if;
  if nullif(btrim(coalesce(p_question_code,'')),'') is null or nullif(btrim(coalesce(p_prompt,'')),'') is null then raise exception 'Question code and prompt are required'; end if;
  insert into public.question_bank(question_code,subtopic_id,category,question_type,difficulty,prompt,options,points,position,review_status)
  values(p_question_code,p_subtopic_id,p_category,p_question_type,p_difficulty,p_prompt,coalesce(p_options,'[]'::jsonb),coalesce(p_points,1),coalesce(p_position,0),'draft')
  returning id into v_id;
  insert into public.question_bank_private(question_id,expected_answer,explanation,hints,scenario_context,evaluation_rubric,reference_solution)
  values(v_id,p_expected_answer,p_explanation,coalesce(p_hints,'[]'::jsonb),p_scenario_context,p_evaluation_rubric,p_reference_solution);
  return v_id;
end;
$$;

create or replace function public.review_question_bank_item(p_question_id uuid,p_decision text,p_comments text default null)
returns void language plpgsql security definer set search_path = ''
as $$
declare v_status text; v_next_status text; v_reviewer uuid := auth.uid(); v_subtopic uuid;
begin
  if not public.is_academy_admin() then raise exception 'Administrator access required' using errcode='42501'; end if;
  if p_decision not in ('approved','changes_requested','rejected') then raise exception 'Unsupported review decision'; end if;
  select review_status,subtopic_id into v_status,v_subtopic from public.question_bank where id=p_question_id for update;
  if not found then raise exception 'Question not found'; end if;
  if v_status <> 'in_review' then raise exception 'Only questions submitted for review can receive a review decision'; end if;
  v_next_status:=case when p_decision='approved' then 'approved' when p_decision='changes_requested' then 'draft' else 'rejected' end;
  update public.question_bank set review_status=v_next_status,updated_at=now() where id=p_question_id;
  insert into public.curriculum_content_reviews(entity_type,entity_id,reviewer_id,decision,comments,evidence)
  values('question',p_question_id,v_reviewer,p_decision,nullif(btrim(coalesce(p_comments,'')),''),
    jsonb_build_object('subtopic_id',v_subtopic,'previous_status',v_status,'new_status',v_next_status,'reviewed_at',now()));
end;
$$;
revoke all on function public.admin_create_question_bank_item(text,uuid,text,text,text,text,jsonb,numeric,integer,text,text,jsonb,text,text,text) from public;
revoke all on function public.admin_create_question_bank_item(text,uuid,text,text,text,text,jsonb,numeric,integer,text,text,jsonb,text,text,text) from anon;
grant execute on function public.admin_create_question_bank_item(text,uuid,text,text,text,text,jsonb,numeric,integer,text,text,jsonb,text,text,text) to authenticated;
revoke all on function public.review_question_bank_item(uuid,text,text) from public;
revoke all on function public.review_question_bank_item(uuid,text,text) from anon;
grant execute on function public.review_question_bank_item(uuid,text,text) to authenticated;
