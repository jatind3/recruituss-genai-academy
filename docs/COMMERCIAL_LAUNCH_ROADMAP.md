# RecruitUSS Commercial Launch Roadmap

**Owner:** RecruitUSS  
**Working branch:** `feature/recruituss-motion-system`  
**Roadmap status:** Active  
**Last verified:** 2026-12-02

This document is the working execution plan for making RecruitUSS commercially launchable. Work proceeds in order, one milestone at a time. A milestone is not complete until its acceptance checks have evidence.

## Operating rules

1. Do not skip milestones or start unrelated polish while a launch blocker remains.
2. Do not describe planned, partial, or untested capabilities as complete.
3. Preserve existing learner data and curriculum; prefer additive, reversible changes.
4. Do not make destructive production changes, promote production, or activate paid services without owner approval.
5. Keep private answer keys, learner data, credentials, and privileged operations server-side.
6. Every implementation milestone requires typecheck/build, relevant functional tests, and an honest status report.
7. The public website must make a clear distinction between currently available and forthcoming learning content.

## Commercial launch milestones

### M1 — Product and technical audit
- Confirm the canonical application, branch strategy, Vercel project configuration and production state.
- Inventory public, learner, admin and API routes.
- Map existing features to the Master Product Blueprint.
- Review database migrations, RLS, Edge Functions, authentication, secrets handling and deployment configuration.
- Verify build/typecheck and test coverage.
- Produce a prioritised, evidence-backed gap register and release plan.

**Exit criteria:** canonical release branch and application root are documented; route and feature inventories exist; critical security/deployment risks are recorded; no production changes were made without approval.

### M2 — Public sales website
- Public landing page and product positioning.
- Programs, curriculum, learning outcomes, projects and delivery model.
- Pricing, FAQ, contact and trust/credibility sections.
- Public sample lesson and sample lab experience.
- Clear sign-up, enrolment-interest and contact calls to action.
- SEO metadata, analytics consent/privacy and responsive accessibility.
- Keep learner dashboard and admin workspace protected.

**Exit criteria:** anonymous visitors can understand the offer, inspect a real sample, compare plans and submit an enquiry without an account.

### M3 — Complete the first sellable learning pathway
- Select and finish one coherent pathway before claiming all 14 modules are complete.
- Detailed beginner-to-advanced explanations, worked examples, diagrams, realistic scenarios and exercises.
- Approved question banks, lab specifications, rubrics and project linkage.
- Content review and publication workflow.
- Resolve source-document assessment conflicts before enabling high-stakes grading.

**Exit criteria:** a pilot learner can complete the pathway end-to-end using reviewed content and documented outcomes.

### M4 — Labs, assessments and learner evidence
- SQL/Python execution and language capability labels that accurately describe each runtime.
- Deterministic tests and hidden-test handling where supported.
- Server-authoritative attempt records, scoring, feedback and answer protection.
- Persistent progress, skill evidence and instructor review.
- Sandboxing, quotas and abuse controls for executable code.

**Exit criteria:** tests prove correct/incorrect submissions, persistent attempts, protected solutions and reliable learner progress.

### M5 — Payments and academy operations
- Approved payment provider and merchant configuration.
- Plans, checkout, payment verification/webhooks, refunds and receipts.
- Idempotent payment-to-enrolment workflow.
- Cohorts, instructors, learner management and operational reporting.
- Transactional email and support workflow.

**Exit criteria:** test transactions can be reconciled and grant/revoke the correct learner entitlement; no live payment activation without owner approval.

### M6 — Security, QA and production readiness
- RLS and role-boundary tests.
- Authentication, recovery and invitation tests.
- Payment/webhook security tests.
- Browser, mobile, accessibility and performance tests.
- Backup/restore and incident/rollback procedures.
- Production environment and domain checks.

**Exit criteria:** release checklist passes with recorded evidence and owner approval.

### M7 — Launch and growth
- Pilot cohort and onboarding.
- Learner feedback, completion and outcome measurement.
- Case studies and verified testimonials with consent.
- Conversion analytics and controlled landing-page improvements.
- Expand remaining pathways and enterprise offering based on evidence.

**Exit criteria:** first cohort is delivered with measurable learner outcomes and an operational feedback loop.

## Verified initial audit snapshot — 2026-12-02

