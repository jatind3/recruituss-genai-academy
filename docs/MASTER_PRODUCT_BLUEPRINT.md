# RecruitUSS GenAI Academy — Master Product Blueprint

**Status:** Baseline specification v1.0  
**Decision:** All-in-one GenAI academy  
**Source of truth:** Consolidates *RecruitUSS GenAI Academy — Phase 1* (27 pages) and *RecruitUSS GenAI Academy (AutoRecovered)* (30 pages). Where the sources repeat requirements, they are consolidated. Where the AutoRecovered document describes an alternative implementation stack, the existing deployed stack is retained unless a requirement proves it insufficient.

## 1. Product vision and outcomes

RecruitUSS GenAI Academy is an all-in-one, career-focused GenAI engineering academy. It combines structured learning, practical engineering labs, assessments, five progressive industry projects, career pathways, learner progress and academy administration.

The academy measures demonstrated capability—not passive lesson or video completion. Learners should be able to explain, build, test, debug, evaluate and deploy GenAI systems and provide evidence of that work.

### Product outcomes
- Deliver the 14-module curriculum in four progressive levels.
- Teach eight technology tracks in the context of GenAI engineering problems.
- Support four career specializations on top of a shared curriculum.
- Deliver five connected projects that build on one another.
- Assess conceptual understanding, interview communication, practical implementation and production reasoning.
- Maintain content quality, versioning, review and publication controls.
- Protect learner data, submissions and instructor reference solutions.

## 2. Authoritative curriculum

### Level 1 — Foundations
| ID | Module | Prerequisite | Practical outcome |
|---|---|---|---|
| M01 | AI, Machine Learning and Deep Learning Foundations | None | Explain LLM engineering fundamentals and identify when an LLM is not appropriate |
| M02 | LLMs and Prompt Engineering | M01 | Build and evaluate reusable prompts with schema-validated output |
| M03 | Python, APIs and LLM Integration | M01; basic programming helpful | Implement a reliable LLM API endpoint with validated output |

### Level 2 — Application Engineering
| ID | Module | Prerequisite | Practical outcome |
|---|---|---|---|
| M04 | Embeddings, Vector Databases and Search | Earlier foundation | Build a searchable knowledge collection and evaluate retrieval |
| M05 | Retrieval-Augmented Generation (RAG) | M04 | Deliver a permission-aware document Q&A assistant with evidence |
| M06 | Agents and Workflow Orchestration | M03, M05 concepts | Build a bounded tool-using workflow with safe recovery |
| M07 | Evaluation, RAGAS and Observability | M04–M06 | Compare system versions using repeatable evidence |

### Level 3 — Advanced Systems
| ID | Module | Practical outcome |
|---|---|---|
| M08 | Advanced RAG and Knowledge Systems | Improve RAG against a measured baseline |
| M09 | Fine-Tuning and Model Adaptation | Design/evaluate an adaptation experiment or justify why fine-tuning is not appropriate |
| M10 | Multimodal GenAI | Build a validated multimodal workflow |
| M11 | Advanced Agent Systems | Design a recoverable multi-step workflow and justify its complexity |

### Level 4 — Production and Expert Practice
| ID | Module | Practical outcome |
|---|---|---|
| M12 | Production GenAI Architecture | Deploy a service with repeatable builds, health checks and failure strategy |
| M13 | AI Security, Governance and Responsible AI | Produce a threat model and demonstrate tests for key attack paths |
| M14 | GenAI Operations and Cost Optimization | Present an operations report with baseline, target metrics and prioritized improvements |

**Progression rule:** module and course completion is gated by demonstrated skills and assessment evidence, not simply viewing content.

## 3. Technology tracks and career pathways

### Eight technology tracks
1. Frontend engineering — React, TypeScript, HTML/CSS; Next.js optional.
2. Backend engineering — Python, FastAPI, REST, async, Pydantic; Node.js optional.
3. AI/LLM engineering — LLM APIs, prompting, embeddings, LangChain/LangGraph and evaluation.
4. Data engineering — Python, SQL, Spark/PySpark, ADF, Databricks and Kafka; batch and event-driven ingestion.
5. Database and storage — PostgreSQL, pgvector, Redis, object storage.
6. Cloud and DevOps — Azure/AWS/GCP, Docker, CI/CD, identity, secrets and monitoring.
7. Testing and software quality — Git, pytest, API/frontend tests, mocks, regression and load tests.
8. Security and governance — RBAC, least privilege, audit logging, threat modelling and privacy controls.

