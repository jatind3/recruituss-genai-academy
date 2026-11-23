# RecruitUSS GenAI Academy — Implementation Gap Register

**Baseline:** Master Product Blueprint v1.0  
**Audit date:** 2026-11-15  
**Repository branch:** feature/academy-auth-admin  
**Status:** Audit findings; no production release authorized.

Status meanings:
- **Exists:** verified in repository/database.
- **Partial:** a foundation exists, but acceptance criteria are not met.
- **Missing:** no implementation/data was found in this audit.
- **Verify:** code or policy exists but end-to-end behaviour has not been proven.

## A. Verified baseline

| Capability | Evidence | Status |
|---|---|---|
| 14-module catalogue data | 14 rows in public.modules | Exists |
| 42 lesson records | 42 rows in public.module_lessons | Exists |
| 8 technology tracks | 8 rows in public.technology_tracks | Exists |
| 5 project records | 5 rows in public.projects | Exists |
| M01 Unit 01 content structure | 1 unit, 10 subtopics | Partial |
| Lesson prose | Ten M01-U01 subtopic drafts saved | Partial |
| Exercise records | 3 curriculum_exercises rows | Partial |
| Question bank | 0 question_bank rows | Missing content |
| Learner progress | curriculum_progress table exists, 0 rows | Partial |
| Learning resources | table exists, 0 rows | Missing content |
| Authentication | Supabase SSR login/callback/middleware code exists | Verify E2E |
| Admin/team | admin console and Edge Function exist | Verify E2E |
| Admin curriculum editor | one subtopic editor for current Unit 01 | Partial |
| Student Learning Studio | published-topic catalogue and lesson route | Partial |
| Animated lesson | Framer Motion lesson component exists | Partial |
| Assessment attempt history | no dedicated attempt/result workflow verified | Missing |
| Persistent XP/streak/skill evidence | no authoritative records verified | Missing |
| Project milestones | JSON milestone field exists on projects; relational workflow not verified | Partial |
| Submission review | submissions table and basic RLS exist | Partial |
| Content approval workflow | review-related tables exist; complete approval state machine not verified | Partial |
| Workbook import | import batch exists; full workbook sheet/question ingestion not completed | Partial |

## B. Priority gaps

### P0 — Data integrity and secure foundations
1. Reconcile duplicated/overlapping legacy and current application code. The repository contains a root Next.js application and a nested legacy Vite application. Confirm the Vercel root directory/build target and document which is authoritative.
2. Review every RLS policy for least privilege, duplicate permissive policies and private answer isolation. Existing policies are present, but this audit is not a penetration test.
3. Ensure lesson publication is atomic and consistent: a subtopic must not become visible unless its parent unit/module and required dependencies are published.
4. Ensure learner progress and assessment results are server-authoritative; never trust browser-supplied XP, scores or completion claims.
5. Verify Supabase Auth redirect allowlist and invite flow against preview and production hostnames.
6. Confirm no service-role key or privileged secret exists in client bundles or Git history.

### P1 — Curriculum and content authoring
1. Replace hard-coded module availability/navigation with database-driven module, unit and lesson records.
2. Expand Curriculum Studio to author all modules, units and lesson records—not only the ten M01 Unit 01 subtopics.
3. Add authoring for objectives, prerequisites, worked examples, diagrams/assets, common mistakes, mastery criteria, version and review status.
4. Implement question, exercise/lab, scenario, rubric, project and technology-map editors.
5. Add import validation, duplicate-ID checks, foreign-key checks and discrepancy reporting.
6. Preserve the workbook's 100-row S01 authoring template as a source artifact; do not mistake empty/draft slots for approved questions.

### P1 — Learner experience and assessment
1. Dynamic module → unit → lesson navigation.
2. Topic-specific interactive checkpoints with question data stored in the database.
3. Server-side assessment attempt creation, answer validation, scoring and feedback.
4. Versioned submissions with immutable attempt history and reviewer feedback.
5. Practical labs with starter assets, test cases, hints and evidence submission.
6. Evidence-based mastery criteria per lesson/module and track.

