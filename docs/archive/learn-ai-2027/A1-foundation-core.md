# Common AI Foundation, part 1: subjects F01 to F09

<p align="center">
  <strong>Archived reference — not used by the live site.</strong>
</p>

<p align="center">
  <img alt="badge" src="https://img.shields.io/badge/status-archived-64748b?style=flat-square" />
  <img alt="badge" src="https://img.shields.io/badge/site-not%20used-dc2626?style=flat-square" />
</p>

---

Mandatory for all four roles. Every subject below is taught here once and referred to by its ID everywhere
else. "Realized by" names the catalogue course that will carry it (see MAPPING.md). Tools are listed by kind, so
that no vendor is required.

---

## F01. AI, ML, Deep Learning, Generative AI and LLM fundamentals
Realized by: T5-01 Generative AI and LLM Fundamentals. Outline: [F01](courses/F01-genai-llm-fundamentals.md). Builds on: nothing.

**Learning objectives**
- Place AI, machine learning, deep learning, generative AI and LLMs in one map, and say what each can and cannot do.
- Explain learning from data (supervised, unsupervised, self-supervised, reinforcement) in plain words.
- Describe what a foundation model is and how it is made available (hosted, open-weight, on-device).
- Judge whether a problem needs a model at all, or a rule, a query or a person.

**Lessons**
1. The map: AI, ML, deep learning, generative AI, LLMs and how they nest
2. Learning from data: the four settings and what "training" means
3. Prediction versus generation: two different jobs
4. Foundation models: pretraining, adaptation and why one model serves many tasks
5. How models are delivered: hosted API, open-weight, on-device, and what each means for control and cost
6. What generative models are good at, where they fail, and why confident wrong answers happen
7. When not to use a model: rules, search, SQL and people
8. The vocabulary of the field: a glossary every later subject assumes

**Essential concepts and depth.** Parameters, weights, training versus inference, data versus model, generalization
and overfitting (intuition only), hallucination as a property of generation, non-determinism, the difference
between a benchmark and your task.

**Practical exercises.** Classify ten real tasks as rule, search, classical ML, or generative; predict failure
modes for three tasks; read a model card and list what it does and does not promise.

**Real-world scenarios.** A support team deciding between a rules engine and a model; a bank refusing a model
where a lookup would do (fictional scenarios, labelled).

**Tools (by kind).** A chat assistant of the learner's choice; a notebook environment; a model-card or system-card
document from any provider.

**Hands-on project.** A one-page "should we use a model here?" decision memo for a task of the learner's choice, with the alternatives compared.

**Interview preparation.** Explain the difference between ML and generative AI; why models hallucinate; when
you would not use an LLM; what "foundation model" means.

**Assessment and completion.** A 25-question review with explanations; the decision memo marked against a
checklist (alternatives considered, risks named, success measure stated). Complete when the learner can classify
a new task and defend the choice.

---

## F02. Transformers, attention, tokens, embeddings and inference
Realized by: T5-02 Large Language Models. Outline: [F02](courses/F02-llms-transformers-tokens-inference.md). Builds on: F01.

**Learning objectives**
- Explain tokenization, embeddings, attention and the transformer block well enough to predict behaviour.
- Trace a request through inference: prefill, decoding, sampling, and where time and memory go.
- Explain why context length, batch size, and output length drive latency and cost.
- Use embeddings for similarity and know their limits.

**Lessons**
1. Text becomes tokens: how tokenizers split, and why it surprises you
2. Tokens become vectors: embeddings and meaning as geometry
3. Attention: how a token looks at other tokens (worked by hand on a tiny example)
4. The transformer block: attention, feed-forward layers, residual paths, repeated
5. Decoder-only, encoder-only and encoder-decoder: what each is used for
6. Inference step by step: prefill, decode, the key-value cache
7. Sampling: greedy, temperature, top-k and top-p, and what each does to output
8. Context windows: what a length limit really limits, and long-context behaviour
9. Embedding models versus generation models: using vectors for search, clustering and comparison
10. Why inference is expensive: memory, bandwidth, batching, and the speed-quality trade-off

