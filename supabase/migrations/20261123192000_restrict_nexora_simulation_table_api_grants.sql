revoke all privileges on table public.simulation_workspaces from anon, authenticated;
revoke all privileges on table public.simulation_tickets from anon, authenticated;

grant select, insert on table public.simulation_workspaces to authenticated;
grant select, insert on table public.simulation_tickets to authenticated;
grant update (status, updated_at) on table public.simulation_tickets to authenticated;
