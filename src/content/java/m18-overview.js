// Java course, Module 18 overview.
import { overview } from "./_kit.js";

export default overview({
  id: "m18-overview",
  module: 18,
  title: "Module 18: Core Java Networking",
  subtitle: "URI vs URL, TCP/UDP sockets, timeouts, modern HttpClient and Simple Web Server",
  intro:
    "Java has always shipped solid networking right in the standard library: java.net sockets and InetAddress, Java 11's HTTP/2-capable java.net.http.HttpClient (replacing clumsy HttpURLConnection), and Java 18's Simple Web Server.",
  objectives: [
    "Parse addresses cleanly with URI and InetAddress, avoiding java.net.URL DNS lookups during equals()",
    "Build reliable TCP ServerSocket/Socket loops with explicit connect/read timeouts and length-delimited framing",
    "Send synchronous and asynchronous HTTP requests with java.net.http.HttpClient and try-with-resources (Java 21 AutoCloseable)",
    "Spin up static/loopback HTTP servers quickly with com.sun.net.httpserver.HttpServer and jwebserver (Java 18+)",
  ],
  fits:
    "Module 16 taught streams and ByteBuffers; Module 18 connects those I/O streams over TCP, UDP and HTTP, directly powering the socket chat server and async HTTP analyzer projects in Module 21.",
  before: ["m16-review"],
  beforeNotes: ["Remember BufferedReader/OutputStream flushing and try-with-resources before opening network sockets."],
  ids: [
    "m18-sockets-uri",
    "m18-httpclient",
    "m18-simple-server-and-framing",
    "m18-review",
    "m18-interview",
  ],
  notes: [
    "InetAddress, URI vs deprecated URL(String) constructor, TCP Socket/ServerSocket, UDP DatagramSocket and timeouts.",
    "Modern java.net.http.HttpClient: Builder, HttpRequest, BodyHandlers, sync vs sendAsync, timeouts and Java 21 close().",
    "Java 18 SimpleFileServer/jwebserver, HttpServer handlers, TCP message framing and virtual-thread socket servers.",
    "A recap, LocalHealthEchoApp mini project, URL.equals DNS outage case and a 15-question quiz.",
    "Interview questions on URI vs URL, TCP framing, SO_TIMEOUT and HttpClient async pipelines.",
  ],
  aside: [
    "Always set BOTH connectTimeout and read timeout!",
    "A socket without timeouts can hang forever when a remote host silently drops packets. Always pass `connect(addr, timeoutMs)` + `setSoTimeout(ms)` on TCP sockets and `.connectTimeout(...)` + `.timeout(...)` on `HttpClient` / `HttpRequest`.",
  ],
  takeaways: [
    "Module 18 has three lessons, a review with mini project and quiz, and an interview page.",
    "Tested URI/protocol helpers compile into the Module 18 practice pack.",
  ],
  next: {
    id: "m18-sockets-uri",
    connection: "Start with InetAddress, URI vs URL, TCP/UDP sockets and defensive timeouts.",
  },
});

