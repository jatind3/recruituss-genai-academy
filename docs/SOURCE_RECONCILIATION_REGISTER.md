# RecruitUSS GenAI Academy — Source Reconciliation Register

**Audit date:** 2026-11-15  
**Purpose:** Record how the uploaded product documents and workbooks fit together. This register prevents templates, draft content and conflicting assessment rules from being mistaken for approved requirements.

## 1. Source hierarchy

| Source | Role | Interpretation |
|---|---|---|
| RecruitUSS GenAI Academy — Phase 1 (27-page DOCX) | Academy-level product plan | Baseline for 14 modules, levels, tracks, pathways and five academy-wide projects |
| RecruitUSS GenAI Academy (AutoRecovered) (30-page DOCX) | Expanded platform/website blueprint | Adds detailed master workbook, product architecture, website and implementation planning |
| RecruitUSS_GenAI_Academy_Universal_Module_Blueprint.xlsx | Universal authoring template | Standardizes module/lesson/question/rubric/project mapping across all 14 modules; most rows are empty authoring slots |
| RecruitUSS_M01_Comprehensive_Product_Specification_v2.xlsx | Detailed M01 authoring pack | Current detailed M01 scope: 12 units, 12 lessons, exercises, question starter set, labs, cases, assessments and M01-specific projects |
| RecruitUSS_M01_GenAI_Integrated_Curriculum.xlsx | Earlier M01 authoring pack | Earlier 10-sheet version; retain as history, use Comprehensive Product Specification v2 for the expanded M01 QA and delivery baseline |
| RecruitUSS_M01_U01_S01_AI_Foundations_Questionnaire.xlsx | U01/S01 question authoring pack | 100 draft questions for one actual subtopic, M01-U01-S01 |
| RecruitUSS_M01_Unit01_AI_Foundations_Blueprint.xlsx | Earlier Unit 01 blueprint | Contains coverage targets and a 1,000-slot question bank template; slots are not authored questions |

## 2. Academy-wide confirmed baseline

The two DOCX product plans establish:
- 14 modules across four learning levels.
- Eight technology tracks.
- Four career pathways.
- Five progressive academy-wide projects.
- A full learning, assessment, practical lab, project, career and admin platform.
- Mastery should reflect demonstrated skills and evidence, not passive completion.

The Universal Module Blueprint workbook provides a consistent template, not completed curriculum. Its Module Master has the 14 module names/levels, while its Lesson Planner contains three blank lesson slots per module, Question Bank has three blank slots per module, Assessment Rubric has placeholder criteria, and Project Mapping has five blank project rows. Its Read Me explicitly says it does not automatically populate Supabase or prove content completeness.

## 3. M01 detailed baseline from Comprehensive Product Specification v2

### Module scope
- M01: AI, Machine Learning and Deep Learning Foundations.
- Target learner: beginner; basic computer literacy; no prior AI/ML experience.
- Prerequisite: basic computer use; Python is taught in M01.
- Estimated effort: 60–75 guided hours plus project practice, to be validated with pilot learners.
- M01 teaches foundations and a controlled introduction to LLMs/GenAI. Specialist implementation remains in M02–M14.
- Teaching pattern: concept → visual explanation → worked example → live coding/demo → learner exercise → solution walkthrough → knowledge check → interview questions.
- Completion standard in the workbook: mandatory lessons and labs, at least 80% on final knowledge assessment, integrated project and rubric. The workbook also contains a separate assessment framework with 70% suggested thresholds for unit/final assessments; this is a conflict to resolve before graded assessments launch.

### M01's 12 units and 12 lessons
| Unit | Lesson | Lesson title | Planned minutes |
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

U01's ten subtopics from the separate questionnaire are nested under M01-U01. They do not replace the other eleven M01 units.

### M01 authoring assets
- 18 exercise records in the Exercise Bank.
- 24 starter questions in the M01 Question Bank.
- 6 hands-on lab specifications.
- 5 industry case studies.
- 4 M01 assessment components in the Assessment Plan.
- 4 M01-specific project briefs in the Projects sheet.
- Teaching Content Standard requires 3–6 measurable objectives per subtopic, beginner-first explanation, useful visual, worked examples, code walkthrough where applicable, misconceptions, recap/glossary, prerequisites and next steps.
- Every coding example must be executed and tested; dataset provenance/licensing must be checked.

