import { overview } from "./_kit.js";

export default overview({
  id: "m28-overview", module: 28,
  title: "Module 28: Advanced File Handling and Serialization",
  subtitle: "Buffering, large files, mmap, atomic writes, binary formats, JSON, pickle and choosing a format",
  intro: "Module 28 teaches you to handle data on disk and on the wire with care. By the end you can read files of any size, write them so that a crash cannot corrupt them, pack binary records, handle compressed and tabular files, serialize your own types, and explain why loading a pickle from an untrusted source is dangerous.",
  objectives: ["Explain the layers of buffered I/O, and read large files with constant memory", "Use mmap, flush, fsync and os.replace", "Pack and unpack binary data with struct, and use gzip, zip and csv", "Encode and decode your own types with json, and stream with JSON Lines", "Use pickle safely, and choose the right format", "Version stored data"],
  fits: "Every program that keeps anything must serialize it. The choices you make here, a format, a way of writing, a rule about trust, last for years, because stored data outlives the code that wrote it.",
  before: ["m27-overview"], beforeNotes: ["Module 27 comes first. This module relies on files, context managers and generators from earlier levels."],
  ids: ["m28-buffered-io", "m28-binary-formats", "m28-serialization", "m28-pickle-safety", "m28-review", "m28-interview"],
  notes: ["Buffering, chunks, mmap, fsync and atomic replacement.", "struct, gzip, zipfile and csv.", "JSON limits, default and object_hook, JSON Lines, TOML and shelve.", "pickle, its risk, signed data, choosing formats and versioning.", "A recap, a mini project, a real-world case and a 15-question quiz.", "The questions asked about these ideas, with answers."],
  aside: ["Practice packs", "Tests for file code use temporary folders, so they leave nothing behind."],
  takeaways: ["Module 28 has four lessons, a review with a mini project and quiz, and an interview-questions page.", "Every lesson ends with six exercises, and most come with tests in the practice pack."],
  next: { id: "m28-buffered-io", connection: "Start with what happens between your write call and the disk." },
});
