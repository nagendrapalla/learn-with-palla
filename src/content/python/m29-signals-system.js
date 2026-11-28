// Module 29, Lesson 153: Signals, selectors and the system.
import { lesson, p, h3, ul, t, note, warn, analogy, code, repl, sh, table, under, part, ex } from "./_kit.js";

export default lesson({
  id: "m29-signals-system", n: 153, module: 29,
  title: "Signals, many sockets at once, and the system around your program",
  subtitle: "The signal module, graceful shutdown, selectors for many connections, environment variables and platform facts",
  intro: "A program does not live alone. The operating system can ask it to stop with a signal, hand it an environment, and tell it what machine it is on. And a server that must watch many connections can ask the system which of them is ready, which is the idea beneath asyncio. This lesson covers all three: signals and graceful shutdown, the selectors module, and the way to ask about the system without breaking portability.",
  objectives: ["Handle signals with signal.signal, and explain what a handler may do", "Write a program that shuts down gracefully", "Use selectors to wait on many sockets in one thread", "Read the environment, and platform facts, portably", "Say which of these differ on Windows"],
  parts: [
    part("signal", "Signals", 4,
      p("A signal is a small message from the operating system or another process. SIGINT is Ctrl+C, SIGTERM is a polite request to end, SIGKILL cannot be caught. signal.signal(number, handler) installs a function that is called when the signal arrives. The handler runs between bytecode instructions in the main thread, so it should do very little, usually setting a flag, which the main loop checks. Signals are mostly a POSIX feature: Windows has only a few."),
      code(`import os
import signal
import time

received = []

def handler(number, frame):
    received.append(signal.Signals(number).name)

signal.signal(signal.SIGUSR1, handler)
os.kill(os.getpid(), signal.SIGUSR1)
time.sleep(0.01)
print(received)

previous = signal.signal(signal.SIGUSR1, signal.SIG_IGN)
print(previous is handler)`, `['SIGUSR1']
True`, { filename: "signal_demo.py", note: "The program sent a signal to itself, and the handler recorded its name. signal.signal returns the previous handler. SIGUSR1 does not exist on Windows." }),
    ),
    part("graceful", "Graceful shutdown", 4,
      p("A well-behaved program, when asked to stop, finishes its current work, saves what it must, and exits. The pattern is a flag set by the handler, and a main loop that checks it. An Event is a good flag, since the loop can wait on it instead of sleeping."),
      code(`import os
import signal
import threading

stop = threading.Event()
log = []

def request_stop(number, frame):
    stop.set()

signal.signal(signal.SIGTERM, request_stop)

def worker():
    while not stop.is_set():
        log.append("work")
        stop.wait(0.01)
    log.append("saved and closed")

thread = threading.Thread(target=worker)
thread.start()
stop.wait(0.05)
os.kill(os.getpid(), signal.SIGTERM)
thread.join()
print(log[0], log[-1], len(log) > 2)`, "work saved and closed True", { filename: "graceful.py", note: "The handler only set the event. The worker noticed, finished its loop, and did its clean-up. A handler that did the clean-up itself could run at an awkward moment." }),
    ),
    part("selectors", "selectors: waiting for many sockets", 4,
      p("A server with a thread for every connection does not scale to tens of thousands. The alternative is to ask the operating system which sockets are ready, and to handle only those, in one thread. The selectors module wraps epoll, kqueue and select behind one interface: register sockets for reading, and select returns those that are ready. This is the mechanism beneath asyncio’s event loop."),
      code(`import selectors
import socket

selector = selectors.DefaultSelector()
pairs = [socket.socketpair() for _ in range(3)]
for index, (reader, writer) in enumerate(pairs):
    reader.setblocking(False)
    selector.register(reader, selectors.EVENT_READ, data=index)

print(selector.select(timeout=0))

pairs[1][1].send(b"x")
pairs[2][1].send(b"y")
ready = sorted(key.data for key, _ in selector.select(timeout=1))
print(ready)

for reader, writer in pairs:
    selector.unregister(reader)
    reader.close()
    writer.close()
selector.close()`, `[]
[1, 2]`, { filename: "selectors_demo.py", note: "Nothing was ready at first. After two writers sent data, select reported just those two readers. The data attribute carries whatever you registered, here an index." }),
    ),
    part("env", "The environment and the platform", 3,
      ul(
        t("Environment variables", "os.environ is a mapping of strings. Use os.environ.get(\"NAME\", default) for optional settings, and never print secrets."),
        t("The platform", "sys.platform names the system, and platform.system() says Linux, Darwin or Windows. Test features, such as hasattr(signal, \"SIGUSR1\"), where you can."),
        t("Paths and separators", "Use pathlib and os.path, not hard-coded slashes."),
        t("Processors and processes", "os.cpu_count() and os.getpid() give the basics."),
      ),
      code(`import os
import signal
import sys

os.environ["DEMO_SETTING"] = "on"
print(os.environ.get("DEMO_SETTING"), os.environ.get("NOT_SET_ANYWHERE", "default"))
print(isinstance(sys.platform, str), os.getpid() > 0, (os.cpu_count() or 1) >= 1)
print(hasattr(signal, "SIGINT"))`, `on default
True True True
True`, { filename: "environment.py", note: "Setting a variable changes the environment of this process, and of the children that it starts afterwards, and not of the shell that started it." }),
    ),
  ],
  mistakes: [
    t("Doing real work in a signal handler", "Set a flag, and let the main code act on it."),
    t("Installing handlers from a thread", "signal.signal works only in the main thread."),
    t("Assuming POSIX signals on Windows", "SIGUSR1 and others are missing. Test with hasattr."),
    t("Blocking sockets in a selector loop", "Set them non-blocking, so that one slow peer cannot stall the loop."),
    t("Putting secrets in command lines", "Other users can see arguments. Use the environment or files with care."),
  ],
  exercises: [
    ex("predict-signal-name", "predict", "A signal’s name", "What does this print?",
      `import signal

print(signal.Signals(2).name, signal.SIGTERM.value)`, "SIGINT 15", ["Two is the number of Ctrl+C."],
      `import signal

print(signal.Signals(2).name, signal.SIGTERM.value)`, "Signal numbers are small integers, with names in the Signals enum. SIGINT is 2 and SIGTERM is 15 on Linux and macOS.", { filename: "e1.py" }),
    ex("predict-env", "predict", "A default", "What does this print?",
      `import os

print(os.environ.get("SURELY_NOT_SET_12345", "fallback"))`, "fallback", ["The second argument is the default."],
      `import os

print(os.environ.get("SURELY_NOT_SET_12345", "fallback"))`, "get returns the default when the variable does not exist, where os.environ[...] would raise KeyError.", { filename: "e2.py" }),
    ex("fix-handler", "fix", "A handler that does too much", "This handler sleeps and prints, which can interrupt the main code at an awkward moment. Change it so that it only sets the event, and the main code does the printing, so that it prints stopping.",
      `import os
import signal
import threading
import time

stop = threading.Event()

def handler(number, frame):
    time.sleep(0.05)
    print("stopping")
    stop.set()

signal.signal(signal.SIGUSR2, handler)
os.kill(os.getpid(), signal.SIGUSR2)
stop.wait(1)`, "stopping", ["The handler sets the event.", "Print after the wait."],
      `import os
import signal
import threading

stop = threading.Event()

def handler(number, frame):
    stop.set()

signal.signal(signal.SIGUSR2, handler)
os.kill(os.getpid(), signal.SIGUSR2)
if stop.wait(1):
    print("stopping")`, "The handler is tiny. The main code sees the event and decides what to do, in its own time.", { filename: "e3.py", verify: false, reason: "Both versions print the same text. The difference is in the design." }),
    ex("complete-select", "complete", "Ask which are ready", "Replace the underscores with the selector method that returns the sockets that are ready. It should print 1.",
      `import selectors
import socket

a, b = socket.socketpair()
selector = selectors.DefaultSelector()
selector.register(b, selectors.EVENT_READ)
a.send(b"x")
print(len(selector.___(timeout=1)))`, "1", ["The same word as the C function."],
      `import selectors
import socket

a, b = socket.socketpair()
selector = selectors.DefaultSelector()
selector.register(b, selectors.EVENT_READ)
a.send(b"x")
print(len(selector.select(timeout=1)))`, "select returns a list of (key, events) for each ready socket.", { filename: "e4.py" }),
    ex("build-ready", "build", "Which sockets have data?", "Write ready_indexes(pairs, send_to) where pairs is a list of connected socket pairs (reader, writer), and send_to is a list of indexes. It sends one byte through the writer of each of those indexes, uses a selector to find the readers that are ready, and returns the sorted list of their indexes. Clean up the selector.",
      `import selectors
import socket

def ready_indexes(pairs, send_to):
    ...

pairs = [socket.socketpair() for _ in range(4)]
print(ready_indexes(pairs, [3, 1]))`, "[1, 3]", ["Register each reader with its index as data.", "Use a timeout, so that the call cannot hang."],
      `import selectors
import socket

def ready_indexes(pairs, send_to):
    """Send a byte on the chosen pairs, and return the indexes of the readers that are ready."""
    selector = selectors.DefaultSelector()
    try:
        for index, (reader, _) in enumerate(pairs):
            selector.register(reader, selectors.EVENT_READ, data=index)
        for index in send_to:
            pairs[index][1].send(b"x")
        return sorted(key.data for key, _ in selector.select(timeout=1))
    finally:
        selector.close()

pairs = [socket.socketpair() for _ in range(4)]
print(ready_indexes(pairs, [3, 1]))`, "The selector reported only the readers with data waiting, which is how a server finds the connections that need attention.", { filename: "e5.py", starter: `import selectors\nimport socket\n\n\ndef ready_indexes(pairs, send_to):\n    """Send a byte on the chosen pairs, and return the indexes of the readers that are ready."""\n    ...`, tests: `def _pairs(self, n):\n    import socket\n    return [socket.socketpair() for _ in range(n)]\n\ndef test_some(self):\n    self.assertEqual(ex.ready_indexes(self._pairs(4), [3, 1]), [1, 3])\n\ndef test_none(self):\n    self.assertEqual(ex.ready_indexes(self._pairs(3), []), [])\n\ndef test_all(self):\n    self.assertEqual(ex.ready_indexes(self._pairs(3), [0, 1, 2]), [0, 1, 2])` }),
    ex("challenge-shutdown", "challenge", "Stop on a signal", "Write run_until_signal(work_items) that starts a worker thread processing the numbers in a list one at a time with a short pause between them, adding each to a results list, and installs a SIGUSR1 handler that sets a stop event. A second thread sends SIGUSR1 to the process after 0.05 seconds. When the event is set the worker stops, even if items remain. Return (results, finished_all) where finished_all says whether every item was processed. With 1000 items at 0.01 seconds each, finished_all is False.",
      `import os
import signal
import threading

def run_until_signal(work_items):
    ...

results, finished = run_until_signal(list(range(1000)))
print(0 < len(results) < 1000, finished)`, "True False", ["The handler only sets the event.", "Restore the old handler at the end."],
      `import os
import signal
import threading

def run_until_signal(work_items):
    """Process items until SIGUSR1 arrives. Return (results, finished_all)."""
    stop = threading.Event()
    results = []

    def handler(number, frame):
        stop.set()

    previous = signal.signal(signal.SIGUSR1, handler)

    def worker():
        for item in work_items:
            if stop.is_set():
                return
            results.append(item)
            stop.wait(0.01)

    def sender():
        threading.Event().wait(0.05)
        os.kill(os.getpid(), signal.SIGUSR1)

    thread = threading.Thread(target=worker)
    trigger = threading.Thread(target=sender)
    try:
        thread.start()
        trigger.start()
        thread.join()
        trigger.join()
    finally:
        signal.signal(signal.SIGUSR1, previous)
    return results, len(results) == len(work_items)

results, finished = run_until_signal(list(range(1000)))
print(0 < len(results) < 1000, finished)`, "The handler only set the event, and the worker noticed it between items. The old handler was put back, so the function leaves no trace.", { filename: "e6.py", starter: `import os\nimport signal\nimport threading\n\n\ndef run_until_signal(work_items):\n    """Process items until SIGUSR1 arrives. Return (results, finished_all)."""\n    ...`, tests: `def test_interrupted(self):\n    results, finished = ex.run_until_signal(list(range(1000)))\n    self.assertTrue(0 < len(results) < 1000)\n    self.assertFalse(finished)\n\ndef test_handler_restored(self):\n    import signal\n    before = signal.getsignal(signal.SIGUSR1)\n    ex.run_until_signal(list(range(1000)))\n    self.assertEqual(signal.getsignal(signal.SIGUSR1), before)\n\ndef test_prefix_of_items(self):\n    results, _ = ex.run_until_signal(list(range(1000)))\n    self.assertEqual(results, list(range(len(results))))` }),
  ],
  takeaways: ["Signals are small messages from the system, SIGINT for Ctrl+C and SIGTERM for a request to end, and SIGKILL cannot be caught.", "A handler should only set a flag, and the main loop does the work, which gives a graceful shutdown.", "selectors lets one thread watch many sockets, and is the idea beneath asyncio.", "os.environ.get gives optional settings, and platform facts should be tested, not assumed.", "Handlers work only in the main thread, and many signals do not exist on Windows."],
  next: { id: "m29-review", connection: "That completes the lessons. The review checks the module with a mini project, a real-world case and a quiz." },
  references: [{ title: "signal: set handlers for asynchronous events", author: "Python Software Foundation", url: "https://docs.python.org/3/library/signal.html", note: "Handlers and their limits." }, { title: "selectors: high-level I/O multiplexing", author: "Python Software Foundation", url: "https://docs.python.org/3/library/selectors.html", note: "DefaultSelector, register and select." }],
});
