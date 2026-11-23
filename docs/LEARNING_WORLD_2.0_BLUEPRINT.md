# RecruitUSS Learning World 2.0 — Enterprise Work Simulation Blueprint

**Status:** Approved product direction; implementation staged.
**Existing route:** `/worlds`.

## Product promise

**Learn the technology. Experience the job. Prove you can do the work.**

Learning World 2.0 evolves the existing learning experience into a persistent simulated engineering workplace. It must not become a disconnected collection of dashboards or pretend integrations.

## Preserve and connect the current four worlds

| Existing world | Learning World 2.0 responsibility |
|---|---|
| Knowledge Universe | Role skill map, architecture concepts, prerequisites and technical references |
| Challenge Arena | Ticket-linked coding, debugging, prediction and decision challenges |
| Digital Twin Laboratory | Shared synthetic enterprise datasets and safe system experimentation |
| Job Simulator | End-to-end assignments, acceptance criteria, handoffs and workplace evaluation |

The existing SQL vertical slice remains intact and becomes the first role pathway: Junior Data Engineer at Nexora Logistics Technologies.

## Flagship company

Initial fictional enterprise: **Nexora Logistics Technologies**.
- Division: Data & AI
- Initial role: Junior Data Engineer
- Manager persona: Sarah Johnson
- Project: Enterprise Shipment Analytics
- Initial assignment: Resolve a failed shipment ingestion pipeline

Departments: Data Engineering, AI Engineering, Software Engineering, Cloud & DevOps, Quality Assurance, Business Intelligence and Product Management. The simulation must be labelled fictional and must never imply real employment or real production access.

## Unified workplace navigation

1. Company HQ — company profile, organization chart, business objectives and team.
2. My Workspace — role, assigned work, deadlines and personal activity.
3. Jira Board — Backlog, To Do, In Progress, Code Review, QA and Done.
4. Developer Studio — connect the existing universal SQL/Python workbench; add Git and notebooks incrementally.
5. Git Workspace — repository, branches, commits and pull requests; show real integration only after it exists.
6. Production Incident Room — severity, timeline, logs, evidence, diagnosis, recovery and RCA.
7. Data Platform — connected synthetic sources, schemas, lineage and ingestion state.
8. AI Colleagues — contextual manager, architect, senior engineer, QA, DevOps, BA and product personas.
9. Documentation — architecture decisions, runbooks, onboarding and project notes.
10. Performance Review — evidence-based rubric, feedback and sprint review.
11. Work Passport — shareable record of simulated deliverables and assessed competencies.

All areas share one company, project and simulation state. A schema change or incident should affect relevant tickets, data, tests and downstream artifacts rather than being an isolated screen.

## Implementation phases

### Phase 0 — Safe integration foundation
- Inspect the active Next.js app, current `/worlds` route, existing lab/workbench, Supabase tables, RLS and deployment root.
- Reuse existing `projects`, `submissions`, `learning_world_attempts`, learner mastery and lab-attempt structures wherever their semantics fit.
- Confirm active Git branch head and Vercel build target before coding.
- Define simulation state transitions and server-authoritative evidence boundaries.
- No destructive migration, production promotion or paid external service.

### Phase 1 — Workplace MVP
- Company HQ and candidate role assignment.
- Persistent company membership and role/project context.
- Jira-style tickets with status transitions, acceptance criteria, dependencies, comments and submission history.
- Developer Studio entry point into the existing universal workbench.
- Five connected logistics scenarios.
- Manager workflow starts with deterministic, curated responses and requirement clarification. It is not called a live LLM until a real model integration exists.
- Ticket completion depends on server-validated evidence and acceptance criteria.

### Phase 2 — Production engineering workflows
- Incident room with seeded evidence packs and deterministic expected outcomes.
- Enterprise data catalogue: customers, shipments, drivers, orders, payments, settlements, transactions, shipment events, invoices and delivery performance.
- Simulated PostgreSQL, Oracle, Kafka, REST, ADF, ADLS, Databricks, Delta Lake and Power BI states. Label simulations clearly; do not claim live cloud connectivity.
- Legacy project rescue scenarios.
- Git integration and code review only after OAuth/app permissions and repository-level authorization are implemented.
- Persistent event history linking data changes, incidents, tickets and submissions.

### Phase 3 — Career journey and portfolio
- Contextual AI colleague personas with persisted conversation context and safety limits.
- 30/60/90-day role journeys and sprint retrospectives.
- Industry environments: Logistics, Banking/FinTech, Healthcare Technology, Manufacturing/Industrial AI and Enterprise GenAI.
- Work Passport with verifiable artifacts, assessment rubric, timestamps and reviewer status.
- Clearly distinguish simulated work from employment history.

