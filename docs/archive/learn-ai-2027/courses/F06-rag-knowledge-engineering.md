# F06. RAG and Knowledge Engineering (T5-04)

<p align="center">
  <strong>Archived reference — not used by the live site.</strong>
</p>

<p align="center">
  <img alt="badge" src="https://img.shields.io/badge/status-archived-64748b?style=flat-square" />
  <img alt="badge" src="https://img.shields.io/badge/site-not%20used-dc2626?style=flat-square" />
</p>

---

Foundation course 6 of 17. Tier: Standard. Levels: Beginner to Advanced. Size: 16 modules, 79 lessons, 5 projects and a capstone.
Prerequisites: F02 (embeddings), F03 Levels 1 and 2. Basic Python for the code modules.
Program: "Learn AI in 2027" (`../README.md`). Taught once here, for every role. Implementation depth: Track B (B5, B7)
and Track D (D3 to D7).

**Goal.** A learner can build and judge a retrieval-augmented system end to end, model knowledge so it retrieves
well, and measure retrieval and answer quality separately.

**Not taught here.** Context assembly (F04), memory (F05), vector-store operations at scale (D5), search
infrastructure engineering (D6), production services (B7).

## 📶 Level 1: Beginner

**Objective.** Build a working RAG pipeline on a small corpus.
**Completion list.** A learner can:
- Explain why and when to ground a model in documents
- Trace the pipeline from document to cited answer
- Chunk documents sensibly and say why
- Embed, index and retrieve, and compare keyword, vector and hybrid search
- Build a small assistant that answers with citations

### M1. Why ground a model
- What a model knows and does not know
- Freshness, private data and citations: the reasons for RAG
- RAG, fine-tuning and long context compared
- When RAG is the wrong answer
### M2. The pipeline from document to answer
- Ingest, chunk, embed, index, retrieve, generate
- Each stage and what can go wrong there
- A minimal pipeline in Python with a stand-in model
- Latency and cost of each stage
- Reading a trace of one query
### M3. Chunking
- Why chunks exist
- Fixed-size chunks and overlap
- Structure-aware chunking: headings, sections, tables
- Semantic and adaptive chunking
- Chunk metadata and identity
- Testing chunking by its effect on retrieval
### M4. Embeddings for retrieval and indexes
- Choosing an embedding model for retrieval
- Query and document embeddings
- Approximate nearest-neighbour indexes: the trade-offs
- Versioning embeddings and why it matters
- Cost and speed of embedding
- Re-embedding when something changes
### M5. Search: keyword, vector and hybrid
- Keyword search and why it stays
- Vector search and what it finds
- Hybrid search and combining scores
- Metadata filters
- Choosing for a corpus
- Search failure examples
### M6. Beginner projects (project module)
- Project 1: A question-answering assistant over a small document set, with citations
- Project 2: Chunking comparison on one corpus with a retrieval test set
- Project 3: Keyword versus vector versus hybrid on twenty real queries

## 📶 Level 2: Intermediate

**Objective.** Make retrieval accurate, grounded and measurable.
**Completion list.** A learner can:
- Rewrite and route queries to improve retrieval
- Rerank results and weigh the cost
- Produce grounded answers with citations and a safe "I don't know"
- Model knowledge with metadata, taxonomies and relationships
- Apply per-user access control in retrieval
- Evaluate retrieval and answers separately

### M7. Ranking and reranking
- First-stage retrieval versus reranking
- Cross-encoder and learned rankers, as ideas
- Reciprocal-rank and score fusion
- Diversity and deduplication in results
- Latency and cost of reranking
### M8. Query understanding
- Rewriting vague and conversational queries
- Query expansion and decomposition
- Routing a query to the right source
- Handling multi-turn context in retrieval
- Hypothetical-answer and other generation-assisted retrieval ideas
- Detecting questions the corpus cannot answer
### M9. Building the answer
- Putting evidence in the prompt: ordering and formatting
- Grounding: staying within the sources
- Citations: quoting, linking and checking them
- Conflicting and incomplete evidence
- "I don't know" and escalation
- Answer styles for different users
### M10. Knowledge engineering
- Why structure improves retrieval
- Metadata design and enrichment
- Taxonomies, ontologies and controlled vocabularies
- Entity extraction and linking
- Knowledge graphs: when they help
- Combining graphs and text retrieval
- Keeping knowledge current: ownership and review
### M11. Access control in retrieval
- Permissions as part of retrieval, not an afterthought
- Filtering by user, group and document
- Propagating permission changes
- Leakage paths: caches, citations, summaries
### M12. Evaluating RAG
- Retrieval metrics: recall, precision, rank-aware measures
- Answer metrics: faithfulness, relevance, completeness
- Building a labelled test set
- Judges and their limits (using F13)
- End-to-end versus component evaluation
- Regression testing a RAG system
- Reading results and choosing the next change

## 📶 Level 3: Advanced

**Objective.** Handle hard retrieval problems, failures and scale.
**Completion list.** A learner can:
- Apply multi-hop, agentic and structured-plus-unstructured retrieval
- Diagnose why the right passage was missed and fix it
- Operate a RAG system: freshness, cost, monitoring

### M13. Advanced retrieval
- Multi-hop questions and iterative retrieval
- Agentic retrieval: the model decides what to fetch
- Structured and unstructured data together
- Long-context models versus retrieval
- Retrieval for code, tables and technical content
- Multilingual retrieval
### M14. Failure analysis and improvement
- A taxonomy of RAG failures
- Tracing a bad answer to its stage
- Fixing chunking, embeddings, ranking and prompts
- Improvement loops with evidence
- When to change the data instead of the system
### M15. RAG in operation
- Freshness and update strategies
- Cost per query and ways to reduce it
- Monitoring quality in production
- Caching and answer reuse
- Versioning the corpus, index and prompts together
- Incident handling for RAG
### M16. Advanced projects and capstone (project module)
- Project 4: A failure-analysis report on twenty failed queries, with fixes and measured gains
- Project 5: A knowledge model (metadata, taxonomy, entities) for a domain, with a retrieval comparison
- Capstone: A RAG system with permissions, evaluation, a regression gate and an operations plan
