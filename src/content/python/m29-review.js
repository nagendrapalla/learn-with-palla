import { review, q, qs } from "./_kit.js";

export default review({
  id: "m29-review", module: 29,
  title: "Module 29 review: check yourself and build a key-value server",
  intro: "You have finished the four lessons of Module 29. This page pulls them together: a recap, a key-value server and client over TCP with framed JSON messages, a real-world case about two warnings in the documentation, and a quiz.",
  objectives: ["Recall the main ideas of Module 29 without looking back", "Build a server that many clients can use, with a protocol of framed messages", "See what the standard library documentation warns about, and why", "Find the gaps in your understanding with a 15-question quiz"],
  ids: ["m29-sockets", "m29-http", "m29-subprocess", "m29-signals-system"],
  notes: ["TCP is a stream, so frame messages and read in loops. UDP is datagrams. Use port 0 and timeouts.", "HTTP is a method, a path, headers and a body, answered by a status. Use urlparse and urlencode.", "subprocess with a list, check, timeout and pipes. No shell strings from users.", "Signals set flags. selectors watch many sockets. Test platform features."],
  project: {
    short: "a key-value server", block: {
      title: "Key-value server",
      goal: "Write a TCP server that stores values in a dictionary, and a client that talks to it, with length-prefixed JSON messages, and show that two clients share the same data.",
      requirements: ["Starts with a docstring, and each function and class has one", "send and receive use a 4-byte big-endian length, and receive returns None on a clean close", "read_exactly loops until it has all the bytes", "The server handles the commands set, get and keys, and answers an unknown command with an error, never an exception", "The dictionary is protected by a lock, and each client has its own thread", "The server binds to port 0, and the program prints the answers to a sequence of requests from two clients"],
      steps: ["Write send, read_exactly and receive, and test them on a socket pair.", "Write the handle function as plain logic that returns a dictionary.", "Write the server, with an accept loop and a thread for each client.", "Write ask, and the main function with two clients.", "Compare the output with the sample, and add a command of your own."],
      starter: { filename: "kv_server.py", code: `"""..."""\nimport json\nimport socket\nimport struct\nimport threading\n\n\ndef send(sock, message):\n    ...\n` },
      stretch: ["Add a delete command, and a count of how many requests were handled.", "Handle a client that sends a bad message without stopping the server.", "Rewrite the server with selectors, in one thread."],
      solution: { filename: "kv_server.py", output: `{'ok': True}
{'ok': True, 'value': 'blue'}
{'ok': False, 'error': 'no such key'}
{'ok': True}
{'ok': True, 'keys': ['colour', 'size']}
{'ok': False, 'error': "unknown command 'delete'"}`, code: `"""A tiny key-value server and client over TCP, with length-prefixed JSON messages."""
import json
import socket
import struct
import threading


def send(sock, message):
    """Send one JSON message with a 4-byte length in front."""
    data = json.dumps(message).encode()
    sock.sendall(struct.pack(">I", len(data)) + data)


def read_exactly(sock, count):
    """Read exactly count bytes, or return None if the peer closed first."""
    data = b""
    while len(data) < count:
        chunk = sock.recv(count - len(data))
        if not chunk:
            return None
        data += chunk
    return data


def receive(sock):
    """Receive one JSON message, or None when the connection is closed."""
    header = read_exactly(sock, 4)
    if header is None:
        return None
    body = read_exactly(sock, struct.unpack(">I", header)[0])
    return None if body is None else json.loads(body)


class Server:
    """Stores values in a dictionary, protected by a lock, and serves many clients."""

    def __init__(self):
        self.data = {}
        self.lock = threading.Lock()
        self.listener = socket.socket()
        self.listener.bind(("127.0.0.1", 0))
        self.listener.listen()
        self.port = self.listener.getsockname()[1]
        self.threads = []

    def handle(self, request):
        command = request.get("cmd")
        with self.lock:
            if command == "set":
                self.data[request["key"]] = request["value"]
                return {"ok": True}
            if command == "get":
                if request["key"] in self.data:
                    return {"ok": True, "value": self.data[request["key"]]}
                return {"ok": False, "error": "no such key"}
            if command == "keys":
                return {"ok": True, "keys": sorted(self.data)}
        return {"ok": False, "error": f"unknown command {command!r}"}

    def serve_client(self, connection):
        with connection:
            while (request := receive(connection)) is not None:
                send(connection, self.handle(request))

    def serve(self, clients):
        for _ in range(clients):
            connection, _address = self.listener.accept()
            thread = threading.Thread(target=self.serve_client, args=(connection,))
            thread.start()
            self.threads.append(thread)

    def close(self):
        for thread in self.threads:
            thread.join()
        self.listener.close()


def ask(sock, **request):
    send(sock, request)
    return receive(sock)


def main():
    server = Server()
    acceptor = threading.Thread(target=server.serve, args=(2,))
    acceptor.start()

    with socket.create_connection(("127.0.0.1", server.port)) as one, \\
         socket.create_connection(("127.0.0.1", server.port)) as two:
        print(ask(one, cmd="set", key="colour", value="blue"))
        print(ask(two, cmd="get", key="colour"))
        print(ask(two, cmd="get", key="size"))
        print(ask(one, cmd="set", key="size", value=[1, 2]))
        print(ask(two, cmd="keys"))
        print(ask(one, cmd="delete"))

    acceptor.join()
    server.close()


if __name__ == "__main__":
    main()` },
      solutionNote: "The protocol layer, which frames messages, is separate from the logic in handle, which is plain Python that you can test without a network. The lock guards the shared dictionary, and each client thread ends when its client closes. There are many correct answers.",
    },
  },
  real: {
    lead: "The standard library documentation for the modules in this module includes warnings that are easy to skip, and worth reading. This module helps in four everyday ways.",
    helps: [
      { title: "Understanding the stack", text: "Frameworks and libraries are built on sockets, HTTP and processes, and you now know the pieces." },
      { title: "Safer programs", text: "You know how shell injection and unsafe servers arise, and how to avoid them." },
      { title: "Testing network code", text: "Loopback, port 0 and socket pairs let you test without the outside world." },
      { title: "Graceful programs", text: "Signals and clean shutdown make programs that behave in production." },
    ],
    title: "Two warnings in the documentation",
    text: ["The page for http.server begins with a warning that the module is not recommended for production, and says that it implements only basic security checks. It is a good tool for learning, tests and quick local use, and not for the public internet.", "The subprocess documentation has a section on security considerations. It explains that, unlike some other functions, the module never invokes a shell implicitly, and that using shell=True can be a security hazard if the command is built from unsanitized input, since a user could inject shell commands. It notes that shlex.quote can be used to escape values when a shell is unavoidable.", "Both warnings follow the same pattern: a convenient feature, with a danger that appears only when data comes from someone you do not trust. A list of arguments, and a real server for real traffic, are the safe defaults."],
    takeaway: "Read the warning box before you use a convenient feature with outside input. The design of an API often tells you the safe way, here in the form of a list of arguments.",
    tryIt: ["Find the security considerations section of the subprocess documentation, and read it in full.", "Write a function that runs a command with a user-supplied file name, and check that a name with a semicolon is harmless.", "List the places in a program that you know where text from a user reaches a command, a path or a query."],
  },
  takeaways: ["Sockets give streams and datagrams, and TCP needs framing.", "HTTP, URLs and status codes are the common language of services.", "subprocess with a list of arguments is the safe way to run programs.", "Signals set flags for a graceful shutdown, and selectors watch many sockets.", "Documentation warnings describe real dangers."],
  next: { id: "m29-interview", connection: "Finish the module with the questions that interviewers and colleagues ask about these ideas." },
  references: [
    { title: "http.server", author: "Python Software Foundation", url: "https://docs.python.org/3/library/http.server.html", note: "The warning at the top of the page." },
    { title: "subprocess: security considerations", author: "Python Software Foundation", url: "https://docs.python.org/3/library/subprocess.html#security-considerations", note: "Shell injection and shlex.quote." },
  ],
  quiz: [
    q("concept", "Which gives reliable ordered delivery?", ["UDP", "TCP", "Both", "Neither"], 1, "UDP is best effort."),
    q("concept", "What does an empty recv mean on TCP?", ["No data yet", "The peer closed", "An error", "A timeout"], 1, "A stream ended."),
    q("concept", "What is a length prefix for?", ["Speed", "Telling the receiver where a message ends", "Encryption", "Compression"], 1, "TCP has no message boundaries."),
    q("concept", "What does port 0 mean when binding?", ["Disabled", "The system chooses a free port", "Port 80", "All ports"], 1, "getsockname tells you which."),
    q("concept", "What class of status is 404?", ["2xx", "3xx", "4xx", "5xx"], 2, "A client error."),
    q("concept", "How should a command be passed to subprocess.run?", ["A shell string", "A list of arguments", "A set", "A file"], 1, "No shell."),
    q("concept", "What does check=True do?", ["Prints output", "Raises on a non-zero exit code", "Sets a timeout", "Hides errors"], 1, "CalledProcessError."),
    qs("A receiver reads a message from TCP with one recv(100) and sometimes gets half.", "What is the fix?", ["A bigger buffer", "Frame the messages and read in a loop", "Use UDP", "Sleep"], 1, "TCP is a stream."),
    qs("A script builds a shell command with a file name from a user.", "What is the risk?", ["Slowness", "Shell injection", "Memory use", "None"], 1, "Use a list of arguments."),
    qs("A program must finish its work and save when it receives SIGTERM.", "What should the handler do?", ["Save everything itself", "Set an Event that the main loop checks", "Call exit at once", "Ignore it"], 1, "Keep handlers tiny."),
    qs("A server must watch ten thousand idle connections.", "Which tool fits?", ["A thread for each", "selectors or asyncio", "A bigger sleep", "subprocess"], 1, "Ask which are ready."),
    q("advanced", "What does the http.server documentation say?", ["It is the recommended production server", "It is not recommended for production and has only basic security checks", "It is removed", "It supports HTTP/3"], 1, "Use it for learning and tests."),
    q("advanced", "What does shlex.quote do?", ["Runs a command", "Escapes a value for use in a shell command", "Splits a URL", "Hashes text"], 1, "When a shell is unavoidable."),
    q("advanced", "From which thread can signal.signal install a handler?", ["Any thread", "Only the main thread", "Only worker threads", "No thread"], 1, "It raises ValueError elsewhere."),
    q("advanced", "Why test with 127.0.0.1?", ["It is faster only", "It stays on your machine and never reaches the network", "It needs no ports", "It is required by TCP"], 1, "Loopback."),
  ],
});
