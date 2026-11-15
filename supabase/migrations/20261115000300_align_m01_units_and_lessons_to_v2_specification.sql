create table if not exists public.module_lesson_versions (
  id uuid primary key default gen_random_uuid(),
  module_lesson_id uuid not null references public.module_lessons(id) on delete cascade,
  version_no integer not null check (version_no > 0),
  title text not null,
  summary text not null,
  content text not null,
  changed_by uuid references auth.users(id) on delete set null,
  change_reason text not null,
  created_at timestamptz not null default now(),
  unique(module_lesson_id, version_no)
);
alter table public.module_lesson_versions enable row level security;
create policy module_lesson_versions_admin_only on public.module_lesson_versions
  for all to authenticated
  using (public.is_academy_admin())
  with check (public.is_academy_admin());

insert into public.module_lesson_versions(module_lesson_id,version_no,title,summary,content,changed_by,change_reason)
select ml.id,1,ml.title,ml.summary,ml.content,auth.uid(),'Snapshot before aligning M01 to Comprehensive Product Specification v2'
from public.module_lessons ml
join public.modules m on m.id=ml.module_id
where m.module_code='M01'
on conflict(module_lesson_id,version_no) do nothing;

update public.curriculum_units cu
set title='AI Foundations',
    objective='Define AI and explain its history, symbolic approaches, intelligent agents, AI types, industry applications, decision-making, limitations and the modern GenAI era.',
    expected_capability='Classify common systems as automation, rule-based AI, machine learning or generative AI and justify the choice with accurate examples.',
    content_status='draft',
    updated_at=now()
from public.modules m
where cu.module_id=m.id and m.module_code='M01' and cu.unit_code='M01-U01';

with unit_seed(unit_no,unit_code,title,objective,expected_capability) as (
  values
  (2,'M01-U02','AI vs ML vs DL vs GenAI','Explain the hierarchy and differences between AI, machine learning, deep learning, NLP, computer vision, generative AI and LLMs.','Correctly classify technologies and select the simplest suitable approach for a business scenario.'),
  (3,'M01-U03','Data Foundations','Explain how data, features, labels and examples support model learning.','Profile a dataset and identify data types, quality issues, target definition, sampling risks and leakage.'),
  (4,'M01-U04','Mathematics for Machine Learning','Build practical intuition for linear algebra, statistics, probability and optimization used in ML.','Calculate and interpret basic statistics, probability and vector similarity with clear assumptions.'),
  (5,'M01-U05','Python for AI','Use Python notebooks and core libraries to load, inspect, transform and visualize data.','Produce a reproducible notebook using Python, NumPy, Pandas and visualizations.'),
  (6,'M01-U06','Data Preparation','Prepare leakage-safe data for supervised machine learning.','Build a preprocessing pipeline with missing-value handling, encoding, scaling and correct data splits.'),
  (7,'M01-U07','Machine Learning Algorithms','Choose a suitable ML paradigm and train baseline models.','Train and compare regression, classification and clustering approaches, explaining their fit and limits.'),
  (8,'M01-U08','Model Training and Optimization','Explain training, loss, optimization and generalization.','Interpret training/validation behaviour and investigate overfitting, underfitting and regularization.'),
  (9,'M01-U09','Model Evaluation','Select evaluation metrics appropriate to the task and interpret results.','Use task-appropriate metrics, confusion matrices and error analysis to justify business trade-offs.'),
  (10,'M01-U10','Deep Learning and Neural Networks','Explain neural-network components and train a small network.','Describe layers, activations, forward pass, backpropagation and evaluate a small neural network.'),
  (11,'M01-U11','NLP, Transformers and LLM Foundations','Explain the foundations that enable modern large language models.','Inspect tokenization and explain embeddings, attention, transformer blocks, pretraining and next-token prediction.'),
  (12,'M01-U12','Responsible and Applied AI','Apply responsible-AI practices and integrate M01 knowledge in a small prototype.','Build and evaluate a constrained introductory GenAI assistant with verification, privacy safeguards and documented limitations.')
)
insert into public.curriculum_units(unit_code,module_id,title,objective,expected_capability,position,content_status)
select s.unit_code,m.id,s.title,s.objective,s.expected_capability,s.unit_no,'draft'
from unit_seed s
cross join public.modules m
where m.module_code='M01'
on conflict(unit_code) do nothing;

