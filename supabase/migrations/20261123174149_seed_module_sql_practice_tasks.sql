-- Add one SQL-first LeetCode-style challenge to each published module lab.
-- Idempotent by (lab_id, title); safe to re-run after a database reset.
with seed(slug,title,prompt,difficulty,constraints_text,example_input,example_output,hint,editorial) as (
values
('ai-foundations-problem-set','Department-level workforce baseline','Return one row per department with employee_count, average_salary and maximum_salary. Sort by average salary descending.','foundation','Use employees. Round average_salary to two decimal places.','employees grouped by department','AI: 2 employees, average 115000.00; Data: 2 employees, average 97500.00; Platform: 2 employees, average 96500.00','Group by department and use COUNT, AVG and MAX.','Aggregate at the correct grain: one row per department.'),
('llm-prompt-engineering-challenges','Compare prompt versions','Compare prompt_runs by prompt_version. Return run_count, pass_rate_pct and average_latency_ms. Sort by pass rate descending, then latency ascending.','foundation','Use prompt_runs. passed is 0 or 1. Round percentages and latency to one decimal place.','prompt_runs grouped by prompt_version','v2: 100% pass rate, 700 ms average latency; v1: 50% pass rate, 790 ms average latency','AVG(passed) calculates the pass rate when values are 0 or 1.','Compare quality and latency together; faster is not automatically better.'),
('python-api-llm-integration-labs','Measure LLM API reliability','Summarize llm_requests by status. Return request_count, total_tokens and average_latency_ms. Sort by request_count descending.','foundation','Total tokens = prompt_tokens + completion_tokens. Round average latency to one decimal place.','llm_requests grouped by status','success: 3 requests; timeout: 1 request','Group by status and calculate total token usage and average latency.','Separate request volume, token consumption and latency.'),
('embeddings-vector-search-labs','Rank retrieval candidates','For each query_id, return the highest-scoring retrieval candidate and its document title. Join retrieval_events, document_chunks and rag_documents.','intermediate','Return query_id, title, similarity_score and rank_position. Use ROW_NUMBER or a correlated subquery to select rank 1.','Q-1 and Q-2 retrieval candidates','Q-1: HR Leave Policy; Q-2: Vector Search Runbook','Join chunk metadata to the document record, then rank candidates within each query.','A retrieval result is a chunk; users usually need document-level provenance.'),
('rag-retrieval-engineering-labs','Enforce permission-aware retrieval','Return candidate chunks for query Q-1 only when the retrieval event is authorized and the parent document is active. Include title, chunk_id and similarity_score, sorted by score descending.','intermediate','Filter is_authorized = 1 and is_active = 1 before returning results.','Q-1 retrieval events','Only authorized chunks from HR Leave Policy and Customer Support Guide are returned.','Apply authorization and active-document filters before results reach the model.','Authorization is a retrieval boundary, not a prompt instruction.'),
('agent-workflow-orchestration-labs','Analyze tool retries and failures','For each agent_name and tool_name, return call_count, failed_calls and total_retries. Sort by total_retries descending.','intermediate','Use agent_tool_events. A status other than success is a failed call.','agent_tool_events grouped by agent and tool','refund_agent / update_order has retries and a timeout event','Use conditional aggregation for failures.','Retries are operational signals; pair them with idempotency and recovery.'),
('genai-evaluation-observability-labs','Calculate retrieval quality by query','For each query_id, calculate candidate_count, authorized_candidate_count, average_similarity and top1_similarity.','intermediate','Top-1 means rank_position = 1. Round similarity metrics to three decimals.','retrieval_events grouped by query_id','Q-1 has three candidates and two authorized candidates','Use conditional aggregation for authorized counts and top1 similarity.','Measure ranking quality and permission-safe recall separately.'),
('advanced-rag-knowledge-systems-labs','Find chunks needing re-embedding','Return active documents with chunks whose updated_at is earlier than 2026-11-22. Include title, document version, chunk_id and embedding_model.','advanced','Join rag_documents to document_chunks. Exclude inactive documents.','Chunks with updated_at before 2026-11-22','Older chunks from active documents are identified for refresh','Use a deterministic cutoff date and preserve document version.','A changed document version can make previously generated embeddings stale.'),
('fine-tuning-model-adaptation-labs','Compare fine-tuning experiments','Return run_id, base_model, adapter, eval_score, train_tokens and duration_minutes. Rank by eval_score descending, then training tokens ascending.','advanced','Use fine_tuning_runs. Do not assume the longest or most expensive run is best.','fine_tuning_runs ordered by evaluation score','lora-r16 has the highest sample evaluation score','Sort by measured evaluation score before considering resource usage.','Model adaptation is an experiment; compare quality and training cost together.'),
('multimodal-genai-labs','Summarize multimodal ingestion outcomes','Group multimodal_assets by modality. Return asset_count, processed_count, failed_count and total_extracted_tokens.','intermediate','Use multimodal_assets. status = processed indicates success.','multimodal_assets grouped by modality','PDF, audio, image and video modalities are represented','Use conditional aggregation for processed_count and failed_count.','Track ingestion health by modality because failure modes differ.'),
('advanced-agent-systems-labs','Compare multi-agent run performance','Return supervisor, run_count, completed_runs, failed_runs, average_agent_count and average_duration_ms. Sort by average duration descending.','advanced','Use agent_runs. Round averages to one decimal place.','agent_runs grouped by supervisor','research_supervisor has a failed run and longer average duration','Aggregate by supervisor and use CASE for status counts.','More agents do not guarantee better outcomes; evaluate latency and completion rate.'),
('production-genai-architecture-labs','Measure data pipeline throughput','For each pipeline_name, return run_count, failed_runs, total_records and average_records_per_second. Protect against zero duration.','advanced','Throughput = records_processed * 1000.0 / duration_ms. Use NULLIF to avoid division by zero.','pipeline_runs grouped by pipeline_name','silver_to_gold has a failed run; ingestion pipelines process records','Aggregate throughput at pipeline level and use NULLIF(duration_ms, 0).','Distinguish throughput from success rate.'),
('ai-security-governance-labs','Audit denied document access','Find users with denied document_read events. Return user_id, denied_attempts and last_denied_at. Sort by denied_attempts descending.','advanced','Use security_events. Filter event_type = document_read and allowed = 0.','security_events filtered to denied reads','U-1 and U-2 have denied document access events','Filter denied events first, then aggregate by user.','Denied access is an audit signal and must be preserved in audit logs.'),
('genai-operations-cost-labs','Build an LLM operations scorecard','For each model_name, return request_count, error_count, total_tokens and average_latency_ms. Sort by total tokens descending.','advanced','Use llm_requests. Error means status is not success. Round average latency to one decimal place.','llm_requests grouped by model_name','gpt-4.1 and gpt-4.1-mini have different token and latency profiles','Use conditional aggregation for errors; report AVG latency accurately.','Do not mislabel averages as percentiles.')
)
insert into public.academy_lab_tasks(
  lab_id,title,prompt,task_type,options,points,position,difficulty,code_language,
  function_signature,constraints_text,examples,test_cases,hints,editorial
)
select l.id,s.title,s.prompt,'code','[]'::jsonb,30,
  coalesce((select max(t.position)+1 from public.academy_lab_tasks t where t.lab_id=l.id),1),
  s.difficulty,'sql','',s.constraints_text,
  jsonb_build_array(jsonb_build_object('input',s.example_input,'output',s.example_output)),
  jsonb_build_array(
    jsonb_build_object('name','sample dataset','input',s.example_input,'expected',s.example_output),
    jsonb_build_object('name','edge-case reasoning','input','Explain how your query behaves when a group has no matching rows or a value is NULL.','expected','Use explicit NULL handling and preserve the intended result grain.')
  ),
  array[s.hint,'Check the output grain and NULL behavior before submitting.'],
  s.editorial
