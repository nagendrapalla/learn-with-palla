# F16. Model Selection, Cost and Performance Optimization (T5-16)

<p align="center">
  <strong>Archived reference — not used by the live site.</strong>
</p>

<p align="center">
  <img alt="badge" src="https://img.shields.io/badge/status-archived-64748b?style=flat-square" />
  <img alt="badge" src="https://img.shields.io/badge/site-not%20used-dc2626?style=flat-square" />
</p>

---

Foundation course 16 of 17. Tier: Standard. Levels: Beginner to Advanced. Size: 19 modules, 81 lessons, 8 projects and a capstone.
Prerequisites: F02, F03 Levels 1 and 2, basic Python. Recommended: F13.
Program: "Learn AI in 2027" (`../README.md`). Taught once here, for every role. Moved here from the Prompt
Engineering course so every role takes it once.

**Rules specific to this course.**
- **Prices are never copied into a lesson.** Prices differ by provider and change. Lessons teach the formula and
  work it with labelled example numbers ("example prices, not a real provider"). Learners fill a price table from
  their provider's own pricing page.
- **Model choice is taught as a method, not a ranking.** Lessons show how to test models on a task and decide
  from the results. They do not name a best model, because that answer expires.
- **Token counts** shown come from a real counter, and the lesson says which. Counters differ between providers,
  so code takes the counter as a parameter, and a rough stand-in counter (labelled as rough) is provided.

**Goal.** A learner can count, budget and reduce tokens, cost a task and a feature from a pricing formula, choose
the right model for each task from measurements, route work across models, and cut latency without losing quality.

**Not taught here.** Prompt design (F03), context assembly (F04), production cost monitoring (F15), hosting and
infrastructure (F17.13).

## 📶 Level 1: Beginner

**Objective.** Know where tokens go and what a task costs.
**Completion list.** A learner can:
- Count tokens for input, output and cached content
- Explain how pricing works and apply the formula
- Trim a prompt and measure the effect on cost and quality
- Control output length
- Estimate the cost of one task and one user

### M1. Where the tokens go
- Instructions, examples, history, retrieved text and answer
- Why output tokens often cost more than input tokens
- Token counts across languages and formats
- A token budget for one request
### M2. Counting and measuring tokens
- Token counters and why they differ between providers
- Reading usage fields in a response
- Input, output, cached and reasoning tokens
- A measurement helper in Python
- A rough counter and its error
### M3. How pricing works
- Per-token pricing: input, output, cached, batch
- The cost formula for one call
- A price table you fill in yourself
- Hidden multipliers: retries, long context, reasoning tokens
- Fixed and variable cost in an AI feature
### M4. Trimming without losing quality
- Cutting boilerplate and repeated instructions
- Shorter examples and fewer examples
- Compact formats
- Compression: when it helps and when it hurts
- Cut, then test: measuring the quality effect
### M5. Controlling output
- Length limits and stop rules
- Asking for concise formats
- Structured output size
- Truncation risks
- The cost of verbose answers
### M6. Beginner projects (project module)
- Project 1: A token and cost report for three real prompts
- Project 2: A trimming study with before-and-after quality scores
- Project 3: A per-user monthly cost estimate with assumptions stated

## 📶 Level 2: Intermediate

**Objective.** Choose models by evidence and reduce cost with the main levers.
**Completion list.** A learner can:
- Match model tiers to task types
- Run a model-selection test and read its cost-quality results
- Use caching and batching to cut cost
- Manage history and context cost
- Set budgets and limits in code

### M7. Model tiers and what they are for
- Small, mid-size, large and reasoning models
- Specialized and fine-tuned models
- Open-weight and hosted choices
- Latency, context length and modality as selection factors
- What changes when models are updated
### M8. Matching tasks to models
- Classification and routing
- Extraction and formatting
- Summarization and rewriting
- Drafting and creative work
- Reasoning and planning
- Code and data tasks
- Vision and audio tasks
- A starting guess, then a test
### M9. The model-selection test
- Defining the task and a test set (using F13)
- Running the same set on several models
- Measuring quality, cost, latency and failure rate
- Cost-quality charts and the efficient frontier
- Deciding with a threshold
- Recording the decision and its assumptions
### M10. Caching and batching
- Prompt prefix caching: what it needs and saves
- Response caching and its risks
- Batch processing for non-urgent work
- Designing prompts for cache hits
- Measuring savings
### M11. Managing history and context cost
- History strategies: window, summary, selective
- Retrieval instead of long context
- Costing long conversations
- Limits per user and per session
### M12. Budgets and limits in code
- A token budget manager
- Per-request, per-user and per-feature limits
- Graceful behaviour at a limit
- Alerts and reports
### M13. Intermediate projects (project module)
- Project 4: A model-selection study on two tasks with a cost-quality chart
- Project 5: A caching and batching plan with measured savings
- Project 6: A budget manager with tests

## 📶 Level 3: Advanced

**Objective.** Optimize latency and cost at scale and keep choices current.
**Completion list.** A learner can:
- Design routing and cascades and measure their savings
- Reduce latency with streaming, parallelism and smaller models
- Cost a feature at scale and set budgets
- Re-check model choices as models change

### M14. Routing and cascades
- Why one model is rarely right for every request
- Rule-based routing
- Classifier-based routing
- Cascades: cheap first, escalate on low confidence
- Measuring a router's savings and its error cost
- Fallbacks for outages
### M15. Latency
- Latency in parts: queue, prefill, decode, network
- Streaming for perceived speed
- Parallel calls and speculative work
- Smaller models and shorter outputs
- Latency budgets by feature
### M16. Throughput, batching and serving concepts
- Throughput versus latency
- Batching and concurrency
- Quantization and smaller models, as options (not how-to)
- Hosted versus self-hosted: a cost and control view
- Capacity planning basics
### M17. Cost at scale
- Cost models for a feature at ten times the traffic
- Unit economics: cost per task against value per task
- Budgets, forecasts and alerts
- Cost attribution (with F15)
- When optimization is not worth the effort
### M18. Keeping choices current
- Re-evaluating when models and prices change
- A repeatable review process
- Deprecations and migrations
- Avoiding lock-in: portability costs and benefits
### M19. Advanced projects and capstone (project module)
- Project 7: A model router with a fallback and a measured saving
- Project 8: A latency analysis and improvement plan for a feature
- Capstone: A cost, latency and model plan for an AI feature: selection test results, routing design, caching, budgets, a scale model, and a review process