with lesson_seed(lesson_number,title,summary,content) as (
  values
  (1,'What Is Artificial Intelligence?','Define AI; distinguish automation, rule-based systems and AI; identify capabilities and limitations.','## Draft lesson blueprint

### Objective
Define AI, distinguish automation and AI, and identify system components, capabilities and limitations.

### Scope
AI definition; history overview; narrow/general AI; symbolic and rule-based AI; use cases; limitations; AI lifecycle.

### GenAI integration
Compare a fixed-rule response with an LLM-generated response. Discuss why fluent output is not proof of correctness.

### Practical exercise
Classify five everyday products as rule-based automation, ML or GenAI and justify each classification.

### Evidence
Concept map and classification exercise.'),
  (2,'AI, ML, Deep Learning and Generative AI','Explain the hierarchy and differences between AI, ML, DL, NLP, computer vision, GenAI and LLMs.','## Draft lesson blueprint

### Objective
Explain the AI/ML/DL hierarchy and distinguish task areas from model families.

### Scope
AI as a broad field; ML; deep learning; discriminative vs generative models; NLP; computer vision; foundation models; LLM overview.

### GenAI integration
Trace a user question through an LLM at a high level and contrast prediction/classification with content generation.

### Practical exercise
Classify 12 scenarios by technology and identify where AI is unnecessary.

### Evidence
Technology classification quiz.'),
  (3,'Data Foundations for AI','Explain how data, features, labels and examples support model learning.','## Draft lesson blueprint

### Objective
Explain data types, features, labels, sampling, quality and leakage.

### Scope
Structured, semi-structured and unstructured data; rows/columns; features/labels; numerical/categorical/text/image data; sampling; data quality; leakage; train/validation/test.

### GenAI integration
Inspect a small customer dataset and text corpus; discuss how training data shapes model outputs and bias.

### Practical exercise
Profile schema, data types, missingness, duplicates, class balance and target definition.

### Evidence
Dataset profiling notebook.'),
  (4,'Mathematics for Machine Learning','Build practical intuition for the mathematics used by ML without requiring advanced proofs.','## Draft lesson blueprint

### Objective
Build practical intuition for vectors, matrices, statistics, probability and gradient concepts.

### Scope
Scalars/vectors/matrices; arithmetic; functions; mean/median/mode; variance/standard deviation; probability and distributions; conditional probability; correlation vs causation; derivatives and gradients intuition.

### GenAI integration
Visualize embeddings as vectors and cosine similarity conceptually; do not imply learners must master embedding infrastructure here.

### Practical exercise
Calculate summary statistics, probability examples and vector dot product/cosine similarity by hand or with NumPy.

### Evidence
Math practice worksheet.'),
  (5,'Python and Data Analysis for AI','Use Python notebooks and core libraries to load, inspect, transform and visualize data.','## Draft lesson blueprint

### Objective
Use Python notebooks and core libraries for data exploration.

### Scope
Python syntax; variables; control flow; functions; lists/dicts; NumPy arrays; Pandas DataFrames; plotting; notebooks; reproducibility.

### GenAI integration
Use an LLM as a coding assistant to explain a Pandas error; learner must run, test and verify the suggested fix.

### Practical exercise
Load CSV, inspect dtypes, filter/group data, handle nulls and visualize distributions.

### Evidence
Python data exploration notebook.'),
  (6,'Data Preparation and Feature Engineering','Prepare leakage-safe data for supervised ML.','## Draft lesson blueprint

### Objective
Prepare data with reproducible and leakage-safe transformations.

### Scope
Missing values; duplicates; outliers; categorical encoding; scaling; normalization; feature creation; pipelines; stratified split; leakage; reproducibility.

### GenAI integration
Discuss how poor or biased training data affects GenAI; compare classic tabular preprocessing with text preprocessing at a high level.

### Practical exercise
Build a preprocessing pipeline with imputation, encoding and scaling; split before fitting transformations.

### Evidence
Data preparation notebook.'),
  (7,'Machine Learning Paradigms and Algorithms','Choose a suitable ML paradigm and train baseline models.','## Draft lesson blueprint

### Objective
Choose and train a suitable baseline model for a defined task.

### Scope
Supervised/unsupervised/reinforcement learning; regression/classification; linear/logistic regression; decision tree; random forest; KNN; SVM; Naive Bayes; K-means; baseline selection.

### GenAI integration
Compare discriminative ML predictions with generative outputs; explain why an LLM is not automatically right for tabular prediction.

### Practical exercise
Train a regression model, classifier and K-means model; compare baseline performance.

### Evidence
Three-model practical lab.'),
  (8,'How Models Learn','Explain training, loss, optimization and generalization.','## Draft lesson blueprint

### Objective
Explain parameters, loss, optimization and generalization.

### Scope
Parameters; weights/biases; loss functions; gradient descent; learning rate; epochs; batches; validation; regularization; overfitting/underfitting; bias-variance.

### GenAI integration
Explain conceptually how neural language models adjust parameters during pretraining; distinguish pretraining from prompting and inference.

### Practical exercise
Plot training/validation loss; diagnose overfitting; change model complexity or regularization.

### Evidence
Training dynamics experiment.'),
  (9,'Model Evaluation and Experimentation','Select evaluation metrics appropriate to the problem and interpret results.','## Draft lesson blueprint

### Objective
Select and interpret task-appropriate evaluation metrics.

### Scope
Confusion matrix; accuracy; precision; recall; F1; ROC-AUC; thresholding; class imbalance; MAE/MSE/RMSE/R²; cross-validation; error analysis.

### GenAI integration
Introduce evaluation dimensions for generated answers: correctness, relevance, groundedness and consistency; note text-generation evaluation differs from classification metrics.

### Practical exercise
Evaluate churn classifier and housing regressor; explain false positives/negatives and business trade-offs.

### Evidence
Model evaluation report.'),
  (10,'Deep Learning and Neural Networks','Explain neural-network components and train a small network.','## Draft lesson blueprint

### Objective
Explain neural-network components and evaluate a small network.

### Scope
Neuron; weights/biases; layers; activations; forward pass; loss; backpropagation intuition; optimizers; CNN/RNN concepts; GPU/CPU basics.

### GenAI integration
Show that modern LLMs use deep neural networks; introduce transformer architecture as a later network design, not a synonym for all deep learning.

### Practical exercise
Train a small neural network on a beginner-friendly dataset; compare with a classical ML baseline.

### Evidence
Neural network notebook.'),
  (11,'NLP, Embeddings, Attention and Transformers','Explain the foundations that enable modern LLMs.','## Draft lesson blueprint

### Objective
Explain tokenization, embeddings, attention, transformers, pretraining and inference.

### Scope
Text normalization; tokenization; token IDs; vocabulary; embeddings; positional information; attention intuition; transformer blocks; pretraining; next-token prediction; context window; inference; fine-tuning vs prompting.

### GenAI integration
Run an LLM interaction; inspect tokenization with an approved tokenizer; visualize a simplified attention example; explain next-token generation.

### Practical exercise
Tokenize sample text, inspect token IDs, compare prompts and explain why small prompt changes can alter output.

### Evidence
LLM foundations lab.'),
  (12,'Responsible AI and Introductory GenAI Build','Apply basic responsible-AI practices and integrate module knowledge in a small prototype.','## Draft lesson blueprint

### Objective
Apply responsible-AI practices and build/evaluate a constrained introductory GenAI prototype.

### Scope
Bias/fairness; privacy; explainability; hallucination; grounding; copyright/data provenance; prompt injection awareness; human review; model limitations; AI vs non-AI solution selection.

### GenAI integration
Build a simple study assistant or FAQ explainer using an approved LLM interface/API sandbox; include source checking, refusal boundaries and human verification.

### Practical exercise
Create a mini AI solution proposal, test it with a small evaluation set, document failures and present limitations.

### Evidence
Integrated mini-project and oral walkthrough.')
)
insert into public.module_lessons(module_id,lesson_number,title,summary,content)
select m.id,s.lesson_number,s.title,s.summary,s.content
from lesson_seed s
cross join public.modules m
where m.module_code='M01'
on conflict(module_id,lesson_number) do update
set title=excluded.title,summary=excluded.summary,content=excluded.content,updated_at=now();