**Essential concepts and depth.** Vocabulary and subword units; positional information; self-attention as weighted
averaging; the quadratic cost of attention in sequence length (conceptually); KV-cache memory growth;
quantization as precision reduction (what, not how); cosine similarity; embedding dimension; the idea of
pretraining objectives. Role tracks add implementation depth only where stated (E5 for the data scientist).

**Practical exercises.** Tokenize the same sentences in several languages and compare counts; do one attention
step by hand with three tokens; compare outputs at several temperatures with the same prompt; compute cosine
similarity between embeddings of related and unrelated sentences.

**Real-world scenarios.** Why a bill doubled when a prompt moved from English to another language (token counts);
why a long chat slows down; why similar-sounding documents are retrieved that are not relevant.

**Tools (by kind).** A tokenizer viewer; an embedding model (hosted or local); a notebook for small numeric experiments.

**Hands-on project.** "Inside a call": instrument a toy request and produce a report of tokens in, tokens out,
time to first token, and time per token, with an explanation of each number.

**Interview preparation.** Explain attention without equations; what the KV cache is; why temperature zero is
not fully deterministic; what limits context length; embeddings versus generation.

**Assessment and completion.** A 30-question review; the "Inside a call" report marked for correct reading of
the measurements. Complete when the learner can estimate how a change in prompt, output length or model size
changes latency and cost.

---

## F03. Prompt Engineering
Realized by: T5-03 Prompt Engineering (Levels 1 and 2 are required for every role; Level 3 modules 14, 15, 17 are
required for roles B and E, and recommended for C and D). Full outline: `docs/prompt-engineering/OUTLINE.md`.
Builds on: F01, F02. Token management, token economics and model choice are F16, a separate course.

**Learning objectives**
- Write prompts with a task, context, constraints, examples and a format, and improve them with evidence.
- Get structured, parseable output and validate it.
- Break work into reasoning steps and fixed prompt chains.
- Treat prompts as software: template, version, review, and test them.

**Lessons.** Module groups of the course: how a model reads a prompt; first good prompts; instructions that work;
examples; everyday work and verification; reasoning and decomposition; structured output; patterns; long inputs;
chains; tools and multimodal prompts; prompts as software; testing prompts; portability across models; safe prompts;
system prompts and product prompting. (86 lessons across 19 modules; the Foundation uses the modules named above.)

**Essential concepts and depth.** Instruction hierarchy, delimiters, few-shot selection, schema design,
validate-and-retry, decomposition, prompt templates and versioning, test sets, drift when a model changes.

**Practical exercises.** Checklist-judged tasks: improve a weak prompt, design a schema, split a task into a
chain, write a test set for a prompt.

**Real-world scenarios.** An extraction prompt that breaks after a model update; a support prompt that leaks
instructions (labelled fictional).

**Tools (by kind).** Any chat assistant; a Python environment with a stand-in model for checkable code; a text
diff tool and version control.

**Hands-on projects.** Personal prompt library; structured extractor with validation; three-step chain; prompt
test harness (from the course).

**Interview preparation.** Zero- versus few-shot; how you would make output reliable; how you would test a
prompt; what you would do when a model update changes results.

**Assessment and completion.** The course's module reviews, plus the prompt test harness project. Complete when
a learner can show a versioned prompt with a test set and a measured improvement.

---

## F04. Context Engineering
Realized by: T5-10 Context Engineering. Outline: [F04](courses/F04-context-engineering.md). Builds on: F02, F03.

**Learning objectives**
- Design everything that enters a model's context for a task: instructions, retrieved content, tool results, history, state.
- Budget a context window and decide what to include, in what order, at what detail.
- Compact long histories and tool outputs without losing what matters.
- Isolate context so one task's content does not leak into or confuse another.

