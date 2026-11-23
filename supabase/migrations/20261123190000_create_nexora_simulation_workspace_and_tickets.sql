create table if not exists public.simulation_workspaces (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  company_name text not null default 'Nexora Logistics Technologies',
  department text not null default 'Data & AI',
  role_title text not null default 'Junior Data Engineer',
  manager_name text not null default 'Sarah Johnson',
  project_name text not null default 'Enterprise Shipment Analytics',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint simulation_workspaces_user_id_key unique (user_id)
);

create table if not exists public.simulation_tickets (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.simulation_workspaces(id) on delete cascade,
  ticket_key text not null,
  title text not null,
  description text not null,
  priority text not null default 'High' check (priority in ('Low','Medium','High','Critical')),
  status text not null default 'backlog' check (status in ('backlog','todo','in_progress','code_review','qa','done')),
  acceptance_criteria jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint simulation_tickets_workspace_key unique (workspace_id, ticket_key)
);

create index if not exists simulation_tickets_workspace_status_idx
  on public.simulation_tickets (workspace_id, status, created_at);

alter table public.simulation_workspaces enable row level security;
alter table public.simulation_tickets enable row level security;

drop policy if exists "Learners manage their simulation workspace" on public.simulation_workspaces;
create policy "Learners manage their simulation workspace"
on public.simulation_workspaces for all to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

drop policy if exists "Learners read tickets in their workspace" on public.simulation_tickets;
create policy "Learners read tickets in their workspace"
on public.simulation_tickets for select to authenticated
using (exists (select 1 from public.simulation_workspaces w where w.id = workspace_id and w.user_id = (select auth.uid())));

drop policy if exists "Learners create tickets in their workspace" on public.simulation_tickets;
create policy "Learners create tickets in their workspace"
on public.simulation_tickets for insert to authenticated
with check (exists (select 1 from public.simulation_workspaces w where w.id = workspace_id and w.user_id = (select auth.uid())));

drop policy if exists "Learners update tickets in their workspace" on public.simulation_tickets;
create policy "Learners update tickets in their workspace"
on public.simulation_tickets for update to authenticated
using (exists (select 1 from public.simulation_workspaces w where w.id = workspace_id and w.user_id = (select auth.uid())))
with check (exists (select 1 from public.simulation_workspaces w where w.id = workspace_id and w.user_id = (select auth.uid())));

grant select, insert, update, delete on public.simulation_workspaces to authenticated;
grant select, insert, update on public.simulation_tickets to authenticated;
