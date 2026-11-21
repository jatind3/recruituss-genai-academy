alter table public.curriculum_subtopics
  add column if not exists lesson_content text,
  add column if not exists estimated_minutes integer not null default 30,
  add column if not exists video_url text,
  add column if not exists prerequisites text[] not null default '{}';

create table if not exists public.learning_resources (
  id uuid primary key default gen_random_uuid(),
  subtopic_id uuid not null references public.curriculum_subtopics(id) on delete cascade,
  resource_type text not null check (resource_type in ('video','article','course','documentation','notebook','dataset','repository','download')),
  title text not null,
  provider text,
  url text not null,
  description text,
  is_external boolean not null default true,
  status text not null default 'draft' check (status in ('draft','published','archived')),
  position integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table if not exists public.curriculum_progress (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  subtopic_id uuid not null references public.curriculum_subtopics(id) on delete cascade,
  status text not null default 'in_progress' check (status in ('in_progress','completed')),
  completed_at timestamptz,
  updated_at timestamptz not null default now(),
  unique(user_id, subtopic_id)
);
alter table public.learning_resources enable row level security;
alter table public.curriculum_progress enable row level security;
drop policy if exists learning_resources_admin_all on public.learning_resources;
create policy learning_resources_admin_all on public.learning_resources for all to authenticated using (public.is_academy_admin()) with check (public.is_academy_admin());
drop policy if exists learning_resources_published_read on public.learning_resources;
create policy learning_resources_published_read on public.learning_resources for select to authenticated using (
 status='published' and exists (select 1 from public.curriculum_subtopics s join public.module_lessons ml on ml.id=s.module_lesson_id join public.modules m on m.id=ml.module_id where s.id=learning_resources.subtopic_id and s.content_status='published' and m.published=true)
);
drop policy if exists curriculum_progress_own_select on public.curriculum_progress;
create policy curriculum_progress_own_select on public.curriculum_progress for select to authenticated using (user_id=auth.uid() or public.is_academy_admin());
drop policy if exists curriculum_progress_own_insert on public.curriculum_progress;
create policy curriculum_progress_own_insert on public.curriculum_progress for insert to authenticated with check (user_id=auth.uid());
drop policy if exists curriculum_progress_own_update on public.curriculum_progress;
create policy curriculum_progress_own_update on public.curriculum_progress for update to authenticated using (user_id=auth.uid()) with check (user_id=auth.uid());
create index if not exists learning_resources_subtopic_status_idx on public.learning_resources(subtopic_id,status,position);
create index if not exists curriculum_progress_user_status_idx on public.curriculum_progress(user_id,status);