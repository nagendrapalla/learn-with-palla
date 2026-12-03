# F09. Multimodal AI (T5-12)

<p align="center">
  <strong>Archived reference — not used by the live site.</strong>
</p>

<p align="center">
  <img alt="badge" src="https://img.shields.io/badge/status-archived-64748b?style=flat-square" />
  <img alt="badge" src="https://img.shields.io/badge/site-not%20used-dc2626?style=flat-square" />
</p>

---

Foundation course 9 of 17. Tier: Standard. Levels: Beginner to Advanced. Size: 14 modules, 61 lessons, 7 projects and a capstone.
Prerequisites: F01, F02 (tokens and embeddings), F03 Levels 1 and 2. Basic Python for the code modules.
Program: "Learn AI in 2027" (`../README.md`). Taught once here, for every role. Document processing at scale is
Track D (D3); generative model development is Track E (E9).

**Goal.** A learner can use and combine models that handle images, documents, audio and video, choose between
native multimodal models and pipelines, evaluate multimodal output, and budget its cost.

**Not taught here.** Text-only prompting (F03), retrieval for text (F06), training generative models (E9), ingestion
pipelines at scale (D3).

## 📶 Level 1: Beginner

**Objective.** Use vision, document and audio capabilities correctly.
**Completion list.** A learner can:
- Explain how images, audio and video are turned into tokens or embeddings
- Prompt a vision-language model and judge its answers
- Extract structured data from documents and scans
- Use speech-to-text and text-to-speech in a small application

### M1. Modalities as tokens
- Pixels, samples and frames: the raw forms
- Turning an image into tokens
- Turning audio into tokens
- Resolution, length and cost
- Multimodal embeddings: one space for text and images
### M2. Vision-language models
- What they can do: describe, read, locate, compare, reason
- Prompting with images
- Common failures: counting, small text, spatial relations
- Image resolution and detail
- Several images in one request
- Evaluating image answers
### M3. Documents
- Documents are layout, not just text
- OCR versus reading a page directly
- Tables, forms, charts and handwriting
- Structured extraction with a schema
- Scans and photos: quality problems
- Choosing an approach for a document type
### M4. Audio
- Speech-to-text: accuracy, languages and speakers
- Text-to-speech: voices, control and limits
- Speech understanding beyond transcripts
- Real-time versus batch audio
- Privacy and consent in audio
### M5. Beginner projects (project module)
- Project 1: A receipt reader that returns validated structured data
- Project 2: A voice note summarizer with speaker labels
- Project 3: A photo question-answering tool with an evaluation set

## 📶 Level 2: Intermediate

**Objective.** Combine modalities into reliable pipelines and judge them.
**Completion list.** A learner can:
- Process video within a cost budget
- Choose between a native multimodal model and a pipeline of specialist models
- Build multimodal retrieval
- Evaluate multimodal systems without a single right answer

### M6. Video
- Frames, time and audio together
- Sampling frames: the cost and accuracy trade-off
- Summarizing, searching and answering over video
- Long videos: chunking and indexing
- Cost estimation for video features
### M7. Generating media
- Image generation: what is controllable
- Editing and variation
- Audio and music generation: capabilities and limits
- Video generation: where it stands
- Prompting generative media models
- Provenance and disclosure
### M8. Pipelines versus native models
- A pipeline of specialists: OCR, vision, speech, text
- A native multimodal model: one call
- Accuracy, latency, cost and control compared
- Error propagation in pipelines
- Choosing with a measurement
- Hybrid designs
### M9. Multimodal retrieval
- Embedding images, audio and text into one space
- Retrieving images from text and the reverse
- Document-page retrieval
- Combining modalities in ranking
- Evaluating multimodal retrieval
### M10. Evaluating multimodal systems
- Why single right answers are rare
- Task-based, rubric-based and human evaluation
- Building a multimodal test set
- Judge models for images and audio, and their limits
- Slices: lighting, accents, layouts, languages
- Regression testing
### M11. Intermediate projects (project module)
- Project 4: A mixed-format document intake pipeline with a measured error rate
- Project 5: A pipeline-versus-native comparison on one task, with cost and accuracy results
- Project 6: A multimodal search over images and captions

## 📶 Level 3: Advanced

**Objective.** Deploy multimodal features responsibly.
**Completion list.** A learner can:
- Assess the risks of generated and analysed media
- Design a multimodal feature with budgets and safeguards

### M12. Risks and responsibility
- Deepfakes and synthetic media
- Consent, privacy and biometric data
- Bias across skin tones, accents and languages
- Provenance and watermarking, as ideas and their limits
- Accessibility: multimodal features that help
- Policy and disclosure
### M13. Designing multimodal products
- Latency budgets for multimodal interaction
- Real-time voice and vision interaction
- Cost control for media-heavy features
- Failure handling and fallbacks
- Privacy by design for media
### M14. Advanced projects and capstone (project module)
- Project 7: A risk assessment for a multimodal feature with mitigations
- Capstone: A multimodal assistant that reads documents and images, answers by voice, with an evaluation set, a cost model and a safeguards review
