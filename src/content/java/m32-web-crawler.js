// Module 32, Project 1: High-throughput concurrent web crawler.
import { project, p, h3, table } from "./_kit.js";

export default project({
  id: "m32-web-crawler",
  n: 160,
  base: 159,
  module: 32,
  title: "Project 1: High-throughput concurrent web crawler",
  subtitle: "Virtual Threads, Semaphore politeness limit, ConcurrentHashMap dedup and BFS frontier",
  intro:
    "Build a concurrent BFS web crawler that fetches pages via Java 11+ HttpClient, extracts local href links cleanly with pre-compiled Regex, deduplicates visited paths atomically with ConcurrentHashMap.newKeySet().add(), and scales cleanly across a bounded Semaphore over Virtual Threads.",
  uses: "Modules 17, 18, 22, 25 and 26: Regex extraction, loopback HttpServer/HttpClient, ConcurrentHashMap dedup, Semaphore & Virtual Threads",
  minutes: 35,
  objectives: [
    "Prevent duplicate page crawls atomically via ConcurrentHashMap.newKeySet().add(url)",
    "Gate concurrent outbound HTTP connections cleanly via Semaphore + Executors.newVirtualThreadPerTaskExecutor()",
    "Coordinate frontier depth completion safely with Phaser or depth-batch awaits cleanly without premature exit",
  ],
  plan: [
    p("Spin up an ephemeral loopback `HttpServer` serving 4 interconnected HTML pages (`/`, `/docs`, `/api`, `/about`) so the crawler executes deterministically offline."),
    h3("Pieces"),
    table(["Piece", "Role"],
      ["`visited = ConcurrentHashMap.newKeySet()`", "Atomic O(1) once-only URL deduplication"],
      ["`sem = new Semaphore(2)`", "Caps simultaneous in-flight HTTP calls cleanly"],
      ["Depth frontier batches", "Submits each depth level via Virtual Threads and extracts `<a href='...'>` targets cleanly"],
    ),
  ],
  project: {
    title: "ConcurrentCrawlerApp",
    goal: "Crawl a 4-page loopback HTTP site graph up to `maxDepth = 2` concurrently using Virtual Threads, `Semaphore(2)`, `ConcurrentHashMap.newKeySet()` and `HttpClient`, reporting exact unique discovered URLs cleanly.",
    requirements: [
      "Deduplicate URLs cleanly before spawning fetch tasks using `visited.add(path)`",
      "Enforce max 2 simultaneous fetches via `Semaphore(2)` releasing cleanly in `finally`",
      "Reuse a single `HttpClient` cleanly in `try-with-resources`",
    ],
    steps: [
      "Mount 4 HTML routes (`/`, `/docs`, `/api`, `/about`) on loopback `HttpServer`.",
      "Crawl depth-by-depth via Virtual Threads constrained by `Semaphore(2)`.",
      "Sort `visited` alphabetically and print exact visited count & routes.",
    ],
    starter: {
      filename: "ConcurrentCrawlerApp.java",
      code: `import com.sun.net.httpserver.HttpServer;\nimport java.net.http.*;\nimport java.util.concurrent.*;\n\npublic class ConcurrentCrawlerApp {\n    public static void main(String[] args) throws Exception {\n        // TODO: mount loopback HTML routes, crawl concurrently via VT + Semaphore + visited set\n    }\n}\n`,
    },
    stretch: [
      "Enforce same-host filtering and URL normalization (stripping `#fragment` anchors).",
      "Track per-domain politeness delays cleanly using `ConcurrentHashMap<String, Long>`.",
    ],
    solution: {
      filename: "ConcurrentCrawlerApp.java",
      output: "Crawled 4 pages: [/, /about, /api, /docs]",
      code: `import com.sun.net.httpserver.HttpServer;\nimport java.net.*;\nimport java.net.http.*;\nimport java.nio.charset.StandardCharsets;\nimport java.time.Duration;\nimport java.util.*;\nimport java.util.concurrent.*;\nimport java.util.regex.*;\n\npublic class ConcurrentCrawlerApp {\n    private static final Pattern HREF = Pattern.compile("href='([^']+)'");\n\n    static void route(HttpServer srv, String path, String html) {\n        srv.createContext(path, ex -> {\n            byte[] b = html.getBytes(StandardCharsets.UTF_8);\n            ex.sendResponseHeaders(200, b.length);\n            try (var os = ex.getResponseBody()) { os.write(b); }\n        });\n    }\n\n    public static void main(String[] args) throws Exception {\n        HttpServer srv = HttpServer.create(new InetSocketAddress(InetAddress.getLoopbackAddress(), 0), 0);\n        route(srv, "/", "<a href='/docs'>docs</a> <a href='/api'>api</a>");\n        route(srv, "/docs", "<a href='/about'>about</a> <a href='/'>home</a>");\n        route(srv, "/api", "<a href='/about'>about</a>");\n        route(srv, "/about", "leaf");\n        srv.start();\n        String base = "http://127.0.0.1:" + srv.getAddress().getPort();\n        Set<String> visited = ConcurrentHashMap.newKeySet();\n        Semaphore sem = new Semaphore(2);\n        List<String> frontier = new ArrayList<>(List.of("/"));\n        visited.add("/");\n\n        try (HttpClient client = HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(2)).build();\n             var vt = Executors.newVirtualThreadPerTaskExecutor()) {\n            for (int depth = 0; depth < 2 && !frontier.isEmpty(); depth++) {\n                Queue<String> next = new ConcurrentLinkedQueue<>();\n                List<Future<?>> fs = new ArrayList<>();\n                for (String path : frontier) {\n                    fs.add(vt.submit(() -> {\n                        sem.acquireUninterruptibly();\n                        try {\n                            var req = HttpRequest.newBuilder(URI.create(base + path)).timeout(Duration.ofSeconds(2)).build();\n                            String body = client.send(req, HttpResponse.BodyHandlers.ofString()).body();\n                            Matcher m = HREF.matcher(body);\n                            while (m.find()) {\n                                String link = m.group(1);\n                                if (visited.add(link)) next.add(link);\n                            }\n                        } catch (Exception ignored) {\n                        } finally { sem.release(); }\n                    }));\n                }\n                for (Future<?> f : fs) f.get();\n                frontier = new ArrayList<>(next);\n            }\n        } finally {\n            srv.stop(0);\n        }\n        System.out.println("Crawled " + visited.size() + " pages: " + new TreeSet<>(visited));\n    }\n}`,
    },
    solutionNote:
      "Frontier batching awaits each depth cleanly without polling sleeps, while visited.add(link) resolves duplicate discovery atomically.",
  },
  extend: [
    "Ignore `robots.txt` disallowed prefixes cleanly via `Set<String>` rules.",
    "Export an adjacency graph `Map<String, Set<String>>` of links cleanly.",
  ],
  takeaways: [
    "`ConcurrentHashMap.newKeySet().add(item)` is Java's crispest atomic lock-free once-only deduplication guard.",
    "Pair Virtual Threads (`newVirtualThreadPerTaskExecutor`) with `Semaphore` cleanly to saturate links without crushing servers.",
  ],
  next: {
    id: "m32-lru-ttl-cache",
    connection: "Next project: engineer a thread-safe in-memory LRU + TTL cache engine testable with Clock.",
  },
  references: [
    { title: "Java Concurrency & Loom Scaling Guides", author: "Oracle", year: 2024, note: "Semaphore throttling with per-task Virtual Threads." },
  ],
});

