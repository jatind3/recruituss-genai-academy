-- RecruitUSS SaaS foundation: organizations, memberships, plans, subscriptions and audit.
-- Additive migration. Does not alter or backfill existing learner records.
create extension if not exists pgcrypto;

create table if not exists public.organizations (
  id uuid primary key default gen_random_uuid(),
  name text not null check (length(trim(name)) between 2 and 120),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  organization_type text not null check (organization_type in ('academy','college','bootcamp','enterprise','team')),
  status text not null default 'active' check (status in ('active','suspended','closed')),
  created_by uuid not null references auth.users(id) on delete restrict,
  settings jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.organization_memberships (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null check (role in ('owner','org_admin','instructor','evaluator','learner','billing_admin')),
  status text not null default 'active' check (status in ('invited','active','suspended','removed')),
  joined_at timestamptz,
  created_at timestamptz not null default now(),
  unique (organization_id,user_id)
);

create table if not exists public.subscription_plans (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  name text not null,
  audience text not null check (audience in ('individual','campus','enterprise','cohort')),
  billing_interval text not null check (billing_interval in ('month','year','cohort','custom')),
  amount_minor bigint not null default 0 check (amount_minor >= 0),
  currency char(3) not null default 'INR',
  seat_limit integer check (seat_limit is null or seat_limit > 0),
  entitlements jsonb not null default '{}'::jsonb,
  is_public boolean not null default false,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.organization_subscriptions (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  plan_id uuid not null references public.subscription_plans(id) on delete restrict,
  status text not null default 'trialing' check (status in ('trialing','active','past_due','paused','cancelled','expired')),
  provider text check (provider in ('razorpay','stripe','manual')),
  provider_customer_id text,
  provider_subscription_id text,
  current_period_start timestamptz,
  current_period_end timestamptz,
  cancel_at_period_end boolean not null default false,
  trial_ends_at timestamptz,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create unique index if not exists organization_subscriptions_provider_ref_uidx
  on public.organization_subscriptions(provider,provider_subscription_id)
  where provider_subscription_id is not null;
create index if not exists organization_subscriptions_org_status_idx
  on public.organization_subscriptions(organization_id,status);

create table if not exists public.organization_invitations (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  email text not null check (position('@' in email) > 1),
  role text not null check (role in ('org_admin','instructor','evaluator','learner','billing_admin')),
  token_hash text not null unique,
  invited_by uuid not null references auth.users(id) on delete restrict,
  expires_at timestamptz not null,
  accepted_at timestamptz,
  created_at timestamptz not null default now()
);
create index if not exists organization_invitations_org_email_idx
  on public.organization_invitations(organization_id,lower(email));

create table if not exists public.saas_usage_events (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  actor_user_id uuid references auth.users(id) on delete set null,
  feature_code text not null,
  quantity numeric(14,3) not null default 1 check (quantity > 0),
  idempotency_key text,
  occurred_at timestamptz not null default now(),
  metadata jsonb not null default '{}'::jsonb
);
create unique index if not exists saas_usage_events_idempotency_uidx
  on public.saas_usage_events(organization_id,idempotency_key)
  where idempotency_key is not null;
create index if not exists saas_usage_events_org_time_idx
  on public.saas_usage_events(organization_id,occurred_at desc);

create table if not exists public.saas_billing_events (
  id uuid primary key default gen_random_uuid(),
  provider text not null check (provider in ('razorpay','stripe','manual')),
  provider_event_id text not null,
  organization_id uuid references public.organizations(id) on delete set null,
  event_type text not null,
  payload jsonb not null default '{}'::jsonb,
  processing_status text not null default 'received' check (processing_status in ('received','processed','failed','ignored')),
  processed_at timestamptz,
  failure_reason text,
  created_at timestamptz not null default now(),
  unique(provider,provider_event_id)
);

create table if not exists public.saas_audit_events (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid references public.organizations(id) on delete set null,
  actor_user_id uuid references auth.users(id) on delete set null,
  action text not null,
  resource_type text not null,
  resource_id text,
  occurred_at timestamptz not null default now(),
  metadata jsonb not null default '{}'::jsonb
);
create index if not exists saas_audit_events_org_time_idx
  on public.saas_audit_events(organization_id,occurred_at desc);

create or replace function public.is_organization_member(p_organization_id uuid)
returns boolean language sql stable security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.organization_memberships m
    where m.organization_id = p_organization_id
      and m.user_id = (select auth.uid())
      and m.status = 'active'
  );
$$;

create or replace function public.has_organization_role(p_organization_id uuid, p_roles text[])
returns boolean language sql stable security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.organization_memberships m
    where m.organization_id = p_organization_id
      and m.user_id = (select auth.uid())
      and m.status = 'active'
      and m.role = any(p_roles)
  );
$$;


create or replace function public.bootstrap_organization_owner()
returns trigger language plpgsql security definer
set search_path = ''
as $
begin
  insert into public.organization_memberships
    (organization_id,user_id,role,status,joined_at)
  values
    (new.id,new.created_by,'owner','active',now())
  on conflict (organization_id,user_id) do nothing;
  return new;
end;
$;

drop trigger if exists organizations_bootstrap_owner on public.organizations;
create trigger organizations_bootstrap_owner
after insert on public.organizations
for each row execute function public.bootstrap_organization_owner();

alter table public.organizations enable row level security;
alter table public.organization_memberships enable row level security;
alter table public.subscription_plans enable row level security;
alter table public.organization_subscriptions enable row level security;
alter table public.organization_invitations enable row level security;
alter table public.saas_usage_events enable row level security;
alter table public.saas_billing_events enable row level security;
alter table public.saas_audit_events enable row level security;

drop policy if exists organizations_member_read on public.organizations;
create policy organizations_member_read on public.organizations
for select to authenticated using (public.is_organization_member(id));
drop policy if exists organizations_creator_insert on public.organizations;
create policy organizations_creator_insert on public.organizations
for insert to authenticated with check (created_by = (select auth.uid()));
drop policy if exists organizations_admin_update on public.organizations;
create policy organizations_admin_update on public.organizations
for update to authenticated using (public.has_organization_role(id,array['owner','org_admin']))
with check (public.has_organization_role(id,array['owner','org_admin']));

drop policy if exists memberships_member_read on public.organization_memberships;
create policy memberships_member_read on public.organization_memberships
for select to authenticated using (
  user_id = (select auth.uid())
  or public.has_organization_role(organization_id,array['owner','org_admin'])
);
drop policy if exists memberships_admin_manage on public.organization_memberships;
create policy memberships_admin_manage on public.organization_memberships
for all to authenticated
using (public.has_organization_role(organization_id,array['owner','org_admin']))
with check (public.has_organization_role(organization_id,array['owner','org_admin']));

drop policy if exists subscription_plans_read_active on public.subscription_plans;
create policy subscription_plans_read_active on public.subscription_plans
for select to authenticated using (is_active = true);

drop policy if exists org_subscriptions_billing_read on public.organization_subscriptions;
create policy org_subscriptions_billing_read on public.organization_subscriptions
for select to authenticated using (
  public.has_organization_role(organization_id,array['owner','org_admin','billing_admin'])
);

drop policy if exists invitations_admin_read on public.organization_invitations;
create policy invitations_admin_read on public.organization_invitations
for select to authenticated using (
  public.has_organization_role(organization_id,array['owner','org_admin'])
);
drop policy if exists invitations_admin_manage on public.organization_invitations;
create policy invitations_admin_manage on public.organization_invitations
for all to authenticated
using (public.has_organization_role(organization_id,array['owner','org_admin']))
with check (public.has_organization_role(organization_id,array['owner','org_admin']));

drop policy if exists usage_admin_read on public.saas_usage_events;
create policy usage_admin_read on public.saas_usage_events
for select to authenticated using (
  public.has_organization_role(organization_id,array['owner','org_admin','billing_admin'])
);
drop policy if exists audit_admin_read on public.saas_audit_events;
create policy audit_admin_read on public.saas_audit_events
for select to authenticated using (
  organization_id is not null
  and public.has_organization_role(organization_id,array['owner','org_admin'])
);

revoke all on public.saas_billing_events from anon, authenticated;
revoke insert, update, delete on public.saas_usage_events from anon, authenticated;
revoke insert, update, delete on public.saas_audit_events from anon, authenticated;
revoke insert, update, delete on public.subscription_plans from anon, authenticated;
revoke insert, update, delete on public.organization_subscriptions from anon, authenticated;

grant select, insert, update on public.organizations to authenticated;
grant select, insert, update, delete on public.organization_memberships to authenticated;
grant select on public.subscription_plans to authenticated;
grant select on public.organization_subscriptions to authenticated;
grant select, insert, update, delete on public.organization_invitations to authenticated;
grant select on public.saas_usage_events to authenticated;
grant select on public.saas_audit_events to authenticated;

insert into public.subscription_plans
  (code,name,audience,billing_interval,amount_minor,currency,seat_limit,entitlements,is_public)
values
  ('individual_free','Free','individual','month',0,'INR',1,
   '{"modules":"sample","labs_per_month":5,"projects":1,"ai_tutor":false,"skill_passport":true}'::jsonb,true),
  ('individual_pro','Individual Pro','individual','month',59900,'INR',1,
   '{"modules":"all_published","labs_per_month":100,"projects":"all","ai_tutor":true,"skill_passport":true}'::jsonb,true),
  ('individual_career','Individual Career','individual','month',119900,'INR',1,
   '{"modules":"all_published","labs_per_month":-1,"projects":"all","ai_tutor":true,"mock_interviews":true,"skill_passport":true}'::jsonb,true),
  ('campus_custom','Campus','campus','year',0,'INR',null,
   '{"workspace":true,"cohorts":true,"instructors":true,"bulk_enrolment":true,"analytics":true,"custom_assessments":true}'::jsonb,false),
  ('enterprise_custom','Enterprise','enterprise','year',0,'INR',null,
   '{"workspace":true,"sso":true,"audit_logs":true,"custom_assessments":true,"api_access":true,"analytics":true}'::jsonb,false),
  ('academy_cohort','Academy Cohort','cohort','cohort',1200000,'INR',1,
   '{"instructor_led":true,"duration_months":3,"projects":"all","assessments":true}'::jsonb,true)
on conflict (code) do nothing;
