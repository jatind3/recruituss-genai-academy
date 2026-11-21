create or replace function public.admin_import_question_bank_items(p_items jsonb)
returns jsonb language plpgsql security definer set search_path = ''
as $$
declare item jsonb; v_id uuid; v_inserted integer := 0; v_skipped integer := 0; v_code text;
begin
  if not public.is_academy_admin() then raise exception 'Administrator access required' using errcode='42501'; end if;
  if jsonb_typeof(p_items) <> 'array' then raise exception 'Import payload must be a JSON array'; end if;
  for item in select value from jsonb_array_elements(p_items) loop
    v_code := nullif(btrim(item->>'question_code'),'');
    if v_code is null or nullif(btrim(item->>'prompt'),'') is null then raise exception 'Every imported question must have a question code and prompt'; end if;
    insert into public.question_bank(question_code,subtopic_id,category,question_type,difficulty,prompt,options,points,position,review_status,source_workbook,source_sheet,source_row,content_version)
    values(v_code,(item->>'subtopic_id')::uuid,item->>'category',item->>'question_type',item->>'difficulty',item->>'prompt',
      coalesce(item->'options','[]'::jsonb),coalesce((item->>'points')::numeric,1),coalesce((item->>'position')::integer,0),'draft',
      item->>'source_workbook',item->>'source_sheet',nullif(item->>'source_row','')::integer,1)
    on conflict(question_code) do nothing returning id into v_id;
    if v_id is null then v_skipped:=v_skipped+1;
    else
      insert into public.question_bank_private(question_id,expected_answer,explanation,hints,scenario_context,evaluation_rubric,reference_solution)
      values(v_id,item->>'expected_answer',item->>'explanation',coalesce(item->'hints','[]'::jsonb),item->>'scenario_context',item->>'evaluation_rubric',item->>'reference_solution');
      v_inserted:=v_inserted+1;
    end if;
    v_id:=null;
  end loop;
  return jsonb_build_object('inserted',v_inserted,'skipped',v_skipped,'total',v_inserted+v_skipped);
end;
$$;
revoke all on function public.admin_import_question_bank_items(jsonb) from public;
revoke all on function public.admin_import_question_bank_items(jsonb) from anon;
grant execute on function public.admin_import_question_bank_items(jsonb) to authenticated;