### P2 — Projects and career pathways
1. Normalize project milestones, dependencies, deliverables, tests and evidence.
2. Build learner project workspaces and submission versioning.
3. Link the five projects to curriculum modules, technology tracks and rubrics.
4. Build four career pathways on top of the shared curriculum.
5. Add skill matrix and portfolio evidence.

### P2 — Engagement and platform quality
1. Persist XP, badges, streaks and achievements only after qualifying evidence.
2. Add animation preferences/reduced-motion support and avoid reward loops that incentivize shallow clicking.
3. Implement empty/loading/error/success states for every major route.
4. Add responsive, accessibility, performance and browser QA.
5. Add operational monitoring, deployment/rollback documentation and incident response.

## C. Required database design review before additive migrations

Review existing entities before creating anything new:
- curriculum_units, curriculum_subtopics, module_lessons, modules
- question_bank, question_bank_private, curriculum_exercises
- lesson_quiz_questions, lesson_scenarios, lesson_objectives
- module_assessment_rubrics, reference_solutions
- curriculum_workbook_sheets, curriculum_import_batches, curriculum_content_reviews
- learning_resources, curriculum_progress
- projects, submissions, technology_tracks, profiles, lesson_progress

Likely additions to assess (not yet approved as schema changes):
- curriculum_content_versions / publication history
- content_links (or equivalent normalized link map)
- assessment_attempts and assessment_attempt_answers
- rubric_results / criterion-level feedback
- project_milestones and project_milestone_dependencies
- technology_track_mappings
- submission_versions / reviewer assignments
- learner_skill_evidence and learner_skill_mastery
- achievement_events / XP ledger (append-only, evidence-linked)
- audit events for sensitive admin operations

Do not add duplicate tables if existing structures can be safely extended. Confirm keys, check constraints, indexes, RLS, grants and ownership before any migration.

## D. Acceptance test matrix

| ID | Test | Pass condition |
|---|---|---|
| SEC-01 | Learner reads another learner's progress | Denied |
| SEC-02 | Learner reads private reference answer | Denied |
| SEC-03 | Non-admin edits curriculum | Denied |
| SEC-04 | Browser submits forged XP/score | Server rejects or ignores client claim |
| AUTH-01 | Invite learner, confirm email, sign in | User receives learner role only |
| AUTH-02 | Suspended user signs in/accesses protected route | Access blocked |
| CUR-01 | Admin authors a draft in any module | Draft persists and is not learner-visible |
| CUR-02 | Content passes review and is published | Only approved content becomes visible |
| CUR-03 | Retire published content | New learners cannot access it; historical attempts remain |
| ASMT-01 | Learner submits a valid assessment attempt | Attempt and result persist server-side |
| ASMT-02 | Learner requests answer key | No private answer data in response or browser payload |
| LAB-01 | Lab submission fails a test | Detailed feedback is saved; mastery not awarded |
| PROJ-01 | Learner submits milestone evidence | Versioned submission is visible to its owner and authorized reviewer |
| PROG-01 | Learner completes lesson and signs in again | Progress remains consistent across sessions |
| DEP-01 | Feature branch build/typecheck | Both pass before PR is considered ready |

## E. Immediate next execution sequence

1. Resolve the active app/root-directory ambiguity and verify current branch head.
2. Finish a route/page inventory and requirement-to-route mapping.
3. Inspect full schema, constraints, triggers, RLS, Edge Functions and auth settings.
4. Design additive schema changes only after mapping existing tables.
5. Implement database-driven curriculum and generalized admin authoring.
6. Implement server-authoritative assessments, attempts and mastery.
7. Implement project milestones/submissions and technology mapping.
8. Validate with test matrix before merging or production promotion.

## F. Change-control boundary

