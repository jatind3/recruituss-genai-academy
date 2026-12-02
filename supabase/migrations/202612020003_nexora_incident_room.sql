create table if not exists public.simulation_incident_activity (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.simulation_workspaces(id) on delete cascade,
  ticket_id uuid not null references public.simulation_tickets(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  activity_type text not null check (activity_type in ('incident_log','recovery_action','colleague_message')),
  actor_role text,
  body text not null,
  payload jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
create index if not exists simulation_incident_activity_ticket_created_idx on public.simulation_incident_activity(ticket_id, created_at desc);
alter table public.simulation_incident_activity enable row level security;
grant select, insert on public.simulation_incident_activity to authenticated;
drop policy if exists "Learners read own incident activity" on public.simulation_incident_activity;
create policy "Learners read own incident activity" on public.simulation_incident_activity for select to authenticated using (
 user_id = (select auth.uid()) and exists (select 1 from public.simulation_workspaces w where w.id = simulation_incident_activity.workspace_id and w.user_id = (select auth.uid()))
);
drop policy if exists "Learners add own incident activity" on public.simulation_incident_activity;
create policy "Learners add own incident activity" on public.simulation_incident_activity for insert to authenticated with check (
 user_id = (select auth.uid()) and exists (select 1 from public.simulation_workspaces w where w.id = simulation_incident_activity.workspace_id and w.user_id = (select auth.uid()))
 and exists (select 1 from public.simulation_tickets t where t.id = simulation_incident_activity.ticket_id and t.workspace_id = simulation_incident_activity.workspace_id)
);