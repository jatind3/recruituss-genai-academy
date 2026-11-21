create or replace function public.review_curriculum_subtopic(
  p_subtopic_id uuid,
  p_decision text,
  p_comments text default null
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_status text;
  v_next_status text;
  v_reviewer uuid := auth.uid();
begin
  if not public.is_academy_admin() then
    raise exception 'Administrator access required' using errcode = '42501';
  end if;
  if p_decision not in ('approved', 'changes_requested', 'rejected') then
    raise exception 'Unsupported review decision';
  end if;
  select content_status into v_status
    from public.curriculum_subtopics
   where id = p_subtopic_id
   for update;
  if not found then raise exception 'Subtopic not found'; end if;
  if v_status <> 'in_review' then
    raise exception 'Only content submitted for review can receive a review decision';
  end if;
  v_next_status := case
    when p_decision = 'approved' then 'approved'
    when p_decision = 'changes_requested' then 'draft'
    else 'archived'
  end;
  update public.curriculum_subtopics
     set content_status = v_next_status, updated_at = now()
   where id = p_subtopic_id;
  insert into public.curriculum_content_reviews (
    entity_type, entity_id, reviewer_id, decision, comments, evidence
  ) values (
    'subtopic', p_subtopic_id, v_reviewer, p_decision,
    nullif(btrim(coalesce(p_comments, '')), ''),
    jsonb_build_object('previous_status',v_status,'new_status',v_next_status,'reviewed_at',now())
  );
end;
$$;
revoke all on function public.review_curriculum_subtopic(uuid, text, text) from public;
revoke all on function public.review_curriculum_subtopic(uuid, text, text) from anon;
grant execute on function public.review_curriculum_subtopic(uuid, text, text) to authenticated;
