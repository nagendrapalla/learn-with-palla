# Prompt Engineering: course outline

<p align="center">
  <strong>Curriculum outline for the prompt-engineering course.</strong>
</p>

<p align="center">
  <img alt="badge" src="https://img.shields.io/badge/type-outline-0ea5e9?style=flat-square" />
  <img alt="badge" src="https://img.shields.io/badge/course-prompt-engineering-7c3aed?style=flat-square" />
</p>

---

Catalogue entry: **T5-03 Prompt Engineering**. Slug: `prompt-engineering`. Status: **In progress**. Level 1 opens
first, and Levels 2 and 3 open as they are finished. The outline is data in `src/data/courses/prompt-engineering.json`
(this file is the explanation of it). Format: the standard level-and-module course used by Python and Java
(`docs/curriculum/COURSE_STANDARDS.md`), at the **Standard** tier. It is Foundation subject **F03** of the
"Learn AI in 2027" program (`docs/learn-ai-2027/`).

**Goal.** A learner with no background gets a model to do useful work on the first day, and by the end can design,
test, version and ship the prompts of a real product, and explain why each choice works.

**Size.** 19 modules (Beginner 1 to 6, Intermediate 7 to 13, Advanced 14 to 19), 86 lessons, 12 projects and one
capstone. Each module has an overview, its lessons, a review and an interview page, like the other courses.

## Decisions (made by the author)

1. **Scope: Beginner to Advanced.**
2. **Code language: Python.** Modules 8, 11, 14 and 15 contain Python.
3. **Vendor-neutral.** No lesson is built around one provider. Provider features are short lessons of their own.
4. **Recorded answers come from real runs** of the prompt shown, labelled with the model and version.
5. **Level 1 is published first** (Modules 1 to 6). The course page shows the whole plan from the start.
6. **Tokens, cost and model choice** were requested for this course. In the program structure they are their own
   course, **T5-16 Model Selection, Cost and Performance Optimization** (Foundation subject F16), so that every
   role takes them once and this course stays about prompts. This course keeps a first look at tokens (Module 1,
   lesson 3, "Tokens are also the bill") and the context budget (Module 10), and links to T5-16 for the rest.

## What the course does not teach (owned elsewhere)

| Topic | Owner | What this course does with it |
| --- | --- | --- |
| How models are built, tokens and inference in depth | T5-02 | A short primer (Module 1), then links |
| Retrieval, chunking, embeddings, vector search | T5-04 RAG | Prompts that use retrieved text |
| Tool protocols | T5-05 | How to write a tool description a model uses well |
| Agent loops, planning, orchestration | T5-06 Agents, T5-11 | Fixed prompt chains only (Module 11) |
| Assembling the whole context of an application | T5-10 Context Engineering | Module 10 (long inputs, history, the context budget) and a bridge lesson that ends it |
| Memory across sessions | T5-13 Memory Engineering | Conversation history inside one session only |
| API mechanics: streaming, errors, retries, rate limits | T5-14 LLM Application Engineering | Prompt design only. Structured output is taught here as prompt design and validation, and there as an API feature |
| Token counting, cost, caching, model choice and routing | T5-16 Model Selection, Cost and Performance | The first look at tokens (Module 1) |
| Evaluation methods in depth | T5-08 Evaluation Engineering | The testing loop for prompts (Module 15) |
| Threats and defences for LLM applications | T5-09 | What a prompt author must know (Module 17) |

## 📋 Prerequisites

- Levels 1 and 2: none. A learner needs to be able to use a chat assistant. The Python in Modules 8 and 11 comes
  with a short guide to what it uses.
- Level 3: basic programming in Python (T1-03 Level 1 is enough).
- Recommended: T5-01 Generative AI and LLM Fundamentals.

## 📏 Teaching rules specific to this course

- **Models change, so lessons name no model as "the best".** A lesson states the idea, shows a prompt and a
  **recorded** answer, and notes which model and version produced it. Anything that depends on a vendor feature
  is its own short lesson with a source and a checked-against version, so it can be replaced alone.
- **Real output, with the variation stated.** Every shown answer is a recorded run of the prompt shown. Because
  answers vary, each says "one run", and lessons teach what to look for, not exact words.
- **Code is checkable without a paid model.** Python examples run against a stand-in model, so the verifier runs
  them in CI at no cost and with the same result every time. Learners can swap in a real model with their own key.
- **Exercises are judged by checklists the learner can apply**, since there is no single right answer.
- **Visuals:** a prompt split into labelled parts, the context window as a budget bar, a chain as a flow, a
  test-set results table, and before/after prompts side by side.

## The curriculum

## 📶 Level 1: Beginner Prompt Engineering

