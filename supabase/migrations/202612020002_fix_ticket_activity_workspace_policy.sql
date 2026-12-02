drop policy if exists "Learners add own ticket activity" on public.simulation_ticket_activity;
create policy "Learners add own ticket activity" on public.simulation_ticket_activity
for insert to authenticated
with check (
  user_id = (select auth.uid())
  and exists (
    select 1 from public.simulation_workspaces w
    where w.id = simulation_ticket_activity.workspace_id
      and w.user_id = (select auth.uid())
  )
  and exists (
    select 1 from public.simulation_tickets t
    where t.id = simulation_ticket_activity.ticket_id
      and t.workspace_id = simulation_ticket_activity.workspace_id
  )
);