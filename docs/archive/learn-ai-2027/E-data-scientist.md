# Track E: AI for Data Scientists

<p align="center">
  <strong>Archived reference — not used by the live site.</strong>
</p>

<p align="center">
  <img alt="badge" src="https://img.shields.io/badge/status-archived-64748b?style=flat-square" />
  <img alt="badge" src="https://img.shields.io/badge/site-not%20used-dc2626?style=flat-square" />
</p>

---

Prerequisites: Python (T1-03 Levels 1 and 2), school mathematics, and the Common AI Foundation F01, F02, F03,
F13, F14 and F16 (the rest is recommended). Foundation F01 and F02 give the map and the intuition. This track
adds the mathematics, the training and the model-development depth that the Foundation deliberately leaves out.
Course: a proposed Track 9 course. Tier: Flagship-sized (11 modules plus a capstone), several of whose modules
are realized by existing catalogue courses (T4-01, T4-02, T4-04, T4-05) as stated in each.

This track never repeats Foundation lessons. Where it covers a Foundation topic, it says "additional depth" and
teaches only the implementation and training side. Code: Python with a numerical array library, a classical-ML
library and a deep-learning framework (by kind). Tools are listed by kind.

---

## E1. Mathematics and statistics for AI
Realized by: T4-01 Mathematics for Machine Learning. Builds on: none (the track's base).
- **Objectives.** Use the linear algebra, calculus, probability and statistics that learning algorithms rest on.
- **Lessons.** Vectors, matrices and what matrix multiplication does; norms, distances and projections;
  eigen-ideas and decompositions (what they are used for); derivatives, gradients and the chain rule;
  optimization (gradient descent and its variants, convexity intuition); probability, random variables and
  common distributions; expectation, variance and covariance; Bayes' rule; maximum likelihood; information
  measures (entropy, cross-entropy, KL divergence); estimation, confidence and hypothesis testing; the
  bias-variance trade-off.
- **Concepts and depth.** Each idea is tied to the AI use that needs it (for example cross-entropy as the loss for
  next-token prediction), and equations are worked by hand on small cases, then in code.
- **Exercises.** Derive a gradient by hand and check it numerically; compute a cross-entropy loss for a toy model.
- **Scenario.** Why a model's training loss stalls: a learning-rate and scale problem (fictional, labelled).
- **Tools (by kind).** A numerical array library; a symbolic or plotting tool; a notebook.
- **Project.** Implement gradient descent for linear and logistic regression from scratch and compare with a library.
- **Interview.** Explain cross-entropy; why gradients vanish; bias versus variance; Bayes' rule in an example.
- **Assessment.** Worked problems with explanations and the from-scratch project matching library results.

## E2. Classical machine learning
Realized by: T4-02 Machine Learning. Builds on: E1.
- **Objectives.** Select, train and evaluate classical models on tabular data and know when they beat deep learning.
- **Lessons.** Linear and logistic regression; regularization; decision trees; random forests and gradient
  boosting; support vector machines; nearest neighbours; clustering; dimensionality reduction; probabilistic
  models; time-series models; handling imbalance; strong baselines; when classical ML beats a large model.
- **Concepts and depth.** Baselines first; tree ensembles dominate many tabular problems; evaluation protocol
  matters more than algorithm choice.
- **Exercises.** Beat a baseline honestly on a tabular task; compare three models under the same protocol.
- **Scenario.** A gradient-boosted model replaces an LLM call for a classification task at a fraction of the cost (fictional, labelled).
- **Tools (by kind).** A classical-ML library; a notebook; an experiment tracker.
- **Project.** An end-to-end tabular modelling project with baselines, tuning and a written evaluation.
- **Interview.** Bagging versus boosting; regularization; handling class imbalance; why start with a baseline.
- **Assessment.** The report is marked on protocol correctness, baselines and leakage avoidance.

## E3. Feature engineering and model selection
Realized by: part of T4-02. Builds on: E2.
- **Objectives.** Build features that carry signal, select models and hyperparameters without leaking, and
  decide when features beat scale.
- **Lessons.** Feature types and transformations; encoding categoricals; scaling and missing data; text, time and
  geographic features; interaction and aggregate features; feature stores and consistency between training and
  serving; leakage in all its forms; cross-validation designs (grouped, time-based); hyperparameter search;
  model comparison and statistical care; learned features and embeddings as features.
- **Concepts and depth.** Leakage is the leading cause of results that fail in production; training-serving skew
  is a data-engineering as well as a modelling problem.
- **Exercises.** Find three leaks in a flawed pipeline; build a time-split validation.
- **Scenario.** A model with a near-perfect score fails on launch (fictional, labelled).
- **Tools (by kind).** A feature library; a hyperparameter search tool; an experiment tracker.
- **Project.** A feature pipeline and model-selection study with a leakage audit.
- **Interview.** What data leakage is; how you do time-series validation; training-serving skew.
- **Assessment.** The audit finds seeded leaks and validation matches the deployment setting.

## E4. Deep learning and neural networks
Realized by: T4-04 Deep Neural Networks. Builds on: E1, E2. Additional depth to F01 and F02.
- **Objectives.** Build and train neural networks, and debug training.
- **Lessons.** Neurons, layers and activations; backpropagation worked through; loss functions; optimizers and
  schedules; initialization and normalization; regularization (dropout, weight decay, augmentation);
  convolutional networks; recurrent and sequence models as history; training loops in a framework; debugging
  training (loss curves, gradients, overfitting a small batch); mixed precision and hardware basics; reproducibility.
- **Concepts and depth.** Training is an experiment: small-batch overfit tests and loss-curve reading catch most
  bugs; compute and memory set the limits.
- **Exercises.** Implement backpropagation for a small network; overfit one batch; diagnose three loss curves.
- **Scenario.** Training diverges after a data-pipeline change (fictional, labelled).
- **Tools (by kind).** A deep-learning framework; an accelerator or a hosted notebook; an experiment tracker.
- **Project.** Train an image or tabular network from scratch with a documented debugging log and ablations.
- **Interview.** Explain backpropagation; why normalization helps; how you debug a model that will not learn.
- **Assessment.** The training log shows controlled experiments and the model meets a stated metric.

## E5. NLP and transformer architectures
Realized by: T4-05 NLP. Builds on: E4, F02 (additional depth only).
- **Objectives.** Implement and train transformer models and understand their variants beyond the Foundation's intuition.
- **Lessons.** Tokenizer training (subword algorithms); embeddings and positional encodings (variants);
  implementing multi-head attention and a transformer block; masking and causal language modelling; encoder and
  decoder training objectives; efficient attention variants and long context (what and why); mixture-of-experts
  (idea); scaling behaviour and compute-optimal training (what the evidence says and its limits); classical NLP
  tasks and evaluation (classification, tagging, translation, summarization); multilingual issues; evaluating
  language models (perplexity, task suites, their pitfalls).
- **Concepts and depth.** Everything in F02 is implemented here; the extra depth is in code, training dynamics and variants.
- **Exercises.** Implement attention and verify against a library; train a tiny language model; analyse tokenizer behaviour across languages.
- **Scenario.** A small domain model beats a large general one on a narrow task (fictional, labelled).
- **Tools (by kind).** A deep-learning framework; a tokenizer library; a small text corpus; an experiment tracker.
- **Project.** Train a small transformer language model and report training dynamics and evaluation.
- **Interview.** Walk through multi-head attention in code terms; what perplexity measures and misses; why long context is hard.
- **Assessment.** The implementation matches a reference and the report explains its curves.

## E6. Model training and fine-tuning
Builds on: E4, E5. New role depth.
- **Objectives.** Adapt pretrained models to a task by fine-tuning, and decide when to do it at all.
- **Lessons.** Decide: prompting, retrieval, fine-tuning or training (F03, F06 as the alternatives); dataset
  design for adaptation (quality over quantity, formats, deduplication, contamination); supervised fine-tuning;
  preference-based tuning (the idea and the data it needs); distillation; training infrastructure basics
  (memory, batching, checkpointing, distributed training concepts); hyperparameters and stability;
  evaluating before and after against the non-tuned baseline; catastrophic forgetting; licensing and data rights.
- **Concepts and depth.** Fine-tuning changes behaviour and style well and adds knowledge poorly; the data is the
  product; every tuned model needs an evaluation set and a regression check.
- **Exercises.** Write the decision memo prompt-versus-tune for three tasks; build a clean adaptation dataset and check for contamination.
- **Scenario.** A tuned model gains on the target task and loses general ability (fictional, labelled).
- **Tools (by kind).** A training framework; accelerators or hosted training; a dataset-versioning tool; an evaluation runner.
- **Project.** Fine-tune a small pretrained model for a task, with a dataset report, a before/after evaluation and a regression check.
- **Interview.** When you would fine-tune; how you prevent forgetting; how you build the dataset; what contamination is.
- **Assessment.** The before/after evaluation shows a real gain on the target and bounded loss elsewhere.

## E7. Parameter-efficient fine-tuning
Builds on: E6. Additional depth.
- **Objectives.** Adapt large models cheaply and manage many adapters in practice.
- **Lessons.** Why full fine-tuning is costly; adapter-style methods (low-rank updates, prompt and prefix
  tuning, others) and how they differ; quantization-aware adaptation (idea and trade-offs); choosing rank and
  target layers; merging and serving adapters; many-adapter serving (one base, many tasks); evaluating
  adapters against full tuning; failure modes; maintenance as base models change.
- **Concepts and depth.** The trade-off is trainable parameters versus capacity; adapters are artefacts with
  versions and dependencies on a base model.
- **Exercises.** Compare adapter configurations on a fixed budget; plan the adapter lifecycle when the base model changes.
- **Scenario.** Twenty customer-specific adapters share one base model (fictional, labelled).
- **Tools (by kind).** A parameter-efficient training library; a serving stack that supports adapters; an evaluation runner.
- **Project.** Train and evaluate two adapters on one base model, and document a serving and versioning plan.
- **Interview.** How low-rank adaptation works in plain words; when parameter-efficient methods fall short; how you serve many adapters.
- **Assessment.** A fixed-budget comparison with a documented lifecycle plan.

## E8. Model evaluation and experimentation
Builds on: F13 (adds statistical and experimental depth for model development).
- **Objectives.** Design rigorous experiments for model development, and communicate results with proper uncertainty.
- **Lessons.** Metrics by problem type and their failure modes; calibration; slice and subgroup analysis;
  error analysis workflows; statistical comparison of models (resampling, paired tests, effect sizes); ablations;
  experiment tracking and reproducibility; offline-to-online gaps; A/B and interleaved experiments;
  benchmark contamination and leaderboard pitfalls; evaluating generative models (human, model-based and
  task-based) with their limits; reporting.
- **Concepts and depth.** Single-number comparisons without uncertainty mislead; slices reveal what averages hide;
  tracking makes results trustworthy.
- **Exercises.** Compute confidence intervals for a model difference; run an error analysis and propose three fixes.
- **Scenario.** A model wins on average and loses for a key user group (fictional, labelled).
- **Tools (by kind).** An experiment tracker; a statistics library; a notebook; a labelling tool.
- **Project.** An evaluation report comparing models with uncertainty, slices and error analysis.
- **Interview.** How you compare two models; what calibration is; how you detect a metric that misleads.
- **Assessment.** The report's claims are supported by its uncertainty analysis and slices.

## E9. Generative model development
Builds on: E4, E5. New role depth.
- **Objectives.** Understand and build the main families of generative models beyond the language-model case in E5.
- **Lessons.** Autoencoders and variational autoencoders; generative adversarial networks (idea and training
  difficulty); diffusion models for images and other media (the process and the training objective); latent
  spaces and conditioning; autoregressive models beyond text; reinforcement-style post-training (the idea,
  where it fits); controllable generation; evaluating generated media (distribution metrics and human studies and
  their limits); data, copyright and provenance; compute and cost.
- **Concepts and depth.** Each family trades fidelity, diversity, speed and trainability differently; evaluation
  of generation is unsolved and is taught with its caveats.
- **Exercises.** Train a small autoencoder and explore its latent space; implement a toy diffusion process; compare metrics with a human review.
- **Scenario.** A synthetic-data generator that improves a classifier and amplifies a bias (fictional, labelled).
- **Tools (by kind).** A deep-learning framework; image or tabular datasets; an experiment tracker.
- **Project.** Build a small generative model of one family, with a study of controllability and an evaluation that states its limits.
- **Interview.** Diffusion versus GAN versus autoregressive; why generation is hard to evaluate; what a latent space is.
- **Assessment.** The model works on a small dataset and the evaluation is honest about its limits.

## E10. Model deployment and MLOps
Builds on: F15, F17.13 (adds the model-development side). Overlaps with backend (B10): this module covers model artefacts, not service code.
- **Objectives.** Move a trained model into production and keep it healthy: packaging, serving, monitoring and retraining.
- **Lessons.** Model packaging and registries; reproducible training pipelines; batch versus online serving;
  inference optimization (batching, quantization, compilation, distillation as options); feature serving and
  skew; shadow, canary and A/B release of models; monitoring data and prediction drift and performance;
  triggers and pipelines for retraining; governance records (model cards and lineage); cost per prediction;
  rollback and incident handling.
- **Concepts and depth.** A model in production is a pipeline plus a monitoring loop; drift detection needs
  ground truth that often arrives late, so proxies and delayed labels are planned from the start.
- **Exercises.** Design drift monitors for a model with delayed labels; plan a canary for a model change.
- **Scenario.** A model degrades silently because an upstream feature changed meaning (fictional, labelled).
- **Tools (by kind).** A model registry; a serving framework; a pipeline orchestrator; monitoring.
- **Project.** A train-to-serve pipeline with a registry, a canary, drift monitoring and a retraining trigger.
- **Interview.** How you detect drift; batch versus online inference; how you roll back a model.
- **Assessment.** The pipeline rolls back a bad canary and raises the seeded drift alert.

## E11. Explainability, bias and fairness
Builds on: F14 (adds measurement and mitigation depth).
- **Objectives.** Explain model behaviour, measure bias and apply mitigations, and document limits.
- **Lessons.** Global and local explanation methods and what each can and cannot show; feature attribution and
  its instability; explaining deep and generative models (limits); fairness definitions and the conflicts
  between them; measuring disparity across groups and intersections; sources of bias (data, labels, features,
  deployment); mitigation (pre-processing, in-training, post-processing) and its costs; privacy-aware
  techniques (concepts); model cards and impact assessments; communicating limits to stakeholders; regulation
  as it affects model documentation (see the accuracy register in the README).
- **Concepts and depth.** Fairness definitions cannot all be met at once, so the choice is a documented
  decision with stakeholders; explanations support debugging more reliably than they support trust.
- **Exercises.** Compute group metrics and show two fairness definitions disagreeing; stress-test an explanation method.
- **Scenario.** A credit-scoring model with equal accuracy and unequal error costs across groups (fictional, labelled).
- **Tools (by kind).** An explanation library; a fairness-metrics library; a documentation template.
- **Project.** An audit of a model for bias with explanations, mitigation experiments and a model card.
- **Interview.** Why fairness metrics conflict; limits of feature attribution; how you document a model's limits.
- **Assessment.** The audit measures, mitigates and documents with stated trade-offs.

---

## Track E capstone
**Develop, adapt, evaluate and deploy a model for a real problem.** Choose a problem and decide, with an
evidence-based memo, between prompting, retrieval, classical ML and fine-tuning (E2, E6; F03, F06). Build the
feature and training pipeline without leakage (E3), train or adapt the model including a parameter-efficient
variant (E4 to E7), evaluate with uncertainty, slices and error analysis (E8), audit bias and explain behaviour
(E11), and deploy with a registry, canary, drift monitoring and retraining trigger (E10). Completion: the model
beats the stated baseline on a hidden test set with reported uncertainty, the audit and model card are complete,
and the deployment drill (canary, drift alert, rollback) passes.