**Objective.** Get useful, checked results from a model on day one, and understand why wording changes the answer.

**Completion list.** A learner can:
- Explain in plain words how a model reads a prompt and why answers vary
- Write a clear prompt with a task, context and a format
- Use examples to fix the shape of an answer
- Recognise tokens as both a limit and a cost
- Check an answer for mistakes before trusting it
- Keep a small library of prompts that work

### Module 1. How a model reads and answers

What a prompt is, tokens and the context window, why answers vary, and what models do well and badly.

- What a prompt is and what a model does with it: Text in, text out, and the idea of a next-token guess
- Tokens and the context window: Why length is counted in tokens, and what the window holds
- Tokens are also the bill: A first look at why input and output tokens cost money and time
- Why the same prompt gives different answers: Sampling and temperature in plain words
- What models do well, and where they fail: Strengths, weak spots and confident mistakes
- The prompt-answer-improve loop: How you will work through the whole course

### Module 2. Your first good prompts

Say what you want, give the context the model cannot guess, name the audience and ask for a format.

- Say what you want: the task: One clear task instead of a hope
- Give the context the model cannot guess: Background, facts and purpose
- Say who the answer is for: Audience, level and tone
- Ask for the format you need: Lists, tables, length and structure
- Improve and retry: a worked example: Three rounds from a weak prompt to a good one

### Module 3. Instructions that work

Be specific, set constraints, say what to do, separate instructions from material, and avoid common mistakes.

- Specific beats vague: Replacing wishes with checkable requests
- Constraints: length, tone and scope: Limits that shape an answer
- Say what to do, not only what to avoid: Positive instructions and why they work better
- Separate instructions from material: Delimiters and labelled sections
- Common instruction mistakes: Conflicts, overload and hidden assumptions

### Module 4. Teaching by example

Zero, one and few examples, choosing them well, fixing a format with them, and when they hurt.

- Zero, one and few examples: What each gives you
- Choosing good examples: Variety, correctness and coverage
- Examples that fix a format: Showing the exact shape of an answer
- When examples hurt: Copying, bias and wasted tokens

### Module 5. Everyday work with prompts

Writing, summarizing, extracting, comparing, learning and translating, and checking every answer.

- Writing and rewriting: Drafts, edits and keeping your own voice
- Summarizing without losing the point: Length, audience and what to keep
- Extracting facts and tables: Turning text into rows
- Brainstorming and comparing options: Using a model to widen and weigh choices
- Learning and tutoring prompts: Explain, quiz and check understanding
- Translating and explaining: Language, level and context
- Checking answers: hallucinations and verification: When to distrust an answer and how to confirm it

### Module 6. Beginner projects

Three small projects: a prompt library, a meeting-notes prompt and a study helper.

- Project 1: Personal prompt library
- Project 2: Meeting notes to action items
- Project 3: Study helper

## 📶 Level 2: Intermediate Prompt Engineering

**Objective.** Make answers reliable: reasoning, structure, patterns, long inputs, chains, tools and multimodal input.

**Completion list.** A learner can:
- Get the same shape of answer every time
- Choose between reasoning, examples and structure for a task
- Get output that a program can parse and validate
- Split a task into steps with a prompt chain
- Give a model long input within a token budget
- Describe tools so a model uses them well

### Module 7. Reasoning and decomposition

Break a task into parts, ask for steps and for a check, and know when reasoning helps.

- Break a task into parts: Decomposition before prompting
- Asking for steps and for a check: Making the working visible
- When step-by-step helps and when it does not: Cost and benefit of reasoning
- Reasoning models and standard models: What changes in how you prompt
- Self-checking and second-pass review: Having the model look again

### Module 8. Structured output

JSON that parses, schemas, tags, built-in structured output, and validate-and-retry in Python.

- Why structure matters: From prose to something a program can use
- JSON that parses: Asking for it and what goes wrong
- Schemas and field descriptions: Telling the model what each field means
- Tags and markdown as structure: Lighter ways to mark parts
- Built-in structured-output features: What providers offer and how to stay portable
- Validate and retry in code: A Python loop with a stand-in model

### Module 9. Prompt patterns

Reusable shapes: templates, roles, rubrics, critique and revise, step-back, and how to choose.

- The template with slots: Fixed wording with variable parts
- Role and audience: When a role helps and when it is decoration
- Classify with a rubric: Labels, definitions and edge cases
- Critique, then revise: Two passes for better drafts
- Step back and ask first: Clarifying questions before answering
- Choosing a pattern: A decision guide

### Module 10. Working with long and many inputs

Where to put what, quoting sources, summarizing in stages, conversation history and the context budget.

