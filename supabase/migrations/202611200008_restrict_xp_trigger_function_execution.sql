-- Trigger functions are callable only by the database trigger owner, never by clients.
revoke all on function private.award_lab_attempt_xp() from public,anon,authenticated;
revoke all on function private.award_project_review_xp() from public,anon,authenticated;
revoke all on function private.award_assessment_xp() from public,anon,authenticated;
revoke all on function private.award_world_attempt_xp() from public,anon,authenticated;
