drop policy if exists "Admins manage learner skill mastery" on public.learner_skill_mastery;
drop policy if exists "Admins insert learner skill mastery" on public.learner_skill_mastery;
drop policy if exists "Admins update learner skill mastery" on public.learner_skill_mastery;
drop policy if exists "Admins delete learner skill mastery" on public.learner_skill_mastery;
create policy "Admins insert learner skill mastery" on public.learner_skill_mastery
for insert to authenticated with check ((select public.is_academy_admin()));
create policy "Admins update learner skill mastery" on public.learner_skill_mastery
for update to authenticated using ((select public.is_academy_admin())) with check ((select public.is_academy_admin()));
create policy "Admins delete learner skill mastery" on public.learner_skill_mastery
for delete to authenticated using ((select public.is_academy_admin()));