from seed s
join public.academy_labs l on l.slug=s.slug and l.status='published'
where not exists (
  select 1 from public.academy_lab_tasks x where x.lab_id=l.id and x.title=s.title
);


-- Make SQL support visible in the catalogue cards for every module lab.
update public.academy_labs
set language = language || ' · SQL (SQLite)', updated_at = now()
where status = 'published' and language not like '%SQL%';


-- Self-contained CTE starter data keeps SQL challenges runnable even in older
-- browser builds whose SQLite seed database only includes employees/documents.
update public.academy_lab_tasks
set function_signature = case title
  when 'Compare prompt versions' then $$-- Starter data
WITH prompt_runs(prompt_version, model_name, passed, latency_ms, total_tokens) AS (
  VALUES ('v1','gpt-4.1-mini',1,760,900), ('v1','gpt-4.1-mini',0,820,980),
         ('v2','gpt-4.1-mini',1,690,850), ('v2','gpt-4.1-mini',1,710,870)
)
-- TODO: SELECT ... FROM prompt_runs GROUP BY prompt_version$$
  when 'Measure LLM API reliability' then $$-- Starter data
WITH llm_requests(request_id, model_name, prompt_tokens, completion_tokens, latency_ms, status) AS (
  VALUES ('R-1','gpt-4.1-mini',1200,280,820,'success'),
         ('R-2','gpt-4.1-mini',1800,360,910,'success'),
         ('R-3','gpt-4.1',2400,520,1850,'success'),
         ('R-4','gpt-4.1',900,0,5000,'timeout')
)
-- TODO: SELECT ... FROM llm_requests GROUP BY status$$
  when 'Rank retrieval candidates' then $$-- Starter data