### M01 assessments and weights
The Assessment Plan lists:
- M01-A01 Knowledge assessment: 30%.
- M01-A02 Practical skills assessment: 30%.
- M01-A03 GenAI foundations assessment: 15%.
- M01-A04 Integrated project: 25%.

The separate Assessment Framework lists unit assessment 20%, M01 practical examination 30%, M01 final examination 20%, and M01 capstone 30%. These are both source-derived proposals; they must not be combined or silently substituted. Confirm the final grading model after a pilot.

### M01-specific projects
The Comprehensive Product Specification v2 lists:
- M01-P01 Customer Churn Prediction.
- M01-P02 House Price Prediction.
- M01-P03 Customer Segmentation.
- M01-P04 GenAI Foundations Assistant.

These are M01-level projects and are distinct from the five academy-wide progressive projects P01–P05. Keep IDs namespaced to avoid collision; do not overwrite the academy-wide project records.

## 4. U01/S01 question bank audit

The current questionnaire workbook contains 100 rows, all marked Draft and all mapped to M01-U01-S01. Required authoring fields are populated for all 100 rows: question ID, subtopic ID, category, difficulty, question/task, expected answer/solution, hints/explanation, rubric, points and status. Scenario context is populated in 70 rows; blanks in non-scenario questions are expected.

### Category distribution
| Category | Count |
|---|---:|
| Conceptual | 30 |
| Practical exercise | 15 |
| Interview | 25 |
| Real-world scenario | 20 |
| GenAI-focused | 10 |
| **Total** | **100** |

### Difficulty distribution
- Conceptual: 10 beginner / 10 intermediate / 10 advanced.
- Practical exercise: 5 / 5 / 5.
- Interview: 8 / 8 / 9.
- GenAI-focused: 3 / 3 / 4.
- Real-world scenario in the S01 Questionnaire: 5 beginner / 12 intermediate / 3 advanced.

**Discrepancy:** S01 Coverage records scenarios as 5 / 12 / 3, but the Read Me/Coverage Summary target is 5 / 10 / 5. Preserve the source values and flag for content-owner review; do not rebalance silently.

The 100 questions are draft authoring content, not approved assessment material. Importing them, if done, must preserve draft status and keep answers/explanations/rubrics in the private answer table.

## 5. Current database mapping issues

Verified current database:
- 14 modules.
- 42 module_lessons (three per module).
- 8 technology_tracks.
- 5 academy-wide projects.
- 1 curriculum_unit (M01-U01).
- 10 curriculum_subtopics (M01-U01-S01 through S10).
- 3 curriculum_exercises.
- 0 question_bank rows.
- 0 learning_resources rows.
- 0 curriculum_progress rows.

The current database structure therefore does not yet represent the full M01 v2 plan of 12 units and 12 lessons. Existing M01 has only three module_lesson rows and one unit. Do not pretend the three seeded lesson rows are the full 12-lesson plan. Extend additively after reviewing uniqueness constraints, references and publication policies. Preserve the existing U01 ten-subtopic mapping and its draft lesson content.

## 6. Decisions required before graded launch

1. Resolve M01 assessment weighting: 30/30/15/25 vs 20/30/20/30.
2. Resolve pass thresholds: 80% in M01 Overview vs 70% in Assessment Framework.
3. Review scenario difficulty distribution: 5/12/3 actual S01 rows vs 5/10/5 target.
4. Confirm how M01-specific projects contribute to or remain separate from the five academy-wide projects.
5. Confirm the full mapping of module lessons to curriculum units before changing seeded lesson records.

Until resolved, preserve both source values, label the conflict, and keep assessments/content in draft.

## 7. Content lifecycle and answer security

The Universal Module Blueprint requires Draft → Technical review → Instructional review → Approved → Published. The database currently supports draft/in_review/approved/published/archived for curriculum subtopics and draft/in_review/approved/published/rejected for questions. Private answers remain in question_bank_private. No learner-facing response should include expected answers, explanations, hints, reference solutions or private rubrics before the assessment policy permits release.
