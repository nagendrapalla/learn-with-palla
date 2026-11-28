// Java course, Module 17 overview.
import { overview } from "./_kit.js";

export default overview({
  id: "m17-overview",
  module: 17,
  title: "Module 17: Regular Expressions, Annotations and Reflection",
  subtitle: "Pattern/Matcher engines, custom annotations, runtime reflection, strong encapsulation and MethodHandles",
  intro:
    "Before Java frameworks ever enter the picture, Core Java itself ships Pattern/Matcher for structured text extraction, @Retention annotations for declarative metadata, and java.lang.reflect + MethodHandles for inspecting and invoking code dynamically at runtime.",
  objectives: [
    "Pre-compile Pattern instances, extract named capture groups, use lookarounds cleanly and spot catastrophic backtracking (ReDoS)",
    "Declare custom @interface annotations with @Target, @Retention and repeatable containers, and distinguish SOURCE/CLASS/RUNTIME",
    "Inspect classes, fields, records and methods at runtime via Class<?>/Reflection while respecting JPMS strong encapsulation",
    "Use java.lang.reflect.Proxy and MethodHandles/VarHandles cleanly—and know when NOT to reach for reflection",
  ],
  fits:
    "Module 16 read raw text and serialized graphs; Module 17 shows how Pure Core Java inspects text patterns and runtime class metadata cleanly, paving the way for Networking (m18), JDBC (m19) and reflection/annotation projects (m21, m32).",
  before: ["m16-review"],
  beforeNotes: ["Remember immutable types, String internals and Serialization safety before using dynamic reflection."],
  ids: [
    "m17-regex-pattern-matcher",
    "m17-annotations",
    "m17-reflection-and-encapsulation",
    "m17-proxies-methodhandles",
    "m17-review",
    "m17-interview",
  ],
  notes: [
    "Pattern, Matcher, find vs matches, named capturing groups, lazy quantifiers, lookaround and ReDoS.",
    "Standard annotations, custom @interface definitions, @Target/@Retention/@Repeatable and runtime inspection.",
    "Class<?>, Constructor/Field/Method reflection, RecordComponent, setAccessible and strong encapsulation limits.",
    "Dynamic Proxy, MethodHandles, Lookup access rules and performance/safety comparisons vs direct calls.",
    "A recap, MiniConfigValidator project, ReDoS & reflection encapsulation case and a 15-question quiz.",
    "Interview questions on find vs matches, ReDoS, RetentionPolicy, setAccessible and MethodHandles.",
  ],
  aside: [
    "Pre-compile static final Patterns!",
    "Never put `Pattern.compile(...)` or `String.matches(...)` inside a hot loop: `Pattern.compile` builds an NFA state machine every call. Hoist regexes into `private static final Pattern` constants.",
  ],
  takeaways: [
    "Module 17 has four lessons, a review with mini project and quiz, and an interview page.",
    "Tested helpers compile into the Module 17 practice pack (`Exercises.java` + `TestExercises.java`).",
  ],
  next: {
    id: "m17-regex-pattern-matcher",
    connection: "Start with Pattern, Matcher, named groups and preventing ReDoS backtracking.",
  },
});