**Lessons**
1. From prompts to context: the context as a designed artefact
2. The anatomy of a context: system layer, task layer, evidence, history, scratch space
3. Selecting content: relevance, recency, authority and cost
4. Ordering and formatting for attention: position effects and labelled sections
5. Context budgets: allocating tokens across parts, and what to cut first
6. Compaction: summarizing, truncating, and rolling windows, with their failure modes
7. Tool results as context: trimming large outputs, pagination, and returning handles instead of data
8. Context isolation: separating tasks, users, tenants and sub-agents
9. Poisoned and stale context: detecting contamination and expiry
10. Testing a context design: ablations, failure cases and regression checks

**Essential concepts and depth.** Context versus memory (F05); the "lost in the middle" family of position
effects as an observed tendency to test for, not a law; summarization loss; context as an attack surface (F14);
cost and latency effects (F16).

**Practical exercises.** Build a context budget table for a task; cut a context by half and measure the effect;
design the compaction rule for a 200-turn conversation; write an isolation policy for a multi-tenant assistant.

**Real-world scenarios.** A coding assistant whose answers degrade as the session grows; a support agent that
mixes up two customers' details (fictional, labelled).

**Tools (by kind).** A token counter; a notebook with a stand-in model; a tracing view of prompts and context parts.

**Hands-on project.** A context assembler for a question-answering assistant: given a task, it selects, orders,
budgets and compacts its context, with a test set showing the effect of each rule.

**Interview preparation.** Context engineering versus prompt engineering; how you would handle a long-running
session; what to do with a 50,000-token tool output; how contexts leak between users.

**Assessment and completion.** A 25-question review; the assembler project marked on budget discipline and a
before/after measurement. Complete when a learner can justify every part of a context and show it improved a measured result.

---

## F05. Memory Engineering
Realized by: T5-13 Memory Engineering. Outline: [F05](courses/F05-memory-engineering.md). Builds on: F04, F06 (retrieval).

**Learning objectives**
- Distinguish working memory, short-term (session), long-term and procedural memory in an AI application.
- Decide what to remember, how to store it, when to recall it, and when to forget it.
- Keep memory correct, private and bounded in cost.

**Lessons**
1. Kinds of memory: working, session, long-term, episodic, semantic and procedural
2. What deserves to be remembered: writing, filtering and scoring memories
3. Storing memory: plain records, summaries, vectors and graphs, and what each is good for
4. Recall: when to retrieve, how many items, and how to rank them
5. Updating and forgetting: contradictions, expiry, deletion requests
6. Memory scopes: per user, per team, per task, shared, and the permissions each needs
7. Memory for agents: carrying state across steps and sessions
8. Memory risks: privacy, poisoning, drift, and the cost of an ever-growing store
9. Evaluating memory: did the right thing come back at the right time

**Essential concepts and depth.** Memory is a product of write, store, recall and forget policies, not a database
choice. Retrieval quality limits memory quality. Personal data duties apply to stored memory (F14).

**Practical exercises.** Write the four policies for a tutoring assistant; design a contradiction-handling rule;
build a recall test that fails when stale facts return.

**Real-world scenarios.** An assistant that remembers a user's old address; one that remembers too much
(fictional, labelled).

**Tools (by kind).** A key-value or document store; a vector index; a text store with expiry; an evaluation script.

**Hands-on project.** A memory layer for a personal assistant, with write, recall, forget and an audit view, and
a test set covering contradiction, expiry and deletion.

**Interview preparation.** How you would give an agent long-term memory; how you would handle "forget what I told
you"; why memory can hurt answers.

**Assessment and completion.** A 20-question review; the project marked on policy clarity and test coverage.
Complete when a learner can show recall precision on a test set and a working deletion path.

---

## F06. RAG and Knowledge Engineering
Realized by: T5-04 RAG and Knowledge Engineering. Outline: [F06](courses/F06-rag-knowledge-engineering.md). Builds on: F02 (embeddings), F04.

**Learning objectives**
- Build and judge a retrieval pipeline: ingest, chunk, embed, index, retrieve, rank, ground, cite.
- Choose between keyword, vector and hybrid search for a corpus.
- Model knowledge so it can be retrieved well (structure, metadata, relationships).
- Measure retrieval and answer quality separately.

