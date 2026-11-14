# RecruitUSS curriculum workbook import contract

Source workbook: `RecruitUSS_M01_U01_S01_AI_Foundations_Questionnaire.xlsx`

## Import scope

This workbook is the first curriculum-content source for M01 / Unit 01. Import is non-destructive and idempotent: use the stable codes and external IDs as upsert keys. Do not publish content automatically.

## Workbook sheets and mapping

| Worksheet | Destination | Import behavior |
|---|---|---|
| Read Me | Import metadata / audit log | Preserve as source notes; do not treat as lesson content |
| Unit 01 Overview | `units` | Map Unit ID, title, objective, expected learner capability, status |
| Subtopic Master | `subtopics` | Map Subtopic ID, title, learning objective, coverage, expected outcome, content status |
| S01 Lesson Plan | `lessons` (draft authoring record) | Preserve section/content/evidence/status; do not claim a complete lesson exists |
| S01 Questionnaire | `question_bank` | Map Question ID to external_id; preserve category, difficulty, question, expected answer, hints, scenario context, rubric, points and status |
| Exercise Tracker | `exercises` | Map Exercise ID to external_id; preserve task, deliverable, solution, code-tested flag, rubric and status |
| S01 Coverage | Validation report | Compare actual category/difficulty counts with stated allocation |
| Coverage Summary | Validation report | Preserve the per-subtopic allocation targets |
| S01 QA Checklist | Review workflow | Preserve checks, acceptance criteria, owner, status and evidence |

## Source facts observed

- The workbook has 9 worksheets.
- Unit 01 is `M01-U01`, titled **AI Foundations**.
- The Subtopic Master contains 10 subtopics, with codes `M01-U01-S01` through `M01-U01-S10`.
- The S01 Questionnaire contains 100 populated question rows. All 100 have status `Draft`.
- Question categories include Conceptual, Practical exercise, Interview, Real-world scenario and GenAI.
- The Exercise Tracker contains 3 planned exercises.
- Lesson Plan rows are planning instructions and learner evidence, not a fully authored instructional lesson.
- The Read Me explicitly says the workbook is a planning and authoring workbook and that content must be reviewed before publication.

## Validation warning

The S01 Coverage sheet currently allocates Real-world scenarios as Beginner 5 / Intermediate 12 / Advanced 3. The Read Me standard and Coverage Summary target are Beginner 5 / Intermediate 10 / Advanced 5. Total remains 20, but difficulty distribution differs. Import must flag this discrepancy; it must not silently rewrite the workbook or rebalance questions.

## Publication rules

1. Imported curriculum records default to `draft` unless the source has an explicit, approved publish state.
2. The 100 questionnaire items remain draft until reviewed.
3. Practical/code exercises must not be marked code-tested unless test evidence exists.
4. Missing lesson prose must remain visibly incomplete in the learner experience.
5. Keep the source workbook filename and import timestamp in the admin audit record.
6. Re-importing the same workbook must not duplicate modules, units, subtopics, questions or exercises.

## Security rules

- Only an authenticated academy admin/instructor can import or edit curriculum.
- Students can read published curriculum only.
- Student progress and assessment attempts are scoped to the authenticated user.
- Never expose Supabase service-role credentials in browser code.