### Phase 4 — Employer ecosystem and premium controls
- Employer-created assignments and candidate assessment reports.
- Subscription entitlement checks on the server.
- Usage budgets, audit events and abuse controls.
- Role-readiness analytics and verified evidence sharing.

## Evaluation contract

Default configurable rubric:
- Technical correctness: 30%
- Problem-solving: 20%
- Code quality: 15%
- Architecture: 15%
- Debugging: 10%
- Communication/documentation: 10%

Deterministic tests decide objective correctness. AI may assist with subjective feedback, but cannot invent test results or independently award mastery. Every score retains the criteria and evidence supporting it. Existing admin grading remains authoritative until a validated assessment workflow replaces it.

## Data and security design rules

Potential entities to assess after schema inventory (not an instruction to create all of them): companies, departments, roles, employees, memberships, simulation projects, sprints, tickets, ticket comments, events, incidents, incident evidence, datasets, dataset versions, source-system events, submissions, test results, reviews, conversations, assessments and work-passport records.

Before adding tables, map existing tables and relationships. Every exposed table requires RLS, explicit grants, ownership checks and role authorization. Never trust browser-supplied user IDs, scores, completion flags, subscription status or test outcomes. Keep answer keys and evaluation logic server-side. Do not expose service-role credentials.

Arbitrary Python, SQL, shell or user code must not execute on the application server. Reuse the existing browser SQL/Python sandbox for its supported learning scope; isolated server execution requires a separately reviewed runtime, quotas, network restrictions and resource limits.

## Initial connected logistics scenarios

1. Shipment ingestion schema evolution — source adds a field; diagnose and safely evolve the pipeline.
2. Duplicate Kafka shipment events — deduplicate idempotently and explain event identity.
3. Failed incremental PostgreSQL load — diagnose watermark/checkpoint behavior and recover safely.
4. Settlement reconciliation mismatch — trace business grain, status rules and ledger totals.
5. Stale Power BI shipment dashboard — trace lineage and identify the upstream freshness failure.

Each scenario includes business context, architecture, seeded datasets/evidence, ticket(s), expected outcomes, acceptance criteria, tests and an evidence-based review rubric.

## Premium boundary

Free access retains foundational learning, introductory SQL/Python practice and limited previews. Premium may unlock full persistent enterprise simulations, advanced incident scenarios, longer projects, contextual AI colleagues, Git workflows, detailed reviews and the full Work Passport. Enforce entitlements server-side.

## Definition of done

Verify authenticated learner/admin flows, row-level access isolation, role authorization, persistence across refresh, invalid state transitions, forged submissions, deterministic tests, evidence traceability, failure/loading/empty states, responsive/accessibility behavior, TypeScript, production build, automated/browser tests and a preview deployment whose commit matches the tested branch head.

## Explicit non-claims

Until implemented and tested, do not claim live Jira/GitHub/Slack/Azure/Oracle/Kafka/Databricks connectivity, autonomous AI colleagues, secure server-side arbitrary-code execution, real employment experience, verified employer credentials or job-placement outcomes.

**First shippable increment:** persistent Nexora company workspace + role context + Jira ticket lifecycle, connected to the existing SQL Learning Worlds and universal workbench.


## Implementation log

### Milestone 1 — Nexora company workspace and starter Jira lifecycle

**Implemented on `feature/recruituss-motion-system`:**
- Added authenticated, per-learner simulation workspace initialization for Nexora Logistics Technologies.
- Added the Junior Data Engineer role, Data & AI department, Sarah Johnson manager persona and Enterprise Shipment Analytics project context.
- Added starter assignment NEX-001 for a shipment-ingestion schema evolution incident.
- Added a six-stage delivery board: Backlog, To Do, In Progress, Code Review, QA and Done.
- Added server-side ownership checks and ordered ticket status transitions.
- Added database trigger enforcement and narrow column grants so learners cannot directly edit ticket content or skip lifecycle stages.
- Added RLS to both new tables; anonymous access is not granted.
- Connected the Learning Worlds landing page to the new Company Workspace route.

**Verification performed:**
- Supabase migrations applied successfully.
- Confirmed both tables have RLS enabled.
- Confirmed anonymous SELECT is denied, authenticated owner-scoped SELECT/INSERT is granted, and DELETE/full-row UPDATE are denied.
- Confirmed ticket status has a narrow update grant and the transition-guard trigger exists.
- Supabase security advisor returned one existing Auth warning: leaked-password protection is disabled. No new finding was attributed to the simulation tables.
- Vercel has not produced a deployment for the implementation commit yet. TypeScript/build and browser QA remain pending; do not treat this milestone as live until a matching preview is READY and tested.

**Next milestone:** assignment comments and evidence attachments, then connect ticket work to the existing SQL/Python universal workbench.