Tracks must map to actual lessons, exercises, scenarios, assessments and projects—not exist as keyword lists.

### Four career pathways
- Full-Stack GenAI Engineer.
- GenAI Data Engineer.
- GenAI Backend/AI Engineer.
- Production GenAI Engineer.

All learners share the 14-module foundation. Specialization is provided through track-specific exercises, project extensions and proficiency targets, not four disconnected curricula.

## 4. Five progressive end-to-end projects

Each project must have a working deliverable, test suite, evaluation evidence, architecture explanation, milestones and acceptance criteria.

### P01 — Enterprise Document Q&A Assistant
**Goal:** employees ask questions about internal documents and receive evidence-backed answers.  
**Build:** upload/parse documents; chunking, metadata, embeddings and vector retrieval; FastAPI service; React/TypeScript interface; source references; explicit handling of unsupported questions.  
**Acceptance:** citations resolve; unsupported questions are handled; retrieval has a repeatable evaluation set; unauthorized documents are not exposed.  
**Milestones:** ingestion → retrieval → answer generation → UI → evaluation/demo.

### P02 — Intelligent Customer Support Assistant
**Goal:** classify tickets, retrieve policy and prepare consistent responses.  
**Build:** ticket/customer ingestion; intent and priority classification; policy retrieval reusing P01 knowledge layer; structured responses and escalation; review dashboard.  
**Acceptance:** classification measured against labelled examples; escalation rules testable; customer data access-controlled; consequential actions receive appropriate human review.  
**Milestones:** ticket ingestion → classification → retrieval → dashboard → quality/escalation testing.

### P03 — Tool-Using AI Agent
**Goal:** automate a bounded multi-step workflow such as ticket investigation and proposed action.  
**Build:** stateful workflow; controlled tools and validated arguments; persisted state and audit events; retries, timeouts, duplicate-action protection and recovery; human approval before sensitive/irreversible actions.  
**Acceptance:** server-side tool permissions; retries do not duplicate side effects; failed steps recover; approval and audit history available.  
**Milestones:** tool contracts → workflow state → recovery logic → approval UI → adversarial/failure testing.

### P04 — GenAI Evaluation and Quality Platform
**Goal:** provide measurable evidence of whether an AI application improves or regresses.  
**Build:** versioned evaluation datasets/runs; retrieval quality, relevance, faithfulness and citation checks; traces, latency, token usage, cost and errors; comparison dashboard.  
**Acceptance:** reproducible runs; same test set for comparisons; documented metric definitions; visible/actionable regressions.  
**Milestones:** dataset → baseline metrics → instrumentation → comparison dashboard → regression gates.

### P05 — Production-Ready Enterprise GenAI Platform
**Goal:** combine P01–P04 into a secure deployable enterprise application.  
**Build:** integrate earlier projects; authentication, RBAC, tenant isolation and audit logging; incremental ingestion, document versioning and deletion propagation; frontend/backend CI/CD; monitoring, cost controls, alerts and rollback.  
**Acceptance:** automated tests pass; access restrictions verified; ingestion recoverable; evaluation thresholds documented; latency/error/cost measured; deployment and rollback documented.  
**Milestones:** architecture/threat model → integrated application → data lifecycle → deployment pipeline → load/security testing → operational handover.

### Project rubric (100 points)
| Criterion | Weight |
|---|---:|
| Functional correctness and requirements | 25 |
| Architecture and engineering decisions | 15 |
| Testing and evaluation evidence | 15 |
| Data quality and reliability | 15 |
| Security and privacy | 10 |
| Observability, latency and cost awareness | 10 |
| Documentation and demonstration | 10 |

Depth can vary by project while preserving the overall scoring framework.

## 5. Content model and authoring standard