Routine feature-branch code changes and non-destructive additive migrations can proceed. Destructive data changes, production promotion, irreversible stack migration or new paid services require owner approval.


## G. M01 v2 authoring requirements discovered in workbook audit

The M01 Comprehensive Product Specification v2 adds a 12-unit/12-lesson M01 structure. Current database has one unit and three module_lesson rows for M01; the ten existing subtopics belong to U01 only. The implementation must add the remaining M01 units/lesson mappings without deleting or overwriting existing U01 content.

M01 additional content assets to map into the database: 18 exercises, 24 starter questions, six lab specifications, five industry case studies, four assessment components and four M01-specific projects. The M01 projects must remain separate from the academy-wide P01–P05 project sequence.

The U01/S01 questionnaire has 100 fully populated draft question records. It is not yet in question_bank. Category totals match 30 conceptual, 15 practical, 25 interview, 20 scenarios and 10 GenAI-focused. Scenario difficulty counts are 5/12/3 in the actual rows but 5/10/5 in the target summary; flag for review before approval. Do not publish imported questions automatically.

The M01 assessment sources conflict: one plan weights knowledge/practical/GenAI/project at 30/30/15/25, while another suggests unit/practical/final/capstone at 20/30/20/30; pass thresholds also differ (80% vs 70%). These must be resolved before graded assessment launch. See docs/SOURCE_RECONCILIATION_REGISTER.md.


## H. Milestone 1 implementation update (2026-11-15)

- Consolidated Master Product Blueprint, Source Reconciliation Register and Implementation Gap Register are committed under docs/.
- Dashboard module catalogue now loads module metadata and publication availability from Supabase; learner completion reads/writes curriculum_progress rather than localStorage-only completion.
- M01 has been expanded additively to 12 curriculum_units and 12 module_lessons from the M01 v2 workbook. The original three M01 lesson records were snapshotted in module_lesson_versions before alignment. The existing M01-U01 ten subtopics were preserved.
- Curriculum Studio now selects among all 14 modules, creates units/subtopics and supports draft → in_review → approved → published. A transactional admin review RPC records approval/change/rejection decisions in curriculum_content_reviews.
- Question Bank Studio route exists at /admin/questions. It stores learner-visible question prompts separately from protected private answer keys, supports authoring/review/publish, and has a draft-only JSON questionnaire importer.
- Added secure admin RPCs for atomic question+private-answer creation, review decisions and idempotent draft import. RPCs are SECURITY DEFINER with fixed empty search_path, admin checks and authenticated-only execute grants; anon execute was verified false.
- Latest preview deployment at audit: READY for commit a54224c4cfdcbc98722ec7c7c353159ceb8d799e. Preview only; no production merge/promotion.

**Still outstanding:** question_bank remains empty until the 100-row U01/S01 JSON import is run through the admin UI; review of all M01 lesson content; detailed U02–U12 subtopic authoring; full question/lab/scenario banks; project learner workspace and submissions; persistent assessment attempts, XP ledger and skill mastery; E2E/RLS/accessibility/performance tests. The import JSON must remain draft-only until reviewed.


## J. Practice lab and universal workbench update (2026-11-23)