WITH retrieval_events(query_id, chunk_id, rank_position, similarity_score) AS (
  VALUES ('Q-1',101,1,0.94),('Q-1',201,2,0.91),('Q-1',301,3,0.86),
         ('Q-2',201,1,0.96),('Q-2',401,2,0.89)
),
document_chunks(chunk_id, doc_id) AS (VALUES (101,1),(102,1),(201,2),(301,3),(401,4)),
rag_documents(doc_id, title) AS (
  VALUES (1,'HR Leave Policy'),(2,'Vector Search Runbook'),
         (3,'Customer Support Guide'),(4,'Model Risk Standard')
)
-- TODO: rank rows per query_id and join to document title$$
  when 'Enforce permission-aware retrieval' then $$-- Starter data
WITH retrieval_events(query_id, chunk_id, rank_position, similarity_score, is_authorized) AS (
  VALUES ('Q-1',101,1,0.94,1),('Q-1',201,2,0.91,0),('Q-1',301,3,0.86,1)
),
document_chunks(chunk_id, doc_id) AS (VALUES (101,1),(201,2),(301,3)),
rag_documents(doc_id, title, is_active) AS (
  VALUES (1,'HR Leave Policy',1),(2,'Vector Search Runbook',1),(3,'Customer Support Guide',1)
)
-- TODO: filter authorized events and active documents$$
  when 'Analyze tool retries and failures' then $$-- Starter data
WITH agent_tool_events(agent_name, tool_name, status, retry_count, duration_ms) AS (
  VALUES ('ticket_triage','search_kb','success',0,120),
         ('ticket_triage','get_ticket','success',0,85),
         ('refund_agent','update_order','timeout',2,3000),
         ('refund_agent','update_order','success',1,450)
)
-- TODO: SELECT ... GROUP BY agent_name, tool_name$$
  when 'Calculate retrieval quality by query' then $$-- Starter data
WITH retrieval_events(query_id, rank_position, similarity_score, is_authorized) AS (
  VALUES ('Q-1',1,0.94,1),('Q-1',2,0.91,0),('Q-1',3,0.86,1),
         ('Q-2',1,0.96,1),('Q-2',2,0.89,0)
)
-- TODO: aggregate candidates, authorized candidates, average score and top-1 score$$
  when 'Find chunks needing re-embedding' then $$-- Starter data
