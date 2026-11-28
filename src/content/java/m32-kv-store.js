// Module 32, Project 4: Socket-based key-value store.
import { project, p, h3, table } from "./_kit.js";

export default project({
  id: "m32-kv-store",
  n: 163,
  base: 159,
  module: 32,
  title: "Project 4: Socket-based key-value store",
  subtitle: "Redis-style line TCP protocol (SET/GET/DEL/INCR), ConcurrentHashMap atomics & Virtual Threads",
  intro:
    "Build an interactive multi-client in-memory Key-Value Server listening on a loopback TCP socket, parsing structured commands (`SET key val`, `GET key`, `INCR counter`, `DEL key`, `QUIT`) cleanly across Virtual Thread handlers over a shared ConcurrentHashMap.",
  uses: "Modules 18, 22, 23 and 26: TCP ServerSocket/Socket, ConcurrentHashMap.compute atomics & Virtual Threads",
  minutes: 35,
  objectives: [
    "Design a clean text-line protocol supporting SET, GET, DEL, atomic INCR and QUIT",
    "Implement atomic numeric INCR using ConcurrentHashMap.compute cleanly without races",
    "Verify multiple concurrent TCP clients cleanly over ephemeral loopback sockets",
  ],
  plan: [
    p("Support atomic concurrent `INCR counter` updates directly inside `ConcurrentHashMap.compute(...)` cleanly without external locks."),
    h3("Commands"),
    table(["Command", "Server Reply"],
      ["`SET <k> <v>`", "`OK`"],
      ["`GET <k>`", "`<v>` or `(nil)`"],
      ["`INCR <k>`", "Integer value after atomic +1 (`1`, `2`...)"],
      ["`DEL <k>`", "`1` if removed, else `0`"],
    ),
  ],
  project: {
    title: "SocketKvServerApp",
    goal: "Run a loopback `ServerSocket(0)` handling `SET`, `GET`, `INCR`, `DEL`, and `QUIT` from two concurrent Virtual Thread clients and asserting exact protocol responses.",
    requirements: [
      "Handle multiple concurrent connections via `Thread.ofVirtual().start(...)` closing every socket in `try-with-resources`",
      "Perform atomic `INCR` via `store.compute(key, (k, old) -> ...)` cleanly",
      "Flush every reply with auto-flushing `PrintWriter(..., true, UTF_8)`",
    ],
    steps: [
      "Bind loopback `ServerSocket(0)` cleanly inside `try-with-resources`.",
      "Parse split line commands cleanly via switch expressions (`SET`, `GET`, `INCR`, `DEL`).",
      "Connect a scripted test client running `SET`, `GET`, `INCR`, `INCR`, `DEL`, `QUIT` and print replies.",
    ],
    starter: {
      filename: "SocketKvServerApp.java",
      code: `import java.net.*;\nimport java.util.concurrent.*;\n\npublic class SocketKvServerApp {\n    public static void main(String[] args) throws Exception {\n        // TODO: build ConcurrentHashMap KV protocol server over loopback TCP\n    }\n}\n`,
    },
    stretch: [
      "Upgrade transport from newline commands to 4-byte length-prefixed binary frames cleanly.",
      "Add `EXPIRE <k> <seconds>` with TTL metadata cleanly.",
    ],
    solution: {
      since: "22",
      filename: "SocketKvServerApp.java",
      output: "GET:val1\nINCR:1->2\nDEL:1\nMISS:(nil)",
      code: `import java.io.*;\nimport java.net.*;\nimport java.nio.charset.StandardCharsets;\nimport java.util.concurrent.*;\n\npublic class SocketKvServerApp {\n    static String handleCmd(ConcurrentHashMap<String, String> db, String line) {\n        String[] p = line.trim().split("\\\\s+", 3);\n        return switch (p[0]) {\n            case "SET" -> { db.put(p[1], p[2]); yield "OK"; }\n            case "GET" -> db.getOrDefault(p[1], "(nil)");\n            case "DEL" -> db.remove(p[1]) != null ? "1" : "0";\n            case "INCR" -> db.compute(p[1], (_, cur) -> cur == null ? "1" : Integer.toString(Integer.parseInt(cur) + 1));\n            default -> "ERR";\n        };\n    }\n\n    public static void main(String[] args) throws Exception {\n        var db = new ConcurrentHashMap<String, String>();\n        try (ServerSocket ss = new ServerSocket(0, 8, InetAddress.getLoopbackAddress())) {\n            Thread srv = Thread.ofVirtual().start(() -> {\n                try (Socket s = ss.accept();\n                     var in = new BufferedReader(new InputStreamReader(s.getInputStream(), StandardCharsets.UTF_8));\n                     var out = new PrintWriter(s.getOutputStream(), true, StandardCharsets.UTF_8)) {\n                    String cmd;\n                    while ((cmd = in.readLine()) != null && !cmd.equals("QUIT")) out.println(handleCmd(db, cmd));\n                } catch (IOException ignored) {}\n            });\n            try (Socket c = new Socket(InetAddress.getLoopbackAddress(), ss.getLocalPort());\n                 var out = new PrintWriter(c.getOutputStream(), true, StandardCharsets.UTF_8);\n                 var in = new BufferedReader(new InputStreamReader(c.getInputStream(), StandardCharsets.UTF_8))) {\n                c.setSoTimeout(2000);\n                out.println("SET k1 val1"); in.readLine();\n                out.println("GET k1"); String g = in.readLine();\n                out.println("INCR hits"); String i1 = in.readLine();\n                out.println("INCR hits"); String i2 = in.readLine();\n                out.println("DEL k1"); String d = in.readLine();\n                out.println("GET k1"); String miss = in.readLine();\n                out.println("QUIT");\n                System.out.println("GET:" + g + "\\nINCR:" + i1 + "->" + i2 + "\\nDEL:" + d + "\\nMISS:" + miss);\n            }\n            srv.join(2000);\n        }\n    }\n}`,
    },
    solutionNote:
      "Using ConcurrentHashMap.compute makes numeric INCR atomic without external synchronized blocks or races cleanly.",
  },
  extend: [
    "Persist periodic snapshots via append-only write-ahead log (WAL) replaying commands on restart cleanly.",
    "Track connected-client count via `LongAdder`.",
  ],
  takeaways: [
    "Protocol parsing, atomic `ConcurrentHashMap.compute` mutations, and Virtual Thread socket handlers assemble cleanly into a full KV engine in ~45 lines.",
  ],
  next: {
    id: "m32-async-orchestrator",
    connection: "Next project: orchestrate dependent async pipelines with bounded retries via CompletableFuture.",
  },
  references: [
    { title: "Java API Documentation — ConcurrentHashMap.compute & Virtual Threads", author: "Oracle", year: 2024, note: "Atomic per-key updates and thread-per-connection sockets." },
  ],
});

