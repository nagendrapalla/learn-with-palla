# F13. Evaluation Engineering (T5-08)

<p align="center">
  <strong>Archived reference — not used by the live site.</strong>
</p>

<p align="center">
  <img alt="badge" src="https://img.shields.io/badge/status-archived-64748b?style=flat-square" />
  <img alt="badge" src="https://img.shields.io/badge/site-not%20used-dc2626?style=flat-square" />
</p>

---

Foundation course 13 of 17. Tier: Standard. Levels: Beginner to Advanced. Size: 17 modules, 72 lessons, 8 projects and a capstone.
Prerequisites: F03 Levels 1 and 2, basic Python. Recommended: F06, F10. Observability in production is F15.
Program: "Learn AI in 2027" (`../README.md`). Taught once here, for every role. Statistical depth for model
development is Track E (E8); validating analytics results is Track C (C9).

**Goal.** A learner can define success for an AI task, build a trustworthy test set, choose and validate graders,
evaluate components and whole systems, and run evaluation in CI and after release to catch regressions.

**Not taught here.** Production monitoring and tracing (F15), security testing in depth (F14), model-development
experiments (E8).

## 📶 Level 1: Beginner

**Objective.** Evaluate a prompt or small application with a real test set.
**Completion list.** A learner can:
- Explain why benchmarks are not enough
- Write success criteria and choose metrics for a task
- Build a small, honest test set
- Grade with exact, rule-based and rubric checks

### M1. Why evaluate
- Why AI systems need their own kind of testing
- Benchmarks versus your task
- Evaluation as a product activity
- Failure stories: what happens without it
### M2. Success criteria and metrics
- What "good" means for a task
- Metrics by task type: classification, extraction, generation, retrieval
- Quality, safety, cost and speed together
- Thresholds and trade-offs
- Writing a metric down so others can apply it
### M3. Building a test set
- Where cases come from: real traffic, experts, synthetic data
- Coverage: topics, difficulty, edge cases
- Size: how many is enough, by intuition
- Labels and reference answers
- Keeping a held-out set honest
- Versioning a test set
### M4. Graders
- Exact match and normalization
- Rule-based and programmatic checks
- Rubric grading by people
- Choosing a grader for a task
- Grader agreement and disagreement
### M5. Beginner projects (project module)
- Project 1: A 50-case test set and success criteria for one task
- Project 2: Three graders on the same outputs, compared on agreement
- Project 3: An evaluation report with results and next steps

## 📶 Level 2: Intermediate

**Objective.** Evaluate systems with models as judges, and run evaluation continuously.
**Completion list.** A learner can:
- Use model-as-judge with calibration and known biases in mind
- Evaluate retrieval, tool use, structured output and agents
- Apply statistical thinking to evaluation results
- Run offline evaluation, shadow runs and online experiments
- Gate changes in CI on evaluation

### M6. Model-as-judge
- What a judge model can and cannot do
- Writing judge prompts and rubrics
- Known biases: position, length, self-preference
- Calibrating a judge against human labels
- Judge cost and consistency
- When not to use a judge
### M7. Evaluating components
- Retrieval metrics (F06)
- Tool selection and argument accuracy (F07)
- Structured output validity (F03)
- Prompt and model comparisons
- Isolating the failing component
### M8. Evaluating agents
- Task success and partial credit
- Trajectory evaluation
- Cost and time per task
- Handling variance across runs
- Environment-based and sandboxed evaluation
- Multi-agent evaluation (F10)
### M9. Statistical thinking
- Variance in non-deterministic systems
- Repeated runs and confidence
- Comparing two versions: when a difference is real
- Sample size and cost
- Slices and subgroup analysis
- Common mistakes in reading results
### M10. Offline, shadow and online evaluation
- Offline evaluation and its limits
- Shadow runs on live traffic
- A/B tests and interleaving for AI features
- User feedback as a signal
- Linking offline scores to online outcomes
### M11. Evaluation in CI
- Fast and slow suites
- Thresholds and gates
- Flaky evaluations and how to stabilize them
- Cost control for evaluation runs
- Reports a reviewer can read
### M12. Intermediate projects (project module)
- Project 4: A model-as-judge calibrated against human labels, with a bias report
- Project 5: An evaluation suite for a RAG assistant with a CI gate
- Project 6: An agent evaluation with trajectory grading

## 📶 Level 3: Advanced

**Objective.** Run evaluation as a discipline: data, people, safety and claims.
**Completion list.** A learner can:
- Manage evaluation data without leakage
- Run human evaluation and labelling operations
- Design safety and red-team evaluations
- Read benchmark and leaderboard claims critically

### M13. Evaluation data management
- Leakage and contamination
- Test-set aging and refresh
- Synthetic data for evaluation, and its risks
- Versioning, access and provenance
- Evaluating on user data responsibly
### M14. Human evaluation and labelling operations
- Designing annotation guidelines
- Annotator agreement and quality control
- Expert versus crowd labelling
- Cost and throughput
- Disagreement as information
### M15. Safety and red-team evaluation
- Safety test sets and metrics
- Adversarial testing plans
- Measuring refusal and over-refusal
- Bias and fairness evaluation, briefly (F14)
- Reporting safety results
### M16. Benchmark literacy
- How benchmarks are built and saturate
- Contamination and gaming
- Reading a leaderboard
- Building an internal benchmark
### M17. Advanced projects and capstone (project module)
- Project 7: A contamination audit for a test set
- Project 8: A red-team evaluation plan and report
- Capstone: A complete evaluation program for one AI product: criteria, test sets, graders, a CI gate, shadow evaluation, human review and a regression drill