WITH rag_documents(doc_id, title, version, is_active) AS (
  VALUES (1,'HR Leave Policy',3,1),(2,'Vector Search Runbook',2,1),
         (3,'Customer Support Guide',5,1),(4,'Model Risk Standard',4,1)
),
document_chunks(chunk_id, doc_id, embedding_model, updated_at) AS (
  VALUES (101,1,'text-embedding-3-small','2026-11-20'),
         (102,1,'text-embedding-3-small','2026-11-20'),
         (201,2,'text-embedding-3-large','2026-11-21'),
         (301,3,'text-embedding-3-small','2026-11-22'),
         (401,4,'text-embedding-3-large','2026-11-22')
)
-- TODO: join active docs to chunks older than 2026-11-22$$
  when 'Compare fine-tuning experiments' then $$-- Starter data
WITH fine_tuning_runs(run_id, base_model, adapter, eval_score, train_tokens, duration_minutes, status) AS (
  VALUES ('FT-1','base-small','lora-r8',0.78,120000,34,'completed'),
         ('FT-2','base-small','lora-r16',0.83,160000,48,'completed'),
         ('FT-3','base-small','qlora-r8',0.81,90000,29,'completed')
)
-- TODO: SELECT experiments ordered by eval_score DESC, train_tokens ASC$$
  when 'Summarize multimodal ingestion outcomes' then $$-- Starter data
WITH multimodal_assets(asset_id, modality, status, extracted_tokens) AS (
  VALUES ('AS-1','pdf','processed',4200),('AS-2','audio','processed',2300),
         ('AS-3','image','failed',0),('AS-4','video','processed',5100)
)
-- TODO: group by modality and calculate success/failure counts$$
  when 'Compare multi-agent run performance' then $$-- Starter data
WITH agent_runs(run_id, supervisor, agent_count, status, total_duration_ms) AS (
  VALUES ('AG-1','support_supervisor',3,'completed',4200),
         ('AG-2','research_supervisor',4,'failed',9800),
         ('AG-3','support_supervisor',2,'completed',3100)
)
-- TODO: group by supervisor and compare run outcomes and duration$$
  when 'Measure data pipeline throughput' then $$-- Starter data
WITH pipeline_runs(run_id, pipeline_name, source_system, status, records_processed, duration_ms) AS (
  VALUES ('P-1','ingest_documents','SharePoint','success',1200,42000),
         ('P-2','embed_chunks','ADLS Gen2','success',9800,125000),
         ('P-3','silver_to_gold','Databricks','failed',0,180000),
         ('P-4','ingest_documents','SharePoint','success',1400,39000)
)
-- TODO: group by pipeline_name and calculate records/sec safely$$
  when 'Audit denied document access' then $$-- Starter data
WITH security_events(event_id, user_id, event_type, resource_id, allowed, created_at) AS (
  VALUES (1,'U-1','document_read','DOC-1',1,'2026-11-22 10:00'),
         (2,'U-1','document_read','DOC-2',0,'2026-11-22 10:01'),
         (3,'U-2','document_read','DOC-4',0,'2026-11-22 10:02')
)
-- TODO: filter denied document_read events and aggregate by user$$
  when 'Build an LLM operations scorecard' then $$-- Starter data
WITH llm_requests(request_id, model_name, prompt_tokens, completion_tokens, latency_ms, status) AS (
  VALUES ('R-1','gpt-4.1-mini',1200,280,820,'success'),
         ('R-2','gpt-4.1-mini',1800,360,910,'success'),
         ('R-3','gpt-4.1',2400,520,1850,'success'),
         ('R-4','gpt-4.1',900,0,5000,'timeout')
)
-- TODO: group by model_name and calculate requests, errors, tokens and average latency$$
  else function_signature
end
where code_language = 'sql';

update public.academy_lab_tasks
set constraints_text = coalesce(nullif(constraints_text,''),'') ||
  ' Use the starter CTE shown in the Function signature panel as your input dataset; complete the query after the CTE and run it in the SQLite editor.'
where code_language = 'sql' and title <> 'Department-level workforce baseline';
