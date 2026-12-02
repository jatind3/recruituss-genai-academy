create table if not exists public.simulation_ticket_activity (
  id uuid primary key default gen_random_uuid(),
  ticket_id uuid not null references public.simulation_tickets(id) on delete cascade,
  workspace_id uuid not null references public.simulation_workspaces(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  activity_type text not null check (activity_type in ('comment','investigation_note','code_submission','code_review','qa_result')),
  body text not null default '',
  language text,
  code text,
  created_at timestamptz not null default now(),
  constraint simulation_ticket_activity_content_check check (length(trim(body)) > 0 or length(trim(coalesce(code,''))) > 0)
);
create index if not exists simulation_ticket_activity_ticket_created_idx on public.simulation_ticket_activity(ticket_id, created_at desc);
alter table public.simulation_ticket_activity enable row level security;
drop policy if exists "Learners read own ticket activity" on public.simulation_ticket_activity;
create policy "Learners read own ticket activity" on public.simulation_ticket_activity for select to authenticated using (user_id = auth.uid() and exists (select 1 from public.simulation_workspaces w where w.id = workspace_id and w.user_id = auth.uid()));
drop policy if exists "Learners add own ticket activity" on public.simulation_ticket_activity;
create policy "Learners add own ticket activity" on public.simulation_ticket_activity for insert to authenticated with check (user_id = auth.uid() and exists (select 1 from public.simulation_workspaces w where w.id = workspace_id and w.user_id = auth.uid()) and exists (select 1 from public.simulation_tickets t where t.id = ticket_id and t.workspace_id = workspace_id));
grant select, insert on public.simulation_ticket_activity to authenticated;
revoke all on public.simulation_ticket_activity from anon;