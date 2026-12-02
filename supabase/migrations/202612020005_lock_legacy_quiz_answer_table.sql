-- Keep legacy quiz answer material out of anonymous and learner-readable API responses.
-- The current Next.js assessment flow uses question_bank + question_bank_private.
-- The nested Vite app does not query lesson_quiz_questions.

drop policy if exists "quiz_public_read" on public.lesson_quiz_questions;
drop policy if exists "quiz_admin_write" on public.lesson_quiz_questions;

create policy "quiz_admin_manage"
on public.lesson_quiz_questions
for all
to authenticated
using ((select private.is_academy_admin()))
with check ((select private.is_academy_admin()));

revoke all on table public.lesson_quiz_questions from anon;
grant select, insert, update, delete on table public.lesson_quiz_questions to authenticated;
