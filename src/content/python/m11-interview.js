import { interview, a, code } from "./_kit.js";

export default interview({
  id: "m11-interview", module: 11,
  title: "Module 11 interview questions: Advanced Functions",
  about: "advanced functions",
  basic: [
    a("What do *args and **kwargs do in a function definition?", "basic", ["*args collects the extra positional arguments into a tuple, and **kwargs collects the extra named arguments into a dictionary. The names are only a convention. The stars are what matter."], code("def f(*args, **kwargs):\n    return args, kwargs\n\nprint(f(1, 2, x=3))", "((1, 2), {'x': 3})")),
    a("What does the star mean in a call such as print(*items)?", "basic", ["It spreads the items out as separate positional arguments. Two stars do the same for a dictionary and named arguments. In a definition the star collects, and in a call it spreads."]),
    a("What is a keyword-only argument?", "basic", ["A parameter that can only be given by name, because it comes after a bare * or after *args in the definition. It makes calls such as connect(host, timeout=5) explain themselves."]),
    a("What is the LEGB rule?", "basic", ["The order in which Python looks up a name: Local, Enclosing, Global, Built-in. It uses the first scope that has the name."]),
    a("Can you pass a function as an argument?", "basic", ["Yes. Functions are ordinary values, so you can pass them, return them, store them in lists and dictionaries. sorted(words, key=len) passes the function len."]),
  ],
  intermediate: [
    a("What is a positional-only parameter, and why would you use one?", "intermediate", ["A parameter placed before a / in the definition, which can only be given by position. It suits parameters whose names mean nothing to the caller, and it lets the author rename the parameter later without breaking anybody. Python 3.8 added the syntax."], code("def scale(value, factor=2, /):\n    return value * factor\n\nprint(scale(5))", "10")),
    a("What does the global keyword do, and what does nonlocal do?", "intermediate", ["global makes assignments in a function refer to the module-level name. nonlocal makes them refer to a name in the nearest enclosing function. Neither is needed to change an object through a method such as append, because that is not an assignment."]),
    a("Why does assigning to a name make it local for the whole function?", "intermediate", ["Python decides which names are local when it compiles the function, from the names that are assigned. So a read of the name above the assignment refers to the local variable that has no value yet, and raises UnboundLocalError."]),
    a("What is a closure?", "intermediate", ["A function that keeps access to variables of the enclosing function that made it, even after that function has returned. Python stores them in cells, which you can see in f.__closure__ and f.__code__.co_freevars."], code("def make_adder(n):\n    def add(x):\n        return x + n\n    return add\n\nprint(make_adder(3)(4))", "7")),
    a("What does functools.partial do?", "intermediate", ["It takes a function and some of its arguments, and returns a new function that needs only the rest. partial(int, base=2) is a function that reads binary text."]),
    a("What are annotations, and does Python enforce them?", "intermediate", ["Notes after parameters and after -> that record the types you expect. Python stores them in __annotations__ and does nothing else with them. A separate type checker can read them and warn before you run the program."]),
  ],
  advanced: [
    a("Why do functions made in a loop often all return the last value?", "advanced", ["A closure holds the variable, not its value at the time, and the functions share one loop variable. By the time they run, it holds its final value. Bind it with a default argument, as in lambda i=i: i, or build each function in a factory."], code("fs = [lambda i=i: i for i in range(3)]\nprint([f() for f in fs])", "[0, 1, 2]")),
    a("How would you write a function that forwards its call to another one?", "advanced", ["Collect everything with *args and **kwargs, and pass it on with the same stars: func(*args, **kwargs). The wrapper then needs no knowledge of the other function’s signature. This is the shape of a decorator."]),
    a("What is the difference between a lambda and a def function?", "advanced", ["A lambda is an expression that produces an unnamed function with a single expression as its body. A def is a statement that can hold several statements, a name and a docstring, and gives clearer tracebacks. They make the same kind of object."]),
    a("What makes naive recursive Fibonacci slow, and how do you fix it?", "advanced", ["Each call makes two more, and the calls overlap, so the same values are worked out again and again. Storing results the first time, called memoization, cuts the calls from tens of thousands to about two per value. fib(20) takes 21891 calls without it and 39 with it."]),
    a("When would you prefer a loop to recursion?", "advanced", ["When the depth depends on the data, when the structure is flat, or when performance matters. CPython limits the depth, 1000 by default, and each call costs memory. Recursion earns its place for nested data and for problems that split into halves."]),
  ],
  takeaways: ["Know what each star does in a definition and in a call.", "Be able to place a parameter correctly: positional-only, ordinary, *args, keyword-only, **kwargs.", "Explain LEGB, global and nonlocal, and why assignment makes a name local.", "Describe a closure and the late-binding trap with a short example.", "Know when recursion fits, and how to remove repeated work."],
  references: [{ title: "Python tutorial: more on defining functions", author: "Python Software Foundation", url: "https://docs.python.org/3/tutorial/controlflow.html#more-on-defining-functions", note: "Argument lists and special parameters." }, { title: "Python FAQ: programming", author: "Python Software Foundation", url: "https://docs.python.org/3/faq/programming.html", note: "Scope, closures and lambdas in a loop." }],
});
