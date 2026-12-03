# F08. LLM Application Engineering (T5-14)

<p align="center">
  <strong>Archived reference — not used by the live site.</strong>
</p>

<p align="center">
  <img alt="badge" src="https://img.shields.io/badge/status-archived-64748b?style=flat-square" />
  <img alt="badge" src="https://img.shields.io/badge/site-not%20used-dc2626?style=flat-square" />
</p>

---

Foundation course 8 of 17. Tier: Standard. Levels: Intermediate and Advanced. Size: 13 modules, 63 lessons, 5 projects and a capstone.
Prerequisites: F02, F03 Levels 1 and 2, and working programming knowledge (Python). Recommended: F07.
Program: "Learn AI in 2027" (`../README.md`). Taught once here, for every role. Stack-specific implementation
(Spring Boot, Node.js, Python services) is Track B (B2, B3).

**Goal.** A learner can build a dependable application around a model: calling it correctly, handling its
failures, validating its output, keeping the provider replaceable, and testing and shipping the result.

**Not taught here.** Prompt design (F03), context assembly (F04), retrieval (F06), agents (F10), backend service
patterns (B1 to B4), deployment pipelines (B10).

## 📶 Level 1: Intermediate

**Objective.** Build one small, dependable LLM application.
**Completion list.** A learner can:
- Describe the parts of an LLM application and what each does
- Call a model API with parameters, streaming and errors handled
- Validate and repair model output
- Add a fallback that keeps the application useful when the model fails

### M1. Anatomy of an LLM application
- Input, prompt assembly, model call, validation and output
- Where the model sits and what surrounds it
- Deterministic and probabilistic parts
- A first application end to end
- What makes it different from ordinary software
### M2. Calling a model
- Requests, messages and roles
- Parameters and their effects
- Responses: content, stop reasons and usage
- Provider SDKs and plain HTTP
- Configuration and secrets
- A stand-in model for development and tests
### M3. Streaming
- Why stream: perceived speed and cancelling early
- How streaming responses arrive
- Handling partial output
- Streaming and validation
- Cancelling and cleanup
### M4. Errors, retries and rate limits
- The errors a model API returns
- Retry with backoff and jitter
- Timeouts at each layer
- Rate limits and quotas: queuing and backpressure
- Idempotency of calls
- Deciding what to retry and what to fail
### M5. Validating and repairing output
- Why output must be treated as untrusted
- Parsing and schema validation
- Repair: asking again, fixing in code, or failing
- Guarding against partial and malformed output
- Safe handling of generated content
### M6. Fallbacks and degradation
- Another model as fallback
- Cached or default answers
- Failing gracefully to the user
- Circuit breakers for a flaky provider
- Telling the user what happened
### M7. Intermediate projects (project module)
- Project 1: A document summarizer with streaming, validation and a fallback
- Project 2: A failure-injection test suite for a model client
- Project 3: A classification service with strict output validation

## 📶 Level 2: Advanced

**Objective.** Make the application portable, patterned, stateful and testable.
**Completion list.** A learner can:
- Keep the provider behind a thin interface and swap it
- Choose application patterns for common tasks
- Manage state and users safely
- Test LLM applications at several levels
- Apply a production checklist

### M8. The provider boundary
- An interface that hides the vendor
- Differences between providers that leak through
- Portable request and response types
- Feature detection and graceful use of provider features
- Switching providers: a migration checklist
- Testing against several providers
### M9. Application patterns
- Classification
- Extraction into structured records
- Summarization
- Generation and rewriting
- Question answering over a source
- Assistants and chat
- Choosing a pattern, and combining them
### M10. State and users
- What state an application keeps
- Sessions and conversation history
- User data and privacy in prompts
- Per-user limits and quotas
- Multi-turn behaviour and consistency
- Where memory (F05) and persistence (B6) take over
### M11. Testing LLM applications
- What is deterministic and what is not
- Unit tests with stand-in models
- Contract tests for model clients
- Recorded-response tests and their limits
- Evaluation sets for behaviour (using F13)
- Failure-injection and load tests
### M12. Production readiness
- A minimal production checklist
- Logging, tracing and redaction basics
- Cost and latency guards
- Security basics for LLM applications (F14)
- Configuration, versions and rollout
- Operating the application
### M13. Advanced projects and capstone (project module)
- Project 4: A provider-neutral client library with a contract test suite
- Project 5: A multi-pattern application (extract, classify, summarize) with validation at every step
- Capstone: A complete LLM application with streaming, fallbacks, validation, portable providers, tests and a readiness review
