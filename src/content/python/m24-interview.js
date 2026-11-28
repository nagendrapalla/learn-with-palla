import { interview, a, code } from "./_kit.js";

export default interview({
  id: "m24-interview", module: 24,
  title: "Module 24 interview questions: Advanced Object-Oriented Python",
  about: "advanced object-oriented Python",
  basic: [
    a("What are special methods, and who calls them?", "basic", ["Methods with names such as __len__ and __add__, which Python calls for you when you use len(), operators, indexing, iteration or a call. They are looked up on the type of the object, and not on the instance."]),
    a("What is the difference between __new__ and __init__?", "basic", ["__new__ creates and returns the object, and __init__ sets it up. __new__ receives the class, __init__ receives the finished object. __new__ is needed for immutable types and for controlling which object is returned."]),
    a("What is __slots__ for?", "basic", ["It fixes the attributes of a class, which stores them without a __dict__ and saves memory for many small objects, at the price of flexibility."]),
    a("What is a metaclass?", "basic", ["The class of a class. A class is an instance of its metaclass, which is type by default. A custom metaclass can change how classes are created, and is chosen with metaclass= in the class statement."]),
    a("What does property do?", "basic", ["It makes a method readable as an attribute, with an optional setter and deleter. It is a data descriptor, written in C."]),
  ],
  intermediate: [
    a("What is a descriptor, and what is the difference between a data and a non-data descriptor?", "intermediate", ["A class attribute whose type defines __get__, __set__ or __delete__, which Python calls when the attribute is read, written or deleted. With __set__ or __delete__ it is a data descriptor and beats the instance dictionary. With only __get__, as for functions, the instance dictionary wins."]),
    a("What does returning NotImplemented from an operator method do?", "intermediate", ["It tells Python that this operand cannot handle the operation, so Python tries the other operand’s reflected method, and raises TypeError if neither can. Raising an error instead would stop other classes from handling your type."]),
    a("How does a function become a bound method?", "intermediate", ["Functions are non-data descriptors. When you read obj.method, the function’s __get__ returns a bound method that remembers obj and passes it as self when called."]),
    a("What is the difference between __getattr__ and __getattribute__?", "intermediate", ["__getattribute__ is called for every attribute read, first. __getattr__ is called only when the normal lookup fails. Inside __getattribute__, use super() or object.__getattribute__ to avoid infinite recursion."]),
    a("When would you use __init_subclass__ instead of a metaclass?", "intermediate", ["For registries, validation and setting defaults on subclasses. It is a normal method on the parent, easier to read, and it does not cause metaclass conflicts. A metaclass is needed only to change how the class is built, with __prepare__ or __new__, or to control instance creation from above."]),
    a("How does ABCMeta stop you instantiating an incomplete class?", "intermediate", ["When the class is created, it collects the names of unimplemented abstract methods in __abstractmethods__. If the set is not empty, creating an instance raises TypeError that lists them."]),
  ],
  advanced: [
    a("Why does a property beat an entry in an instance’s __dict__, but a method does not?", "advanced", ["Attribute lookup checks for data descriptors on the class first. A property defines __set__, so it is a data descriptor and wins. A function has only __get__, so the instance dictionary is checked before it."], code("class C:\n    @property\n    def p(self):\n        return 'property'\n\nc = C()\nc.__dict__['p'] = 'dict'\nprint(c.p)", "property")),
    a("How does C3 linearization build the MRO?", "advanced", ["The MRO of a class is the class followed by a merge of its parents’ MROs and the list of the parents. The merge repeatedly takes the first class that is not in the tail of any list. If none qualifies, the hierarchy is inconsistent and Python raises TypeError."]),
    a("Why does the dataclass decorator generate its methods with exec?", "advanced", ["It assembles the source of each method, such as __init__ with one parameter per field, and compiles it, so that the generated function is flat and as fast as one written by hand. A generic version that loops over a list of fields on each call would be slower."]),
    a("What is the difference between register and __subclasshook__ on an ABC?", "advanced", ["register adds a specific class as a virtual subclass. __subclasshook__ lets the ABC decide by inspecting a class, such as checking for a method. Neither adds inheritance or methods, they only change the answers of isinstance and issubclass."]),
    a("What are the risks of a proxy built with __getattr__?", "advanced", ["Special methods are looked up on the type and are not forwarded, so len(proxy) and operators need their own definitions. Methods of the target still change the target. And a bug in the hook, such as touching self attributes before they exist, can recurse."]),
  ],
  takeaways: ["Explain the data model and NotImplemented, with a reflected operator.", "Explain descriptors, bound methods and the lookup order.", "Explain __new__ against __init__, and when a metaclass is needed.", "Explain how ABCs and dataclasses work inside.", "Know the recursion traps of attribute hooks."],
  references: [{ title: "Data model", author: "Python Software Foundation", url: "https://docs.python.org/3/reference/datamodel.html", note: "The reference for special methods, descriptors and class creation." }, { title: "Descriptor HowTo Guide", author: "Python Software Foundation", url: "https://docs.python.org/3/howto/descriptor.html", note: "A guide to descriptors, with Python equivalents of the built-ins." }],
});
