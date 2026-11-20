-- Privacy-first leaderboard: only learners who explicitly opt in are listed.
alter table public.profiles
 add column if not exists leaderboard_opt_in boolean not null default false,
 add column if not exists leaderboard_alias text;

create or replace function private.get_academy_leaderboard(p_limit integer default 20)
returns table(rank_position bigint,display_name text,xp_total bigint,active_days bigint)
language plpgsql
security definer
set search_path=''
as $$
begin
 if auth.uid() is null then raise exception 'Authentication required'; end if;
 return query
 with xp as (
  select e.user_id,sum(e.xp)::bigint as total_xp,max(e.created_at) as last_activity
  from public.learner_xp_events e group by e.user_id
 ), days as (
  select d.user_id,count(*)::bigint as total_days
  from public.learner_activity_days d group by d.user_id
 ), ranked as (
  select
   row_number() over(order by coalesce(x.total_xp,0) desc,coalesce(x.last_activity,'epoch'::timestamptz) asc,p.id) as place,
   coalesce(nullif(trim(p.leaderboard_alias),''),nullif(trim(p.full_name),''),'Learner') as alias,
   coalesce(x.total_xp,0)::bigint as xp,
   coalesce(d.total_days,0)::bigint as days
  from public.profiles p
  left join xp x on x.user_id=p.id
  left join days d on d.user_id=p.id
  where p.leaderboard_opt_in=true
 )
 select place,alias,xp,days from ranked order by place
 limit greatest(1,least(coalesce(p_limit,20),50));
end;
$$;
revoke all on function private.get_academy_leaderboard(integer) from public,anon;
grant execute on function private.get_academy_leaderboard(integer) to authenticated;

create or replace function public.get_academy_leaderboard(p_limit integer default 20)
returns table(rank_position bigint,display_name text,xp_total bigint,active_days bigint)
language sql
security invoker
set search_path=''
as $$ select * from private.get_academy_leaderboard(p_limit); $$;
revoke all on function public.get_academy_leaderboard(integer) from public,anon;
grant execute on function public.get_academy_leaderboard(integer) to authenticated;