**Lessons**
1. Why ground a model: knowledge, freshness, citation, access control
2. The pipeline from document to answer
3. Chunking: size, overlap, structure-aware and semantic splitting
4. Embeddings for retrieval: choosing, versioning and re-embedding
5. Indexes and search: keyword, vector, hybrid, filters
6. Ranking and reranking
7. Query understanding: rewriting, expansion, decomposition, routing
8. Building the answer: grounding, citation, and "I don't know"
9. Knowledge engineering: metadata, taxonomies, entity links and knowledge graphs
10. Access control in retrieval: per-user visibility
11. Evaluating RAG: retrieval metrics, answer faithfulness, end-to-end sets
12. Failure analysis: why the right passage was missed

**Essential concepts and depth.** Recall and precision at k; chunk-size trade-offs; hybrid scoring; reranking cost;
faithfulness versus relevance; graph retrieval as a complement, not a replacement; stale index risks.
Implementation depth: B7 (backend), D4 to D7 (data engineering).

**Practical exercises.** Chunk one document three ways and compare retrieval; build a labelled retrieval test
set; diagnose five failed queries; add an access filter.

**Real-world scenarios.** An internal policy assistant that cites a superseded policy; a catalogue search that
needs exact part numbers and meaning together (fictional, labelled).

**Tools (by kind).** Document parsers; embedding models; a vector index or search engine with hybrid support; a
reranker; an evaluation script.

**Hands-on project.** A question-answering assistant over a small document set, with a retrieval test set, a
faithfulness check and a failure-analysis report.

**Interview preparation.** How you choose chunk size; hybrid versus vector; how you measure RAG; why answers cite
the wrong source; how to handle permissions.

**Assessment and completion.** A 30-question review; the assistant project marked on measured retrieval and
faithfulness. Complete when a learner can improve retrieval on a test set with evidence and explain each change.

---

## F07. Tool Engineering, Function Calling and MCP
Realized by: T5-05 Tool Engineering, Function Calling and MCP. Outline: [F07](courses/F07-tools-function-calling-mcp.md). Builds on: F03, F04.

**Learning objectives**
- Design tools a model can use reliably: names, schemas, descriptions, errors and results.
- Explain function calling as a pattern, and how a model's tool request is validated and executed by the application.
- Explain MCP (clients, servers, tools, resources, prompts, authorization, lifecycle) and when to use it.
- Distinguish tool access (agent to tool) from agent-to-agent communication.

**Lessons**
1. Why models need tools: reading, acting and computing
2. The function-calling pattern: the model requests, the application executes
3. Designing a tool: purpose, parameters, descriptions and examples
4. Tool results and errors a model can act on
5. Tool selection: many tools, routing and tool-set size
6. Safe execution: validation, limits, timeouts and idempotency
7. MCP concepts: the problem it solves and its architecture
8. MCP primitives: tools, resources, prompts, and how a client uses them
9. MCP authorization and trust: who is calling, with what rights
10. Building and testing an MCP server; versions and the lifecycle of a specification
11. Agent-to-agent protocols and how they differ from tool protocols
12. Tool evaluation: did the model choose and call correctly

**Essential concepts and depth.** The protocol is the standardized part; individual tools are application design.
Specification versions change, so the course isolates version-specific behaviour (see the accuracy register in
the README). Implementation depth: B9 (secure tool integration).

**Practical exercises.** Rewrite three poor tool descriptions and measure the difference; design a tool set for a
travel assistant; trace an MCP session on paper; write error messages a model can recover from.

**Real-world scenarios.** A tool whose vague description is called at the wrong time; a tool exposed with too
much authority (fictional, labelled).

**Tools (by kind).** A function-calling-capable model; an MCP client and server SDK; a request inspector; a test harness.

**Hands-on project.** A small MCP server exposing three tools and one resource, used by a test client, with a
tool-selection test set.

