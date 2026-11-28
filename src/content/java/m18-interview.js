// Java course, Module 18, Interview questions.
import { interview, a, code } from "./_kit.js";

export default interview({
  id: "m18-interview",
  module: 18,
  title: "Module 18 interview questions",
  about: "URI vs URL DNS flaw, TCP byte streams & framing, timeouts, HttpClient and Virtual Threads",
  basic: [
    a("Why is `java.net.URI` preferred over `java.net.URL` for storing endpoints and map keys?", "basic", [
      "`URL.equals()` and `URL.hashCode()` perform blocking DNS lookups to compare resolved IP addresses, making collections fragile and slow offline. `URI` compares pure parsed components in memory, and **Java 20** deprecated `new URL(String)` in favor of `URI.create(s).toURL()`.",
    ]),
    a("Compare TCP (`Socket`/`ServerSocket`) vs UDP (`DatagramSocket`).", "basic", [
      "TCP establishes a reliable, ordered, congestion-controlled byte stream between two endpoints (ideal for HTTP, chat, database protocols). UDP sends connectionless best-effort datagrams with packet boundaries preserved and lower overhead, accepting dropped or reordered packets (ideal for telemetry, DNS, real-time games).",
    ]),
    a("Why shouldn't you create a new `HttpClient` per request without closing it?", "basic", [
      "Each `HttpClient` allocates its own internal selector thread(s) and connection pool. Reuse one shared `HttpClient` across an application—or use Java 21+ `try (HttpClient c = HttpClient.newHttpClient())` for short-lived utilities.",
    ]),
  ],
  intermediate: [
    a("What does 'TCP is a byte stream, not a message stream' mean, and how do you solve it in Java?", "intermediate", [
      "A single `OutputStream.write(...)` of 2 KB might arrive as two separate `read()` calls (e.g. 512 bytes + 1536 bytes), or two small writes may coalesce into one `read()`. Solve it with explicit framing: line delimiters (`BufferedReader.readLine()`) for single-line text, or 4-byte length prefixes (`DataOutputStream.writeInt` + `DataInputStream.readFully`) for arbitrary binary/JSON payloads.",
    ], code(`import java.io.*;\npublic class LenRead {\n    public static byte[] nextFrame(DataInputStream dis, int maxLen) throws IOException {\n        int n = dis.readInt();\n        if (n < 0 || n > maxLen) throw new IllegalArgumentException("bad len");\n        byte[] b = new byte[n];\n        dis.readFully(b);\n        return b;\n    }\n    public static void main(String[] args) throws Exception {\n        var out = new ByteArrayOutputStream();\n        try (var dos = new DataOutputStream(out)) { dos.writeInt(2); dos.writeBytes("OK"); }\n        System.out.println(new String(nextFrame(new DataInputStream(new ByteArrayInputStream(out.toByteArray())), 64)));\n    }\n}`, "OK", { filename: "LenRead.java" })),
    a("What timeouts must be configured on network clients and why?", "intermediate", [
      "Configure **both** a connect timeout (`socket.connect(addr, ms)` or `HttpClient.Builder.connectTimeout`) to fail fast on unreachable/firewalled hosts AND a read/request timeout (`socket.setSoTimeout(ms)` or `HttpRequest.Builder.timeout`) so stalled peers cannot wedge worker threads forever.",
    ]),
    a("How does `java.net.http.HttpClient` improve over legacy `HttpURLConnection`?", "intermediate", [
      "`HttpClient` (Java 11+) supports HTTP/2 multiplexing cleanly, exposes immutable thread-safe builders, handles sync (`send`) and `CompletableFuture` async (`sendAsync`), streams reactive `BodyPublishers`/`BodyHandlers`, and supports `AutoCloseable` (Java 21+).",
    ]),
  ],
  advanced: [
    a("When building a multi-client TCP server in modern Java 21+, compare NIO `Selector` loops vs Virtual Threads per connection.", "advanced", [
      "Non-blocking NIO `Selector` loops scale to tens of thousands of sockets on a single thread but force complicated state-machine framing across partial `ByteBuffer` reads. Java 21 **Virtual Threads** (`Thread.ofVirtual().start(...)`) let you write straightforward blocking `Socket`/`BufferedReader` handlers while automatically unmounting from OS carrier threads whenever a socket blocks on I/O.",
    ]),
    a("What happens if a client leaves an `HttpResponse<InputStream>` unread or unclosed?", "advanced", [
      "Unlike `BodyHandlers.ofString()` or `discarding()`, `BodyHandlers.ofInputStream()` returns an open response stream tied to the connection/HTTP2 stream—failing to read to EOF or `close()` it leaks connection slots.",
    ]),
  ],
  takeaways: [
    "Keep endpoints as `URI`, guard connect and read timeouts, frame TCP payloads defensively, and choose `HttpClient` sync (on Virtual Threads) or `sendAsync` deliberately.",
  ],
  next: {
    id: "m19-overview",
    label: "Next: Module 19 — JDBC Core Database Connectivity",
    connection: "Move from HTTP/socket protocols into relational databases with Pure Core Java JDBC.",
  },
  references: [
    { title: "Java API Documentation — java.net.http & Socket", author: "Oracle", year: 2024, note: "Authoritative Java networking specifications." },
  ],
});