Use normalized linked records with stable IDs. Excel is an authoring/import/export format; the application database is the source of truth.

### Required authoring entities
- Curriculum master: module objectives, prerequisites, level and mastery criteria.
- Technology track map: track, technology, proficiency target and links to content/project.
- Lesson bank: sequence, title, objectives, prerequisites, concepts, diagrams, worked examples, assets, mistakes, related exercises/questions/scenarios, duration, mastery criteria, version and review status.
- Question bank: stable ID, placement, type, difficulty, prompt/context, expected format, reference solution ID, rubric, follow-ups, tags, duration and review status.
- Practice lab bank: type, business problem, starter assets, requirements, constraints, expected artifact, test cases, rubric, hints, solution, difficulty, duration and optional project.
- Scenario bank: incident type, business context, architecture, evidence, constraints, task, response template, acceptance criteria, rubric and reference solution.
- Assessments/rubrics: criteria, weights, score levels, evidence, pass threshold, review method and feedback.
- Project master and milestones: requirements, dependencies, deliverables, tests, evidence and completion criteria.
- Content link map: relationships between modules, lessons, questions, labs, scenarios, projects and tracks.
- Reference solutions: protected instructor material, never exposed to learner clients.
- Review/QA: owner, status, validation findings and revision history.
- Learner submissions: learner, content reference, attempt, response/artifact, automated test results, rubric score, feedback, reviewer, status and revision.

### Stable ID convention
Examples: M05, L-M05-001, Q-M05-001, LAB-M05-001, SC-M05-001, P05-MS-001. Relationships use IDs, never title matching.

### Controlled lifecycle
Draft → In Review → Approved → Published; Retired/Archived for withdrawn content. Content version, timestamps and review state are tracked.

### Question standard
Every module includes conceptual understanding, interview-style explanation, practical implementation and trade-off/limitation reasoning. Questions test reasoning, not memorization.

### Scenario standard
Every serious production scenario includes evidence (logs, metrics, traces, sample records or screenshots), constraints, learner task, scoring criteria and a reference solution. Learners diagnose from evidence rather than guess.

### Assessment standard
Open-ended answers are not exact-match only. Use explicit rubrics, deterministic checks where possible and human review for high-stakes or ambiguous work. AI-assisted scoring is advisory, not infallible.

## 6. Website information architecture

### Public and identity
- Landing / Academy overview.
- Sign in, registration and authentication callback.
- Learner profile and settings.
- Password recovery and session handling.

### Learner workspace
- Personalized dashboard / learning command center.
- Learning paths and level overview.
- Module catalogue and module detail.
- Unit/lesson catalogue and animated lesson workspace.
- Practice lab catalogue and lab workspace.
- Question bank practice (conceptual/interview/technical).
- Scenario simulation and incident investigation.
- Assessments and results.
- Project catalogue, project workspace, milestones and submissions.
- Skill matrix, technology-track progress and career pathway.
- Achievements, portfolio evidence and learning history.

### Admin workspace
- Admin overview and learner management.
- Curriculum Studio: modules, units, lessons, objectives, prerequisites and sequencing.
- Question, lab and scenario banks.
- Assessment and rubric management.
- Project and milestone authoring.
- Technology-track mapping.
- Content review queue, version history, approval and publishing.
- Import/export and validation reports.
- Audit history and platform configuration.

## 7. Roles, permissions and data protection

### Roles
- Learner: access published content; create/read own progress, attempts and submissions; view own feedback and portfolio.
- Admin/content manager: author, edit, review, publish and manage learners according to granted role.
- Reviewer/instructor (future scoped role): review assigned submissions and content without unrestricted platform administration.

### Security rules
- Enforce authorization in database/backend, not only by hiding UI controls.
- Keep reference answers and private rubrics separate from learner-visible question content.
- Learners cannot read another learner's private progress/submissions.
- Admin access is role-checked server-side and backed by RLS.
- Use least privilege, secure secrets, audit logs, input validation and tenant boundaries where applicable.
- Do not expose service-role credentials in browser code or repository.

## 8. Learning experience and engagement

The experience should be animated and interactive, but animation must support learning rather than distract.

