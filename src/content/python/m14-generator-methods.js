// Module 14, Lesson 82: send, throw, close and generator state.
import { lesson, p, h3, ul, t, note, warn, analogy, code, repl, table, under, part, ex } from "./_kit.js";

export default lesson({
  id: "m14-generator-methods", n: 82, module: 14,
  title: "Generators that listen: send(), throw(), close() and state",
  subtitle: "Generator send(), throw() and close(), generator state, and iterators compared with generators",
  intro: "Until now a generator was a producer: it handed values out and nothing came back. A generator can also receive values, and be told about errors or asked to stop. These features make it a two-way channel, and they were the foundation for Python’s early coroutines. You will use them less often than plain yield, but they explain how generators really work, and they show up in tools you will meet later.",
  objectives: ["Send a value into a running generator and use it", "Prime a generator, and read its state", "Raise an exception inside a generator with throw()", "Stop a generator early with close(), and clean up in finally", "Compare iterators and generators, and say when each fits"],
  parts: [
    part("send", "send(): a value coming in", 4,
      p("In a generator, yield is an expression. It hands a value out, and the value that comes back in is what yield evaluates to, which is None unless someone calls send(value). The generator must first be started with next(), which runs it to its first yield. That step is called priming."),
      code(`def averager():
    total = 0
    count = 0
    average = None
    while True:
        value = yield average
        total += value
        count += 1
        average = total / count

g = averager()
next(g)
print(g.send(10))
print(g.send(20))
print(g.send(30))`, `10.0
15.0
20.0`, { filename: "send.py", note: "Each send gives the generator a number, which resumes it at the yield, and the next yield hands back the new average. The totals live in the generator’s local variables." }),
      p("Sending a value other than None to a generator that has not started yet is a TypeError, which is why priming is needed."),
    ),
    part("state", "Generator state", 3,
      p("A generator is always in one of four states, and inspect.getgeneratorstate reports it. It is created and not yet started, running, suspended at a yield, or closed."),
      code(`import inspect

def gen():
    yield 1

g = gen()
print(inspect.getgeneratorstate(g))
next(g)
print(inspect.getgeneratorstate(g))
list(g)
print(inspect.getgeneratorstate(g))`, `GEN_CREATED
GEN_SUSPENDED
GEN_CLOSED`, { filename: "state.py", note: "GEN_RUNNING is only seen from inside the generator itself, while its code is executing." }),
      p("A suspended generator keeps its local variables. You can look at them through gi_frame, which is useful for debugging."),
      code(`def counter():
    n = 3
    while True:
        yield n
        n -= 1

g = counter()
next(g)
next(g)
print(dict(g.gi_frame.f_locals))`, "{'n': 2}", { filename: "frame.py" }),
    ),
    part("throw", "throw(): an error going in", 3,
      p("g.throw(exception) raises the exception inside the generator, at the point where it is paused. If the generator catches it, it can recover and carry on, and throw returns the next value it yields. If not, the exception comes out of the throw call."),
      code(`def resilient():
    while True:
        try:
            value = yield
            print("got", value)
        except ValueError:
            print("recovered")

g = resilient()
next(g)
g.send("a")
g.throw(ValueError)
g.send("b")`, `got a
recovered
got b`, { filename: "throw.py", note: "The ValueError appeared at the yield. The generator handled it and went on waiting for the next value." }),
    ),
    part("close", "close(): stopping early", 3,
      p("g.close() ends a generator at its current pause by raising GeneratorExit there. A finally block or a with statement inside the generator therefore still runs, which makes generators safe for resources that must be tidied up. The state afterwards is closed."),
      code(`import inspect

def worker():
    try:
        while True:
            yield
    finally:
        print("cleanup")

g = worker()
next(g)
g.close()
print(inspect.getgeneratorstate(g))`, `cleanup
GEN_CLOSED`, { filename: "close.py", note: "Python also calls close for you when a generator object is thrown away, so a loop that you leave early with break still gets its cleanup once nothing refers to the generator." }),
      warn("Do not yield in response to GeneratorExit", "A generator that catches GeneratorExit and yields again makes close() fail with a RuntimeError. Let it finish, or clean up and return."),
    ),
    part("compare", "Iterator class or generator", 3,
      table(["Iterator class", "Generator"], ["Code to write", "__iter__, __next__, and state in attributes", "A function with yield"], ["State", "Explicit, in attributes", "Local variables, kept by Python"], ["Receives values", "Not built in", "send() and throw()"], ["Best for", "An object that has several operations besides iteration", "A stream of values, produced in one place"]),
      note("Where this goes next", "send() is what made generators usable as simple coroutines, tasks that pause and resume. Modern Python has async and await for that, and Module 27 covers them. The mechanism you have just learned is the root of it."),
    ),
  ],
  mistakes: [
    t("Sending before priming", "g.send(5) on a fresh generator is a TypeError. Call next(g) first, or send(None)."),
    t("Expecting send to return the value you sent", "It returns the next value the generator yields."),
    t("Ignoring the value of yield", "value = yield x lets the caller send; a bare yield x inside an expression statement discards what was sent."),
    t("Catching GeneratorExit and carrying on", "close() expects the generator to finish. Yielding again is a RuntimeError."),
    t("Using send for things a plain function does better", "If the dialogue is simple, a class with methods is usually clearer."),
  ],
  exercises: [
    ex("predict-send", "predict", "What comes back?", "What does this print?",
      `def echo():
    received = None
    while True:
        received = yield received

g = echo()
print(next(g))
print(g.send("hi"))
print(g.send("there"))`, "None\nhi\nthere", ["The first next returns the starting value, which is None.", "Each send returns the value the generator yields next."],
      `def echo():
    received = None
    while True:
        received = yield received

g = echo()
print(next(g))
print(g.send("hi"))
print(g.send("there"))`, "The generator yields whatever it last received, so each send gets its own value straight back.", { filename: "e1.py" }),
    ex("predict-state", "predict", "In what state?", "What does this print?",
      `import inspect

def two():
    yield 1
    yield 2

g = two()
next(g)
next(g)
print(inspect.getgeneratorstate(g))
for _ in g:
    pass
print(inspect.getgeneratorstate(g))`, "GEN_SUSPENDED\nGEN_CLOSED", ["After the second yield the generator is paused, not finished."],
      `import inspect

def two():
    yield 1
    yield 2

g = two()
next(g)
next(g)
print(inspect.getgeneratorstate(g))
for _ in g:
    pass
print(inspect.getgeneratorstate(g))`, "After two nexts it waits at the second yield. The loop then resumes it, the body ends, and the generator is closed.", { filename: "e2.py" }),
    ex("fix-prime", "fix", "Sent too soon", "This fails with a TypeError. Fix it so that it prints 10.0, by starting the generator first.",
      `def averager():
    total = 0
    count = 0
    average = None
    while True:
        value = yield average
        total += value
        count += 1
        average = total / count

g = averager()
print(g.send(10))`, "10.0", ["A generator that has not started cannot receive a value.", "Run it to its first yield with next."],
      `def averager():
    total = 0
    count = 0
    average = None
    while True:
        value = yield average
        total += value
        count += 1
        average = total / count

g = averager()
next(g)
print(g.send(10))`, "next(g) runs the generator to its first yield, and from then on it can receive values.", { filename: "e3.py", verify: false, reason: "The starting code fails on purpose." }),
    ex("complete-close", "complete", "Close it down", "Replace the underscores with the method that stops a generator and runs its cleanup. It should print cleanup.",
      `def gen():
    try:
        yield 1
    finally:
        print("cleanup")

g = gen()
next(g)
g.___()`, "cleanup", ["It has the same name as the method on a file."],
      `def gen():
    try:
        yield 1
    finally:
        print("cleanup")

g = gen()
next(g)
g.close()`, "close raises GeneratorExit at the pause, so the finally block runs.", { filename: "e4.py" }),
    ex("build-running-total", "build", "A running total", "Write running_total() as a generator that receives numbers with send() and yields the total so far, starting from 0. After next(g), g.send(5) is 5 and g.send(10) is 15.",
      `def running_total():
    ...

g = running_total()
next(g)
print(g.send(5), g.send(10))`, "5 15", ["Yield the total first, so that the priming next has something to hand out.", "The value of the yield expression is what was sent."],
      `def running_total():
    """Receive numbers, and yield the total so far."""
    total = 0
    while True:
        number = yield total
        total += number

g = running_total()
next(g)
print(g.send(5), g.send(10))`, "The first yield gives 0 to the priming call, and each later yield hands back the updated total.", { filename: "e5.py", starter: `def running_total():\n    """Receive numbers, and yield the total so far."""\n    ...`, tests: `def test_totals(self):\n    g = ex.running_total()\n    self.assertEqual(next(g), 0)\n    self.assertEqual(g.send(5), 5)\n    self.assertEqual(g.send(10), 15)\n\ndef test_separate_generators(self):\n    a = ex.running_total()\n    b = ex.running_total()\n    next(a)\n    next(b)\n    a.send(100)\n    self.assertEqual(b.send(1), 1)` }),
    ex("challenge-log", "challenge", "A generator that cleans up", "Write collect(sink) as a generator that receives lines with send() and appends each to the list sink, and when it is closed appends the text closed to the list. After next(g), g.send(\"a\"), g.send(\"b\") and g.close(), sink is ['a', 'b', 'closed'].",
      `def collect(sink):
    ...

sink = []
g = collect(sink)
next(g)
g.send("a")
g.send("b")
g.close()
print(sink)`, "['a', 'b', 'closed']", ["Wrap the loop in try and finally.", "A bare yield waits for the next line."],
      `def collect(sink):
    """Receive lines, and note when closed."""
    try:
        while True:
            line = yield
            sink.append(line)
    finally:
        sink.append("closed")

sink = []
g = collect(sink)
next(g)
g.send("a")
g.send("b")
g.close()
print(sink)`, "close raises GeneratorExit at the yield, the loop ends, and the finally block runs, so the tidy-up happens even though nobody asked the generator for a last value.", { filename: "e6.py", starter: `def collect(sink):\n    """Receive lines, and note when closed."""\n    ...`, tests: `def test_collects_and_closes(self):\n    sink = []\n    g = ex.collect(sink)\n    next(g)\n    g.send("a")\n    g.send("b")\n    g.close()\n    self.assertEqual(sink, ["a", "b", "closed"])\n\ndef test_not_closed_yet(self):\n    sink = []\n    g = ex.collect(sink)\n    next(g)\n    g.send("x")\n    self.assertEqual(sink, ["x"])` }),
  ],
  takeaways: ["yield is an expression. Its value is what send() supplied, or None.", "A new generator must be primed with next() before it can receive a value, and send returns the next yielded value.", "inspect.getgeneratorstate reports GEN_CREATED, GEN_RUNNING, GEN_SUSPENDED or GEN_CLOSED.", "throw() raises an exception at the pause, and close() raises GeneratorExit, so finally blocks run.", "Use a generator for a stream produced in one place, and a class when an object has other operations too."],
  next: { id: "m14-review", connection: "That completes the lessons. The review checks the whole module, with a mini project, a real-world case and a quiz." },
  references: [{ title: "Generator-iterator methods", author: "Python Software Foundation", url: "https://docs.python.org/3/reference/expressions.html#generator-iterator-methods", note: "send, throw and close." }, { title: "inspect.getgeneratorstate", author: "Python Software Foundation", url: "https://docs.python.org/3/library/inspect.html#inspect.getgeneratorstate", note: "The four generator states." }],
});
