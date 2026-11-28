// Module 26, Lesson 137: Communicating between processes.
import { lesson, p, h3, ul, t, note, warn, analogy, code, repl, sh, table, under, part, ex } from "./_kit.js";

export default lesson({
  id: "m26-communication", n: 137, module: 26,
  title: "Talking between processes: queues, pipes, shared values and shared memory",
  subtitle: "Process communication with Queue and Pipe, shared Value and Array, Manager, shared memory and process synchronization",
  intro: "Separate memory is what makes processes safe and what makes them awkward. To work together they must send data across the boundary, or share a region of memory on purpose. The multiprocessing module offers both, in a ladder from the simplest and safest to the fastest and most delicate: queues and pipes that copy messages, shared values that live in one place, managers that serve objects, and raw shared memory. This lesson climbs the ladder.",
  objectives: ["Send messages between processes with a Queue and a Pipe", "Share a number or an array with Value and Array, and protect it with a Lock", "Use a Manager for shared lists and dictionaries", "Use shared_memory for large data without copying", "Say what each costs, and choose among them"],
  parts: [
    part("queue", "Queue and Pipe: copying messages", 4,
      p("A multiprocessing.Queue works like the queue module’s, but between processes. An item put in it is pickled, sent through an operating-system pipe, and unpickled in the receiver, so the receiver gets a copy. A Pipe is the lower-level version: two connected ends, and each side can send and receive. Both copy their data, which makes them safe and simple, and not free."),
      code(`import multiprocessing

def producer(queue):
    for n in range(3):
        queue.put({"n": n, "square": n * n})
    queue.put(None)

if __name__ == "__main__":
    queue = multiprocessing.Queue()
    process = multiprocessing.Process(target=producer, args=(queue,))
    process.start()

    received = []
    while (item := queue.get()) is not None:
        received.append(item)
    process.join()
    print(received)

    left, right = multiprocessing.Pipe()
    left.send({"x": 1})
    print(right.poll(), right.recv(), right.poll())`, `[{'n': 0, 'square': 0}, {'n': 1, 'square': 1}, {'n': 2, 'square': 4}]
True {'x': 1} False`, { filename: "queue_pipe.py", note: "The parent read from the queue until it met the sentinel, as with threads. On the pipe, poll says whether something is waiting, and recv takes it. Read from a queue before joining the process that fills it, or a large result can make the join hang." }),
    ),
    part("shared", "Value and Array: one place in memory", 4,
      p("Value and Array make a number or an array of numbers in memory that all the processes can see. They take a type code, such as i for an integer or d for a float, and a starting value. A shared value is a race waiting to happen, as in Module 25, so every update needs a lock, which multiprocessing provides in the same form as threading."),
      code(`import multiprocessing

def add(counter, lock):
    for _ in range(1000):
        with lock:
            counter.value += 1

if __name__ == "__main__":
    counter = multiprocessing.Value("i", 0)
    lock = multiprocessing.Lock()
    processes = [multiprocessing.Process(target=add, args=(counter, lock)) for _ in range(4)]
    for p in processes:
        p.start()
    for p in processes:
        p.join()
    print(counter.value)

    numbers = multiprocessing.Array("d", [1.0, 2.0, 3.0])
    print(list(numbers), numbers[1])`, `4000
[1.0, 2.0, 3.0] 2.0`, { filename: "value_array.py", note: "Four processes added a thousand each, and with the lock the total is exact. The shared memory is created by the parent and passed to the children as an argument, which is how they find it." }),
    ),
    part("manager", "Manager: objects that are served", 3,
      p("A Manager runs a server process that holds ordinary Python objects, such as a list or a dictionary, and gives out proxies to them. The proxies look like the real objects and send each operation to the server. That is flexible, since any process can use the shared dictionary as if it were its own, but it is slow, because every operation crosses a process boundary."),
      code(`import multiprocessing

def record(shared, key):
    shared[key] = key * 2

if __name__ == "__main__":
    with multiprocessing.Manager() as manager:
        shared = manager.dict()
        processes = [multiprocessing.Process(target=record, args=(shared, k)) for k in range(4)]
        for p in processes:
            p.start()
        for p in processes:
            p.join()
        print(dict(sorted(shared.items())))`, "{0: 0, 1: 2, 2: 4, 3: 6}", { filename: "manager_demo.py", note: "Four processes wrote to one dictionary that lives in the manager’s process. Use a manager for coordination data of modest size, and not for large data or hot loops." }),
    ),
    part("shm", "Shared memory: no copying", 4,
      p("For large data, such as a big array of numbers, copying it through a queue is the cost that matters. multiprocessing.shared_memory makes a named block of memory that any process can attach to by name, so that they all see the same bytes with no copy. The program must create it, give its name to the others, close its own view when done, and, once, unlink it, or the operating system keeps it alive."),
      code(`from multiprocessing import shared_memory

block = shared_memory.SharedMemory(create=True, size=4)
block.buf[:4] = bytes([1, 2, 3, 4])

other = shared_memory.SharedMemory(name=block.name)
print(bytes(other.buf[:4]))
other.buf[0] = 99
print(block.buf[0])

other.close()
block.close()
block.unlink()`, `b'\\x01\\x02\\x03\\x04'
99`, { filename: "shared_memory_demo.py", note: "The second SharedMemory attached to the same block by name, and a change through one view showed in the other. In a real program, the second view would be in another process." }),
      table(["Copies data", "Best for"], ["Queue, Pipe", "Yes", "Messages and results, of any size that you can afford to copy"], ["Value, Array", "No", "A few numbers or a fixed array, with a lock"], ["Manager", "Yes, on each call", "Shared dictionaries and lists of modest size, used rarely"], ["shared_memory", "No", "Large arrays, with care about locking and cleaning up"]),
    ),
  ],
  mistakes: [
    t("Sending huge objects through a queue", "Each item is pickled and copied. Send small messages, or use shared memory for the data."),
    t("Joining before reading the queue", "A child that cannot finish putting its data waits for the reader, and the join waits for the child. Read first."),
    t("Updating a shared Value without a lock", "value += 1 is read, add and write, so it races across processes too."),
    t("Using a Manager in a hot loop", "Every call is a round trip to another process. Batch the work."),
    t("Forgetting to unlink shared memory", "It stays in the system after the program ends. Close in every process, and unlink once."),
  ],
  exercises: [
    ex("predict-pipe", "predict", "Both ends", "What does this print?",
      `import multiprocessing

if __name__ == "__main__":
    a, b = multiprocessing.Pipe()
    a.send("ping")
    b.send("pong")
    print(b.recv(), a.recv())`, "ping pong", ["A pipe is two-way. What one end sends, the other receives."],
      `import multiprocessing

if __name__ == "__main__":
    a, b = multiprocessing.Pipe()
    a.send("ping")
    b.send("pong")
    print(b.recv(), a.recv())`, "b received what a sent, and a received what b sent.", { filename: "e1.py" }),
    ex("predict-value", "predict", "A shared number", "What does this print?",
      `import multiprocessing

def bump(v):
    v.value += 5

if __name__ == "__main__":
    v = multiprocessing.Value("i", 10)
    p = multiprocessing.Process(target=bump, args=(v,))
    p.start()
    p.join()
    print(v.value)`, "15", ["The value lives in shared memory, so the parent sees the change."],
      `import multiprocessing

def bump(v):
    v.value += 5

if __name__ == "__main__":
    v = multiprocessing.Value("i", 10)
    p = multiprocessing.Process(target=bump, args=(v,))
    p.start()
    p.join()
    print(v.value)`, "Unlike an ordinary variable, a Value is kept in memory that both processes can see.", { filename: "e2.py" }),
    ex("fix-order", "fix", "A join that can hang", "The child puts a large amount of data in the queue, and the parent joins before reading, which can hang. Reorder it so that the parent reads first, and the program prints 1000.",
      `import multiprocessing

def fill(queue):
    queue.put(list(range(100000)))

if __name__ == "__main__":
    queue = multiprocessing.Queue()
    p = multiprocessing.Process(target=fill, args=(queue,))
    p.start()
    p.join()
    print(len(queue.get()) // 100)`, "1000", ["The child cannot exit until its data has been read.", "Call get before join."],
      `import multiprocessing

def fill(queue):
    queue.put(list(range(100000)))

if __name__ == "__main__":
    queue = multiprocessing.Queue()
    p = multiprocessing.Process(target=fill, args=(queue,))
    p.start()
    data = queue.get()
    p.join()
    print(len(data) // 100)`, "The queue’s feeder thread in the child must finish sending before the child can exit, and it is waiting for the parent to read. Reading first breaks the circle.", { filename: "e3.py", verify: false, reason: "The starting code may hang." }),
    ex("complete-lock", "complete", "A lock between processes", "Replace the underscores with the multiprocessing class that makes a lock that processes can share. It should print 2.",
      `import multiprocessing

if __name__ == "__main__":
    lock = multiprocessing.___()
    n = 0
    with lock:
        n += 2
    print(n)`, "2", ["It is the same name as the threading class."],
      `import multiprocessing

if __name__ == "__main__":
    lock = multiprocessing.Lock()
    n = 0
    with lock:
        n += 2
    print(n)`, "multiprocessing.Lock has the same interface as threading.Lock, and works across processes.", { filename: "e4.py" }),
    ex("build-counter", "build", "A counter shared by processes", "Write parallel_count(processes, each) that starts that many processes, each adding 1 to a shared Value each times, safely, and returns the final total. parallel_count(4, 500) is 2000. Use a top-level worker function.",
      `import multiprocessing

def worker(counter, lock, each):
    ...

def parallel_count(processes, each):
    ...

if __name__ == "__main__":
    print(parallel_count(4, 500))`, "2000", ["Pass the Value and the Lock to every process.", "Do the whole increment inside the lock."],
      `import multiprocessing

def worker(counter, lock, each):
    for _ in range(each):
        with lock:
            counter.value += 1

def parallel_count(processes, each):
    """Count to processes * each, with the work shared between processes."""
    counter = multiprocessing.Value("i", 0)
    lock = multiprocessing.Lock()
    children = [multiprocessing.Process(target=worker, args=(counter, lock, each)) for _ in range(processes)]
    for child in children:
        child.start()
    for child in children:
        child.join()
    return counter.value

if __name__ == "__main__":
    print(parallel_count(4, 500))`, "The lock makes each increment indivisible across all the processes, so no update is lost.", { filename: "e5.py", starter: `import multiprocessing\n\n\ndef worker(counter, lock, each):\n    """Add 1 to the shared counter each times."""\n    ...\n\n\ndef parallel_count(processes, each):\n    """Count to processes * each, with the work shared between processes."""\n    ...`, tests: `def test_total(self):\n    self.assertEqual(ex.parallel_count(4, 500), 2000)\n\ndef test_single_process(self):\n    self.assertEqual(ex.parallel_count(1, 10), 10)\n\ndef test_zero(self):\n    self.assertEqual(ex.parallel_count(2, 0), 0)` }),
    ex("challenge-shm", "challenge", "Share a block of bytes", "Write roundtrip(data) that puts the bytes in a new shared memory block, attaches to it by name as a second view, reads the bytes back through that second view, and cleans up properly, closing both views and unlinking the block. It returns the bytes that it read. roundtrip(b\"hello\") is b\"hello\".",
      `from multiprocessing import shared_memory

def roundtrip(data):
    ...

print(roundtrip(b"hello"))`, "b'hello'", ["Create with size=len(data), and copy the bytes into buf.", "try and finally make sure the cleanup happens."],
      `from multiprocessing import shared_memory

def roundtrip(data):
    """Write data to shared memory, read it back through a second view, and clean up."""
    first = shared_memory.SharedMemory(create=True, size=len(data))
    second = None
    try:
        first.buf[:len(data)] = data
        second = shared_memory.SharedMemory(name=first.name)
        return bytes(second.buf[:len(data)])
    finally:
        if second is not None:
            second.close()
        first.close()
        first.unlink()

print(roundtrip(b"hello"))`, "The second view found the same memory by name. Closing both views and unlinking once is the cleanup that stops the block from outliving the program.", { filename: "e6.py", starter: `from multiprocessing import shared_memory\n\n\ndef roundtrip(data):\n    """Write data to shared memory, read it back through a second view, and clean up."""\n    ...`, tests: `def test_roundtrip(self):\n    self.assertEqual(ex.roundtrip(b"hello"), b"hello")\n\ndef test_binary(self):\n    data = bytes(range(10))\n    self.assertEqual(ex.roundtrip(data), data)\n\ndef test_cleans_up(self):\n    from multiprocessing import shared_memory\n    import unittest.mock as mock\n    names = []\n    real = shared_memory.SharedMemory\n\n    def spy(*args, **kwargs):\n        block = real(*args, **kwargs)\n        names.append(block.name)\n        return block\n\n    with mock.patch.object(shared_memory, "SharedMemory", spy):\n        ex.roundtrip(b"xyz")\n    with self.assertRaises(FileNotFoundError):\n        real(name=names[0])` }),
  ],
  takeaways: ["Queue and Pipe copy messages between processes, which is safe and simple.", "Value and Array live in shared memory and need a Lock for updates.", "A Manager serves objects through proxies, and is flexible and slow.", "shared_memory shares large data without copying, and must be closed everywhere and unlinked once.", "Choose by cost: messages for results, shared values for small state, shared memory for big arrays."],
  next: { id: "m26-pools", connection: "Starting processes by hand is rarely what you want. Next you meet pools and the process executor, which do the common job for you." },
  references: [{ title: "multiprocessing: exchanging objects between processes", author: "Python Software Foundation", url: "https://docs.python.org/3/library/multiprocessing.html#exchanging-objects-between-processes", note: "Queue, Pipe and the programming guidelines." }, { title: "multiprocessing.shared_memory", author: "Python Software Foundation", url: "https://docs.python.org/3/library/multiprocessing.shared_memory.html", note: "SharedMemory, close and unlink." }],
});
