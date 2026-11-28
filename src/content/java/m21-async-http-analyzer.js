// Module 21, Project 2: Async HTTP client and response analyzer.
import { project, p, h3, table } from "./_kit.js";

export default project({
  id: "m21-async-http-analyzer",
  n: 97,
  base: 95,
  module: 21,
  title: "Project 2: Async HTTP client and response analyzer",
  subtitle: "HttpClient.sendAsync fan-out, CompletableFuture.allOf, timeouts and status reporting",
  intro:
    "Build an async HTTP health and content-length analyzer that probes multiple endpoints simultaneously using Java 11+ HttpClient.sendAsync(), captures per-URL status/errors without failing the entire batch, and prints sorted response analytics.",
  uses: "Modules 13, 14, 15 and 18: Streams, Collectors, Instant/Duration and java.net.http.HttpClient",
  minutes: 30,
  objectives: [
    "Fan out concurrent HTTP GET requests with sendAsync() and wait with CompletableFuture.allOf",
    "Measure per-endpoint Duration and capture partial failures cleanly via .exceptionally(...)",
    "Aggregate status code groups and fastest/slowest metrics via Streams",
  ],
  plan: [
    p("Spin up a fast loopback `HttpServer` serving `/ok`, `/slow` and `/err` so you can probe HTTP 200, HTTP 500 and body metrics reproducibly offline."),
    h3("Pieces"),
    table(["Piece", "Role"],
      ["`ProbeResult` record", "Immutable `(String path, int status, int bytes)` capturing each completed check."],
      ["`probeAll` helper", "Builds `HttpRequest`s with explicit timeouts, calls `sendAsync`, handles errors cleanly, returns sorted `List<ProbeResult>`."],
    ),
  ],
  project: {
    title: "AsyncHttpAnalyzerApp",
    goal: "Probe three local HTTP endpoints concurrently via `HttpClient.sendAsync` and summarize status groups and byte counts.",
    requirements: [
      "Serve `/alpha` (`200 OK`), `/beta` (`200 OK`), `/fail` (`503`) on loopback `HttpServer`",
      "Use a single reusable `HttpClient` closed in `try-with-resources` (Java 21+)",
      "Collect all `CompletableFuture<ProbeResult>` via `.thenApply` / `.exceptionally` + `.join()` and summarize by status class",
    ],
    steps: [
      "Define `record ProbeResult(String path, int status, int bytes)`.",
      "Map paths to `client.sendAsync(...)` futures sorted cleanly by path.",
      "Print sorted per-route results plus total `2xx` count.",
    ],
    starter: {
      filename: "AsyncHttpAnalyzerApp.java",
      code: `import com.sun.net.httpserver.HttpServer;\nimport java.net.http.*;\n\npublic class AsyncHttpAnalyzerApp {\n    public static void main(String[] args) throws Exception {\n        // TODO: launch loopback server, fan out sendAsync probes, summarize results\n    }\n}\n`,
    },
    stretch: [
      "Retry `503` responses up to 2 times asynchronously via `thenCompose`.",
      "Capture exact latency in milliseconds with `System.nanoTime()`.",
    ],
    solution: {
      filename: "AsyncHttpAnalyzerApp.java",
      output: "/alpha -> 200 (2 bytes)\n/beta -> 200 (4 bytes)\n/fail -> 503 (4 bytes)\nHealthy (2xx): 2/3",
      code: `import com.sun.net.httpserver.HttpServer;\nimport java.net.*;\nimport java.net.http.*;\nimport java.nio.charset.StandardCharsets;\nimport java.time.Duration;\nimport java.util.*;\nimport java.util.concurrent.CompletableFuture;\n\npublic class AsyncHttpAnalyzerApp {\n    record ProbeResult(String path, int status, int bytes) {}\n\n    static void mount(HttpServer srv, String path, int code, String body) {\n        srv.createContext(path, ex -> {\n            byte[] b = body.getBytes(StandardCharsets.UTF_8);\n            ex.sendResponseHeaders(code, b.length);\n            try (var os = ex.getResponseBody()) { os.write(b); }\n        });\n    }\n\n    public static void main(String[] args) throws Exception {\n        HttpServer srv = HttpServer.create(new InetSocketAddress(InetAddress.getLoopbackAddress(), 0), 0);\n        mount(srv, "/alpha", 200, "ok");\n        mount(srv, "/beta", 200, "good");\n        mount(srv, "/fail", 503, "busy");\n        srv.start();\n        String base = "http://127.0.0.1:" + srv.getAddress().getPort();\n        List<String> paths = List.of("/alpha", "/beta", "/fail");\n\n        try (HttpClient client = HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(2)).build()) {\n            List<CompletableFuture<ProbeResult>> futures = paths.stream().map(path -> {\n                HttpRequest req = HttpRequest.newBuilder(URI.create(base + path))\n                    .timeout(Duration.ofSeconds(2)).GET().build();\n                return client.sendAsync(req, HttpResponse.BodyHandlers.ofString())\n                    .thenApply(r -> new ProbeResult(path, r.statusCode(), r.body().length()))\n                    .exceptionally(ex -> new ProbeResult(path, -1, 0));\n            }).toList();\n            CompletableFuture.allOf(futures.toArray(CompletableFuture[]::new)).join();\n            List<ProbeResult> results = futures.stream().map(CompletableFuture::join).toList();\n            results.forEach(r -> System.out.println(r.path() + " -> " + r.status() + " (" + r.bytes() + " bytes)"));\n            long healthy = results.stream().filter(r -> r.status() >= 200 && r.status() < 300).count();\n            System.out.println("Healthy (2xx): " + healthy + "/" + results.size());\n        } finally {\n            srv.stop(0);\n        }\n    }\n}`,
    },
    solutionNote:
      "Mapping each probe with .exceptionally(...) ensures a single failed endpoint yields status -1 rather than aborting sibling probes inside allOf.",
  },
  extend: [
    "Accept target URLs via CLI arguments cleanly.",
    "Export JSON or CSV latency reports into a local path with `Files.writeString`.",
  ],
  takeaways: [
    "Reuse one `HttpClient` across async fan-outs and apply per-request timeouts.",
    "`CompletableFuture.allOf` + per-future `.exceptionally` cleanly isolates flaky peers.",
  ],
  next: {
    id: "m21-log-analyzer",
    connection: "Next project: parse and aggregate large server log files lazily with NIO.2 Streams and Regex.",
  },
  references: [
    { title: "Java API Documentation — HttpClient & CompletableFuture", author: "Oracle", year: 2024, note: "Async fan-out composition patterns." },
  ],
});

