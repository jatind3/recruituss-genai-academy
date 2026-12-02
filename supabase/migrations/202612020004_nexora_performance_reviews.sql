create table if not exists public.simulation_performance_reviews (
 id uuid primary key default gen_random_uuid(),
 workspace_id uuid not null references public.simulation_workspaces(id) on delete cascade,
 ticket_id uuid not null references public.simulation_tickets(id) on delete cascade,
 user_id uuid not null references auth.users(id) on delete cascade,
 period_code text not null check (period_code in ('30_day','60_day','90_day')),
 self_reflection text not null check (length(trim(self_reflection)) between 20 and 5000),
 manager_feedback text,
 strengths text[] not null default '{}',
 focus_areas text[] not null default '{}',
 status text not null default 'submitted' check (status in ('submitted','manager_reviewed')),
 created_at timestamptz not null default now(),
 unique(user_id,ticket_id,period_code)
);
create index if not exists simulation_performance_reviews_user_created_idx on public.simulation_performance_reviews(user_id,created_at desc);
alter table public.simulation_performance_reviews enable row level security;
grant select,insert on public.simulation_performance_reviews to authenticated;
drop policy if exists "Learners read own performance reviews" on public.simulation_performance_reviews;
create policy "Learners read own performance reviews" on public.simulation_performance_reviews for select to authenticated using (user_id=(select auth.uid()) and exists(select 1 from public.simulation_workspaces w where w.id=simulation_performance_reviews.workspace_id and w.user_id=(select auth.uid())));
drop policy if exists "Learners submit own performance reviews" on public.simulation_performance_reviews;
create policy "Learners submit own performance reviews" on public.simulation_performance_reviews for insert to authenticated with check (user_id=(select auth.uid()) and exists(select 1 from public.simulation_workspaces w where w.id=simulation_performance_reviews.workspace_id and w.user_id=(select auth.uid())) and exists(select 1 from public.simulation_tickets t where t.id=simulation_performance_reviews.ticket_id and t.workspace_id=simulation_performance_reviews.workspace_id));