// Module 12, Lesson 71: Composition versus inheritance.
import { lesson, p, h3, ul, t, note, warn, analogy, code, repl, table, under, part, ex } from "./_kit.js";

export default lesson({
  id: "m12-composition", n: 71, module: 12,
  title: "Composition or inheritance: has-a, or is-a?",
  subtitle: "Composition, delegation, swapping parts, and choosing between composition and inheritance",
  intro: "Inheritance says a thing is a kind of another thing. Composition says a thing has another thing inside it. A car is not an engine, but it has one. Beginners reach for inheritance because it is the famous feature, yet experienced programmers often prefer composition, because it keeps classes loosely connected and easy to change. This lesson shows both, side by side, and gives you a way to choose.",
  objectives: ["Build a class from other objects instead of inheriting from them", "Explain delegation, and write methods that forward to a part", "Replace a part of an object by passing a different one in", "Show why a Stack is better built around a list than inherited from one", "Apply the is-a and has-a questions to choose a design"],
  parts: [
    part("has-a", "Objects that hold other objects", 3,
      p("Composition is simple: an attribute of your object is itself an object. The outer object hands work to the inner one, which is called delegation."),
      code(`class Engine:
    def __init__(self, power):
        self.power = power

    def start(self):
        return f"engine {self.power}hp running"

class Car:
    def __init__(self, engine):
        self.engine = engine

    def start(self):
        return "Car: " + self.engine.start()

print(Car(Engine(90)).start())`, "Car: engine 90hp running", { filename: "has_a.py", note: "Car has an Engine, and delegates the work of starting to it. A Car is not a kind of Engine, so inheritance would be wrong." }),
      p("Each class has one job, and each can be tested alone. You can read Car without knowing how Engine works inside, only what it offers."),
    ),
    part("stack", "When inheriting gives too much", 4,
      p("A stack lets you push on top and pop from the top, and nothing else. If you inherit from list to save effort, every list method comes along, including ones that break the stack’s idea."),
      code(`class BadStack(list):
    def push(self, item):
        self.append(item)

s = BadStack()
s.push(1)
s.push(2)
s.insert(0, 99)
print(s)`, "[99, 1, 2]", { filename: "bad_stack.py", note: "insert, sort, remove and the rest are all available, so nothing protects the stack’s rule." }),
      p("Composition keeps the list private, and offers only the methods that a stack should have."),
      code(`class Stack:
    def __init__(self):
        self._items = []

    def push(self, item):
        self._items.append(item)

    def pop(self):
        return self._items.pop()

    def __len__(self):
        return len(self._items)

s = Stack()
s.push(1)
s.push(2)
print(s.pop(), len(s))
print(hasattr(s, "insert"))`, `2 1
False`, { filename: "stack.py", note: "A stack is not a list, so it should not be a subclass of one. It has a list, which is an implementation detail it can change later." }),
    ),
    part("swap", "Swapping a part", 3,
      p("Because the inner object is just an attribute, you can pass in a different one. Any object with the right method will do, which is duck typing again. This is how one class gets several behaviours without a family of subclasses."),
      code(`class EmailSender:
    def send(self, message):
        return f"email: {message}"

class SmsSender:
    def send(self, message):
        return f"sms: {message}"

class Alert:
    def __init__(self, sender):
        self.sender = sender

    def fire(self, text):
        return self.sender.send(text.upper())

print(Alert(EmailSender()).fire("disk full"))
print(Alert(SmsSender()).fire("disk full"))`, `email: DISK FULL
sms: DISK FULL`, { filename: "swap.py", note: "Alert never asks what kind of sender it has. In a test you could pass a fake sender that records messages." }),
    ),
    part("choose", "How to choose", 3,
      table(["Choose inheritance when", "Choose composition when"], ["The question", "The new class is a kind of the other, and could stand in for it anywhere", "The new class has or uses the other"], ["You want", "To share an interface, and reuse a general behaviour in a specific one", "To reuse an implementation, or to change behaviour by swapping a part"], ["Coupling", "Tight: the subclass depends on the parent’s details", "Loose: only the inner object’s public methods matter"]),
      p("A well-known design guideline, “favour composition over inheritance”, comes from this. It does not forbid inheritance. It tells you to reach for the has-a design first, and to keep inheritance for the cases where is-a is clearly true, such as a hierarchy of shapes with a shared interface."),
    ),
  ],
  mistakes: [
    t("Inheriting to save typing", "If the answer to is-a is not a clear yes, use an attribute and forward only the methods you want."),
    t("Exposing the inner object", "If callers reach into car.engine._parts, the classes are as tightly tied as before. Offer methods and keep the part private."),
    t("A class that does everything", "Composition lets you split a large class into parts. If a class has too many attributes and methods, look for the parts."),
    t("Forgetting to store the part", "Writing def __init__(self, engine): without self.engine = engine means the car has no engine to use."),
    t("Thinking it is either or", "Real designs mix both. A class can inherit from a clean parent and also hold several parts."),
  ],
  exercises: [
    ex("predict-parts", "predict", "Parts that are independent", "What does this print?",
      `class Light:
    def __init__(self):
        self.on = False

class Room:
    def __init__(self):
        self.light = Light()

a = Room()
b = Room()
a.light.on = True
print(a.light.on, b.light.on)`, "True False", ["Each room makes its own light."],
      `class Light:
    def __init__(self):
        self.on = False

class Room:
    def __init__(self):
        self.light = Light()

a = Room()
b = Room()
a.light.on = True
print(a.light.on, b.light.on)`, "Every Room builds a new Light in its __init__, so the two lights are separate objects.", { filename: "e1.py" }),
    ex("predict-swap", "predict", "Which sender?", "What does this print?",
      `class Loud:
    def say(self, text):
        return text.upper()

class Quiet:
    def say(self, text):
        return text.lower()

class Speaker:
    def __init__(self, voice):
        self.voice = voice

    def talk(self, text):
        return self.voice.say(text)

for voice in (Loud(), Quiet()):
    print(Speaker(voice).talk("Hello"))`, `HELLO
hello`, ["Speaker passes the work to whichever voice it was given."],
      `class Loud:
    def say(self, text):
        return text.upper()

class Quiet:
    def say(self, text):
        return text.lower()

class Speaker:
    def __init__(self, voice):
        self.voice = voice

    def talk(self, text):
        return self.voice.say(text)

for voice in (Loud(), Quiet()):
    print(Speaker(voice).talk("Hello"))`, "Speaker is the same class both times, and the behaviour changes with the part that is passed in.", { filename: "e2.py" }),
    ex("fix-store", "fix", "The part that was never stored", "Starting this Car fails with an AttributeError. Fix the class so that it prints vroom.",
      `class Engine:
    def start(self):
        return "vroom"

class Car:
    def __init__(self, engine):
        engine = engine

    def start(self):
        return self.engine.start()

print(Car(Engine()).start())`, "vroom", ["The assignment in __init__ only sets a local variable.", "Store the part as an attribute of the object."],
      `class Engine:
    def start(self):
        return "vroom"

class Car:
    def __init__(self, engine):
        self.engine = engine

    def start(self):
        return self.engine.start()

print(Car(Engine()).start())`, "self.engine = engine keeps the part inside the object, so the other methods can use it.", { filename: "e3.py", verify: false, reason: "The starting code fails on purpose." }),
    ex("complete-has-a", "complete", "Give it a part", "Replace the underscores so that each Person has its own Address object. It should print Pune.",
      `class Address:
    def __init__(self, city):
        self.city = city

class Person:
    def __init__(self, name, city):
        self.name = name
        self.address = ___(city)

print(Person("Asha", "Pune").address.city)`, "Pune", ["The part is built from the class defined above."],
      `class Address:
    def __init__(self, city):
        self.city = city

class Person:
    def __init__(self, name, city):
        self.name = name
        self.address = Address(city)

print(Person("Asha", "Pune").address.city)`, "A person has an address, so the Address object is made inside the Person and kept as an attribute.", { filename: "e4.py" }),
    ex("build-queue", "build", "A queue built around a list", "Write a class Queue that keeps a list privately and offers only add(item), take() which removes and returns the oldest item, and len(). After adding 1 and 2, take() gives 1.",
      `class Queue:
    ...

q = Queue()
q.add(1)
q.add(2)
print(q.take(), len(q))`, "1 1", ["pop(0) removes the first item of a list.", "Add __len__ so that len(q) works."],
      `class Queue:
    """A first-in, first-out queue."""

    def __init__(self):
        self._items = []

    def add(self, item):
        self._items.append(item)

    def take(self):
        return self._items.pop(0)

    def __len__(self):
        return len(self._items)

q = Queue()
q.add(1)
q.add(2)
print(q.take(), len(q))`, "The list is an implementation detail. Users of the queue can add, take and ask for the length, and nothing else.", { filename: "e5.py", starter: `class Queue:\n    """A first-in, first-out queue."""\n    ...`, tests: `def test_order(self):\n    q = ex.Queue()\n    q.add(1)\n    q.add(2)\n    self.assertEqual((q.take(), q.take()), (1, 2))\n\ndef test_length(self):\n    q = ex.Queue()\n    q.add("a")\n    self.assertEqual(len(q), 1)\n\ndef test_no_list_methods(self):\n    self.assertFalse(hasattr(ex.Queue(), "insert"))` }),
    ex("challenge-notifier", "challenge", "Inject the sink", "Write a class Counter that counts calls to hit(), and reports each count to a sink: any object with a write(text) method. Counter(sink).hit() sends the text 1, then 2 to the sink. Write a small class ListSink whose write appends the text to a list called lines, and print sink.lines after two hits. It should print ['1', '2'].",
      `class ListSink:
    ...

class Counter:
    ...

sink = ListSink()
counter = Counter(sink)
counter.hit()
counter.hit()
print(sink.lines)`, "['1', '2']", ["Counter stores the sink and the count.", "Send str(count) to the sink’s write method."],
      `class ListSink:
    def __init__(self):
        self.lines = []

    def write(self, text):
        self.lines.append(text)

class Counter:
    def __init__(self, sink):
        self.sink = sink
        self.count = 0

    def hit(self):
        self.count += 1
        self.sink.write(str(self.count))

sink = ListSink()
counter = Counter(sink)
counter.hit()
counter.hit()
print(sink.lines)`, "Counter does not know where its reports go. Passing a different sink, such as a file object, changes that without editing Counter, and a ListSink makes it easy to test.", { filename: "e6.py", starter: `class ListSink:\n    """Collects the text written to it in a list called lines."""\n    ...\n\n\nclass Counter:\n    """Counts calls to hit() and reports each count to a sink."""\n    ...`, tests: `def test_reports_counts(self):\n    sink = ex.ListSink()\n    counter = ex.Counter(sink)\n    counter.hit()\n    counter.hit()\n    self.assertEqual(sink.lines, ["1", "2"])\n\ndef test_works_with_any_writer(self):\n    class Recorder:\n        def __init__(self):\n            self.seen = []\n\n        def write(self, text):\n            self.seen.append(text)\n\n    recorder = Recorder()\n    ex.Counter(recorder).hit()\n    self.assertEqual(recorder.seen, ["1"])` }),
  ],
  takeaways: ["Composition means a class holds other objects as attributes and delegates work to them.", "Inheritance fits a clean is-a relationship, and composition fits has-a and uses-a.", "A Stack should have a list and not be one, so that it offers only the methods that belong to it.", "Passing a part in lets you swap behaviour, and makes testing easier with a fake part.", "A common guideline is to favour composition and keep inheritance for clear is-a cases."],
  next: { id: "m12-review", connection: "That completes the lessons. The review checks the whole module, with a mini project, a real-world case and a quiz." },
  references: [{ title: "Python tutorial: classes", author: "Python Software Foundation", url: "https://docs.python.org/3/tutorial/classes.html", note: "Objects, inheritance and the tools for both designs." }, { title: "Python FAQ: classes", author: "Python Software Foundation", url: "https://docs.python.org/3/faq/programming.html#classes", note: "Questions about methods, objects and delegation." }],
});
