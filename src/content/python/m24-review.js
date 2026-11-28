import { review, q, qs } from "./_kit.js";

export default review({
  id: "m24-review", module: 24,
  title: "Module 24 review: check yourself and build a tiny model system",
  intro: "You have finished the six lessons of Module 24. This page pulls them together: a recap, a small declarative model system built from descriptors and __init_subclass__, a real-world case about how the dataclass decorator creates its methods, and a quiz.",
  objectives: ["Recall the main ideas of Module 24 without looking back", "Build a model system from descriptors, a registry and special methods", "See how the standard library uses generated code for speed", "Find the gaps in your understanding with a 15-question quiz"],
  ids: ["m24-data-model", "m24-descriptors", "m24-new-init-slots", "m24-dynamic-attributes", "m24-metaclasses", "m24-abc-dataclass-internals"],
  notes: ["Operators and built-ins call special methods on the type, return NotImplemented to decline, and have reflected and in-place forms.", "A descriptor has __get__, __set__ or __delete__, and __set_name__ gives it its name. A data descriptor beats the instance dictionary.", "__new__ makes and __init__ sets up. Immutable types need __new__. super() follows the C3 MRO.", "__getattr__ is for missing names, __getattribute__ for every read, and both need super() to avoid recursion.", "type makes classes, a metaclass makes them differently, and __init_subclass__ is the lighter hook.", "ABCMeta keeps __abstractmethods__, and the dataclass decorator reads annotations and generates methods."],
  project: {
    short: "a tiny model system", block: {
      title: "Tiny model system",
      goal: "Write a small declarative model system: a Field descriptor that checks types, a Model base class that finds its fields and registers its subclasses with __init_subclass__, and models that can be built, compared, printed and turned into dictionaries.",
      requirements: ["Starts with a docstring, and each class has one", "Field is a descriptor with __set_name__, __get__ and __set__, which keeps the value in the instance under an underscore name and raises TypeError for a value of the wrong type", "Model.__init_subclass__ collects the Field attributes of the class and of its parents, with the parents first, and records the class in a registry", "Model.__init__ takes keyword arguments, uses defaults, and raises TypeError for a missing field and for an unexpected one", "Model has to_dict, a class method from_dict, __eq__ and __repr__", "A User model and an Admin subclass of it show inheritance, and the program prints the results of good and bad cases"],
      steps: ["Write Field and test it on a small class.", "Write Model with __init_subclass__, and print the fields of a subclass.", "Write __init__ with the defaults and the two errors.", "Add to_dict, from_dict, __eq__ and __repr__.", "Define User and Admin, and run the cases of the sample."],
      starter: { filename: "models.py", code: `"""..."""\n\n\nclass Field:\n    def __init__(self, kind, default=None):\n        self.kind = kind\n        self.default = default\n\n\nclass Model:\n    registry = {}\n    fields = {}\n` },
      stretch: ["Add a required flag to Field, and an optional field with a default of None.", "Add a validate hook, so that a Field can be given a function that checks the value.", "Use a metaclass in place of __init_subclass__, and compare the two versions."],
      solution: { filename: "models.py", output: `User(name='Asha', age=30) {'name': 'Asha', 'age': 30}
Admin(name='Ravi', age=0, level=1)
TypeError: missing field: name
TypeError: age must be int, not str
TypeError: unexpected fields: ['colour']
['Admin', 'User']
True ['name', 'age', 'level']`, code: `"""A tiny declarative model system: descriptors for the fields, __init_subclass__ for the registry."""


class Field:
    """A typed attribute, with an optional default."""

    def __init__(self, kind, default=None):
        self.kind = kind
        self.default = default

    def __set_name__(self, owner, name):
        self.name = name
        self.private = "_" + name

    def __get__(self, obj, owner=None):
        if obj is None:
            return self
        return getattr(obj, self.private)

    def __set__(self, obj, value):
        if not isinstance(value, self.kind):
            raise TypeError(f"{self.name} must be {self.kind.__name__}, not {type(value).__name__}")
        setattr(obj, self.private, value)


class Model:
    """The base of every model. Subclasses declare Field attributes."""

    registry = {}
    fields = {}

    def __init_subclass__(cls, **kwargs):
        super().__init_subclass__(**kwargs)
        fields = {}
        for klass in reversed(cls.__mro__):
            fields.update({name: value for name, value in vars(klass).items() if isinstance(value, Field)})
        cls.fields = fields
        Model.registry[cls.__name__] = cls

    def __init__(self, **values):
        for name, field in self.fields.items():
            if name in values:
                setattr(self, name, values.pop(name))
            elif field.default is not None:
                setattr(self, name, field.default)
            else:
                raise TypeError(f"missing field: {name}")
        if values:
            raise TypeError(f"unexpected fields: {sorted(values)}")

    def to_dict(self):
        return {name: getattr(self, name) for name in self.fields}

    @classmethod
    def from_dict(cls, data):
        return cls(**data)

    def __eq__(self, other):
        if type(other) is not type(self):
            return NotImplemented
        return self.to_dict() == other.to_dict()

    def __repr__(self):
        pairs = ", ".join(f"{name}={value!r}" for name, value in self.to_dict().items())
        return f"{type(self).__name__}({pairs})"


class User(Model):
    name = Field(str)
    age = Field(int, default=0)


class Admin(User):
    level = Field(int, default=1)


def main():
    user = User(name="Asha", age=30)
    print(user, user.to_dict())
    print(Admin(name="Ravi"))

    for bad in (lambda: User(age=3), lambda: User(name="Mei", age="old"), lambda: User(name="Mei", colour="red")):
        try:
            bad()
        except TypeError as error:
            print("TypeError:", error)

    print(sorted(Model.registry))
    print(User.from_dict({"name": "Mei"}) == User(name="Mei"), list(Admin.fields))


if __name__ == "__main__":
    main()` },
      solutionNote: "Each piece of machinery has one job: the descriptor checks a single attribute, __init_subclass__ gathers the fields when a class is defined, and the special methods make the objects behave. This is the design of the model layers of real libraries, in small. There are many correct answers.",
    },
  },
  real: {
    lead: "Many tools that you use are written with the machinery of this module. Looking at how one of them is made shows why the machinery exists. This module helps in four everyday ways.",
    helps: [
      { title: "Reading library code", text: "ORMs, validation libraries and test frameworks use descriptors, metaclasses and hooks, and now you can follow them." },
      { title: "Objects that fit the language", text: "Special methods make your own types work with operators, built-ins and for loops." },
      { title: "Declarative designs", text: "Descriptors and __init_subclass__ let a class describe what it is, and the framework does the rest." },
      { title: "Knowing when to stop", text: "You know the costs of metaclasses and attribute hooks, and can choose the simpler tool." },
    ],
    title: "How the dataclass decorator creates its methods",
    text: ["The source of the dataclasses module, in the CPython repository, shows how a tool that you use every day is built. The decorator reads the fields of a class, and then it has to make an __init__ and the other methods for them. It does so by assembling the text of each function, and executing that text with exec. A class in the module, called _FuncBuilder, collects the source of the functions, and one of its methods joins them into a single piece of text that defines a wrapper function, and runs it, so that the generated methods can use the field defaults and other helpers as local names.", "The reason is the one that you met in the lesson: a function whose body is written out for exactly these fields, with one parameter for each, is as fast as one that a person wrote, and a general function that loops over a list of fields on each call is not. For a method that runs every time an object is made, that matters.", "So a feature that looks like magic is made of the ingredients in this module: a class decorator, the annotations of the class, special methods, and a little generated code. The decorator is a few hundred lines of ordinary Python, which you can read."],
    takeaway: "Behind a convenient tool there is usually ordinary code, using the features that you know. When something seems magical, read its source. The standard library is written in Python, and is often the best textbook.",
    tryIt: ["Open dataclasses.py in your Python installation, and find the class that builds the functions.", "Print D.__init__.__code__.co_varnames for a dataclass of your own, and compare it with the fields.", "Write a descriptor for an attribute that you validate in many places, and replace the repeated properties."],
  },
  takeaways: ["Operators and built-ins call special methods on the type, and NotImplemented lets the other operand try.", "Descriptors control attributes, and properties, methods and slots are descriptors.", "__new__, __slots__, the C3 MRO, attribute hooks and metaclasses control how objects and classes are made and used.", "__init_subclass__ and class decorators are lighter than metaclasses.", "ABCs and dataclasses are built from the same pieces."],
  next: { id: "m24-interview", connection: "Finish the module with the questions that interviewers and colleagues ask about these ideas, and practise answering them out loud." },
  references: [{ title: "dataclasses.py in the CPython repository", author: "Python Software Foundation", url: "https://github.com/python/cpython/blob/main/Lib/dataclasses.py", note: "The _FuncBuilder class and the code that executes the generated functions." }],
  quiz: [
    q("concept", "Where does Python look for a special method such as __len__?", ["On the instance", "On the type of the object", "In the module", "In builtins only"], 1, "That is why an entry in the instance dictionary has no effect."),
    q("concept", "What should __add__ return for an operand that it does not understand?", ["None", "NotImplemented", "False", "It should raise ValueError"], 1, "Then Python tries the other operand."),
    q("concept", "What makes a descriptor a data descriptor?", ["It has __get__", "It defines __set__ or __delete__", "It is in a module", "It is callable"], 1, "Data descriptors beat the instance dictionary."),
    q("concept", "What does __set_name__ receive?", ["The instance", "The owner class and the attribute name", "The value", "Nothing"], 1, "It lets a descriptor learn its name."),
    q("concept", "Which method makes an object, and which sets it up?", ["__init__ makes, __new__ sets up", "__new__ makes, __init__ sets up", "Both make", "Neither"], 1, "__new__ returns the object."),
    q("concept", "What is the default metaclass?", ["object", "type", "ABCMeta", "Meta"], 1, "A class is an instance of type."),
    q("concept", "When is __getattr__ called?", ["For every read", "Only when the normal lookup fails", "Only for writes", "At class creation"], 1, "__getattribute__ is called for every read."),
    qs("A class defines __setattr__ with self.x = value inside it, and every assignment fails with a RecursionError.", "What is the fix?", ["Remove the class", "Store through super().__setattr__", "Use a global", "Use __getattr__"], 1, "self.x = value calls __setattr__ again."),
    qs("You subclass int and want Positive(-5) to raise. You put the check in __init__, but the object is made first.", "Where should the rule be, if the value itself must change or be refused before the object exists?", ["In __del__", "In __new__", "In __repr__", "In a metaclass only"], 1, "Immutable values are decided in __new__."),
    qs("You only need a registry of the subclasses of a base class.", "What is the lightest tool?", ["A metaclass", "__init_subclass__", "A descriptor", "__getattribute__"], 1, "It is called on the parent for each new subclass."),
    qs("A proxy built with __getattr__ does not respond to len(proxy).", "Why?", ["len is broken", "Special methods are looked up on the type, so __getattr__ does not forward them", "The proxy is a function", "len needs a metaclass"], 1, "Define __len__ on the proxy."),
    q("advanced", "How do instances of a class with an abstract method get refused?", ["The class cannot be defined", "ABCMeta fills __abstractmethods__, and creating an instance raises TypeError", "The method is deleted", "Python prints a warning"], 1, "The error comes at instantiation."),
    q("advanced", "How does the dataclass decorator create its methods, according to the module’s source?", ["By copying them from object", "By assembling their source text and executing it with exec", "With a metaclass only", "With a C extension"], 1, "A class called _FuncBuilder collects the source."),
    q("advanced", "What does super() mean inside a method of a class with several parents?", ["Always the first parent", "The next class in the MRO of the object’s class", "The last parent", "object"], 1, "It follows the C3 MRO."),
  ],
});