Each lesson should combine:
1. Learning objective and prerequisite context.
2. Concept explanation with visual/animated model where useful.
3. Worked example with reasoning.
4. Real business/engineering scenario.
5. Interactive decision checkpoint.
6. Practical lab or linked exercise.
7. Knowledge check and reflective explanation.
8. Mastery criteria and next-step feedback.

Gamification (XP, streaks, badges, levels and leaderboards) must be tied to meaningful evidence: correct reasoning, validated lab tests, rubric outcomes and project milestones. Client-only or ephemeral XP is not an authoritative record.

Practical labs should support both integrated interactive experiences and external tools/notebooks where appropriate. Arbitrary user code must not execute on the main application server; use a sandboxed execution environment when code execution is introduced.

## 9. Data and GenAI application architecture

The academy itself uses the existing application stack:
- Frontend: Next.js 14, React 18, TypeScript, Tailwind CSS, Framer Motion, Lucide.
- Backend/data: Supabase Auth, PostgreSQL, RLS and Edge Functions.
- Hosting/deployment: Vercel with GitHub integration.
- Existing Supabase project: recruituss-genai-academy (vlohypevcxmpzfcxvpll, ap-south-1).
- Existing repository: jatind3/recruituss-genai-academy.

The source documents mention React/TypeScript/Vite and Netlify in the AutoRecovered blueprint's proposed implementation description. This conflicts with the already implemented Next.js/Vercel project. Decision: preserve Next.js/Vercel unless a concrete product requirement justifies a migration; do not migrate solely to match a stale stack reference.

### Data-engineering learning pattern
Source systems → ingestion/data quality → knowledge preparation → retrieval/generation → application/operations. Include document updates without full reprocessing, stale embeddings, duplicate chunks, deletion propagation, permission changes, failed ingestion/quarantine and data freshness.

## 10. Existing system baseline (verified 2026-11-15)

### Repository and delivery
- Repository: jatind3/recruituss-genai-academy.
- Working branch: feature/academy-auth-admin.
- Draft PR #3 remains open and unmerged; base is feature/academy-dashboard-foundation.
- Latest verified branch head at audit: 99377d41e11e860924c971c0cf0d775ef6acc71f.
- Latest observed Vercel preview deployment for that head: READY, preview environment. This is not production approval.
- Vercel Project CI screen is a separate beta setup surface; its failed filter does not by itself prove Git-based preview deployment failure.

### Verified database inventory
| Entity | Existing rows |
|---|---:|
| modules | 14 |
| module_lessons | 42 |
| technology_tracks | 8 |
| projects | 5 |
| curriculum_units | 1 |
| curriculum_subtopics | 10 |
| curriculum_exercises | 3 |
| question_bank | 0 |
| learning_resources | 0 |
| curriculum_progress | 0 |

Existing schema also includes profiles, lessons, lesson_progress, submissions, lesson objectives/exercises/quiz questions/scenarios, module assessment rubrics, reference solutions, curriculum workbook sheets/import batches/reviews, private question answers, learning resources and curriculum progress.

### Current implementation gaps verified in repository/database
- Dashboard catalogue is partly hard-coded and marks M02–M14 unavailable.
- Curriculum Studio currently queries and edits curriculum subtopics, but its interface labels the list as M01 Unit 01 and does not provide full 14-module/unit authoring.
- Student Learning Studio lists only published subtopics.
- Lesson experience has motion and a decision checkpoint, but current implementation shows one generic challenge pattern; topic-specific question configuration and persisted assessment attempts are not yet verified.
- Lesson progress is a completion record; persistent mastery, assessment attempts, earned XP, streaks and skill evidence are not yet implemented/verified.
- Three draft exercises exist; no question-bank rows or published resources exist.
- Five project records and eight track records exist; their milestone/submission/evaluation workflows need verification.
- The 10 M01 Unit 01 lessons were authored into the subtopic content field, but are drafts and need review and linkage to assessments/labs/scenarios.
- Workbook import batch exists; full normalized workbook import and question authoring remain outstanding.

## 11. Acceptance criteria and quality gates

