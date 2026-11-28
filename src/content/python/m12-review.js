import { review, q, qs } from "./_kit.js";

export default review({
  id: "m12-review", module: 12,
  title: "Module 12 review: check yourself and build a playlist",
  intro: "You have finished the eight lessons of Module 12. This page pulls them together: a recap, a program built from two cooperating classes, a real-world case about how Python decides which method to call, and a quiz.",
  objectives: ["Recall the main ideas of Module 12 without looking back", "Build a program from classes that hold, compare and display data", "See how Python settled on the order in which it searches parent classes", "Find the gaps in your understanding with a 15-question quiz"],
  ids: ["m12-classes-objects", "m12-class-members", "m12-special-methods", "m12-encapsulation", "m12-inheritance", "m12-polymorphism-abc", "m12-mro", "m12-composition"],
  notes: ["A class defines, an object is an instance. __init__ sets up self, and each object has its own data.", "A class variable is shared. @classmethod receives the class, and @staticmethod receives nothing.", "__repr__ for programmers, __str__ for users, __eq__ with __hash__, and operator methods such as __add__ and __lt__.", "A leading underscore means internal. Properties validate and compute while looking like attributes.", "A subclass inherits, overrides, and calls super(). isinstance respects inheritance.", "The same call, different behaviour. Duck typing needs no parent, and ABC with @abstractmethod enforces a contract.", "The MRO is the search order. super() follows it, and a mixin adds one ability.", "Has-a means composition and is-a means inheritance. Passing a part in lets you swap behaviour."],
  project: {
    short: "a playlist", block: {
      title: "Playlist",
      goal: "Write two classes, Song and Playlist. A Song knows its title and its length in seconds, and can be compared and printed. A Playlist holds songs, and reports how many it has, its total time and its longest song.",
      requirements: ["Starts with a docstring, and each class and function has one", "Song has a title and seconds, a __repr__ such as Song('Sunrise', 215), and __lt__ that compares the seconds", "Song has a read-only property length that gives the time as minutes and seconds, such as 3:35", "Playlist keeps its songs in a private list, has add(song), __len__ and __getitem__, a total property in the same m:ss form and a longest() method", "A helper function format_time(seconds) is used by both properties"],
      steps: ["Write format_time(seconds) with divmod, and check it with 215 and 645.", "Write Song with __init__, __repr__, __lt__ and the length property.", "Write Playlist with a private list and add, __len__ and __getitem__.", "Add total and longest, using sum and max.", "Run the sample and compare."],
      starter: { filename: "playlist.py", code: `"""..."""\n\n\ndef format_time(seconds):\n    ...\n\n\nclass Song:\n    ...\n\n\nclass Playlist:\n    ...\n` },
      stretch: ["Add a __str__ to Song that reads like Sunrise (3:35).", "Add a method shortest().", "Add remove(title), and make it raise a ValueError when the song is not there."],
      solution: { filename: "playlist.py", output: "Road trip: 3 songs, 10:45\nLongest: Song('Night drive', 242)\nHighway 3:08\nSunrise 3:35\nNight drive 4:02", code: `"""A playlist built from songs, using special methods, a property and composition."""


def format_time(seconds):
    """Return seconds as minutes and seconds, such as 3:35."""
    minutes, rest = divmod(seconds, 60)
    return f"{minutes}:{rest:02d}"


class Song:
    """A song with a title and a length in seconds."""

    def __init__(self, title, seconds):
        self.title = title
        self.seconds = seconds

    def __repr__(self):
        return f"Song({self.title!r}, {self.seconds})"

    def __lt__(self, other):
        return self.seconds < other.seconds

    @property
    def length(self):
        return format_time(self.seconds)


class Playlist:
    """A named list of songs."""

    def __init__(self, name):
        self.name = name
        self._songs = []

    def add(self, song):
        self._songs.append(song)

    def __len__(self):
        return len(self._songs)

    def __getitem__(self, index):
        return self._songs[index]

    @property
    def total(self):
        return format_time(sum(song.seconds for song in self._songs))

    def longest(self):
        return max(self._songs)


mix = Playlist("Road trip")
mix.add(Song("Sunrise", 215))
mix.add(Song("Highway", 188))
mix.add(Song("Night drive", 242))

print(f"{mix.name}: {len(mix)} songs, {mix.total}")
print("Longest:", mix.longest())
for song in sorted(mix):
    print(song.title, song.length)` },
      solutionNote: "Playlist has songs, so it holds them instead of inheriting from list. __lt__ lets both max and sorted work, and the property keeps the time always in step with the seconds. There are many correct answers.",
    },
  },
  real: {
    lead: "When a class has several parents, Python must decide where to look first for a method. That choice is not obvious, and Python itself changed its answer once. This module helps in four everyday ways.",
    helps: [
      { title: "Models that match the problem", text: "Classes let a program use the names of its subject, such as Account, Order and Shape, so the code reads like the problem." },
      { title: "Safe internals", text: "Properties and conventions let a class change inside without breaking the code that uses it." },
      { title: "One loop for many types", text: "Polymorphism removes long chains of type checks, so a new kind of object needs no change to old code." },
      { title: "Predictable lookup", text: "Knowing the MRO means you can say which method runs, and why." },
    ],
    title: "How Python settled the order of parent classes",
    text: ["The Python documentation has a short history of the method resolution order. It says that the order used today was introduced in Python 2.3, and that it is still used in later versions, including Python 3. The earlier order, from Python 2.2, was not monotonic, and Guido agreed to replace it with an algorithm called C3.", "Monotonic means this: if one class comes before another in a class’s order, it also comes before it in the order of every subclass. Without that rule, adding a new subclass could change which method an existing class would find. The documentation gives an example hierarchy where the old rule listed a class A before a class D, even though a parent class had listed D before A. It calls that result wrong, and shows that the new algorithm puts D first.", "That is why the order you list your parents in matters, and why Python refuses a list that contradicts the hierarchy, as you saw in the lesson. The rule is written down, tested, and the same on every machine."],
    takeaway: "Behind a simple feature there is often a rule that had to be chosen carefully. The MRO is a rule that you can read, with __mro__, and then reason about, and not guess.",
    tryIt: ["Print __mro__ for a class from the standard library, such as bool or OrderedDict, and read the order.", "Write a three-level hierarchy with a diamond and predict which method runs before you run it.", "Look at a class of yours with a long parent list, and ask whether composition would be clearer."],
  },
  takeaways: ["A class defines and an object is an instance, with __init__ setting up each one’s own data.", "Special methods make objects print, compare, add and behave like containers.", "Properties and underscores protect internals, and inheritance, polymorphism and abstract classes organise families of classes.", "The MRO is the search order, and super() follows it.", "Choose composition for has-a and inheritance for a clean is-a."],
  next: { id: "m12-interview", connection: "Finish the module with the questions that interviewers and colleagues ask about these ideas, and practise answering them out loud." },
  references: [{ title: "The Python 2.3 Method Resolution Order", author: "Python Software Foundation", url: "https://docs.python.org/3/howto/mro.html", note: "The history of the MRO, with the example where the old order was wrong." }],
  quiz: [
    q("concept", "What does __init__ do?", ["Deletes an object", "Runs when an object is created and sets up its data", "Makes a class abstract", "Compares two objects"], 1, "It initialises the new object, usually by setting attributes on self."),
    q("concept", "What is self?", ["A keyword that cannot be changed", "The object the method was called on, passed as the first parameter", "The class", "A global variable"], 1, "rex.bark() is Dog.bark(rex), so self is rex."),
    q("concept", "Which is shared by all objects of a class?", ["An instance variable", "A variable in the class body", "A local variable", "self.x"], 1, "A class variable has one copy, which every object can read."),
    q("concept", "What is the first parameter of a class method?", ["self", "cls", "the module", "nothing"], 1, "@classmethod passes the class, called cls by convention."),
    q("concept", "Which method does print use when both exist?", ["__repr__", "__str__", "__init__", "__format__"], 1, "print uses __str__, and falls back to __repr__ when there is none."),
    q("concept", "What does a getter-only property do when you assign to it?", ["Changes the value", "Raises AttributeError", "Does nothing", "Deletes it"], 1, "A property without a setter is read-only."),
    q("concept", "What does isinstance(x, Animal) say for an object of a subclass of Animal?", ["False", "True", "An error", "It depends on the class name"], 1, "isinstance respects inheritance."),
    qs("You define __eq__ on a class, and then try to put two of its objects in a set. You get TypeError: unhashable.", "Why, and what is the fix?", ["Sets only hold numbers", "Defining __eq__ removes the default __hash__, so add a __hash__ that uses the same values", "The objects are too large", "Use a list in its place"], 1, "Equal objects must have equal hashes, so Python removes the default one. Define __hash__ for objects that do not change."),
    qs("A dog class inherits from Animal, and defines its own __init__ to add a breed. Reading dog.name fails.", "What was forgotten?", ["The @property decorator", "super().__init__(name), so that Animal sets up its part", "A class variable", "An abstract method"], 1, "A subclass __init__ replaces the parent’s, and so the parent’s attributes are not set unless it is called."),
    qs("A class Stack inherits from list so that it gets its methods. A user calls stack.insert(0, 99).", "What is the design problem?", ["insert is slow", "Stack offers every list method, including ones that break a stack’s rule, so composition is better", "Lists cannot be inherited", "stack must be abstract"], 1, "A stack has a list and is not one, so it should offer only push, pop and length."),
    qs("class D(B, C) where B and C both inherit from A, and every method calls super().", "In what order do the classes run?", ["D, B, A, C", "D, B, C, A", "D, A, B, C", "D, C, B, A"], 1, "The MRO is D, B, C, A, object, and each class runs once."),
    qs("You write class C(A, B) where B is a subclass of A. Python raises TypeError when the class is defined.", "What is wrong?", ["A is abstract", "A is listed before its own subclass B, which gives no consistent order", "C has no __init__", "B must be listed first because it is shorter"], 1, "A class must come before its parents. Listing the specific class first, class C(B, A), fixes it."),
    q("advanced", "What happens when you instantiate a subclass of an ABC that does not implement an abstract method?", ["The method returns None", "A TypeError is raised", "A warning is printed", "It works normally"], 1, "The class is still abstract, so it cannot be instantiated."),
    q("advanced", "What does super() mean in a method of a class with several parents?", ["Always the first parent", "The next class in the MRO of the object’s class", "The last parent", "object"], 1, "It follows the MRO, so it may reach a sibling rather than the direct parent."),
    q("advanced", "What is the Python documentation’s account of the pre-2.3 method resolution order?", ["It was faster but less safe", "It was not monotonic, and was replaced with C3", "It was only for old-style classes", "It never changed"], 1, "The documentation says that the 2.2 order was not monotonic, and that C3 replaced it in 2.3."),
  ],
});
