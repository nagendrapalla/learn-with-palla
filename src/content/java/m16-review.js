// Java course, Module 16 review.
import { review, q, qs, t } from "./_kit.js";

export default review({
  id: "m16-review",
  module: 16,
  title: "Module 16 review: Java I/O, NIO.2 and Serialization",
  intro:
    "Check that you can layer byte and character streams properly, read/walk files with Path and Files without leaking OS handles, drive ByteBuffer flip/clear/compact, and secure ObjectInputStream with ObjectInputFilter.",
  objectives: [
    "Summarise all five lessons of Module 16 from memory",
    "Build FileIndexerApp.java summarizing non-empty text lines across a tree with NIO.2",
    "Explain why unfiltered ObjectInputStream permits pre-cast gadget execution",
    "Score at least 12 out of 15 on the Module 16 assessment",
  ],
  ids: [
    "m16-io-streams",
    "m16-nio2-files",
    "m16-walking-and-watching",
    "m16-channels-buffers",
    "m16-serialization-security",
  ],
  notes: [
    "Byte streams move raw bytes (EOF is -1 via int); Reader/Writer decode text via Charset (UTF-8 default since Java 18 JEP 400).",
    "Path.of, Files.readString/writeString/copy/mismatch handle everyday files cleanly; close Files.lines in try-with-resources.",
    "Files.walk/find hold open directory handles (always close!) and WatchService reacts to OS file-change events asynchronously.",
    "ByteBuffer flips from write mode to read mode via flip(), rewinds to empty via clear(), and preserves partial unread bytes via compact().",
    "Serializable skips constructors unless it is a Java record; protect ObjectInputStream with ObjectInputFilter ending in ';!*'.",
  ],
  project: {
    short: "Safe Text File Indexer",
    block: {
      title: "FileIndexerApp.java",
      goal: "Create a temporary scratch directory tree, write `.txt` notes using `Files.writeString`, count `.txt` files and total non-blank lines via `Files.walk` + `Files.lines` inside `try-with-resources`, clean up cleanly, and report totals.",
      requirements: [
        "Create a temp directory tree with nested subdirectories using `Files.createTempDirectory` and `Files.createDirectories`",
        "Walk the tree inside `try (var walk = Files.walk(root))` and read each `.txt` with `Files.lines`",
        "Sum `.txt` file count and non-blank lines accurately",
        "Clean up temporary directories in a `finally` block using reverse-sorted `Files.walk` deletion",
      ],
      steps: [
        "Build nested directories and two `.txt` notes plus one `.bin` file.",
        "Walk regular `.txt` files and stream lines lazily inside `try-with-resources`.",
        "Print summary counts and delete temp tree cleanly.",
      ],
      starter: {
        filename: "FileIndexerApp.java",
        code: `import java.io.IOException;\nimport java.nio.file.*;\n\npublic class FileIndexerApp {\n    public static void main(String[] args) throws IOException {\n        // TODO: create temp tree, walk .txt files safely, count non-blank lines, cleanup\n    }\n}\n`,
      },
      stretch: [
        "Filter by `BasicFileAttributes.size()` and track the largest file path.",
        "Support an optional max traversal depth.",
      ],
      solution: {
        filename: "FileIndexerApp.java",
        output: "Files: 2, Lines: 3",
        code: `import java.io.IOException;\nimport java.nio.file.*;\nimport java.util.Comparator;\n\npublic class FileIndexerApp {\n    public static void main(String[] args) throws IOException {\n        Path root = Files.createTempDirectory("indexer-");\n        try {\n            Path sub = Files.createDirectories(root.resolve("docs"));\n            Files.writeString(root.resolve("readme.txt"), "hello\\n\\nworld\\n");\n            Files.writeString(sub.resolve("todo.txt"), "ship\\n");\n            Files.writeString(sub.resolve("ignore.md"), "skip\\n");\n\n            long files = 0;\n            long nonBlankLines = 0;\n            try (var tree = Files.walk(root)) {\n                var txtFiles = tree.filter(Files::isRegularFile)\n                    .filter(p -> p.toString().endsWith(".txt"))\n                    .toList();\n                files = txtFiles.size();\n                for (Path file : txtFiles) {\n                    try (var lines = Files.lines(file)) {\n                        nonBlankLines += lines.filter(l -> !l.isBlank()).count();\n                    }\n                }\n            }\n            System.out.println("Files: " + files + ", Lines: " + nonBlankLines);\n        } finally {\n            try (var cleanup = Files.walk(root)) {\n                for (Path p : cleanup.sorted(Comparator.reverseOrder()).toList()) {\n                    Files.deleteIfExists(p);\n                }\n            }\n        }\n    }\n}`,
      },
      solutionNote:
        "Reverse-order sorting guarantees children are deleted before their parent directories without leaving temp clutter behind.",
    },
  },
  real: {
    lead: "Unfiltered ObjectInputStream endpoints have caused some of the highest-severity Remote Code Execution (RCE) incidents in Java history.",
    helps: [
      t("Pre-cast instantiation bypasses your cast", "Even if you immediately cast readObject() to UserSession, readObject() already constructed and executed arbitrary classes from the byte stream."),
      t("JEP 290 & 415 enforce allowlists before object creation", "ObjectInputFilter checks class names, graph depth and array lengths before deserialization proceeds."),
    ],
    title: "Why deserializing untrusted ObjectInputStream bytes triggers RCE before your cast runs",
    text: "When `ObjectInputStream.readObject()` reads binary bytes, it instantiates every class named inside the stream and invokes custom `readObject()` methods across the object graph *before* returning the root object to your `(ExpectedType) ois.readObject()` cast. Attackers craft chains of standard library / third-party gadget classes whose `readObject()` invokes reflection or commands. **JEP 290 (Java 9)** and **JEP 415 (Java 17)** enforce strict `ObjectInputFilter` allowlists (`\"com.myapp.dto.*;!*\"`) prior to allocation—and modern services prefer JSON or Protobuf for untrusted boundaries altogether.",
    takeaway: "Never call `ObjectInputStream.readObject()` on untrusted input without a strict `;!*` `ObjectInputFilter` allowlist.",
    tryIt: [
      "Inspect `ObjectInputFilter.Config.createFilter(\"java.lang.String;!*\")` in JShell to test allowlist filtering.",
    ],
  },
  quiz: [
    q("concept", "Why does `InputStream.read()` return `int` rather than `byte`?", [
      "So byte values 0..255 do not collide with -1 (End-Of-Stream).",
      "Because Java has no byte array type.",
      "To convert ASCII to UTF-16 automatically.",
      "To improve compression.",
    ], 0, "A byte only holds -128..127, so unsigned 0xFF would collide with EOF (-1)."),
    q("concept", "Starting in **Java 18 (JEP 400)**, what is `Charset.defaultCharset()` when no override flag is given?", [
      "UTF-8 across all operating systems",
      "Windows-1252 on Windows and UTF-8 elsewhere",
      "ISO-8859-1 everywhere",
      "US-ASCII",
    ], 0, "JEP 400 made UTF-8 the default charset across Linux, macOS and Windows."),
    q("concept", "Why MUST `Files.lines(path)` and `Files.walk(dir)` be wrapped in `try-with-resources`?", [
      "They hold open OS file/directory handles that leak file descriptors if unclosed.",
      "Otherwise Java refuses to compile.",
      "They only read the first byte unless closed.",
      "They spawn extra OS processes.",
    ], 0, "Closing the Stream closes the underlying OS file/directory handle deterministically."),
    q("concept", "What does `ByteBuffer.flip()` do?", [
      "Sets limit = position and position = 0 so you can read what was just written.",
      "Deletes all bytes inside the backing array.",
      "Reverses byte endianness.",
      "Moves unread bytes to the end of the buffer.",
    ], 0, "flip() transitions a ByteBuffer from write mode into read mode."),
    q("concept", "Which `ByteBuffer` method keeps unread tail bytes by shifting them to index `0` and placing `position` right after them?", [
      "compact()",
      "clear()",
      "rewind()",
      "flip()",
    ], 0, "compact() prepares a partially drained buffer for additional channel writes."),
    q("concept", "Why should every `Serializable` class declare an explicit `serialVersionUID`?", [
      "So adding/changing helper methods or formatting does not alter the auto-computed UID and throw InvalidClassException on stored objects.",
      "To encrypt the serialized stream automatically.",
      "Because javac refuses to compile without it.",
      "To turn off transient fields.",
    ], 0, "Explicit serialVersionUID keeps version compatibility predictable across builds."),
    q("concept", "What happens to a `transient` field during standard Java serialization?", [
      "It is skipped when writing bytes and restored to its type's zero/null default on readObject().",
      "It throws NotSerializableException.",
      "It is hashed with SHA-256 automatically.",
      "It becomes static.",
    ], 0, "transient marks fields that must not leave memory (secrets, derived caches, streams)."),
    q("concept", "How do you convert a `ObjectInputFilter` pattern like `\"com.app.Order\"` into a strict allowlist?", [
      "Append ';!*' (\"com.app.Order;!*\") so everything unlisted is REJECTED.",
      "Prefix with 'allow:'",
      "Set serialVersionUID = 0",
      "Wrap ObjectInputStream in BufferedInputStream",
    ], 0, "Without ';!*', unlisted classes resolve to UNDECIDED instead of REJECTED."),

    qs("Code calls `Files.writeString(target, text)` and `Files.readString(target)` on a 10 KB config file vs `Files.lines(hugeLog)` on a 20 GB log file.",
      "Why do both methods fit their respective tasks?", [
        "readString loads small files simply into a single String, while Files.lines streams lines lazily in constant memory.",
        "readString streams lazily too.",
        "Files.lines caches all 20 GB in an ArrayList.",
        "Files.writeString only works on Java 8.",
      ], 0, "Match eager readString/writeString for small payloads and try-with-resources Files.lines for large files."),
    qs("Code allocates `ByteBuffer.allocate(16)`, puts 5 bytes, skips `flip()`, and loops `while (buf.hasRemaining()) buf.get()`.",
      "What does the loop actually read?", [
        "The remaining 11 uninitialized zero bytes at indices 5..15, NOT the 5 written bytes!",
        "The 5 written bytes correctly.",
        "Throws BufferOverflowException immediately.",
        "Loops zero times.",
      ], 0, "position is still 5 and limit is 16 without flip()!"),
    qs("You cast `(MyDto) ois.readObject()` thinking only `MyDto` could run code if an attacker supplies bytes.",
      "Why is that unsafe without `ObjectInputFilter`?", [
        "readObject() instantiates and executes any gadget class in the byte stream BEFORE your cast checks the return type.",
        "Casts are checked inside ObjectOutputStream.",
        "Java prevents instantiating non-MyDto classes automatically.",
        "ClassCastException rolls back readObject side effects.",
      ], 0, "Deserialization side effects happen inside readObject() prior to casting."),
    qs("You serialize a **Java `record`** `record Port(int value) implements Serializable {}` with a compact constructor validating `value > 0`.",
      "How does `ObjectInputStream` restore `Port`?", [
        "By invoking the canonical constructor so invariant checks run safely even during deserialization.",
        "It bypasses the constructor like ordinary Serializable classes.",
        "Records cannot implement Serializable.",
        "It strips all fields.",
      ], 0, "Java records serialize via component accessors and deserialize through the canonical constructor."),

    q("advanced", "Compare `ByteBuffer.allocate(n)` vs `ByteBuffer.allocateDirect(n)`.", [
      "allocate uses a GC-managed heap byte[]; allocateDirect allocates native off-heap memory (faster pooled OS I/O, higher allocation/cleanup cost).",
      "allocateDirect is stored inside the String pool.",
      "allocateDirect prevents flipping.",
      "There is zero difference in memory location.",
    ], 0, "Reserve direct buffers for reused I/O pools rather than short-lived tiny allocations."),
    q("advanced", "What does `Files.move(tmp, target, StandardCopyOption.ATOMIC_MOVE, StandardCopyOption.REPLACE_EXISTING)` guarantee when saving files safely?", [
      "Readers never observe a half-written file (write to temp file in same directory, then swap atomically at OS directory level).",
      "Automatically encrypts the target file.",
      "Works across two separate physical disks.",
      "Compresses the file with gzip.",
    ], 0, "Atomic write-temp-then-rename prevents partial-write corruption during crashes."),
    q("advanced", "What does `Files.mismatch(pathA, pathB)` (Java 12+) return when two files have identical bytes?", [
      "-1L (or the 0-based byte offset of the first differing byte if they differ)",
      "0L",
      "true",
      "null",
    ], 0, "Files.mismatch compares two files lazily in chunks and returns -1L on equality."),
  ],
  takeaways: [
    "Close NIO/I/O streams and `Files.lines`/`Files.walk`, track `ByteBuffer` `flip`/`compact`, and avoid raw untrusted `Serializable` payloads.",
  ],
  next: {
    id: "m16-interview",
    label: "Next: Module 16 interview questions",
    connection: "Practise explaining decorators, Files.lines leaks, ByteBuffer states and ObjectInputFilter out loud.",
  },
  references: [
    { title: "Java Secure Coding Guidelines — Serialization & NIO.2", author: "Oracle", year: 2024, note: "Authoritative NIO.2 and deserialization guidance." },
  ],
});

