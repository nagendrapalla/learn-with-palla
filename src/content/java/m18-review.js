// Java course, Module 18 review.
import { review, q, qs, t } from "./_kit.js";

export default review({
  id: "m18-review",
  module: 18,
  title: "Module 18 review: Core Java Networking",
  intro:
    "Check that you avoid URL DNS hazards with URI, bound connect/read timeouts, frame TCP payloads cleanly, and drive HttpClient sync/async requests and HttpServer.",
  objectives: [
    "Summarise all three lessons of Module 18 from memory",
    "Build HealthProbeApp.java serving /health on loopback HttpServer and querying it via HttpClient",
    "Explain why java.net.URL.equals() blocks on DNS and why URL(String) was deprecated in Java 20",
    "Score at least 12 out of 15 on the Module 18 assessment",
  ],
  ids: [
    "m18-sockets-uri",
    "m18-httpclient",
    "m18-simple-server-and-framing",
  ],
  notes: [
    "URI parses safely without DNS; new URL(String) is deprecated (use uri.toURL()); Socket needs connect + SO_TIMEOUT.",
    "HttpClient reuses HTTP/2 pools cleanly, offers send() and CompletableFuture sendAsync(), and is AutoCloseable since Java 21.",
    "SimpleFileServer / jwebserver (Java 18+) serves static directories locally, and DataInputStream.readFully handles framed TCP reads.",
  ],
  project: {
    short: "Loopback Health Check Server & HttpClient Probe",
    block: {
      title: "HealthProbeApp.java",
      goal: "Start a local `HttpServer` exposing `/health` (`200 OK`, body `status=UP`) on an ephemeral loopback port, probe it concurrently via `HttpClient.sendAsync`, verify status 200, and shut down cleanly.",
      requirements: [
        "Bind `HttpServer` to `InetAddress.getLoopbackAddress()` and ephemeral port `0`",
        "Probe via `HttpClient` with explicit `connectTimeout` and request `.timeout`",
        "Verify HTTP 200 and body `status=UP`, stopping server and closing client in `try/finally`",
      ],
      steps: [
        "Start `HttpServer` returning `200` and `status=UP` on `/health`.",
        "Build `HttpClient` inside `try-with-resources` (Java 21+) and fire `sendAsync`.",
        "Print status + body and stop the server cleanly.",
      ],
      starter: {
        filename: "HealthProbeApp.java",
        code: `import com.sun.net.httpserver.HttpServer;\nimport java.net.*;\nimport java.net.http.*;\n\npublic class HealthProbeApp {\n    public static void main(String[] args) throws Exception {\n        // TODO: start loopback HttpServer on /health and query with HttpClient\n    }\n}\n`,
      },
      stretch: [
        "Send two parallel probes with `CompletableFuture.allOf` and verify both succeed.",
        "Return `503` on unknown routes and handle non-2xx gracefully.",
      ],
      solution: {
        filename: "HealthProbeApp.java",
        output: "Probe: 200 status=UP",
        code: `import com.sun.net.httpserver.HttpServer;\nimport java.net.*;\nimport java.net.http.*;\nimport java.nio.charset.StandardCharsets;\nimport java.time.Duration;\n\npublic class HealthProbeApp {\n    public static void main(String[] args) throws Exception {\n        HttpServer srv = HttpServer.create(new InetSocketAddress(InetAddress.getLoopbackAddress(), 0), 0);\n        srv.createContext("/health", ex -> {\n            byte[] b = "status=UP".getBytes(StandardCharsets.UTF_8);\n            ex.sendResponseHeaders(200, b.length);\n            try (var os = ex.getResponseBody()) { os.write(b); }\n        });\n        srv.start();\n        try (HttpClient client = HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(2)).build()) {\n            HttpRequest req = HttpRequest.newBuilder(URI.create("http://127.0.0.1:" + srv.getAddress().getPort() + "/health"))\n                .timeout(Duration.ofSeconds(2))\n                .GET()\n                .build();\n            HttpResponse<String> res = client.sendAsync(req, HttpResponse.BodyHandlers.ofString()).join();\n            System.out.println("Probe: " + res.statusCode() + " " + res.body());\n        } finally {\n            srv.stop(0);\n        }\n    }\n}`,
      },
      solutionNote:
        "Binding ephemeral port 0 on 127.0.0.1 guarantees local HTTP tests run deterministically with zero port clashes.",
    },
  },
  real: {
    lead: "Storing java.net.URL keys inside a HashMap or HashSet caused mysterious production freezes whenever DNS went slow or offline.",
    helps: [
      t("URI avoids network lookups completely", "URI.equals and URI.hashCode compare parsed string components purely in CPU memory."),
      t("Java 20 deprecated new URL(String)", "URI.create(s).toURL() rejects malformed syntax earlier and encourages safe URI handling."),
    ],
    title: "Why URL.equals() performs blocking DNS lookups and why Java 20 deprecated URL constructors",
    text: "Historically, `java.net.URL.equals(Object)` resolved both URL hostnames over DNS to check whether two hostnames pointed to the same IP address! Putting `URL` instances into a `HashSet` or `HashMap` inside unit tests or servers silently stalled threads whenever DNS timed out, and `equals()` changed results dynamically across DNS changes. **Java 20 deprecated all `URL(...)` constructors**, steering developers to parse with `URI` and convert via `uri.toURL()` only if a legacy library demands `URL`.",
    takeaway: "Use `java.net.URI` everywhere in domain models, configs, sets and maps.",
    tryIt: [
      "Inspect `URI.create(\"https://example.com\").equals(URI.create(\"https://example.com\"))`—pure CPU string/component comparison, zero DNS!",
    ],
  },
  quiz: [
    q("concept", "Why should you store `URI` rather than `URL` in `HashSet` or `HashMap` keys?", [
      "URL.equals and URL.hashCode perform blocking DNS network lookups, whereas URI operates strictly in memory.",
      "URL does not implement equals().",
      "URI automatically downloads HTTPS certificates.",
      "URL is limited to FTP.",
    ], 0, "Never use java.net.URL as a Map/Set key."),
    q("concept", "What changed for `new URL(String)` in **Java 20**?", [
      "All public URL constructors were deprecated in favor of URI.create(str).toURL() or URI.toURL().",
      "URL class was deleted.",
      "URL became async.",
      "URL stopped supporting HTTPS.",
    ], 0, "Parse with URI and call toURL() only when legacy signatures require URL."),
    q("concept", "Why is setting `socket.setSoTimeout(3000)` insufficient by itself if a server host is unreachable?", [
      "setSoTimeout only bounds read() calls after connecting; use socket.connect(addr, connectTimeoutMs) to bound the TCP handshake too!",
      "setSoTimeout sets UDP timeouts only.",
      "Java ignores setSoTimeout on localhost.",
      "connect() defaults to 10ms.",
    ], 0, "Configure BOTH connect timeout and read timeout on every network client."),
    q("concept", "Why does TCP require framing (newlines or length prefixes) while UDP `DatagramPacket` preserves message boundaries?", [
      "TCP presents a continuous unstructured byte stream that the kernel splits/coalesces freely; UDP sends discrete datagrams.",
      "TCP encrypts packet boundaries.",
      "UDP retries lost packets automatically.",
      "TCP cannot carry text.",
    ], 0, "TCP is a byte stream, never a message stream."),
    q("concept", "Why should you prefer `DataInputStream.readFully(buf)` over `InputStream.read(buf)` when reading a fixed-length TCP frame?", [
      "InputStream.read(buf) may return a partial read (< buf.length) when TCP packets arrive fragmented; readFully loops until the exact byte count completes or throws EOFException.",
      "readFully compresses bytes.",
      "read(buf) blocks forever even if bytes arrive.",
      "readFully spawns a new thread.",
    ], 0, "Always handle short reads on sockets; readFully handles that loop cleanly."),
    q("concept", "What lifecycle improvement arrived on `java.net.http.HttpClient` in **Java 21**?", [
      "HttpClient now implements AutoCloseable (close(), shutdown(), awaitTermination) for clean resource cleanup in try-with-resources.",
      "HttpClient became mutable.",
      "sendAsync was removed.",
      "HTTP/1.1 support was removed.",
    ], 0, "Reuse one HttpClient across an app or manage short-lived ones cleanly with try-with-resources in Java 21+."),
    q("concept", "Which JDK command/class added in **Java 18 (JEP 408)** spins up a lightweight static HTTP file server for prototyping?", [
      "jwebserver CLI / com.sun.net.httpserver.SimpleFileServer",
      "java.net.ApacheServer",
      "jhttpd",
      "HttpClient.serve()",
    ], 0, "SimpleFileServer serves static directories quickly without any third-party dependency."),
    q("concept", "What does `HttpRequest.newBuilder().timeout(Duration.ofSeconds(5))` bound?", [
      "Maximum time allowed for the complete HTTP request/response exchange before throwing HttpTimeoutException.",
      "Only the DNS lookup.",
      "Maximum JVM uptime.",
      "Thread pool size.",
    ], 0, "Combine client connectTimeout with per-request timeout."),

    qs("A socket program writes `out.println(\"hello\")` with `new PrintWriter(socket.getOutputStream())` (omitting `true` autoFlush), then calls `in.readLine()`.",
      "Why do client and server hang waiting for each other?", [
        "PrintWriter buffered 'hello' in memory without flushing it over TCP while waiting for the server reply that never comes.",
        "TCP drops strings under 10 chars.",
        "readLine() throws IOException immediately.",
        "PrintWriter only writes to files.",
      ], 0, "Pass autoFlush=true or call out.flush() before reading."),
    qs("Code parses `URI u = URI.create(\"https://example.com/docs\")` and calls `u.getPort()`.",
      "What value returns?", [
        "-1 (because no explicit port number appeared in the URI string).",
        "443",
        "80",
        "0",
      ], 0, "URI.getPort() reports -1 when omitted; map scheme defaults when needed."),
    qs("A TCP receiver sees `int len = dis.readInt()` from an untrusted network peer and immediately allocates `new byte[len]`.",
      "What vulnerability exists here?", [
        "Sending 4 bytes encoding len = Integer.MAX_VALUE crashes the receiver with OutOfMemoryError (or NegativeArraySizeException).",
        "DataInputStream rejects ints > 255.",
        "Java ignores array allocations inside sockets.",
        "TCP caps reads at 64 bytes automatically.",
      ], 0, "Enforce strict min/max protocol frame limits before allocating buffers."),
    qs("Code calls `client.sendAsync(req, HttpResponse.BodyHandlers.discarding())` for 50 fire-and-forget webhooks.",
      "Why is `BodyHandlers.discarding()` better than ignoring response bodies manually?", [
        "It drains/closes underlying HTTP response streams properly so connections return to the pool instead of leaking.",
        "It skips sending the HTTP request altogether.",
        "It retries failed 500s automatically.",
        "It converts HTML to JSON.",
      ], 0, "Consuming/discarding the response body cleanly frees HTTP/1.1 connections and HTTP/2 streams."),

    q("advanced", "Why does `SimpleFileServer` / `jwebserver` default to binding `127.0.0.1` rather than wildcard `0.0.0.0`?", [
      "As a security precaution so ad-hoc local prototyping servers are not accidentally exposed on untrusted public Wi-Fi/LAN networks.",
      "Because Java cannot bind 0.0.0.0.",
      "Because HTTP/2 forbids 0.0.0.0.",
      "For faster DNS.",
    ], 0, "Loopback default reduces accidental exposure unless -b is explicitly configured."),
    q("advanced", "When choosing between `HttpClient.send()` (sync) and `sendAsync()` (async) in Java 21+ with Virtual Threads, which guideline applies?", [
      "Synchronous send() on Virtual Threads reads cleanly with try/catch without losing throughput; use sendAsync() when composing CompletableFuture fan-out pipelines directly.",
      "send() still pins carrier threads in Java 21.",
      "sendAsync() only works with UDP.",
      "Virtual Threads cannot call HttpClient.send().",
    ], 0, "Socket I/O inside java.net.http parks Virtual Threads cleanly rather than consuming OS platform threads."),
    q("advanced", "What happens on `DatagramSocket.receive(pkt)` if you construct `new String(pkt.getData(), UTF_8)` instead of `new String(pkt.getData(), 0, pkt.getLength(), UTF_8)`?", [
      "Trailing zero bytes from the larger reusable buffer leak into the decoded String!",
      "It throws IndexOutOfBoundsException.",
      "Java trims trailing zeros automatically.",
      "It doubles the UDP port.",
    ], 0, "Always slice UDP packet arrays by [0 .. pkt.getLength())."),
  ],
  takeaways: [
    "Favor `URI`, enforce both connect and request/read timeouts, frame TCP payloads explicitly, and reuse `HttpClient` cleanly.",
  ],
  next: {
    id: "m18-interview",
    label: "Next: Module 18 interview questions",
    connection: "Practise explaining URI vs URL, TCP framing, timeouts and HttpClient architecture.",
  },
  references: [
    { title: "Java API Documentation — java.net & java.net.http", author: "Oracle", year: 2024, note: "URI, Socket, HttpClient and SimpleFileServer." },
  ],
});

