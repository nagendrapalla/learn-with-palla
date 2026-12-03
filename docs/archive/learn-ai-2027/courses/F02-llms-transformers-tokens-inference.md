# F02. Large Language Models: Transformers, Tokens, Embeddings and Inference (T5-02)

<p align="center">
  <strong>Archived reference — not used by the live site.</strong>
</p>

<p align="center">
  <img alt="badge" src="https://img.shields.io/badge/status-archived-64748b?style=flat-square" />
  <img alt="badge" src="https://img.shields.io/badge/site-not%20used-dc2626?style=flat-square" />
</p>

---

Foundation course 2 of 17. Tier: Standard. Levels: Beginner to Advanced. Size: 12 modules, 64 lessons, 4 projects and a capstone.
Prerequisites: F01 recommended; no mathematics beyond school algebra at Levels 1 and 2. Level 3 uses basic Python.
Program: "Learn AI in 2027" (`../README.md`). Taught once here, for every role. Implementation depth for data
scientists is in Track E (E5); embeddings at scale in Track D (D4).

**Goal.** A learner can explain how an LLM works from text to tokens to vectors to attention to output, predict its
behaviour and limits, and reason about what drives latency, memory and cost during inference.

**Not taught here.** Building applications (T5-14), prompting (T5-03), cost and model choice as a practice
(T5-16), training and fine-tuning as a data-science skill (Track E, E5 to E7).

## 📶 Level 1: Beginner

**Objective.** Follow a request through an LLM at the level of ideas.
**Completion list.** A learner can:
- Explain tokenization and why token counts differ by language and content
- Describe an embedding as a point in a space where distance carries meaning
- Explain attention in one paragraph without equations
- Say what pretraining and post-training do, and why chat models differ from base models
- Explain why the same prompt can give different answers

### M1. From text to tokens
- Why models do not read letters or words: the case for subword units
- How a tokenizer is built: the idea of merging frequent pieces
- Vocabulary, special tokens and chat templates
- Counting tokens across languages, code and numbers: why it surprises people
- Tokens, cost and limits: the first link to money and context length

### M2. Embeddings
- Meaning as position: vectors and distance
- Similarity measures and when to use which
- Where embeddings come from: learned representations
- Embedding models and generation models: two different tools
- What embeddings capture and what they miss

### M3. Neural network essentials for LLMs
- Neurons, layers and weights in one picture
- Turning scores into probabilities: softmax
- Loss and learning: how a model is nudged toward better answers
- Backpropagation in plain words
- Parameters: what "7 billion" means and does not mean

### M4. Attention and the transformer
- The problem attention solves: which earlier words matter now
- Self-attention worked by hand on three tokens
- Queries, keys and values: the idea
- Multi-head attention: several views at once
- Position: how the model knows order
- The transformer block: attention, feed-forward layers and residual paths
- Stacking blocks: what depth buys

### M5. How a language model is trained
- The pretraining objective: predict the next token
- Training data: what goes in and why it matters
- Scale: more data, parameters and compute, and what the evidence says
- Post-training: instruction tuning and preference tuning, as ideas
- Base models and chat models: how and why they differ
- Why models know what they know, and what they cannot know

## 📶 Level 2: Intermediate

**Objective.** Reason about inference, context and model families in practice.
**Completion list.** A learner can:
- Trace prefill and decoding and say where time and memory go
- Explain sampling settings and predict their effects
- Explain what a context window limits and why long inputs behave differently
- Choose between model families and sizes for a described need
- Explain the main causes of hallucination and unreliable behaviour

### M6. Inference
- Prefill and decode: the two phases of a response
- The key-value cache: what it stores and why it grows
- Sampling: greedy, temperature, top-k and top-p
- Why temperature zero is not always deterministic
- Stopping, length limits and streaming output
- Batching: why serving many users is a different problem
- Latency, in parts: time to first token and time per token

### M7. Context and long inputs
- What a context window really limits
- Position effects: what is observed and how to test for it
- Cost of long context: time, memory and money
- Long context versus retrieval: a first comparison
- Compressing and chunking input
- Why very long conversations degrade

### M8. Model families and sizes
- Decoder-only, encoder-only and encoder-decoder models
- Reasoning models: what changes, and what it costs
- Mixture-of-experts: the idea
- Small models: where they win
- Quantization: fewer bits, what is lost
- Open-weight and hosted models: how they differ in practice

### M9. Behaviour and failure
- Hallucination: mechanisms, not just examples
- Calibration: when confidence means something
- Prompt sensitivity: small changes, big effects
- Arithmetic, counting and character-level tasks
- Memorization and generalization
- Sycophancy and instruction-following limits

## 📶 Level 3: Advanced

**Objective.** Read model reports, reason about serving hardware, and run small experiments.
**Completion list.** A learner can:
- Read a model report or paper and separate evidence from claims
- Explain the main hardware limits on serving and what they imply for cost
- Reproduce a small attention computation and a tokenizer experiment in Python

### M10. Reading model reports and research
- How to read a technical report: what to look for first
- Scaling claims: what the evidence supports
- Evaluation sections: spotting weak comparisons
- Release notes and system cards: what changed and what did not
- Keeping up without chasing every announcement

### M11. Serving and hardware concepts
- Accelerators: compute, memory and bandwidth
- Why decoding is memory-bound
- Model and data parallelism: the ideas
- Throughput versus latency: the central trade-off
- Efficiency techniques as ideas: batching, caching, speculative decoding, quantization
- What this means for the price you pay

### M12. Advanced projects and capstone (project module)
- Project 1: Tokenizer lab: compare token counts across languages and explain the cost effect
- Project 2: Attention by hand and in code: three tokens, then a verified small implementation
- Project 3: "Inside a call": instrument a request and explain every number
- Project 4: Sampling study: the effect of settings on output, with measurements
- Capstone: A written explanation, with experiments, of why one LLM feature is slow, costly or unreliable, and a plan to improve it
