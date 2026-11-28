// Java course, Module 16 overview.
import { overview } from "./_kit.js";

export default overview({
  id: "m16-overview",
  module: 16,
  title: "Module 16: Java I/O, NIO.2 and Serialization",
  subtitle: "Byte/character streams, Path/Files, FileChannel, ByteBuffer and serialization security",
  intro:
    "Reading configuration, streaming multi-gigabyte logs, watching directories and exchanging data safely all depend on Java's I/O and NIO.2 APIs. This module moves from classic java.io stream decorators to Path/Files, ByteBuffer internals and why Java serialization needs strict ObjectInputFilter allowlists.",
  objectives: [
    "Distinguish byte streams (InputStream/OutputStream) from character streams (Reader/Writer) and UTF-8 defaults (Java 18+)",
    "Manipulate paths, small text files and multi-GB line streams safely with Path.of, Files and try-with-resources",
    "Walk directory trees with Files.walk/find/FileVisitor and monitor filesystem events via WatchService",
    "Trace ByteBuffer capacity/position/limit/flip/compact mechanics and heap vs direct buffers",
    "Explain Serializable pitfalls, transient, serialVersionUID and ObjectInputFilter allowlists",
  ],
  fits:
    "Module 15 handled time; Module 16 connects Core Java programs to the filesystem, buffers and binary formats before Modules 18–19 cover Networking and JDBC.",
  before: ["m15-review"],
  beforeNotes: ["Remember try-with-resources and LIFO closing order from Module 9—every I/O stream and Files.lines stream relies on it."],
  ids: [
    "m16-io-streams",
    "m16-nio2-files",
    "m16-walking-and-watching",
    "m16-channels-buffers",
    "m16-serialization-security",
    "m16-review",
    "m16-interview",
  ],
  notes: [
    "Byte vs character streams, buffered decorators, flushing and Java 18 UTF-8 default.",
    "Path.of, Files.readString/writeString/copy/mismatch and closing Files.lines.",
    "Files.walk, Files.find, SimpleFileVisitor, BasicFileAttributes and WatchService.",
    "FileChannel, ByteBuffer state machine (flip/clear/compact), direct buffers and MappedByteBuffer.",
    "Serializable, serialVersionUID, transient, custom hooks, deserialization gadgets and ObjectInputFilter.",
    "A recap, SafeNotePad mini project, deserialization allowlist case and a 15-question quiz.",
    "Interview questions on Reader vs InputStream, Files.lines leaks, ByteBuffer.flip and Serializable security.",
  ],
  aside: [
    "Always close Files.lines and Files.walk!",
    "`Files.lines(path)` and `Files.walk(dir)` hold an open OS directory/file handle inside the returned `Stream`. Always wrap them in `try (Stream<String> lines = Files.lines(path))`!",
  ],
  takeaways: [
    "Module 16 has five lessons, a review with mini project and quiz, and an interview-questions page.",
    "Tested helpers go into the Module 16 practice pack.",
  ],
  next: {
    id: "m16-io-streams",
    connection: "Start with byte vs character streams, decorator layering and Java 18 UTF-8 defaults.",
  },
});

