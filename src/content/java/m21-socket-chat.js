// Module 21, Project 1: Multi-client socket chat server and client.
import { project, p, h3, ul, table } from "./_kit.js";

export default project({
  id: "m21-socket-chat",
  n: 96,
  base: 95,
  module: 21,
  title: "Project 1: Multi-client socket chat server and client",
  subtitle: "TCP ServerSocket, line framing, ConcurrentHashMap active clients and Virtual Threads",
  intro:
    "Build a loopback TCP chat server that accepts multiple simultaneous clients on an ephemeral port, broadcasts line-delimited messages to connected peers, and shuts down cleanly after scripted conversations.",
  uses: "Modules 12, 16 and 18: Concurrent collections, BufferedReader/PrintWriter streams and TCP Socket/ServerSocket",
  minutes: 30,
  objectives: [
    "Manage multiple concurrent client PrintWriters in a thread-safe collection",
    "Accept client sockets on ServerSocket and spawn one Virtual Thread per client",
    "Broadcast formatted chat lines cleanly while preventing resource leaks on disconnect",
  ],
  plan: [
    p("Design a line-framed protocol (`<nick>: <message>`) over loopback TCP with a deterministic test harness inside `main`."),
    h3("Architecture"),
    table(["Component", "Responsibility"],
      ["Active peers registry", "`CopyOnWriteArrayList<PrintWriter>` or `ConcurrentHashMap.newKeySet()` tracking live client writers."],
      ["Client handler", "Reads lines via `BufferedReader`, broadcasts non-empty lines, removes writer in `finally`."],
      ["Scripted self-test", "Spawns two loopback clients (`alice`, `bob`) so the full program runs deterministically."],
    ),
  ],
  project: {
    title: "SocketChatApp",
    goal: "A loopback multi-client TCP chat hub broadcasting client messages cleanly and verifying delivery across two connected peers.",
    requirements: [
      "Bind `ServerSocket(0, 10, InetAddress.getLoopbackAddress())` so port selection never collides",
      "Spawn Virtual Threads (`Thread.ofVirtual()`) per accepted socket and close sockets via `try-with-resources`",
      "Prefix server broadcasts cleanly and allow each client to disconnect cleanly with `BYE`",
    ],
    steps: [
      "Maintain a thread-safe `Set<PrintWriter>` using `ConcurrentHashMap.newKeySet()`.",
      "Accept client connections in an accept thread; broadcast incoming lines to all peers.",
      "Launch two loopback clients sending greetings, await completion, and verify received count.",
    ],
    starter: {
      filename: "SocketChatApp.java",
      code: `import java.net.*;\nimport java.util.*;\n\npublic class SocketChatApp {\n    public static void main(String[] args) throws Exception {\n        // TODO: start loopback ServerSocket(0), accept clients, broadcast lines, run 2 test clients\n    }\n}\n`,
    },
    stretch: [
      "Support `/nick <name>` renaming and `/who` listing active peer nicknames.",
      "Switch from newline text framing to 4-byte length-prefixed frames with `DataOutputStream`.",
    ],
    solution: {
      filename: "SocketChatApp.java",
      output: "Connected peers: 2\nMessages routed: 2",
      code: `import java.io.*;\nimport java.net.*;\nimport java.nio.charset.StandardCharsets;\nimport java.util.Set;\nimport java.util.concurrent.*;\nimport java.util.concurrent.atomic.AtomicInteger;\n\npublic class SocketChatApp {\n    public static void main(String[] args) throws Exception {\n        Set<PrintWriter> peers = ConcurrentHashMap.newKeySet();\n        AtomicInteger routed = new AtomicInteger();\n        AtomicInteger accepted = new AtomicInteger();\n        try (ServerSocket server = new ServerSocket(0, 10, InetAddress.getLoopbackAddress())) {\n            CountDownLatch ready = new CountDownLatch(2);\n            CountDownLatch done = new CountDownLatch(2);\n            Thread acceptor = Thread.ofVirtual().start(() -> {\n                for (int i = 0; i < 2; i++) {\n                    try {\n                        Socket s = server.accept();\n                        accepted.incrementAndGet();\n                        Thread.ofVirtual().start(() -> {\n                            PrintWriter out = null;\n                            try (s;\n                                 var in = new BufferedReader(new InputStreamReader(s.getInputStream(), StandardCharsets.UTF_8));\n                                 var writer = new PrintWriter(s.getOutputStream(), true, StandardCharsets.UTF_8)) {\n                                out = writer;\n                                peers.add(out);\n                                ready.countDown();\n                                String line;\n                                while ((line = in.readLine()) != null && !line.equals("BYE")) {\n                                    routed.incrementAndGet();\n                                    for (PrintWriter p : peers) p.println(line);\n                                }\n                            } catch (IOException ignored) {\n                            } finally {\n                                if (out != null) peers.remove(out);\n                                done.countDown();\n                            }\n                        });\n                    } catch (IOException ignored) {}\n                }\n            });\n            int port = server.getLocalPort();\n            try (Socket c1 = new Socket(InetAddress.getLoopbackAddress(), port);\n                 Socket c2 = new Socket(InetAddress.getLoopbackAddress(), port)) {\n                ready.await(3, TimeUnit.SECONDS);\n                var w1 = new PrintWriter(c1.getOutputStream(), true, StandardCharsets.UTF_8);\n                var w2 = new PrintWriter(c2.getOutputStream(), true, StandardCharsets.UTF_8);\n                var r1 = new BufferedReader(new InputStreamReader(c1.getInputStream(), StandardCharsets.UTF_8));\n                w1.println("alice: hi");\n                w2.println("bob: welcome");\n                r1.readLine();\n                r1.readLine();\n                w1.println("BYE");\n                w2.println("BYE");\n            }\n            done.await(3, TimeUnit.SECONDS);\n            acceptor.join(2000);\n            System.out.println("Connected peers: " + accepted.get());\n            System.out.println("Messages routed: " + routed.get());\n        }\n    }\n}`,
    },
    solutionNote:
      "Using ConcurrentHashMap.newKeySet() and CountDownLatch coordination keeps the self-contained client/server run completely race-free.",
  },
  extend: [
    "Add server-side message history replay (last 10 messages stored in an `ArrayDeque` guarded by a lock).",
    "Support TLS (`SSLServerSocket`) with a local development keystore.",
  ],
  takeaways: [
    "Pair `ServerSocket` with Virtual Threads for crisp synchronous socket handlers.",
    "Always clean disconnected client writers out of shared collections inside `finally`.",
  ],
  next: {
    id: "m21-async-http-analyzer",
    connection: "Next project: query multiple local HTTP endpoints concurrently using HttpClient.sendAsync.",
  },
  references: [
    { title: "Java API Documentation — ServerSocket & Virtual Threads", author: "Oracle", year: 2024, note: "Thread-per-client networking patterns." },
  ],
});

