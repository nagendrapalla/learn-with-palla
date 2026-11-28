// Module 25, Lesson 131: Race conditions, locks and deadlocks.
import { lesson, p, h3, ul, t, note, warn, analogy, code, repl, sh, table, under, part, ex } from "./_kit.js";

export default lesson({
  id: "m25-race-locks", n: 131, module: 25,
  title: "Race conditions, locks and deadlocks",
  subtitle: "Race conditions, thread safety, Lock, atomic operations and deadlocks",
  intro: "Two threads that change the same data can overwrite each other’s work. The result depends on exactly how their steps interleave, which the scheduler decides, and so the bug appears sometimes and vanishes when you look for it. That is a race condition, and it is the most important danger of threads. In this lesson you build a race on purpose, in a way that happens every time, then remove it with a lock, and learn the mistake that turns a lock into a deadlock.",
  objectives: ["Explain a race condition, and why a simple increment is not atomic", "Reproduce a lost update deterministically", "Protect a critical section with a Lock and a with statement", "Say what thread safety means, and which operations are safe", "Recognise a deadlock, and avoid it with a consistent order and timeouts"],
  parts: [
    part("race", "A race you can see", 4,
      p("counter += 1 looks like one step, but it is three: read the value, add one, write it back. If two threads both read before either writes, they both write the same new value, and one increment is lost. To make this happen every time, and not by luck, the example uses a Barrier, which holds both threads until each has arrived, so that both read before either writes."),
      code(`import threading

counter = {"n": 0}
barrier = threading.Barrier(2)

def unsafe_increment():
    local = counter["n"]
    barrier.wait()
    counter["n"] = local + 1

threads = [threading.Thread(target=unsafe_increment) for _ in range(2)]
for thread in threads:
    thread.start()
for thread in threads:
    thread.join()

print(counter)`, "{'n': 1}", { filename: "lost_update.py", note: "Two increments ran, and the counter shows 1. Both threads read 0, waited at the barrier, and both wrote 1. In real programs the interleaving is up to the scheduler, so the bug appears rarely, and unpredictably." }),
      p("The part of the code that must not be interleaved, here the read and the write, is called a critical section."),
    ),
    part("lock", "A lock protects a critical section", 4,
      p("A Lock lets one thread at a time through. A thread that calls acquire either gets the lock, or waits until it is free, and release lets the next thread in. The with statement does both, and releases the lock even if an error occurs, so use it always. Here the whole read-and-write is inside the lock, so the two increments cannot overlap."),
      code(`import threading

counter = {"n": 0}
lock = threading.Lock()

def safe_increment():
    with lock:
        local = counter["n"]
        counter["n"] = local + 1

threads = [threading.Thread(target=safe_increment) for _ in range(100)]
for thread in threads:
    thread.start()
for thread in threads:
    thread.join()

print(counter)
print(lock.locked())`, `{'n': 100}
False`, { filename: "lock_demo.py", note: "A hundred threads each added one, and the total is exactly one hundred, however they were scheduled. After the with block the lock is free again." }),
      code(`import threading

lock = threading.Lock()

print(lock.acquire())
print(lock.acquire(timeout=0.05))
print(lock.locked())
lock.release()
print(lock.acquire(blocking=False))`, `True
False
True
True`, { filename: "acquire_demo.py", note: "A lock that is already held cannot be acquired again by the same thread, so the second acquire waited for 0.05 seconds, and gave up, returning False. With blocking=False it does not wait at all." }),
    ),
    part("safe", "What is thread-safe?", 3,
      p("Code is thread-safe if it behaves correctly when several threads use it at once. A single bytecode instruction is not interrupted, so operations that are one step, such as list.append, or storing one item in a dictionary, are safe in the sense that they do not corrupt the structure. But a sequence of steps, such as check then change, or read then write, can be interleaved, and needs a lock. Do not rely on the details of which operations are atomic, because they are an implementation detail and change with the interpreter."),
      ul(
        t("Safe by design", "Objects that are not shared, such as local variables, and objects that are never changed, such as tuples and strings."),
        t("Safe with a lock", "Shared data that is changed in steps. Put every use of that data under the same lock."),
        t("Safe by queue", "Passing work and results through a queue.Queue, which has its own locking, as the next lessons show."),
      ),
    ),
    part("deadlock", "Deadlock", 3,
      p("A deadlock happens when threads each hold something that another needs, and wait forever. The classic case is two locks taken in opposite orders: thread 1 holds A and waits for B, and thread 2 holds B and waits for A. The cure is a rule that every thread takes the locks in the same order, and, as a safety net, timeouts."),
      code(`import threading

a = threading.Lock()
b = threading.Lock()
ready = threading.Barrier(2)
outcome = []

def worker(first, second, name):
    with first:
        ready.wait()
        if second.acquire(timeout=0.2):
            second.release()
            outcome.append(f"{name} got both")
        else:
            outcome.append(f"{name} gave up")

t1 = threading.Thread(target=worker, args=(a, b, "t1"))
t2 = threading.Thread(target=worker, args=(b, a, "t2"))
t1.start()
t2.start()
t1.join()
t2.join()

print(len(outcome) == 2, any("gave up" in entry for entry in outcome))`, "True True", { filename: "deadlock_demo.py", note: "Each thread held its first lock, and waited at the barrier so that both did. Each then needed the lock that the other held. Without the timeouts the program would hang forever. With them, at least one gives up, which shows the deadlock safely. Once one gives up and releases its lock, the other may succeed, so the example prints only checks that always hold." }),
      note("Prevent it with an order", "If both threads had taken a before b, one would have got both locks, and the other would have waited its turn, and nothing would have gone wrong. Decide an order for every lock in your program, write it down, and keep to it."),
    ),
  ],
  mistakes: [
    t("Protecting the write but not the read", "Every access to the shared data, in every thread, must use the same lock."),
    t("Using a different lock in each thread", "A lock only works if the threads share it. Make it once, and pass it in."),
    t("Holding a lock while doing slow work", "Other threads wait, and the program loses its concurrency. Keep critical sections short."),
    t("Taking two locks in different orders", "That is how deadlocks start. Always take them in the same order."),
    t("Forgetting to release", "Use with lock:, which releases even when there is an error."),
  ],
  exercises: [
    ex("predict-lock", "predict", "Total with a lock", "What does this print?",
      `import threading

total = {"n": 0}
lock = threading.Lock()

def add(amount):
    with lock:
        total["n"] += amount

threads = [threading.Thread(target=add, args=(i,)) for i in range(1, 11)]
for t in threads:
    t.start()
for t in threads:
    t.join()
print(total["n"])`, "55", ["It is the sum of 1 to 10."],
      `import threading

total = {"n": 0}
lock = threading.Lock()

def add(amount):
    with lock:
        total["n"] += amount

threads = [threading.Thread(target=add, args=(i,)) for i in range(1, 11)]
for t in threads:
    t.start()
for t in threads:
    t.join()
print(total["n"])`, "The lock makes each addition complete before the next begins, so no update is lost, and the sum is exact.", { filename: "e1.py" }),
    ex("predict-timeout", "predict", "A lock that is held", "What does this print?",
      `import threading

lock = threading.Lock()
lock.acquire()
print(lock.acquire(blocking=False), lock.locked())
lock.release()
print(lock.locked())`, "False True\nFalse", ["The same thread cannot take an ordinary lock twice."],
      `import threading

lock = threading.Lock()
lock.acquire()
print(lock.acquire(blocking=False), lock.locked())
lock.release()
print(lock.locked())`, "The second attempt could not get the lock, and did not wait, so it returned False. After release, the lock is free.", { filename: "e2.py" }),
    ex("fix-race", "fix", "The lost updates", "These two threads each add 1 to the total in steps that can be interleaved, and a barrier forces the race. Make the updates safe with a lock, and remove the barrier, so that the program prints 2.",
      `import threading

total = {"n": 0}
barrier = threading.Barrier(2)

def add():
    local = total["n"]
    barrier.wait()
    total["n"] = local + 1

threads = [threading.Thread(target=add) for _ in range(2)]
for t in threads:
    t.start()
for t in threads:
    t.join()
print(total["n"])`, "2", ["The read and the write must be in one critical section.", "But with a barrier inside the lock, the second thread would wait for the lock, and never reach the barrier. Remove the barrier too."],
      `import threading

total = {"n": 0}
lock = threading.Lock()

def add():
    with lock:
        local = total["n"]
        total["n"] = local + 1

threads = [threading.Thread(target=add) for _ in range(2)]
for t in threads:
    t.start()
for t in threads:
    t.join()
print(total["n"])`, "The barrier existed only to force the race. With the lock, one thread does its whole read-and-write before the other begins, so both updates count.", { filename: "e3.py", verify: false, reason: "The starting code prints 1 on purpose." }),
    ex("complete-with", "complete", "Use the lock safely", "Replace the underscores with the statement that takes the lock, and releases it even if an error occurs. It should print 1.",
      `import threading

lock = threading.Lock()
n = 0
___ lock:
    n += 1
print(n)`, "1", ["It is the same keyword as for files."],
      `import threading

lock = threading.Lock()
n = 0
with lock:
    n += 1
print(n)`, "with acquires the lock at the start of the block, and releases it at the end, whatever happens.", { filename: "e4.py" }),
    ex("build-account", "build", "A thread-safe bank account", "Write a class Account with a balance, deposit(amount) and withdraw(amount), safe to use from many threads. A withdrawal of more than the balance raises ValueError and changes nothing. After 100 threads each deposit 10, the balance is 1000.",
      `import threading

class Account:
    ...

account = Account()
threads = [threading.Thread(target=account.deposit, args=(10,)) for _ in range(100)]
for t in threads:
    t.start()
for t in threads:
    t.join()
print(account.balance)`, "1000", ["Keep a lock in the object, and use it in every method that touches the balance.", "The check and the change of withdraw must be inside one critical section."],
      `import threading

class Account:
    """An account that is safe to share between threads."""

    def __init__(self):
        self.balance = 0
        self._lock = threading.Lock()

    def deposit(self, amount):
        with self._lock:
            self.balance += amount

    def withdraw(self, amount):
        with self._lock:
            if amount > self.balance:
                raise ValueError("insufficient funds")
            self.balance -= amount

account = Account()
threads = [threading.Thread(target=account.deposit, args=(10,)) for _ in range(100)]
for t in threads:
    t.start()
for t in threads:
    t.join()
print(account.balance)`, "The check and the change in withdraw are one critical section. Without the lock, two withdrawals could both pass the check, and take more than the balance.", { filename: "e5.py", starter: `import threading\n\n\nclass Account:\n    """An account that is safe to share between threads."""\n    ...`, tests: `def test_deposits(self):\n    import threading\n    account = ex.Account()\n    threads = [threading.Thread(target=account.deposit, args=(10,)) for _ in range(100)]\n    for t in threads:\n        t.start()\n    for t in threads:\n        t.join()\n    self.assertEqual(account.balance, 1000)\n\ndef test_mixed(self):\n    import threading\n    account = ex.Account()\n    account.deposit(500)\n    threads = [threading.Thread(target=account.withdraw, args=(10,)) for _ in range(50)]\n    threads += [threading.Thread(target=account.deposit, args=(10,)) for _ in range(100)]\n    for t in threads:\n        t.start()\n    for t in threads:\n        t.join()\n    self.assertEqual(account.balance, 1000)\n\ndef test_overdraw(self):\n    account = ex.Account()\n    account.deposit(5)\n    with self.assertRaises(ValueError):\n        account.withdraw(10)\n    self.assertEqual(account.balance, 5)` }),
    ex("challenge-transfer", "challenge", "Transfer between two locked accounts without deadlock", "Write transfer(source, destination, amount) for accounts that each have a lock, which moves money safely when many transfers run at once in both directions, without deadlock. Take the two locks in a fixed order, for instance by id(). The demonstration runs transfers both ways in many threads and prints the total, which must stay 200.",
      `import threading

class Account:
    def __init__(self, balance):
        self.balance = balance
        self.lock = threading.Lock()

def transfer(source, destination, amount):
    ...

a, b = Account(100), Account(100)
threads = []
for i in range(40):
    pair = (a, b) if i % 2 == 0 else (b, a)
    threads.append(threading.Thread(target=transfer, args=(pair[0], pair[1], 1)))
for t in threads:
    t.start()
for t in threads:
    t.join()
print(a.balance + b.balance)`, "200", ["Sort the two accounts by id(), and take the locks in that order.", "Then move the money inside both locks."],
      `import threading

class Account:
    def __init__(self, balance):
        self.balance = balance
        self.lock = threading.Lock()

def transfer(source, destination, amount):
    """Move amount between two accounts, taking the locks in a fixed order."""
    first, second = sorted((source, destination), key=id)
    with first.lock:
        with second.lock:
            source.balance -= amount
            destination.balance += amount

a, b = Account(100), Account(100)
threads = []
for i in range(40):
    pair = (a, b) if i % 2 == 0 else (b, a)
    threads.append(threading.Thread(target=transfer, args=(pair[0], pair[1], 1)))
for t in threads:
    t.start()
for t in threads:
    t.join()
print(a.balance + b.balance)`, "Whichever direction a transfer goes, the locks are taken in the same order, so two transfers can never each hold one lock and wait for the other. The total is always the same.", { filename: "e6.py", starter: `import threading\n\n\nclass Account:\n    def __init__(self, balance):\n        self.balance = balance\n        self.lock = threading.Lock()\n\n\ndef transfer(source, destination, amount):\n    """Move amount between two accounts, taking the locks in a fixed order."""\n    ...`, tests: `def test_total_is_kept_with_opposite_transfers(self):\n    import threading\n    a, b = ex.Account(100), ex.Account(100)\n    threads = []\n    for i in range(60):\n        pair = (a, b) if i % 2 == 0 else (b, a)\n        threads.append(threading.Thread(target=ex.transfer, args=(pair[0], pair[1], 1)))\n    for t in threads:\n        t.start()\n    for t in threads:\n        t.join(timeout=5)\n        self.assertFalse(t.is_alive())\n    self.assertEqual(a.balance + b.balance, 200)\n\ndef test_single_transfer(self):\n    a, b = ex.Account(10), ex.Account(0)\n    ex.transfer(a, b, 4)\n    self.assertEqual((a.balance, b.balance), (6, 4))` }),
  ],
  takeaways: ["A race condition is a bug whose result depends on how threads interleave, and counter += 1 is read, add and write, so it is not atomic.", "A Lock lets one thread at a time into a critical section, and with lock: releases it even after an error.", "Every access to shared data must use the same lock, and critical sections should be short.", "Local variables and unchanging objects are safe. Check-then-change on shared data is not.", "Deadlock comes from locks taken in different orders. Use one fixed order, and timeouts as a safety net."],
  next: { id: "m25-sync-primitives", connection: "A lock is the simplest tool. Next you meet the others: re-entrant locks, semaphores, events, conditions and barriers." },
  references: [{ title: "threading: lock objects", author: "Python Software Foundation", url: "https://docs.python.org/3/library/threading.html#lock-objects", note: "acquire, release, timeouts and the with statement." }],
});