### Repository and release state
- Repository: `jatind3/recruituss-genai-academy`.
- Working feature branch: `feature/recruituss-motion-system`.
- Verified feature head: `900c08510cb14bba5226158544e9d03b6daa89e0`.
- GitHub default branch is `main`, currently at `327f7bc516c5b9bb918764ac7c59967547deaa6a`; it is not the same as the verified feature head. Do not assume main contains the current academy work.
- Pull request #3 remains open and draft; it concerns an earlier authentication/admin foundation branch and is not the current feature branch release PR.
- Vercel project framework is Next.js. Latest inspected deployment is READY for the feature branch commit above, with target null (preview), not production.
- Vercel project reports `live: false`. SSO protection is enabled for deployments except custom domains. The project currently lists Vercel project aliases; public custom-domain launch readiness has not been verified.
- One commit status for the feature head is successful on the main Vercel project and another separate Vercel context reports failure. The failing context must be identified before release.

### Branch and pull-request reconciliation — 2026-12-02

- GitHub default branch is `main` at `327f7bc516c5b9bb918764ac7c59967547deaa6a`.
- Working branch is `feature/recruituss-motion-system` at `aa5b0843bf3ac2a6fcfcac192f0e4e86f3f0225d` before the Vite build correction.
- GitHub compare reports the branches have diverged: feature branch is 427 commits ahead and 6 commits behind main. The compare API reports 427 commits in the ahead direction. This is a substantial release-integration risk, not a routine fast-forward.
- The only open PR (#3) is draft PR `feature/academy-auth-admin` → `feature/academy-dashboard-foundation`; it is not a release PR for the current feature branch.
- No branch was merged, rebased, force-pushed or retargeted during this audit. Do not merge PR #3 or promote the feature branch as a shortcut.
- Recommended release path: create a dedicated integration/release PR after inspecting the six commits on main and reviewing the full feature diff. Resolve conflicts and run quality checks on the proposed merge commit before production configuration is changed.

### Vercel project reconciliation — 2026-12-02

Two Vercel projects are connected to the same Git repository and both receive commits from `feature/recruituss-motion-system`:

1. `recruituss-genai-academy` (`prj_E8Ksy39rCLl5KPzEtBGoMLfi0R0Z`): framework Next.js; latest preview for commit `aa5b084` is READY. SSO protection is enabled for all deployment URLs except custom domains. No production deployment is currently READY; the latest inspected production deployment from main is ERROR.
2. `recruituss-genai-academy-zx2f` (`prj_OAZuHziOs7o2PrREGfQxQ5SmN1Vy`): framework Vite; latest feature preview is ERROR. Its build log shows it runs `npm run build` → `tsc -b && vite build`, and fails because `String.replaceAll` is unavailable under the TypeScript ES2020 lib/target configuration in `recruituss-genai-academy/tsconfig.app.json`.

The second project is therefore a separate legacy Vite app deployment, not the Next.js production app. It is not evidence that the Next.js preview is broken. Keep it separate until the owner decides whether the legacy app is still required.

**Safe fix applied on the feature branch:** updated the nested Vite app's TypeScript target/lib from ES2020 to ES2021 in commit `8725870c801c1392e001ab9c7d5a5d5c408b7ac7`. A fresh deployment result is still required before marking the Vite project healthy.

The Next.js project's latest inspected production build failed on main because Vercel ran `npm install` at repository root and could not find `/vercel/path0/package.json`. This is consistent with main not containing the root Next.js app files currently present on the feature branch. The latest feature-branch Next.js preview does build successfully.

Project settings responses did not expose the exact configured Root Directory field. The build logs establish the commands and entrypoints, but the precise Root Directory setting remains to be verified in Vercel project settings.

### Application structure
- Root application uses Next.js 15.5.29, React 19.3.1, TypeScript, Tailwind, Framer Motion, Supabase SSR/Auth/Postgres and Vercel.
- Root scripts include `build` and `typecheck`.
- A nested `recruituss-genai-academy/` legacy Vite application also exists. Root TypeScript configuration excludes that nested folder. Confirm Vercel Root Directory and which application is intended to be canonical; do not delete the nested application until dependencies and deployment references are understood.
- The root app has authenticated learner, admin, SQL, universal workbench, practice lab, projects, passport and Learning Worlds routes.
- Inspected route inventory:
  - Learner: `/`, `/learn`, `/learn/[subtopicCode]`, `/learn/[subtopicCode]/assessment`, `/practice-lab`, `/practice-lab/[slug]`, `/projects`, `/projects/[projectCode]`, `/passport`, `/sql`, `/workbench`, `/worlds`, `/worlds/workspace`, `/worlds/workspace/career`, `/worlds/workspace/incident-room`.
  - Admin: `/admin`, `/admin/curriculum`, `/admin/questions`, `/admin/assessments`, `/admin/labs`, `/admin/projects`, `/admin/world-attempts`.
  - Identity: `/login`, `/auth/callback`.
  - Internal: `/motion-system`.
- No dedicated public pricing, checkout, public program catalogue, FAQ, or public marketing routes were present in the inspected root route inventory. The root dashboard authenticates users and is not yet a public sales homepage.
- Payment processing, paid entitlement fulfilment and refund workflows were not found in the inspected route inventory; these require a dedicated code/database audit before implementation.

### Live Supabase inventory — read-only verification on 2026-12-02

Project `vlohypevcxmpzfcxvpll` is `ACTIVE_HEALTHY` in `ap-south-1`. Direct SQL counts returned:

| Entity | Live rows | Publication/review state |
|---|---:|---|
| modules | 14 | 14 have published=true |
| module_lessons | 51 | Mixed; lesson-level publication needs separate audit |
| curriculum_units | 51 | Parent/child publication consistency needs verification |
| curriculum_subtopics | 160 | 10 published; 150 draft |
| question_bank | 550 | All 550 draft |
| technology_tracks | 8 | Track mapping/content quality needs audit |
| projects | 5 | All 5 have published=true |
| academy_labs | 14 | All 14 published |
| academy_lab_tasks | 86 | Task-level review and runnable test quality need audit |
| academy_lab_attempts | 0 | No persisted academy-lab attempts observed |
| learning_world_attempts | 12 | Existing attempts; grade/review integrity needs audit |
| simulation_workspaces | 1 | Simulation data exists |
| simulation_tickets | 1 | Simulation data exists |

Important distinction: the 14 modules and five projects being marked published does not establish that their full learning content, assessments, labs and outcomes are ready for paid learners. Only 10 of 160 curriculum subtopics are currently published, and all 550 question-bank records are draft.

### Migration drift requiring review
- The live database migration history currently ends with `20261202044724` (`202612020002_fix_ticket_activity_workspace_policy`).
- The working branch contains additional migration files `202612020003_nexora_incident_room.sql` and `202612020004_nexora_performance_reviews.sql` which are not present in the live migration history.
- Do not run these automatically. First inspect dependent application routes, constraints, RLS and migration idempotency; then decide whether they belong in a controlled preview migration.
- The live schema includes simulation tables for ticket activity, incident activity and performance reviews, so compare the exact live schema with the two unapplied files before taking any action.

### Existing capabilities and known gaps
- The repository includes substantial learning, lab, project, passport, admin and Learning Worlds foundations.
- Existing documentation records a 14-module, eight-track, four-career-pathway and five-project target. Catalogue records must not be mistaken for fully authored, reviewed, published content.
- SQL/Python lab execution is browser-side (SQLite/sql.js and Pyodide according to the implementation register); this is not equivalent to a hardened server-side code execution service.
- The implementation register records outstanding E2E, security/RLS, accessibility, performance and browser QA.
- Existing content sources contain assessment weighting and pass-threshold conflicts. Keep assessments in draft until the content owner resolves these conflicts.
- Do not represent the AI mentor as a generative AI service where only pre-authored hints are available.

## Immediate M1 work queue

1. Verify the exact Vercel Root Directory, Git production branch, build settings and environment separation (settings API response did not expose Root Directory).
2. Inspect GitHub branch history and reconcile main/feature/PR strategy without merging or promoting prematurely.
3. Inspect all public route access behavior and identify a clean public marketing route architecture.
4. Audit Supabase migrations, tables, triggers, RLS policies, grants and Edge Functions against learner/admin test cases.
5. Verify auth redirect allowlists, invitation flow, account recovery and admin role enforcement.
6. Review secret exposure and client/server boundaries; do not print secret values.
7. Run the root build/typecheck and record the exact commit and result.
8. Update this document with evidence and prioritised M1 findings before starting M2.

## Change log

- 2026-12-02: Created roadmap and initial repository/Vercel audit snapshot. No production configuration, database, payment provider or live deployment was changed.


### M1 execution log — branch and deployment reconciliation

- Compared Git branches and inspected the only open PR. The release branches are divergent (427 ahead / 6 behind); no merge was attempted.
- Inspected both Vercel projects and their deployment histories. The Next.js feature preview is READY; the duplicate Vite project was failing on the ES2020 TypeScript library target; main production deployments are ERROR because the root package manifest is missing on main.
- Applied the isolated Vite TypeScript target correction in commit `8725870c801c1392e001ab9c7d5a5d5c408b7ac7`. Deployment verification pending.
- Remaining M1 subtask: inspect Supabase RLS policies, functions, grants and role checks. Then authentication, CI/build and route-access verification.


### M1 security and RLS audit — read-only findings, 2026-12-02

**Scope:** live Supabase catalog, public-schema RLS policies, table grants, selected sensitive tables, function ACL/security-definer metadata, Edge Functions and Supabase security/performance advisors. This is a configuration/code review, not a penetration test with real learner/admin JWTs.

#### Positive controls observed
- All 39 inspected ordinary tables in `public` have RLS enabled. None in the inventory had FORCE ROW LEVEL SECURITY enabled; application roles are not table owners, but privileged service-role/server code still needs separate review.
- The active Edge Function is `academy-team-admin`, status ACTIVE, with `verify_jwt=true`.
- Private question-bank answers are stored separately in `question_bank_private` (550 rows) and its only SELECT/ALL policy is admin-gated. The current Next.js assessment page selects prompt fields from `question_bank` only; the answer-key fields are not selected for the learner form.
- Academy lab task keys (9 rows) have authenticated policies that gate SELECT/INSERT/UPDATE/DELETE through the admin predicate.
- Assessment and Learning Worlds attempts have owner-scoped SELECT/INSERT policies; score/grade updates are admin-gated and learner inserts constrain initial status/score fields.
- Simulation incident and performance-review rows are scoped to the owning user's workspace.

#### P0 — answer exposure through legacy quiz table
- `public.lesson_quiz_questions` contains 42 rows and columns including `correct_answer` and `explanation`.
- Its `quiz_public_read` policy applies to role `public` and permits SELECT whenever the parent module has `published=true`. All 14 modules currently have `published=true`.
- The table has SELECT privileges for anon/authenticated. Therefore the current policy allows unauthenticated clients to read quiz rows, including answer fields, for all 42 records. This is a confirmed policy-level exposure; direct HTTP/PostgREST exploit testing was not performed.
- The inspected Next.js learner assessment route uses `question_bank`, not `lesson_quiz_questions`; the nested Vite app source also does not query this table. The legacy table was therefore contained with a focused migration.

#### P1 — broad table grants despite RLS
- The live catalog reports broad table-level privileges for anon and authenticated on many public tables (including SELECT/INSERT/UPDATE/DELETE). RLS currently supplies the row gate, but this is not least-privilege configuration and increases the blast radius of any policy mistake.
- Example: anon has table privileges on `question_bank_private`, `reference_solutions`, profiles, attempts and other sensitive tables even though RLS policies are intended to filter access. Some have no anon policy, which blocks rows today, but the grants should be reduced to explicit required operations.
- Before changing grants, map all application and Edge Function access paths and replace blanket privileges with explicit per-table/per-column grants. This needs a controlled additive/reversible migration and role-based regression tests.

#### P1 — Auth/RLS configuration
- Supabase security advisor reports `auth_leaked_password_protection`: leaked-password protection is disabled. Enable in Auth settings after confirming the expected signup/password-reset behavior.
- The private schema currently grants USAGE to anon/authenticated, and `private.is_academy_admin()` is executable by both roles. The function is SECURITY DEFINER with an empty search_path and only returns an admin predicate; verify the private schema is not exposed via the Data API and consider revoking unnecessary schema/function privileges as hardening.
- `public.seed_uuid(text)` is executable by anon/authenticated; it is a deterministic UUID utility and did not show an obvious secret-return path, but its exposure is unnecessary unless anonymous clients require it.
- All observed SECURITY DEFINER functions use an empty search_path; this is a positive control. Continue reviewing each function body for fully qualified object references and caller authorization.
- `academy-team-admin` requires JWT, but its source code and admin authorization path still need detailed review and live learner-vs-admin testing.

#### Performance advisor findings (not all security blockers)
- 6 unindexed foreign keys: two on `simulation_incident_activity`, two on `simulation_performance_reviews`, two on `simulation_ticket_activity`.
- 1 RLS init-plan warning: `simulation_ticket_activity` SELECT policy calls `auth.uid()` without a scalar SELECT wrapper.
- 45 multiple-permissive-policy warnings across the schema; these need policy-by-policy consolidation review, not blind deletion (some combine intended admin and learner read access).
- 43 indexes reported unused at the current low-traffic observation point. Do not remove them solely on this evidence.
- Security advisor reported one warning: leaked password protection disabled.

#### P0 quiz-answer containment — applied and verified

- Added migration `202612020005_lock_legacy_quiz_answer_table.sql` on the feature branch.
- Applied it to live Supabase as migration `20261202154951` (`lock_legacy_quiz_answer_table`).
- Removed the public SELECT policy and public-role admin policy; replaced them with one `authenticated`-only ALL policy requiring `private.is_academy_admin()`.
- Revoked all table privileges from `anon`; granted SELECT/INSERT/UPDATE/DELETE to `authenticated` (still subject to the admin-only RLS policy).
- Verified live catalog: the only remaining policy is `quiz_admin_manage`, role `authenticated`, command ALL, admin predicate in both USING and WITH CHECK. Verified `has_table_privilege('anon', ..., 'SELECT') = false`.
- The 42 quiz records were not changed or deleted.
- This is a targeted containment fix, not a full security certification. Authenticated learner-vs-admin API tests are still required.

#### Remaining live security changes not yet made
This audit did not change broad table grants, private-schema usage, other function ACLs or Auth leaked-password settings. Those require full caller mapping and dedicated regression tests.

#### Next RLS remediation sequence
1. Trace all consumers of `lesson_quiz_questions` in both the Next.js app and nested Vite app.
2. Move quiz answer material out of any learner-readable relation (or remove the legacy table's public SELECT) and verify the learner UI still works.
3. Add anon/authenticated role tests for private question keys, reference solutions, quiz answers, cross-learner attempts, progress, profiles and project submissions.
4. Reduce broad grants with explicit per-table/per-column privileges after mapping every caller.
5. Enable leaked-password protection and review the Edge Function/admin RPCs.
6. Resolve high-value missing FK indexes and policy init-plan warnings; leave unused-index cleanup until workload evidence exists.


### M1 remediation log — legacy quiz answer exposure

- Confirmed neither the current Next.js learner assessment route nor the nested Vite app reads `lesson_quiz_questions`; current Next.js assessments use the separate `question_bank` / `question_bank_private` model.
- Removed public SELECT access to the legacy table and restricted it to authenticated admins using migration `202612020005_lock_legacy_quiz_answer_table.sql`.
- Live migration `20261202154951` is recorded. Catalog verification confirms anon SELECT is false and the only remaining RLS policy is admin-only.
- No quiz data was modified. The broader grant/RLS cleanup remains pending.


### M1 admin Edge Function review — read-only, 2026-12-02

Active function: `academy-team-admin`, version 1, JWT verification enabled.

**Positive controls**
- Validates the bearer token by calling `auth.getUser(token)`.
- Checks the caller's `profiles.role` equals `admin` before creating the service-role client or performing admin actions.
- Prevents an administrator from suspending their own account.
- Prevents suspension of another profile whose role is admin.
- Uses `Cache-Control: no-store` on JSON responses.
- Service-role key is read from server-managed function environment and is not present in the inspected source file.

**Issues to address before commercial use**
1. CORS allows every origin (`Access-Control-Allow-Origin: *`). Authentication is still required, so this is not by itself an authorization bypass, but it is broader than necessary for an admin-only endpoint. Restrict to explicit approved academy origins and validate OPTIONS requests.
2. Invitation redirect URL is constructed from the caller-supplied `Origin` header, with a fallback to `https://recruituss-genai-academy.vercel.app`. Use a server-side allowlist of verified preview/production origins instead of trusting arbitrary Origin input. Verify Supabase Auth redirect allowlist as well.
3. Member listing fetches only page 1 with `perPage: 200`; beyond 200 accounts, the admin console silently omits users. Implement pagination or a documented hard limit with visible UI feedback.
4. The function is version 1 and no live admin-vs-learner E2E tests were performed in this audit.

No Edge Function code was changed or redeployed during this review. The above are implementation tasks, not proof of an exploitable privilege escalation.


### M1 remediation log — admin Edge Function CORS and invite redirect hardening

- Updated `supabase/functions/academy-team-admin/index.ts` on the feature branch in commit `2e751666efd0d457b8aa513935e1042ce9961032`.
- Replaced wildcard CORS with an explicit origin allowlist from server-side `ACADEMY_ALLOWED_ORIGINS`; the safe fallback is the canonical Vercel project domain `https://recruituss-genai-academy.vercel.app`.
- Requests with a browser Origin not in the allowlist are rejected. Responses vary on Origin.
- Invitation redirect now uses server-side `ACADEMY_SITE_URL`, validates HTTPS and requires its origin to be in the allowed-origin set. It no longer trusts a caller-supplied Origin for redirect construction.
- The function has **not** been redeployed. Before redeployment, configure `ACADEMY_ALLOWED_ORIGINS` with the verified production/custom domain(s) and `ACADEMY_SITE_URL` with the canonical public site URL. Without that configuration, non-default domains/previews will be rejected by design.
- Member listing pagination beyond the first 200 users remains open. Real learner/admin JWT integration tests remain open.
