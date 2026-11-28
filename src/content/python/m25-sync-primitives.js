// Module 25, Lesson 132: RLock, Semaphore, Event, Condition and Barrier.
import { lesson, p, h3, ul, t, note, warn, analogy, code, repl, sh, table, under, part, ex } from "./_kit.js";

export default lesson({
  id: "m25-sync-primitives", n: 132, module: 25,
  title: "Synchronization tools: RLock, Semaphore, Event, Condition and Barrier",
  subtitle: "Re-entrant locks, semaphores, events, conditions, barriers and how threads wait for each other",
  intro: "A lock answers one question: who may touch this data? Threads also need to answer others. Can I go in again, when I already hold the lock? May only three of us use this resource at once? Has the other thread finished its set-up? Is there something for me to do yet? Is everyone here? Python’s threading module has a tool for each question. This lesson gives each a small, deterministic example.",
  objectives: ["Use an RLock when the same thread may need a lock twice", "Limit concurrent access with a Semaphore", "Signal between threads with an Event", "Wait for a condition with Condition, and say why a loop is needed", "Synchronise a group of threads with a Barrier"],
  parts: [
    part("rlock", "RLock: a lock that the owner can take again", 3,
      p("An ordinary Lock held by a thread cannot be acquired again by the same thread, which would then wait for itself for ever. An RLock, a re-entrant lock, keeps count of how many times its owner has taken it, and is free only when it has been released as often. It suits methods that call each other, where both need the lock."),
      code(`import threading

class Counter:
    def __init__(self):
        self.value = 0
        self.lock = threading.RLock()

    def increment(self):
        with self.lock:
            self.value += 1

    def increment_twice(self):
        with self.lock:
            self.increment()
            self.increment()

c = Counter()
c.increment_twice()
print(c.value)

lock = threading.RLock()
lock.acquire()
print(lock.acquire(), "acquired again by the same thread")
lock.release()
lock.release()`, `2
True acquired again by the same thread`, { filename: "rlock_demo.py", note: "increment_twice holds the lock and calls increment, which takes it again. With an ordinary Lock this would hang. The lock was acquired twice, and released twice." }),
    ),
    part("semaphore", "Semaphore: at most n at once", 3,
      p("A Semaphore holds a count. acquire lowers it, and waits if it is zero. release raises it. A semaphore with a count of three lets three threads in at once, and makes the rest wait, which is the way to limit the use of something that can only take so many, such as connections to a service."),
      code(`import threading
import time

limit = threading.Semaphore(2)
lock = threading.Lock()
inside = 0
highest = 0

def use():
    global inside, highest
    with limit:
        with lock:
            inside += 1
            highest = max(highest, inside)
        time.sleep(0.05)
        with lock:
            inside -= 1

threads = [threading.Thread(target=use) for _ in range(6)]
for t in threads:
    t.start()
for t in threads:
    t.join()

print(highest)`, "2", { filename: "semaphore_demo.py", note: "Six threads wanted to use the resource, and the semaphore let in two at a time, so the highest number inside at once was two. The lock protects the counters, which are shared." }),
    ),
    part("event", "Event: one thread tells the others", 3,
      p("An Event is a flag that threads can wait on. wait blocks until the flag is set, and set raises it for everyone. It is the simplest way to say start now, or stop now, to other threads. A common use is a loop that checks for a stop signal."),
      code(`import threading

started = threading.Event()
log = []

def waiter(name):
    started.wait()
    log.append(name)

threads = [threading.Thread(target=waiter, args=(n,)) for n in ("a", "b", "c")]
for t in threads:
    t.start()

print(started.is_set(), log)
started.set()
for t in threads:
    t.join()

print(started.is_set(), sorted(log))`, `False []
True ['a', 'b', 'c']`, { filename: "event_demo.py", note: "While the event was not set, all three threads were blocked in wait, and the log was empty. set released all of them." }),
      code(`import threading
import time

stop = threading.Event()
ticks = []

def worker():
    while not stop.is_set():
        ticks.append(1)
        stop.wait(0.01)

t = threading.Thread(target=worker)
t.start()
time.sleep(0.1)
stop.set()
t.join()

print(len(ticks) > 1, t.is_alive())`, "True False", { filename: "stop_event.py", note: "stop.wait(0.01) sleeps for up to a hundredth of a second, and returns at once when the event is set, so the thread stops promptly. This is the usual way to stop a thread, since a thread cannot be killed from outside." }),
    ),
    part("condition", "Condition: wait until something is true", 4,
      p("A Condition combines a lock with the ability to wait for a change. A thread holds the condition’s lock, checks whether what it needs is true, and if not calls wait, which releases the lock and sleeps. Another thread changes the data, and calls notify. The waiting thread wakes, takes the lock again, and must check again, so the wait is always in a loop, or uses wait_for with a test."),
      code(`import threading

items = []
condition = threading.Condition()

def consumer(result):
    with condition:
        condition.wait_for(lambda: len(items) >= 3)
        result.append(list(items))

def producer():
    for n in range(3):
        with condition:
            items.append(n)
            condition.notify_all()

result = []
c = threading.Thread(target=consumer, args=(result,))
c.start()
p = threading.Thread(target=producer)
p.start()
p.join()
c.join()
print(result)`, "[[0, 1, 2]]", { filename: "condition_demo.py", note: "The consumer waited until there were three items. It was woken after each addition, checked the test, and slept again until it was true. wait_for is the loop and the test together." }),
    ),
    part("barrier", "Barrier: wait for everyone", 3,
      p("A Barrier makes a fixed number of threads wait for one another. Each calls wait, and none continues until all have arrived. It suits phases of work: everyone finishes phase one, and then all start phase two. You used one in the last lesson to force a race."),
      code(`import threading

barrier = threading.Barrier(3)
log = []
lock = threading.Lock()

def worker(name):
    with lock:
        log.append(f"{name} before")
    barrier.wait()
    with lock:
        log.append(f"{name} after")

threads = [threading.Thread(target=worker, args=(n,)) for n in "abc"]
for t in threads:
    t.start()
for t in threads:
    t.join()

print(all("before" in entry for entry in log[:3]), all("after" in entry for entry in log[3:]))`, "True True", { filename: "barrier_demo.py", note: "All three before entries came ahead of every after entry, because nobody passed the barrier until all three had reached it." }),
      table(["Use it when"], ["Lock", "One thread at a time may change shared data"], ["RLock", "The same thread may need the lock again, as when methods call each other"], ["Semaphore", "At most n threads may use a resource at once"], ["Event", "Threads wait for a signal from another thread"], ["Condition", "A thread waits until shared data satisfies a test"], ["Barrier", "A group of threads must reach a point together"]),
    ),
  ],
  mistakes: [
    t("Using a Lock for methods that call each other", "A second acquire by the same thread waits for ever. Use an RLock."),
    t("Waiting on a Condition without a loop or a test", "A thread can wake with the test still false. Use wait_for, or a while loop."),
    t("Forgetting to notify", "A thread that waits on a condition sleeps until someone calls notify or notify_all, and the program hangs."),
    t("Trying to kill a thread", "Python has no way to stop a thread from outside. Give it an Event, and have it check."),
    t("A semaphore count that is too big", "It lets in too many threads. Choose it from the real limit of the resource."),
  ],
  exercises: [
    ex("predict-event", "predict", "Before and after set", "What does this print?",
      `import threading

e = threading.Event()
print(e.is_set(), e.wait(0.01))
e.set()
print(e.is_set(), e.wait(0.01))`, "False False\nTrue True", ["wait returns whether the flag is set, after the timeout."],
      `import threading

e = threading.Event()
print(e.is_set(), e.wait(0.01))
e.set()
print(e.is_set(), e.wait(0.01))`, "Before set, wait timed out and returned False. After set, it returned True at once.", { filename: "e1.py" }),
    ex("predict-semaphore", "predict", "A semaphore’s count", "What does this print?",
      `import threading

s = threading.Semaphore(2)
print(s.acquire(), s.acquire(), s.acquire(timeout=0.01))
s.release()
print(s.acquire(timeout=0.01))`, "True True False\nTrue", ["Two permits, then none, then one comes back."],
      `import threading

s = threading.Semaphore(2)
print(s.acquire(), s.acquire(), s.acquire(timeout=0.01))
s.release()
print(s.acquire(timeout=0.01))`, "The third acquire found no permits and timed out. After one release, a permit was available again.", { filename: "e2.py" }),
    ex("fix-rlock", "fix", "A method that waits for itself", "This class hangs because outer holds the lock and calls inner, which takes it again. Change the lock type, so that the program prints 2.",
      `import threading

class C:
    def __init__(self):
        self.n = 0
        self.lock = threading.Lock()

    def inner(self):
        with self.lock:
            self.n += 1

    def outer(self):
        with self.lock:
            self.inner()
            self.inner()

c = C()
c.outer()
print(c.n)`, "2", ["The same thread takes the lock twice.", "Use the re-entrant kind."],
      `import threading

class C:
    def __init__(self):
        self.n = 0
        self.lock = threading.RLock()

    def inner(self):
        with self.lock:
            self.n += 1

    def outer(self):
        with self.lock:
            self.inner()
            self.inner()

c = C()
c.outer()
print(c.n)`, "An RLock counts how many times its owner has taken it, so the nested with statements are fine.", { filename: "e3.py", verify: false, reason: "The starting code hangs on purpose." }),
    ex("complete-wait-for", "complete", "Wait until it is true", "Replace the underscores with the Condition method that waits until a test returns true. It should print [1, 2].",
      `import threading

cond = threading.Condition()
data = [1, 2]

with cond:
    cond.___(lambda: len(data) >= 2)
    print(data)`, "[1, 2]", ["It has wait and for in its name."],
      `import threading

cond = threading.Condition()
data = [1, 2]

with cond:
    cond.wait_for(lambda: len(data) >= 2)
    print(data)`, "wait_for returns at once when the test is already true, and otherwise waits for a notify, and tests again.", { filename: "e4.py" }),
    ex("build-limiter", "build", "Limit the threads that run at once", "Write max_concurrent(tasks, limit) that runs every function in tasks in its own thread, with at most limit running at the same moment, and returns the highest number that were running at once. Each task here just sleeps for 0.03 seconds. For 6 tasks and a limit of 3, the answer is 3.",
      `import threading
import time

def max_concurrent(tasks, limit):
    ...

tasks = [lambda: time.sleep(0.03) for _ in range(6)]
print(max_concurrent(tasks, 3))`, "3", ["A Semaphore(limit) lets limit threads in.", "Count how many are inside, under a lock."],
      `import threading
import time

def max_concurrent(tasks, limit):
    """Run every task in a thread, at most limit at once, and return the highest number at once."""
    gate = threading.Semaphore(limit)
    lock = threading.Lock()
    state = {"inside": 0, "highest": 0}

    def run(task):
        with gate:
            with lock:
                state["inside"] += 1
                state["highest"] = max(state["highest"], state["inside"])
            task()
            with lock:
                state["inside"] -= 1

    threads = [threading.Thread(target=run, args=(task,)) for task in tasks]
    for thread in threads:
        thread.start()
    for thread in threads:
        thread.join()
    return state["highest"]

tasks = [lambda: time.sleep(0.03) for _ in range(6)]
print(max_concurrent(tasks, 3))`, "The semaphore guarantees the limit, and the counters, protected by a lock, record the highest number that were inside at once.", { filename: "e5.py", starter: `import threading\nimport time\n\n\ndef max_concurrent(tasks, limit):\n    """Run every task in a thread, at most limit at once, and return the highest number at once."""\n    ...`, tests: `def test_never_over_the_limit(self):\n    import time\n    tasks = [lambda: time.sleep(0.03) for _ in range(6)]\n    self.assertLessEqual(ex.max_concurrent(tasks, 2), 2)\n\ndef test_uses_the_limit(self):\n    import time\n    tasks = [lambda: time.sleep(0.05) for _ in range(6)]\n    self.assertEqual(ex.max_concurrent(tasks, 3), 3)\n\ndef test_runs_every_task(self):\n    done = []\n    tasks = [lambda i=i: done.append(i) for i in range(5)]\n    ex.max_concurrent(tasks, 2)\n    self.assertEqual(sorted(done), [0, 1, 2, 3, 4])` }),
    ex("challenge-stoppable", "challenge", "A stoppable worker", "Write a class Worker that runs a function again and again in a thread, every 0.01 seconds, until stop() is called, using an Event for the signal, and counts the runs. stop() must also wait for the thread to finish. After about 0.1 seconds the count is more than 1, and the thread is not alive.",
      `import threading
import time

class Worker:
    ...

calls = []
w = Worker(lambda: calls.append(1))
w.start()
time.sleep(0.1)
w.stop()
print(w.runs > 1, w.is_running())`, "True False", ["Event.wait(0.01) is both a pause and a check.", "stop sets the event and joins the thread."],
      `import threading
import time

class Worker:
    """Runs a function repeatedly in a thread, until it is stopped."""

    def __init__(self, function, interval=0.01):
        self.function = function
        self.interval = interval
        self.runs = 0
        self._stop = threading.Event()
        self._thread = threading.Thread(target=self._loop)

    def _loop(self):
        while not self._stop.is_set():
            self.function()
            self.runs += 1
            self._stop.wait(self.interval)

    def start(self):
        self._thread.start()

    def stop(self):
        self._stop.set()
        self._thread.join()

    def is_running(self):
        return self._thread.is_alive()

calls = []
w = Worker(lambda: calls.append(1))
w.start()
time.sleep(0.1)
w.stop()
print(w.runs > 1, w.is_running())`, "wait with a timeout works as a sleep that can be cut short, so stop takes effect at once and not after a whole interval. A thread cannot be killed, so a signal that it checks is the way to end it.", { filename: "e6.py", starter: `import threading\nimport time\n\n\nclass Worker:\n    """Runs a function repeatedly in a thread, until it is stopped."""\n    ...`, tests: `def test_runs_and_stops(self):\n    import time\n    calls = []\n    w = ex.Worker(lambda: calls.append(1))\n    w.start()\n    time.sleep(0.1)\n    w.stop()\n    self.assertGreater(w.runs, 1)\n    self.assertFalse(w.is_running())\n    self.assertEqual(w.runs, len(calls))\n\ndef test_stop_is_prompt(self):\n    import time\n    w = ex.Worker(lambda: None, interval=5)\n    w.start()\n    started = time.perf_counter()\n    w.stop()\n    self.assertLess(time.perf_counter() - started, 1)` }),
  ],
  takeaways: ["An RLock can be taken again by its owner, so methods that call each other can share it.", "A Semaphore limits how many threads use a resource at once.", "An Event lets threads wait for a signal, and is the way to stop a thread, since a thread cannot be killed.", "A Condition waits for a test on shared data to become true, and wait_for or a loop is needed.", "A Barrier makes a group of threads reach a point together."],
  next: { id: "m25-queue-communication", connection: "Locks and conditions are low level. Next you meet the tool that makes most thread communication simple: the queue." },
  references: [{ title: "threading: synchronization objects", author: "Python Software Foundation", url: "https://docs.python.org/3/library/threading.html#rlock-objects", note: "RLock, Condition, Semaphore, Event and Barrier." }],
});
