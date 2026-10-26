# RecruitUSS GenAI Academy — Phase 1 starter

A fresh React + TypeScript + Vite foundation with a curriculum-first content model. It does not require an Excel workbook.

## Included
- Responsive Academy dashboard and navigation
- 14-module curriculum master
- 8 technology-track mappings
- 5 end-to-end project plans with milestones and acceptance criteria
- Content schemas for lessons, questions, practice exercises, scenarios, rubrics and submissions
- Assessment rubric and content quality gates
- Curriculum data in `public/curriculum.json`, suitable for future database seeding

## Run locally
Requires Node.js 20+ and npm.

```bash
npm install
npm run dev
```

## Production build

```bash
npm run build
npm run preview
```

## Current scope and limitations
This is a frontend starter and curriculum specification, not a deployed production website. Authentication, persistent learner submissions, Supabase/PostgreSQL integration, admin user management, content CRUD, server-side authorization, automated evaluation execution and deployment are not implemented yet. Do not use it to store private learner data until those controls are implemented and tested.

## Recommended next implementation steps
1. Create Supabase project and schema for profiles, modules, lessons, questions, exercises, scenarios, rubrics, projects, milestones, submissions, progress and audit logs.
2. Add authentication and database row-level security; members can edit only their own submissions, admins can manage curriculum and team access.
3. Move approved curriculum content into database tables; keep JSON as a seed/export format.
4. Add lesson detail, question/practice submission and scenario review flows.
5. Add automated tests, accessibility checks, error states and deployment configuration.

## Data conventions
- Stable IDs: `M01`, `T01`, `P01`, `P01-MS01`.
- Curriculum JSON is the initial content source of truth; Excel import/export can be added optionally.
- Use explicit rubrics and human review where open-ended answers cannot be judged reliably by exact-match tests.