### Curriculum/content gates
- All 14 modules have objectives, prerequisites and measurable mastery criteria.
- Every lesson links to relevant questions, labs and scenarios.
- Every module includes conceptual, interview, practical and reasoning assessment.
- Advanced modules build on earlier concepts.
- Every production scenario has evidence, constraints, task, scoring and reference solution.
- Every project has milestones, deliverables, tests and acceptance criteria.
- Technology tracks link to actual content and exercises.
- IDs are unique and all references resolve.
- Rubric totals, controlled values, required fields and duplicate records validate.
- Content version and review status are tracked; only approved content can publish.

### Product/engineering gates
- All critical routes have loading, empty, error and success states.
- Authentication and authorization tested for learner/admin/reviewer.
- RLS tested for cross-user access and private answer leakage.
- Progress, attempts, submissions and feedback persist across sessions.
- Admin authoring supports draft, review, approval, publish and retirement.
- Mobile and desktop responsive behavior verified.
- Automated build, typecheck and tests pass.
- Deployment and rollback documented.
- Performance, error rates, latency and cost monitored for production services.

## 12. Delivery roadmap

### Phase A — Blueprint and audit
- Establish this document as the baseline.
- Inventory current routes, tables, RLS, functions, migrations, branches and deployment.
- Map every requirement to existing implementation, gap, owner and acceptance test.

### Phase B — Architecture and data alignment
- Finalize normalized content relationships.
- Add missing project milestones, technology mapping, assessment attempts, rubric results, versioned submissions and review workflow only after schema inspection.
- Preserve learner/private data boundaries and avoid destructive migrations.

### Phase C — Core academy implementation
- Dynamic curriculum navigation from database, not hard-coded arrays.
- Full admin authoring across modules, units, lessons, questions, labs, scenarios, assessments, projects and tracks.
- Learner lesson experience, assessment runner, labs, project workspace and submission/review flows.
- Persistent skill mastery and evidence-backed engagement.

### Phase D — Content production
- Import and validate the existing authoring workbook.
- Complete lesson/question/lab/scenario content module by module.
- Curate current external references and practical datasets.
- Keep content in draft/in-review until quality gates pass.

### Phase E — Validation and launch
- End-to-end learner/admin tests, RLS/security checks, responsive QA and performance tests.
- Verify Supabase auth redirect configuration, secret handling and operational settings.
- Merge and promote only after explicit production-release approval.

## 13. Decisions and change control

- This is the authoritative product baseline unless the owner explicitly revises it.
- Preserve the existing 14 modules, eight technology tracks, four career pathways and five projects.
- Preserve the current Next.js/Vercel/Supabase stack unless a documented technical case supports a migration.
- Do not delete or overwrite existing learner, curriculum or project data.
- Routine reversible code changes and non-destructive additive migrations may proceed on the feature branch.
- Ask the owner before destructive data changes, paid service commitments, irreversible architecture decisions or production release.
- Mark requirements as Confirmed (explicitly present in source), Implementation decision (chosen to make requirements executable) or Proposed enhancement (not promised by source). Do not silently convert proposals into confirmed requirements.


## Appendix A — M01 detailed authoring baseline

The academy-level 14-module plan is supplemented by the uploaded M01 Comprehensive Product Specification v2. M01 has **12 units and 12 sequenced lessons**, not just the ten subtopics already created for U01. The ten existing U01 subtopics remain nested under M01-U01.

| Unit | Lesson | Title | Minutes |
|---|---|---|---:|
| M01-U01 | M01-L01 | What Is Artificial Intelligence? | 45 |
| M01-U02 | M01-L02 | AI, ML, Deep Learning and Generative AI | 50 |
| M01-U03 | M01-L03 | Data Foundations for AI | 60 |
| M01-U04 | M01-L04 | Mathematics for Machine Learning | 75 |
| M01-U05 | M01-L05 | Python and Data Analysis for AI | 90 |
| M01-U06 | M01-L06 | Data Preparation and Feature Engineering | 90 |
| M01-U07 | M01-L07 | Machine Learning Paradigms and Algorithms | 100 |
| M01-U08 | M01-L08 | How Models Learn | 70 |
| M01-U09 | M01-L09 | Model Evaluation and Experimentation | 80 |
| M01-U10 | M01-L10 | Deep Learning and Neural Networks | 100 |
| M01-U11 | M01-L11 | NLP, Embeddings, Attention and Transformers | 100 |
| M01-U12 | M01-L12 | Responsible AI and Introductory GenAI Build | 120 |

