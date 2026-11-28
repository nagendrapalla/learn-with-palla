// Java course, Module 16, Lesson 4 (n: 80): FileChannel, ByteBuffer state machine & Direct/Mapped buffers.
import { lesson, part, p, t, note, under, code, table, ex } from "./_kit.js";

export default lesson({
  id: "m16-channels-buffers",
  n: 80,
  module: 16,
  packSlug: "m16",
  title: "FileChannel and the ByteBuffer state machine",
  subtitle: "Capacity, position, limit, flip(), clear(), compact(), direct buffers and MappedByteBuffer",
  intro:
    "java.io streams copy one byte array at a time through user space. java.nio Channels read and write directly into ByteBuffer containers that track four cursors—making zero-copy file transfers and memory-mapped I/O possible when you understand flip() and compact().",
  minutes: 13,
  objectives: [
    "Trace ByteBuffer capacity, position, limit and mark through write, flip, read, clear and compact",
    "Use FileChannel with ByteBuffer to read, write and transferTo without loading whole files into heap",
    "Distinguish heap ByteBuffer vs DirectByteBuffer vs MappedByteBuffer trade-offs",
  ],
  parts: [
    part("buffer-state", "The ByteBuffer state machine (position, limit, capacity)", 5,
      table(["Operation", "position", "limit", "Typical use"],
        ["`ByteBuffer.allocate(N)`", "`0`", "`N`", "Ready to write up to `N` bytes into the buffer"],
        ["Write `k` bytes (`put` / `channel.read`)", "`k`", "`N`", "Advances `position` as data fills the buffer"],
        ["`buf.flip()`", "`0`", "`k` (old pos)", "Switch from writing to reading what was written"],
        ["`buf.clear()`", "`0`", "`N`", "Discard/reset state to refill the buffer from scratch"],
        ["`buf.compact()`", "remaining", "`N`", "Keep unread tail bytes at index 0, write right after them"],
      ),
      code(`import java.nio.ByteBuffer;\n\npublic class BufferState {\n    public static void main(String[] args) {\n        ByteBuffer buf = ByteBuffer.allocate(8);\n        buf.put((byte) 'J').put((byte) 'V').put((byte) 'M');\n        System.out.println("written: pos=" + buf.position() + " lim=" + buf.limit());\n        buf.flip();\n        System.out.println("flipped: pos=" + buf.position() + " lim=" + buf.limit());\n        StringBuilder sb = new StringBuilder();\n        while (buf.hasRemaining()) sb.append((char) buf.get());\n        System.out.println(sb.toString());\n    }\n}`, "written: pos=3 lim=8\nflipped: pos=0 lim=3\nJVM", { filename: "BufferState.java" }),
    ),
    part("filechannel-and-direct", "FileChannel, transferTo and direct/mapped buffers", 4,
      p("`FileChannel.open(path, StandardOpenOption...)` reads and writes `ByteBuffer` slices, supports positional `read(buf, offset)`, advisory `tryLock()`/`lock()`, `force(true)` (`fsync`), and `channel.transferTo(...)` which asks the OS kernel to move bytes directly between file descriptors."),
      under("Heap vs Direct vs MappedByteBuffer", [
        p("**`ByteBuffer.allocate(n)` (Heap):** backed by a standard JVM `byte[]`. Cheap to allocate and GC-managed, though native OS I/O calls copy via a temporary off-heap buffer."),
        p("**`ByteBuffer.allocateDirect(n)` (Off-heap):** stored outside the GC heap (`-XX:MaxDirectMemorySize`), avoiding the intermediate copy during socket/file I/O—ideal for long-lived pooled I/O buffers, expensive if allocated per tiny request."),
        p("**`FileChannel.map(...)` (`MappedByteBuffer`):** maps a file region into virtual address space via OS paging. Extremely fast random access, but unmapping waits for GC unless closed via modern `FileChannel.map(..., Arena)` FFM API (Java 22+, covered in Module 30)."),
      ]),
    ),
  ],
  mistakes: [
    t("Calling `buf.get()` right after `buf.put(...)` without `flip()`", "Right after writing 3 bytes, `position == 3` and `limit == capacity`, so reading reads uninitialized zeros past your data!"),
    t("Confusing `clear()` with zeroing bytes", "`buf.clear()` only resets `position = 0` and `limit = capacity`—existing array bytes stay untouched until overwritten."),
  ],
  exercises: [
    ex("predict-flip", "predict", "Trace ByteBuffer position and remaining",
      "Trace `allocate(5)`, writing 2 ints? No, 2 bytes, then `flip()`, reading 1 byte, and `remaining()`.",
      `import java.nio.ByteBuffer;\n\npublic class FlipRemaining {\n    public static void main(String[] args) {\n        ByteBuffer buf = ByteBuffer.allocate(5);\n        buf.put((byte) 10).put((byte) 20);\n        buf.flip();\n        byte first = buf.get();\n        System.out.println(first + " rem=" + buf.remaining());\n    }\n}`,
      "10 rem=1",
      ["After putting 2 bytes, flip sets pos=0, limit=2. Reading 1 leaves pos=1, limit=2 (remaining=1)."],
      `import java.nio.ByteBuffer;\n\npublic class FlipRemaining {\n    public static void main(String[] args) {\n        ByteBuffer buf = ByteBuffer.allocate(5);\n        buf.put((byte) 10).put((byte) 20);\n        buf.flip();\n        byte first = buf.get();\n        System.out.println(first + " rem=" + buf.remaining());\n    }\n}`,
      "remaining() equals limit - position.",
      { filename: "FlipRemaining.java" }),
    ex("predict-compact", "predict", "Trace ByteBuffer.compact() cursor position",
      "Suppose 4 bytes are written, flipped, 1 byte is read, then `compact()` is called.",
      `import java.nio.ByteBuffer;\n\npublic class CompactTrace {\n    public static void main(String[] args) {\n        ByteBuffer buf = ByteBuffer.allocate(6);\n        buf.put((byte) 1).put((byte) 2).put((byte) 3).put((byte) 4);\n        buf.flip();\n        buf.get(); // read 1 byte, 3 remain unread\n        buf.compact();\n        System.out.println("pos=" + buf.position() + " lim=" + buf.limit());\n    }\n}`,
      "pos=3 lim=6",
      ["compact() copies the 3 unread bytes [2,3,4] to indices 0..2 and positions cursor at 3 ready to append."],
      `import java.nio.ByteBuffer;\n\npublic class CompactTrace {\n    public static void main(String[] args) {\n        ByteBuffer buf = ByteBuffer.allocate(6);\n        buf.put((byte) 1).put((byte) 2).put((byte) 3).put((byte) 4);\n        buf.flip();\n        buf.get();\n        buf.compact();\n        System.out.println("pos=" + buf.position() + " lim=" + buf.limit());\n    }\n}`,
      "compact() is essential for partial frame parsing in NIO channels.",
      { filename: "CompactTrace.java" }),
    ex("fix-missing-flip", "fix", "Add buf.flip() before reading from a channel write",
      "Without `buf.flip()`, reading `buf` returns `0 0` from unused slots or writes trailing zeros into `FileChannel`. Fix `FlipFix` so it reads back `'A'` `'B'` (`AB`).",
      `import java.nio.ByteBuffer;\n\npublic class FlipFix {\n    public static void main(String[] args) {\n        ByteBuffer buf = ByteBuffer.allocate(4);\n        buf.put((byte) 'A').put((byte) 'B');\n        // BUG: missing flip before reading!\n        StringBuilder out = new StringBuilder();\n        while (buf.hasRemaining()) {\n            byte b = buf.get();\n            if (b != 0) out.append((char) b);\n        }\n        System.out.println(out.isEmpty() ? "EMPTY" : out.toString());\n    }\n}`,
      "AB",
      ["Call buf.flip() right before the while (buf.hasRemaining()) loop."],
      `import java.nio.ByteBuffer;\n\npublic class FlipFix {\n    public static void main(String[] args) {\n        ByteBuffer buf = ByteBuffer.allocate(4);\n        buf.put((byte) 'A').put((byte) 'B');\n        buf.flip();\n        StringBuilder out = new StringBuilder();\n        while (buf.hasRemaining()) {\n            byte b = buf.get();\n            if (b != 0) out.append((char) b);\n        }\n        System.out.println(out.isEmpty() ? "EMPTY" : out.toString());\n    }\n}`,
      "flip() bounds limit to the bytes actually written and rewinds position to 0.",
      { filename: "FlipFix.java" }),
    ex("fix-endianness", "fix", "Set ByteOrder.LITTLE_ENDIAN before reading a 16-bit short",
      "`ByteBuffer` defaults to `BIG_ENDIAN` (network byte order). Read little-endian bytes `{0x34, 0x12}` as `0x1234` (`4660`) by setting `buf.order(java.nio.ByteOrder.LITTLE_ENDIAN)`.",
      `import java.nio.*;\n\npublic class EndianFix {\n    public static void main(String[] args) {\n        ByteBuffer buf = ByteBuffer.wrap(new byte[]{0x34, 0x12});\n        // BUG: defaults to BIG_ENDIAN (reads 0x3412 = 13330)\n        System.out.println(buf.getShort());\n    }\n}`,
      "4660",
      ["Call buf.order(ByteOrder.LITTLE_ENDIAN); before buf.getShort()."],
      `import java.nio.*;\n\npublic class EndianFix {\n    public static void main(String[] args) {\n        ByteBuffer buf = ByteBuffer.wrap(new byte[]{0x34, 0x12});\n        buf.order(ByteOrder.LITTLE_ENDIAN);\n        System.out.println(buf.getShort());\n    }\n}`,
      "Binary file headers often require explicit LITTLE_ENDIAN ordering (x86/WAV/ZIP).",
      { filename: "EndianFix.java" }),
    ex("complete-filechannel", "complete", "Write and read a String via FileChannel",
      "Write `nio` to a temporary file via `FileChannel` and read it back via `ByteBuffer.allocate(16)` + `flip()`.",
      `import java.io.IOException;\nimport java.nio.ByteBuffer;\nimport java.nio.channels.FileChannel;\nimport java.nio.charset.StandardCharsets;\nimport java.nio.file.*;\n\npublic class ChannelRoundTrip {\n    public static void main(String[] args) throws IOException {\n        Path p = Files.createTempFile("ch-", ".bin");\n        try {
            try (FileChannel out = FileChannel.open(p, StandardOpenOption.WRITE)) {
                out.write(ByteBuffer.wrap("nio".getBytes(StandardCharsets.UTF_8)));
            }
            ByteBuffer inBuf = ByteBuffer.allocate(16);
            try (FileChannel in = FileChannel.open(p, StandardOpenOption.READ)) {
                // TODO: read from channel into inBuf, then flip inBuf
            }
            System.out.println(StandardCharsets.UTF_8.decode(inBuf).toString());
        } finally { Files.deleteIfExists(p); }
    }\n}`,
      "nio",
      ["in.read(inBuf); inBuf.flip();"],
      `import java.io.IOException;\nimport java.nio.ByteBuffer;\nimport java.nio.channels.FileChannel;\nimport java.nio.charset.StandardCharsets;\nimport java.nio.file.*;\n\npublic class ChannelRoundTrip {\n    public static void main(String[] args) throws IOException {\n        Path p = Files.createTempFile("ch-", ".bin");\n        try {\n            try (FileChannel out = FileChannel.open(p, StandardOpenOption.WRITE)) {\n                out.write(ByteBuffer.wrap("nio".getBytes(StandardCharsets.UTF_8)));\n            }\n            ByteBuffer inBuf = ByteBuffer.allocate(16);\n            try (FileChannel in = FileChannel.open(p, StandardOpenOption.READ)) {\n                in.read(inBuf);\n                inBuf.flip();\n            }\n            System.out.println(StandardCharsets.UTF_8.decode(inBuf).toString());\n        } finally { Files.deleteIfExists(p); }\n    }\n}`,
      "Charset.decode reads from position to limit—making flip() mandatory after in.read(inBuf).",
      { filename: "ChannelRoundTrip.java" }),
    ex("build-pack-record", "build", "Pack two ints into an 8-byte ByteBuffer",
      "Write `BufferCodec` with `public static byte[] packPair(int a, int b)` allocating an 8-byte big-endian `ByteBuffer`, putting `a` then `b`, and returning `buf.array()`. Test `packPair(1, 2).length` in `main`.",
      undefined,
      "8",
      ["ByteBuffer.allocate(8).putInt(a).putInt(b).array() fills 8 bytes in big-endian order."],
      `import java.nio.ByteBuffer;\n\npublic class BufferCodec {\n    public static byte[] packPair(int a, int b) {\n        return ByteBuffer.allocate(8).putInt(a).putInt(b).array();\n    }\n\n    public static void main(String[] args) {\n        System.out.println(packPair(1, 2).length);\n    }\n}`,
      "Heap ByteBuffers expose their backing array directly via .array().",
      {
        filename: "BufferCodec.java",
        starter: `public static byte[] packPair(int a, int b) {\n    // TODO: allocate an 8-byte ByteBuffer, putInt(a), putInt(b), return .array()\n    return new byte[0];\n}`,
        tests: `byte[] raw = Exercises.packPair(10, 20);\ncheckEquals(8, raw.length, "8 bytes");\njava.nio.ByteBuffer bb = java.nio.ByteBuffer.wrap(raw);\ncheckEquals(10, bb.getInt(), "first int");\ncheckEquals(20, bb.getInt(), "second int");`,
      }),
  ],
  takeaways: [
    "Always call `flip()` between filling a `ByteBuffer` and reading from it, `clear()` before refilling, and `compact()` to preserve partial frames.",
    "Direct and mapped buffers avoid intermediate heap copies for large/long-lived I/O, at the cost of manual/off-heap resource pressure.",
  ],
  next: {
    id: "m16-serialization-security",
    label: "Next: Serialization & Deserialization Security",
    connection: "Finish Module 16 with Serializable, transient, serialVersionUID and ObjectInputFilter allowlists.",
  },
  references: [
    { title: "Java API Documentation — ByteBuffer & FileChannel", author: "Oracle", year: 2024, note: "NIO buffer invariants and transfer methods." },
  ],
});

