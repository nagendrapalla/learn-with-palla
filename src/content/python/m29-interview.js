import { interview, a, code } from "./_kit.js";

export default interview({
  id: "m29-interview", module: 29,
  title: "Module 29 interview questions: Networking and System Programming",
  about: "networking and system programming",
  basic: [
    a("What is the difference between TCP and UDP?", "basic", ["TCP is a connection with a reliable, ordered stream of bytes. UDP sends separate datagrams with no connection, no ordering and no guarantee of delivery, and keeps message boundaries."]),
    a("What is a socket?", "basic", ["An endpoint for communication, identified by an address and a port. A server binds, listens and accepts, and a client connects."]),
    a("What is an HTTP status code?", "basic", ["A number in the response that says how the request went: 2xx success, 3xx redirect, 4xx client error, 5xx server error."]),
    a("How do you run another program from Python?", "basic", ["subprocess.run with a list of arguments, capturing output if needed, and checking the exit code."]),
    a("What is an exit code?", "basic", ["The number a program returns when it ends. Zero means success, and anything else means failure. A negative code from Python means the process was ended by a signal."]),
  ],
  intermediate: [
    a("Why does TCP need message framing?", "intermediate", ["TCP is a stream and does not keep messages apart: one send may arrive in several receives, or several sends in one. Frame messages with a delimiter or, more robustly, a length prefix, and read in a loop until the whole message has arrived."], code("import struct\n\nprint(struct.pack('>I', 5) + b'hello')", "b'\\x00\\x00\\x00\\x05hello'")),
    a("Why is shell=True dangerous?", "intermediate", ["The command is a string that a shell interprets, so characters such as ; and | have meaning. If part of it comes from a user, they can add commands. Pass a list of arguments with no shell, or quote values with shlex.quote."]),
    a("What does an empty recv mean?", "intermediate", ["That the other side has closed the connection. A loop that does not check for it spins for ever."]),
    a("How should a signal handler be written?", "intermediate", ["Very small: set a flag or an Event, and let the main loop do the work. Handlers run between bytecode instructions in the main thread, so heavy work or locks in them are risky."]),
    a("Why bind a test server to port 0?", "intermediate", ["The operating system chooses a free port, which getsockname reports, so tests never clash with other programs on the machine."]),
  ],
  advanced: [
    a("How does a server handle many connections without a thread for each?", "advanced", ["It asks the system which sockets are ready, with select, epoll or kqueue, through the selectors module, and handles only those, in one thread. asyncio’s event loop is built on this idea."]),
    a("How do you shut a server down gracefully?", "advanced", ["Install a handler for SIGTERM and SIGINT that sets an Event. The main loop stops accepting work, finishes what is in progress, saves state, closes the sockets and exits."]),
    a("What are the risks of http.server?", "advanced", ["It implements only basic security checks, and the documentation says it is not recommended for production. Use a real server and a framework for public services."]),
    a("How do you avoid deadlock between pipes when running a child?", "advanced", ["If you wait for a child that is blocked writing to a full pipe that you never read, both stop. Use run or communicate, which read while they wait, or read the pipes in threads."]),
    a("What differs between platforms in this area?", "advanced", ["Signals, since Windows has few; process start methods and the exit code of a killed process; path separators; and which selector is used. Test features with hasattr, and avoid assuming POSIX."]),
  ],
  takeaways: ["Explain TCP, UDP, sockets and framing.", "Handle HTTP, URLs and status codes correctly.", "Run programs without shell injection.", "Write signal handlers and graceful shutdown.", "Explain selectors and the event loop idea."],
  references: [{ title: "socket", author: "Python Software Foundation", url: "https://docs.python.org/3/library/socket.html", note: "Sockets and the HOWTO." }, { title: "subprocess", author: "Python Software Foundation", url: "https://docs.python.org/3/library/subprocess.html", note: "Running programs, and the security considerations." }],
});