M01 is estimated at 60–75 guided hours plus project practice, subject to pilot validation. Its teaching pattern is concept → visual explanation → worked example → live coding/demo → learner exercise → solution walkthrough → knowledge check → interview questions. Each subtopic needs 3–6 measurable outcomes, a technically correct visual where useful, worked examples, code walkthrough and tested outputs where applicable, misconceptions, recap/glossary, prerequisites and next steps.

M01-specific assets include 18 exercises, 24 starter questions, six hands-on lab specifications, five industry case studies, four M01 assessment components and four M01-specific projects. These M01 projects (M01-P01 through M01-P04) are distinct from the five academy-wide progressive projects (P01–P05); retain the namespace distinction.

**M01 source conflicts to preserve until owner review:** the M01 Assessment Plan weights A01/A02/A03/A04 as 30/30/15/25, while the Assessment Framework proposes unit/practical/final/capstone weights of 20/30/20/30. The M01 Overview suggests an 80% final knowledge threshold, while the Assessment Framework suggests 70% for unit/final assessments. The S01 scenario difficulty rows total 5/12/3 while its coverage target says 5/10/5. Do not silently reconcile these differences. See docs/SOURCE_RECONCILIATION_REGISTER.md.


## 14. Learning Worlds — approved connected learning experience

**Decision:** The academy includes four connected learning worlds rather than four separate courses. They share one curriculum graph, one progression model and one evidence-based mastery engine. The first end-to-end demonstration is the SQL Engineer journey; the same experience model can later be extended to Python, Azure, Databricks and GenAI.

### 14.1 Knowledge Universe
An interactive concept map that makes prerequisites, relationships and learning order visible. Learners explore concept definitions, dependencies, practical outcomes and the next concept in a path. The initial SQL path includes table grain, data types/NULL, keys, joins/cardinality, aggregation, subqueries/CTEs, window functions and query performance.

### 14.2 Challenge Arena
A mission-based environment for prediction, debugging, data reasoning and coding challenges. Challenges support Independent, Mentor and Assessment modes plus adaptive difficulty. Assessment answer keys and scoring logic must remain server-side; assessment mode must not reveal correctness or explanations before review.

### 14.3 Digital Twin Laboratory
A safe simulated system where learners inspect data, run experiments, observe outputs and reason about system behavior. The initial SQL twin uses synthetic retail customers, orders and order-line data. The browser SQLite runtime is for learning only; it is not connected to production data and is not a hardened execution environment.

### 14.4 Job Simulator
A realistic engineering work queue with company context, ticket acceptance criteria, investigation notes, SQL/code evidence, stakeholder communication and a final handoff. The first SQL mission is ticket REV-2041, investigating overstated monthly revenue and reconciling to finance rules.

### 14.5 Shared mastery and evidence
- Every meaningful activity can produce a learner evidence record associated with a world and activity code.
- Evidence is stored in `learning_world_attempts`; administrators review and grade submissions.
- Official skill mastery is derived from trusted graded evidence in `learner_skill_mastery`, not from lesson views, local correctness state or a successful sandbox run.
- Adaptive difficulty can recommend Expert only after sufficient graded evidence. The initial threshold is at least three evidence items and 80% average mastery.
- The Skill Passport surfaces demonstrated capability and evidence across the connected worlds.
- Mentor mode initially uses curated hints. A generative AI mentor is a later integration and must have clear boundaries, cost controls and no ability to reveal assessment answer keys.

**Implementation status (2026-11-23):** SQL vertical slice exists across all four worlds, with server-side challenge answer keys, a SQLite WebAssembly Digital Twin, a ticket-based Job Simulator, persisted attempts and administrator grading. Full E2E/security/accessibility testing and production deployment remain outstanding.