- The published lab catalogue now contains 14 module-aligned collections.
- Verified database content after SQL practice seeding: 86 tasks total, including 14 SQL coding tasks (one per module collection), 72 Python-labelled tasks and 9 quiz tasks. Python-labelled count includes task rows whose language defaults to Python; quiz rows are not executable coding challenges.
- Added a LeetCode-style lab workspace: left problem navigator, problem statement/constraints/examples/hints, line-numbered editor, browser execution console, test-scenario panel, keyboard indentation and Ctrl+Enter run shortcut.
- Python lab execution uses Pyodide/WebAssembly; SQL lab execution uses SQLite/sql.js in the browser. The lab runtime includes shared synthetic datasets for employees, tickets, RAG documents/chunks/retrieval, LLM requests, prompt experiments, fine-tuning, multimodal assets, agent runs/tool events, security events and pipeline runs.
- Universal Workbench now retains its in-browser SQLite database between runs, supports reset-code and reset-database separately, caches the Python runtime, and documents PySpark/KQL/YAML as authoring modes until real cloud runtimes are connected.
- SQL exercises cover M01–M14: workforce aggregates, prompt-version comparison, LLM API reliability, retrieval ranking, permission-aware RAG, agent retries, retrieval quality, stale embeddings, fine-tuning comparison, multimodal ingestion, multi-agent performance, pipeline throughput, denied-access auditing and LLM operations.
- Submission attempts remain server-persisted through the existing authenticated RPC. Python/SQL execution is browser-side only; hidden-test judging, secure server-side arbitrary-code execution, automatic code acceptance and rubric-based code grading are not implemented. Do not describe a successful run as a passed hidden test.
- Latest changes are on `feature/recruituss-motion-system`. Vercel preview deployment was queued at the time of this update; build completion and browser QA remain pending.


## K. Learning Worlds — SQL end-to-end vertical slice (2026-11-23)

- The authenticated academy dashboard routes the Learning Worlds navigation item to `/worlds`.
- Four connected experiences are present: Knowledge Universe, Challenge Arena, Digital Twin Laboratory and Job Simulator. The first complete learning path is SQL.
- Knowledge Universe now presents eight linked SQL concepts: tables/grain, data types and NULL, keys, JOIN/cardinality, aggregation, subqueries/CTEs, window functions and query performance. Each concept exposes its prerequisite and practical outcome.
- Challenge Arena includes six SQL missions covering relationships, join-grain debugging, row prediction, revenue aggregation, window ranking and NULL handling. Answer keys and explanations are held in the server action (`src/app/worlds/actions.ts`), not the learner client bundle. Assessment mode withholds immediate answer feedback; independent/mentor modes receive server-returned feedback after submission.
- Digital Twin Laboratory now initializes SQLite/sql.js WebAssembly on first run and creates an isolated synthetic retail database with customers, orders and order_items (8 orders, 9 line items). It supports real SQLite SELECT/CTE/JOIN/GROUP BY queries, result tables, query timing and a separate source-data preview filter. User SQL is restricted to one SELECT/WITH statement and write/DDL/database-control keywords are rejected. This is a browser learning sandbox, not a production database or hardened server-side execution environment.
- Job Simulator includes ticket REV-2041: investigate overstated monthly revenue, write a validation plan, edit a SQL proposal, pass five deterministic static pattern checks, complete four acceptance criteria, choose a stakeholder update and submit an engineering handoff. Static checks do not prove SQL syntax or data correctness.
- The shared experience supports Independent, Mentor and Assessment modes. Mentor mode currently reveals pre-authored hints; it is not yet a connected generative AI mentor. Expert difficulty is recommended/unlocked from existing graded skill-mastery evidence (at least three evidence items and 80% average).
- Learner attempts are persisted in `learning_world_attempts`, displayed in a recent-attempt panel and reviewed in Admin → Learning-world evidence. Official skill mastery is updated only by the existing administrator grading action; learner-side feedback or a successful SQL run does not award mastery.
- TypeScript quality workflow is enabled for `feature/recruituss-motion-system`. Earlier runs exposed and fixed a stale `setPredictedRows` reference. **Verified:** `npm run typecheck` passed on commit `7d01b7a6a1c956fe83a39b42bb16db40e298e858` (GitHub Actions run 45234527417).
- Remaining work: run full E2E browser tests across all four worlds; verify server action/RLS behavior with learner and admin accounts; improve challenge depth and dataset breadth; add actual AI mentor integration only after its guardrails and cost limits are defined; add server-side rubric-based grading and stronger SQL sandbox resource limits; test mobile accessibility and performance; deploy a preview after Vercel's daily deployment limit resets.
