# RecruitUSS GenAI Academy

Career-focused, all-in-one GenAI engineering academy.

## Product documentation

- [Master Product Blueprint](docs/MASTER_PRODUCT_BLUEPRINT.md) — authoritative product, curriculum, data, UX, security and delivery specification.
- [Implementation Gap Register](docs/IMPLEMENTATION_GAP_REGISTER.md) — verified current-state inventory, gaps, priorities and acceptance tests.\n- [Source Reconciliation Register](docs/SOURCE_RECONCILIATION_REGISTER.md) — maps the uploaded DOCX/XLSX sources, M01 requirements and unresolved conflicts.

## Application stack

- Next.js 14, React 18, TypeScript, Tailwind CSS, Framer Motion
- Supabase Auth, PostgreSQL, Row Level Security and Edge Functions
- Vercel deployment with GitHub integration

## Development

```bash
npm install
npm run dev
npm run typecheck
npm run build
```

The academy's database is the source of truth for published curriculum and learner records. Excel workbooks are authoring/import/export artifacts. Reference answers and instructor-only rubrics must remain server-side and protected by database policies.
