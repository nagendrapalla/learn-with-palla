import { overview } from "./_kit.js";

export default overview({
  id: "m29-overview", module: 29,
  title: "Module 29: Networking and System Programming",
  subtitle: "Sockets, HTTP, subprocesses, signals, selectors and the environment",
  intro: "Module 29 teaches you to talk to other programs, over a network and on your own machine. By the end you can write TCP and UDP programs with sockets, frame messages, run an HTTP server and client with the standard library, start and control other programs safely, handle signals and shut down gracefully, and wait on many sockets with selectors.",
  objectives: ["Write TCP and UDP clients and servers with the socket module", "Frame messages on a byte stream", "Use http.server, urllib and http.client, and handle URLs correctly", "Run programs with subprocess, without shell injection", "Handle signals and shut down gracefully", "Explain how selectors let one thread watch many sockets"],
  fits: "Almost every real program talks to something else: a database, a service, a command-line tool. The standard library gives you everything that you need to understand how, and the frameworks you will use later are built on the same pieces.",
  before: ["m28-overview"], beforeNotes: ["Module 28 comes first. This module relies on bytes, struct and files from the previous module, and on threads from Module 25."],
  ids: ["m29-sockets", "m29-http", "m29-subprocess", "m29-signals-system", "m29-review", "m29-interview"],
  notes: ["TCP, UDP, framing and timeouts.", "HTTP requests, servers, clients, status codes and URLs.", "subprocess, exit codes, timeouts, pipes and shell safety.", "Signals, graceful shutdown, selectors and the environment.", "A recap, a mini project, a real-world case and a 15-question quiz.", "The questions asked about these ideas, with answers."],
  aside: ["Practice packs", "Network tests use only the loopback address, 127.0.0.1, with ports chosen by the system, so that they never reach outside your machine and never clash with other programs."],
  takeaways: ["Module 29 has four lessons, a review with a mini project and quiz, and an interview-questions page.", "Every lesson ends with six exercises, and most come with tests in the practice pack."],
  next: { id: "m29-sockets", connection: "Start with the lowest layer, the socket." },
});
