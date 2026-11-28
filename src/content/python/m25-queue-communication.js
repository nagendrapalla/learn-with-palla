// Module 25, Lesson 133: Thread communication with queues.
import { lesson, p, h3, ul, t, note, warn, analogy, code, repl, sh, table, under, part, ex } from "./_kit.js";

export default lesson({
  id: "m25-queue-communication", n: 133, module: 25,
  title: "Passing work between threads with queues",
  subtitle: "Thread communication, queue.Queue, producers and consumers, sentinels, task_done and join",
  intro: "The safest way for threads to share data is not to share it. One thread puts a message in a queue, another takes it out, and the queue does all the locking. No two threads ever touch the same object at the same time. This design, producers that make work and consumers that do it, covers a large share of real concurrent programs, and the queue module, in the standard library, provides everything needed.",
  objectives: ["Use queue.Queue to pass messages between threads", "Write a producer and a consumer, and stop the consumer with a sentinel", "Use task_done and join to wait until all the work is done", "Bound a queue to slow a producer that is too fast", "Choose between Queue, LifoQueue and PriorityQueue"],
  parts: [
    part("basics", "A thread-safe queue", 3,
      p("queue.Queue holds items in first-in, first-out order. put adds an item, and get removes the oldest, waiting if the queue is empty. Every operation is thread-safe. get_nowait raises queue.Empty instead of waiting, and a queue made with maxsize makes put wait when it is full."),
      code(`import queue

q = queue.Queue()
for item in ("a", "b", "c"):
    q.put(item)

print(q.qsize(), q.get(), q.empty())

try:
    q.get_nowait()
    q.get_nowait()
    q.get_nowait()
except queue.Empty:
    print("empty")

small = queue.Queue(maxsize=1)
small.put(1)
try:
    small.put(2, timeout=0.05)
except queue.Full:
    print("full")`, `3 a False
empty
full`, { filename: "queue_basics.py", note: "After the first get, two items were left, and the third get_nowait found nothing. The queue of size one was full after one put, and the second put gave up after its timeout." }),
    ),
    part("pc", "Producers and consumers", 4,
      p("A consumer thread loops: get an item, process it, repeat. To tell it that there is no more work, the producer puts a special value, a sentinel, which the consumer recognises and stops at. None often serves, if None cannot be a real item. With several consumers, put one sentinel for each."),
      code(`import queue
import threading

jobs = queue.Queue()
results = queue.Queue()
STOP = None

def consumer():
    while True:
        item = jobs.get()
        if item is STOP:
            break
        results.put(item * item)

worker = threading.Thread(target=consumer)
worker.start()

for n in range(1, 6):
    jobs.put(n)
jobs.put(STOP)
worker.join()

collected = []
while not results.empty():
    collected.append(results.get())
print(collected)`, "[1, 4, 9, 16, 25]", { filename: "producer_consumer.py", note: "One consumer processed the numbers in order, and stopped when it met None. With one consumer, the results come out in the order that they went in." }),
    ),
    part("many", "Many consumers, and waiting for the work", 4,
      p("With several consumers the work is shared out, and the order of the results is no longer fixed. To know when all the work has been done, a consumer calls task_done after each item, and the main thread calls join on the queue, which returns when every item that was put has been marked done. Daemon consumer threads can then be left to run, since the program ends when the main thread does."),
      code(`import queue
import threading

jobs = queue.Queue()
results = []
lock = threading.Lock()

def consumer():
    while True:
        item = jobs.get()
        with lock:
            results.append(item * 2)
        jobs.task_done()

for _ in range(3):
    threading.Thread(target=consumer, daemon=True).start()

for n in range(10):
    jobs.put(n)

jobs.join()
print(sorted(results))`, "[0, 2, 4, 6, 8, 10, 12, 14, 16, 18]", { filename: "many_consumers.py", note: "Three consumers shared ten jobs, in no fixed order, so the example sorts the results. join waited until all ten were marked done. The consumers are daemon threads that loop for ever, and stop when the program ends." }),
      warn("Call task_done once for each get", "If a consumer forgets task_done, join waits for ever. If it calls it too often, a ValueError is raised. Use try and finally, if processing can fail."),
    ),
    part("kinds", "Other queues, and back-pressure", 3,
      p("LifoQueue gives the most recent item first, like a stack, and PriorityQueue gives the smallest item first, so put items as tuples with the priority first. A bounded queue gives back-pressure: when consumers are slower than the producer, the queue fills, and put makes the producer wait, instead of letting memory grow without limit."),
      code(`import queue

lifo = queue.LifoQueue()
for n in (1, 2, 3):
    lifo.put(n)
print([lifo.get() for _ in range(3)])

tasks = queue.PriorityQueue()
tasks.put((2, "write"))
tasks.put((1, "urgent"))
tasks.put((3, "later"))
print([tasks.get()[1] for _ in range(3)])`, `[3, 2, 1]
['urgent', 'write', 'later']`, { filename: "queue_kinds.py", note: "The stack gave the items back in reverse. The priority queue gave the lowest number first, whatever order the tasks went in." }),
    ),
  ],
  mistakes: [
    t("Forgetting the sentinel", "A consumer blocked in get never ends, and the program hangs. Send a stop signal, or use daemon threads with join."),
    t("One sentinel for several consumers", "Each consumer needs its own, or the rest wait for ever."),
    t("Checking empty and then getting", "Another thread may take the item in between. Use get with a timeout, or get_nowait with a handler."),
    t("An unbounded queue with a fast producer", "Memory grows. Set maxsize, so that put waits."),
    t("Mixing up task_done and join", "task_done is called by consumers, for each item. join is called once, by whoever must wait."),
  ],
  exercises: [
    ex("predict-fifo", "predict", "First in, first out", "What does this print?",
      `import queue

q = queue.Queue()
for x in "abc":
    q.put(x)
print(q.get(), q.get(), q.qsize())`, "a b 1", ["The oldest comes out first."],
      `import queue

q = queue.Queue()
for x in "abc":
    q.put(x)
print(q.get(), q.get(), q.qsize())`, "Two items were taken, in the order they were put, and one is left.", { filename: "e1.py" }),
    ex("predict-priority", "predict", "Smallest first", "What does this print?",
      `import queue

q = queue.PriorityQueue()
q.put((5, "e"))
q.put((1, "a"))
q.put((3, "c"))
print([q.get() for _ in range(3)])`, "[(1, 'a'), (3, 'c'), (5, 'e')]", ["Tuples compare by their first item."],
      `import queue

q = queue.PriorityQueue()
q.put((5, "e"))
q.put((1, "a"))
q.put((3, "c"))
print([q.get() for _ in range(3)])`, "A priority queue gives the smallest item first, and tuples compare by their first element.", { filename: "e2.py" }),
    ex("fix-join", "fix", "A join that never returns", "The consumer takes items but never marks them done, so jobs.join() would wait for ever. Fix the consumer so that the program prints done.",
      `import queue
import threading

jobs = queue.Queue()

def consumer():
    while True:
        jobs.get()

threading.Thread(target=consumer, daemon=True).start()
for n in range(3):
    jobs.put(n)
jobs.join()
print("done")`, "done", ["Each item taken must be marked as finished.", "Call jobs.task_done() after processing."],
      `import queue
import threading

jobs = queue.Queue()

def consumer():
    while True:
        jobs.get()
        jobs.task_done()

threading.Thread(target=consumer, daemon=True).start()
for n in range(3):
    jobs.put(n)
jobs.join()
print("done")`, "join waits until the number of task_done calls equals the number of items put.", { filename: "e3.py", verify: false, reason: "The starting code hangs on purpose." }),
    ex("complete-nowait", "complete", "Do not wait", "Replace the underscores with the Queue method that raises queue.Empty at once, if there is nothing to take. It should print empty.",
      `import queue

q = queue.Queue()
try:
    q.___()
except queue.Empty:
    print("empty")`, "empty", ["get has a no-waiting sibling."],
      `import queue

q = queue.Queue()
try:
    q.get_nowait()
except queue.Empty:
    print("empty")`, "get_nowait is get without blocking. It raises Empty instead of waiting.", { filename: "e4.py" }),
    ex("build-pipeline", "build", "Process a list with worker threads", "Write process_all(items, function, workers=3) that puts the items in a queue, runs the given number of worker threads that apply the function to each item, and returns the list of results in the order of the items. Use a queue of (index, item) pairs, and one stop signal for each worker. process_all([1, 2, 3, 4], lambda x: x * x) is [1, 4, 9, 16].",
      `import queue
import threading

def process_all(items, function, workers=3):
    ...

print(process_all([1, 2, 3, 4], lambda x: x * x))`, "[1, 4, 9, 16]", ["Put (index, item) pairs, so the results can go back to the right place.", "Put one None for each worker at the end."],
      `import queue
import threading

def process_all(items, function, workers=3):
    """Apply function to every item with worker threads, and keep the order."""
    items = list(items)
    jobs = queue.Queue()
    results = [None] * len(items)

    def work():
        while True:
            job = jobs.get()
            if job is None:
                break
            index, item = job
            results[index] = function(item)

    threads = [threading.Thread(target=work) for _ in range(workers)]
    for thread in threads:
        thread.start()
    for pair in enumerate(items):
        jobs.put(pair)
    for _ in threads:
        jobs.put(None)
    for thread in threads:
        thread.join()
    return results

print(process_all([1, 2, 3, 4], lambda x: x * x))`, "The workers share the jobs, and each writes to its own index, so the order of the results follows the order of the items. One stop signal for each worker lets every worker end.", { filename: "e5.py", starter: `import queue\nimport threading\n\n\ndef process_all(items, function, workers=3):\n    """Apply function to every item with worker threads, and keep the order."""\n    ...`, tests: `def test_results_in_order(self):\n    self.assertEqual(ex.process_all([1, 2, 3, 4], lambda x: x * x), [1, 4, 9, 16])\n\ndef test_more_items_than_workers(self):\n    self.assertEqual(ex.process_all(range(20), lambda x: x + 1, workers=2), list(range(1, 21)))\n\ndef test_empty(self):\n    self.assertEqual(ex.process_all([], len), [])\n\ndef test_uses_several_threads(self):\n    import threading\n    import time\n    names = set()\n\n    def slow(x):\n        time.sleep(0.02)\n        names.add(threading.current_thread().name)\n        return x\n\n    ex.process_all(range(6), slow, workers=3)\n    self.assertGreater(len(names), 1)` }),
    ex("challenge-backpressure", "challenge", "A producer that must wait", "Write bounded_run(count, size) in which a producer thread puts count numbers into a queue of maximum size size, and a slow consumer takes them, and the function returns the highest queue size that was observed by the producer after each put. It must never be above size, and the consumer must receive all the numbers in order, which it returns too, as a pair (highest, received).",
      `import queue
import threading
import time

def bounded_run(count, size):
    ...

highest, received = bounded_run(10, 3)
print(highest <= 3, received == list(range(10)))`, "True True", ["queue.Queue(maxsize=size) makes put wait when it is full.", "Record q.qsize() after each put."],
      `import queue
import threading
import time

def bounded_run(count, size):
    """Run a producer and a slow consumer over a bounded queue, and report what happened."""
    q = queue.Queue(maxsize=size)
    received = []
    highest = 0

    def consumer():
        while True:
            item = q.get()
            if item is None:
                break
            time.sleep(0.005)
            received.append(item)

    worker = threading.Thread(target=consumer)
    worker.start()
    for n in range(count):
        q.put(n)
        highest = max(highest, q.qsize())
    q.put(None)
    worker.join()
    return highest, received

highest, received = bounded_run(10, 3)
print(highest <= 3, received == list(range(10)))`, "Because the queue is bounded, a fast producer waits in put, and the queue never holds more than size items, so memory use stays flat however much work there is. This is back-pressure.", { filename: "e6.py", starter: `import queue\nimport threading\nimport time\n\n\ndef bounded_run(count, size):\n    """Run a producer and a slow consumer over a bounded queue, and report what happened."""\n    ...`, tests: `def test_bounded_and_complete(self):\n    highest, received = ex.bounded_run(12, 3)\n    self.assertLessEqual(highest, 3)\n    self.assertEqual(received, list(range(12)))\n\ndef test_size_one(self):\n    highest, received = ex.bounded_run(5, 1)\n    self.assertLessEqual(highest, 1)\n    self.assertEqual(received, [0, 1, 2, 3, 4])` }),
  ],
  takeaways: ["queue.Queue is thread-safe, and passing messages through it avoids sharing data.", "A consumer loops on get, and stops at a sentinel, with one sentinel for each consumer.", "task_done after each item, and join on the queue, wait until all the work is finished.", "A bounded queue gives back-pressure, so a fast producer waits.", "LifoQueue is a stack, and PriorityQueue gives the smallest item first."],
  next: { id: "m25-executors-futures", connection: "Queues and threads together are a pattern so common that the standard library packages it. Next you meet thread pools and futures." },
  references: [{ title: "queue: a synchronized queue class", author: "Python Software Foundation", url: "https://docs.python.org/3/library/queue.html", note: "Queue, LifoQueue, PriorityQueue, task_done and join." }],
});
