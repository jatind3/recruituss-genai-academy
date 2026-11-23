revoke update, delete on public.simulation_workspaces from authenticated;
grant select, insert on public.simulation_workspaces to authenticated;

revoke update on public.simulation_tickets from authenticated;
grant update (status, updated_at) on public.simulation_tickets to authenticated;

create or replace function public.enforce_simulation_ticket_transition()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.status is distinct from old.status and not (
    (old.status = 'backlog' and new.status = 'todo') or
    (old.status = 'todo' and new.status = 'in_progress') or
    (old.status = 'in_progress' and new.status = 'code_review') or
    (old.status = 'code_review' and new.status in ('in_progress', 'qa')) or
    (old.status = 'qa' and new.status in ('in_progress', 'done'))
  ) then
    raise exception 'Invalid simulation ticket status transition: % -> %', old.status, new.status;
  end if;
  new.updated_at = now();
  return new;
end;
$$;

revoke execute on function public.enforce_simulation_ticket_transition() from public, anon, authenticated;

drop trigger if exists simulation_ticket_transition_guard on public.simulation_tickets;
create trigger simulation_ticket_transition_guard
before update on public.simulation_tickets
for each row execute function public.enforce_simulation_ticket_transition();