**Interview preparation.** What function calling is; MCP versus a plain API; how you would secure a tool; how a
model picks among tools.

**Assessment and completion.** A 25-question review; the server project marked on description quality, error
design and tests. Complete when a learner can show tool-call accuracy on a test set and explain the trust model.

---

## F08. LLM Application Engineering
Realized by: T5-14 LLM Application Engineering. Outline: [F08](courses/F08-llm-application-engineering.md). Builds on: F03, F04, F07.

**Learning objectives**
- Call model APIs correctly: parameters, streaming, retries, timeouts, rate limits and errors.
- Structure an application around a model: input handling, orchestration of calls, output validation, fallbacks.
- Apply common application patterns: classification, extraction, summarization, generation, Q&A, assistants.
- Keep provider access behind a thin, replaceable layer.

**Lessons**
1. Anatomy of an LLM application: input, prompt assembly, model call, validation, output
2. Calling a model: requests, parameters and responses
3. Streaming responses and partial output
4. Errors, retries, timeouts and rate limits
5. Validating and repairing output
6. Fallbacks: another model, a cached answer, a graceful failure
7. The provider boundary: an interface that hides the vendor
8. Common application patterns and where each fits
9. State in an application: sessions, history and user data
10. A minimal production checklist

**Essential concepts and depth.** Non-determinism changes testing; the model is an unreliable dependency, so
every call needs a failure plan; structured output as validation (F03). Implementation depth by stack: B2, B3.

**Practical exercises.** Wrap a stand-in provider behind an interface and swap it; add retry-with-backoff; write
a fallback chain; build a test that injects model errors.

**Real-world scenarios.** A feature outage when a provider rate-limits; an application that silently returns
malformed output (fictional, labelled).

**Tools (by kind).** A provider SDK or plain HTTP client; a stand-in model for tests; a request log.

**Hands-on project.** A document summarizer service with streaming, validation, fallback and a failure-injection test suite.

**Interview preparation.** How you would design for a flaky model API; streaming versus batch; how you would swap
providers; where you validate.

**Assessment and completion.** A 20-question review; the project marked on failure handling. Complete when the
application survives the injected failures without wrong output.

---

## F09. Multimodal AI
Realized by: T5-12 Multimodal AI. Outline: [F09](courses/F09-multimodal-ai.md). Builds on: F02, F03.

**Learning objectives**
- Explain how images, audio, video and documents are given to and produced by models.
- Choose between native multimodal models and pipelines of specialist models.
- Prompt and evaluate multimodal tasks, and budget their token and cost impact.

**Lessons**
1. Modalities and how they become tokens or embeddings
2. Vision-language models: describing, reading and reasoning about images
3. Documents: layout, tables, forms and scans (OCR versus direct reading)
4. Audio: transcription, speech understanding and speech output
5. Video: sampling frames, time and cost
6. Generating images and other media: what is controllable and what is not
7. Pipelines versus native multimodal: accuracy, latency, cost and control
8. Multimodal retrieval: embedding images and text into one space
9. Evaluating multimodal output and its failure modes
10. Risks: provenance, consent, bias and misuse

**Essential concepts and depth.** Resolution and token cost; layout loss in text extraction; evaluation without a
single right answer; the safety and provenance issues of generated media (F14).

**Practical exercises.** Extract a table from a scanned page two ways and compare; build a multimodal test set;
estimate the token cost of a video task.

**Real-world scenarios.** Invoice processing with mixed layouts; a meeting assistant that needs both audio and slides (fictional, labelled).

**Tools (by kind).** A vision-capable model; speech-to-text and text-to-speech services or models; a document parser.

**Hands-on project.** A document-intake pipeline that reads mixed-format files into validated structured records, with a measured error rate.

**Interview preparation.** When to use OCR plus a text model versus a vision model; how you would cost a video
feature; what can go wrong with generated media.

**Assessment and completion.** A 20-question review; the pipeline project marked on measured accuracy and cost.
Complete when a learner can pick an approach for a task and justify it with measurements.
