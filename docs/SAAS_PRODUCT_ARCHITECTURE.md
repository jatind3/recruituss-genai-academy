# RecruitUSS SaaS Product Architecture

**Status:** Foundation implementation in progress  
**Implementation branch:** `feature/recruituss-saas-foundation`  
**Base branch:** `feature/recruituss-motion-system`  
**Last updated:** 2026-12-02

## Product definition

RecruitUSS is a multi-tenant GenAI engineering readiness platform. The academy is the learning product; the SaaS platform provides customer workspaces, identity, access, billing, assessment, usage measurement and operational controls.

### Customer segments

- Individual: self-paced learners and working professionals.
- Campus: colleges, bootcamps and training academies managing cohorts.
- Enterprise: corporate learning, talent development and technical assessment teams.
- Cohort: instructor-led, time-bound academy programmes.

### Learning experience

1. Knowledge Universe — authored lessons, concepts and learning paths.
2. Challenge Arena — structured SQL, Python, GenAI and Azure practice.
3. Digital Twin Laboratory — scenario-based engineering and enterprise simulations.
4. Job Simulator — interview practice, role assessments and project evidence.

These experiences should share a skill graph, progress record and Skill Passport. A lesson, lab or project is not complete merely because it is displayed; completion must be supported by a persisted learner event and a defined evaluation rule.

## Commercial model

Initial individual pricing hypotheses (not active checkout prices):
- Free: ₹0.
- Individual Pro: ₹599/month.
- Individual Career: ₹1,199/month.
- Academy Cohort: ₹12,000 per learner for a three-month instructor-led programme.

Campus and Enterprise use quotation-based annual contracts until seat provisioning, support, service levels and contract workflows are implemented.

## Multi-tenant data model

- `organizations`: tenant identity, type, lifecycle status and settings.
- `organization_memberships`: user-to-tenant relationship and tenant-scoped role.
- `subscription_plans`: public and negotiated plan catalogue with feature entitlements.
- `organization_subscriptions`: subscription state and provider references.
- `organization_invitations`: expiring invitations; only token hashes are stored.
- `saas_usage_events`: billable/limitable feature usage and idempotency keys.
- `saas_billing_events`: provider webhook event idempotency and processing state.
- `saas_audit_events`: organization-scoped administrative evidence.

The foundation migration is additive and intentionally does not rewrite existing learner records. New organization creators are bootstrapped as owners. Tenant tables have RLS enabled. Provider webhook events and billing mutations are reserved for trusted server-side/service-role code.

## Roles

- Platform super admin: platform-wide operations, support and plan administration.
- Organization owner: workspace ownership and full organization administration.
- Organization admin: members, cohorts and learning operations.
- Billing admin: subscription and usage visibility.
- Instructor: assigned cohorts, assignments and learner feedback.
- Evaluator: assessment review and scoring within assigned scope.
- Learner: assigned learning and personal evidence.

Platform super-admin authorization must be independent from user-editable profile fields. Never grant a privileged role from public sign-up metadata.

## Subscription lifecycle

1. Customer chooses a plan or requests a Campus/Enterprise quote.
2. Server creates a checkout session with the selected provider.
3. Provider webhook is signature-verified server-side.
4. Provider event ID is recorded idempotently.
5. Subscription state is reconciled from the verified provider event.
6. Feature entitlements and seat/usage limits are enforced server-side.
7. Cancellation, payment failure, expiry, refund and renewal update entitlements through the same audited lifecycle.

A client-side success redirect must never grant paid access. No live payment provider is configured by this foundation change.

## Lab and assessment execution

The browser-based SQLite/Pyodide workbench is not a secure multi-tenant execution service. Production grading requires:
- isolated ephemeral execution workers/containers;
- CPU, memory, wall-clock, output and concurrency limits;
- no production credentials or unrestricted network access;
- public examples separated from private hidden tests;
- server-authoritative grading and immutable attempt records;
- idempotent submission handling and abuse controls;
- deterministic test suites and evaluator review for subjective responses.

Do not describe SQL.js or browser Pyodide as hardened server-side execution.

## Security invariants

- All tenant-owned data is scoped by organization ID.
- RLS is enabled on every tenant-owned table.
- Membership and role checks are performed server-side and in RLS.
- Billing and webhook tables are not readable or writable by ordinary clients.
- Invitation tokens are random, single-use, expiring and stored as hashes.
- Usage events use idempotency keys to avoid double charging.
- Administrative mutations create audit evidence.
- Organization suspension and subscription expiry are enforced in server-side entitlement checks.
- Existing learner records remain accessible under their current access rules until a separately tested tenant migration is approved.

## Release gates

### Implemented in this foundation branch
- Additive SQL migration defining organization, membership, plan, subscription, invitation, usage, billing-event and audit tables.
- Tenant membership/role helper functions and RLS policies.
- Creator-to-owner bootstrap trigger.
- Seeded proposed individual, cohort, Campus and Enterprise plan catalogue.
- Public pricing/product page with explicit disclosure that displayed prices are proposed and checkout is not active.
- Pricing-page signup links open the registration mode.

### Still required before SaaS pilot
- Apply and test migration in an isolated Supabase environment.
- Organization creation, onboarding, workspace switching and invitations.
- Organization admin, instructor, evaluator and billing dashboards.
- Server-side entitlement resolution and seat enforcement.
- Payment provider integration, webhook verification, receipts, refunds and reconciliation.
- Server-side code execution and hidden-test grading.
- Tenant isolation, role boundary, billing and webhook automated tests.
- Content review/publishing gates and learner progress verification.
- Production observability, backup/restore, incident response and release approval.

## Acceptance criteria

A Campus pilot is ready only when a customer can self-register, create an organization, invite 100 learners, assign a pathway, run assessments, inspect cohort results and renew a subscription without manual database intervention—and automated tests prove that a second organization cannot access any of its records.

An Enterprise pilot additionally requires signed-off security boundaries, audit evidence, agreed service levels and tested integration/identity requirements.
