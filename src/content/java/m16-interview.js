// Java course, Module 16, Interview questions.
import { interview, a, code } from "./_kit.js";

export default interview({
  id: "m16-interview",
  module: 16,
  title: "Module 16 interview questions",
  about: "java.io decorators, NIO.2 Path/Files handles, ByteBuffer states and deserialization security",
  basic: [
    a("What is the difference between `InputStream`/`OutputStream` and `Reader`/`Writer`?", "basic", [
      "`InputStream`/`OutputStream` read and write raw 8-bit bytes for binary formats (images, archives, sockets). `Reader`/`Writer` handle 16-bit character streams and convert bytes to characters using an explicit or default `Charset`.",
    ]),
    a("Why does `InputStream.read()` return `int` instead of `byte`?", "basic", [
      "A valid byte covers `0..255` (`0x00..0xFF`), so Java widens returned data bytes into `0..255` inside `int` and reserves `-1` strictly for end-of-stream.",
    ]),
    a("Why does wrapping `FileOutputStream` in `BufferedOutputStream` improve performance?", "basic", [
      "Writing bytes one at a time makes an OS system call per byte; `BufferedOutputStream` batches small writes in an in-memory buffer and flushes large chunks to the OS kernel much less frequently.",
    ]),
    a("How did Java 18 (JEP 400) improve file encoding reliability?", "basic", [
      "Java 18 standardized `Charset.defaultCharset()` to **UTF-8** across Windows, macOS and Linux, eliminating platform-specific mojibake when `Charset` is omitted—though specifying `StandardCharsets.UTF_8` remains helpful when targeting Java 8–17.",
    ]),
  ],
  intermediate: [
    a("Why must `Files.lines(path)` and `Files.walk(dir)` always be closed with `try-with-resources`?", "intermediate", [
      "Both return lazy `Stream` instances backed by open OS file descriptors or directory streams. Failing to close them leaks native handles until GC runs—eventually hitting `Too many open files`.",
    ]),
    a("Explain what `ByteBuffer.flip()`, `clear()` and `compact()` do.", "intermediate", [
      "`flip()` switches from write mode to read mode (`limit = position; position = 0`). `clear()` resets cursor bounds for writing from scratch (`position = 0; limit = capacity`). `compact()` copies unread bytes between `position` and `limit` to the start and positions right after them so partial packets can accumulate.",
    ], code(`import java.nio.ByteBuffer;\npublic class FlipSummary {\n    public static void main(String[] args) {\n        ByteBuffer b = ByteBuffer.allocate(8);\n        b.put((byte) 'O').put((byte) 'K');\n        b.flip();\n        System.out.println((char) b.get() + "" + (char) b.get());\n    }\n}`, "OK", { filename: "FlipSummary.java" })),
    a("How do you implement crash-safe atomic file writes in NIO.2?", "intermediate", [
      "Write the complete content to a temporary sibling file inside the **same directory** (same filesystem volume), flush, and call `Files.move(temp, target, StandardCopyOption.ATOMIC_MOVE, StandardCopyOption.REPLACE_EXISTING)`.",
    ]),
    a("Compare heap `ByteBuffer.allocate` vs direct `ByteBuffer.allocateDirect`.", "intermediate", [
      "Heap buffers wrap a GC-managed `byte[]` inside the Java heap (fast allocation, temporary native copy during OS I/O). Direct buffers live off-heap (`-XX:MaxDirectMemorySize`) so OS channel/socket I/O can access memory directly without an extra copy—best pooled rather than allocated per tiny request.",
    ]),
  ],
  advanced: [
    a("Why is native Java deserialization (`ObjectInputStream.readObject()`) dangerous on untrusted bytes, and how does `ObjectInputFilter` mitigate it?", "advanced", [
      "`readObject()` reads class descriptors from the stream and instantiates classes + invokes custom `readObject()` hooks *before* the caller's type cast executes. Classpath gadget chains can achieve RCE. `ObjectInputFilter` (JEP 290/415) validates class allowlists (`\"com.example.dto.*;!*\"`), graph depth and array limits prior to allocation.",
    ]),
    a("How do Java `record` types behave differently from normal `Serializable` classes?", "advanced", [
      "Normal `Serializable` classes reconstruct instances via reflection bypassing constructors and validation checks. A `Serializable` Java `record` writes its components and deserializes strictly through its **canonical constructor**, preserving all validation invariants.",
    ]),
  ],
  takeaways: [
    "Choose buffered decorators or NIO.2 `Files`, never leak lazy directory/line `Stream`s, track `ByteBuffer` `flip`/`compact`, and isolate untrusted inputs away from raw `ObjectInputStream`.",
  ],
  next: {
    id: "m17-overview",
    label: "Next: Module 17 — Regular Expressions, Annotations and Reflection",
    connection: "Move from I/O boundaries to Pattern/Matcher, custom annotations, strong encapsulation and runtime reflection.",
  },
  references: [
    { title: "Java API Documentation — java.io, java.nio & Serialization", author: "Oracle", year: 2024, note: "NIO.2 and JEP 290/415 specifications." },
  ],
});

