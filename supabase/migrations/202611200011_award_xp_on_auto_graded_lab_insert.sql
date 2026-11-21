-- Quiz-only practical labs are graded at INSERT time; include all inserts in XP capture.
drop trigger if exists academy_lab_attempt_xp on public.academy_lab_attempts;
create trigger academy_lab_attempt_xp
after insert or update on public.academy_lab_attempts
for each row execute function private.award_lab_attempt_xp();