- Long documents: where to put what: Order, position and labels
- Quoting and citing sources: Answers you can check
- Summarizing in stages: Map, then combine
- Conversation history: what to keep: Trimming and summarizing a chat
- The context budget: Planning tokens for input, history and answer
- From prompts to context engineering: What changes when an application assembles the whole context, and where the Context Engineering course picks up

### Module 11. Prompt chains

One step per prompt, passing results, routing, checks between steps, and failure handling.

- One step per prompt: Why chains beat one huge prompt
- Passing results between steps: Clean hand-offs in Python
- Routing to different prompts: A first step that decides the next
- Checking between steps: Catching errors early
- Failure handling in a fixed workflow: Retries, fallbacks and the line with agents

### Module 12. Tools and multimodal inputs

Writing tool descriptions, when a model should call one, and prompting with images, documents and audio.

- Writing a tool description a model uses well: Names, purpose and parameters
- When a model should and should not call a tool: Instructions about tool use
- Prompting with images: What to ask and what to expect
- Prompting with documents and files: Layout, tables and scans
- Prompting with audio and the limits of each input: Transcripts, tone and what is lost

### Module 13. Intermediate projects

Four projects: a structured extractor, a cited document Q&A prompt, a three-step chain and a tool-using assistant prompt.

- Project 1: Structured extractor with validation
- Project 2: Document question and answer with citations
- Project 3: Three-step prompt chain
- Project 4: Tool-using assistant prompt

## 📶 Level 3: Advanced Prompt Engineering

**Objective.** Engineer prompts as software: versioned, tested, portable across models and safe against hostile input.

**Completion list.** A learner can:
- Keep prompts in version control with tests
- Build a test set and compare two prompt versions with evidence
- Move a prompt to another model
- Write prompts that survive hostile input
- Write and debug a system prompt for a product

### Module 14. Prompts as software

Templates, repositories, versioning, review, environments and a small prompt library in Python.

- Templates and variables: Prompts built from parts
- Prompts in a repository: Files, not strings buried in code
- Versioning and review: Changes you can read and roll back
- Environments and change control: Testing before users see it
- A small prompt library in Python: Loading, filling and versioning prompts

### Module 15. Testing and improving prompts

Success criteria, a test set, checks and graders, comparing versions and the improvement loop.

- Success criteria first: Deciding what good means
- Building a test set: Cases that cover the real work
- Exact, rule-based and rubric checks: Grading without a human
- Model-as-judge and its limits: Using a model to grade, carefully
- Comparing versions and catching regressions: Evidence instead of opinion
- The improvement loop: Change one thing, measure, keep or revert

### Module 16. Models, parameters and portability

Parameters in practice, differences between models and versions, migration, drift and vendor-neutral design.

- Temperature and other parameters in practice: What each knob does to results and cost
- Differences between models and versions: What changes when you switch
- Moving a prompt to another model: A migration checklist
- Prompt drift when a model is updated: Detecting change you did not make
- Vendor-neutral prompt design: Keeping the provider behind one thin layer

### Module 17. Safe prompts

Untrusted input, injection, separating instructions from data, leaks, refusals and the limits of a prompt.

- Untrusted input and prompt injection: How hostile text reaches a prompt
- Separating instructions from data: Structure that reduces the risk
- Leaking a system prompt: What can be extracted and what that means
- Refusals and sensitive topics: Designing for what the model should not do
- What a prompt cannot defend: The limits, and who owns the rest

### Module 18. System prompts and product prompting

What a system prompt is for, how to write one, tone, consistency, off-script users and debugging.

- What a system prompt is for: Role, rules and the product around it
- Writing one: role, rules and edge cases: A structure that scales
- Tone and consistency across turns: Keeping the voice steady
- The user who goes off-script: Handling the unexpected
- Reading and debugging a long system prompt: Finding the instruction that causes the problem

### Module 19. Advanced projects and capstone

Five projects, ending with a prompt suite for one product.

- Project 1: Prompt test harness
- Project 2: A/B prompt comparison report
- Project 3: Injection-resistant summarizer
- Project 4: System prompt for a support assistant
- Project 5: Capstone: a prompt suite for one product

## Authoring and checks still to build

1. A content kit for this course (`src/content/prompt-engineering/_kit.js`), with blocks for a prompt, a recorded
   answer (with its model and version), a prompt before/after, a token budget bar and a checklist exercise.
2. A verifier (`scripts/verify-prompts.mjs`) that checks every Python example against the stand-in model, every
   JSON example against its schema, and that every recorded answer names a model and version. A CI job for it.
3. `docs/prompt-engineering/AUTHORING.md`, written when the kit exists.
