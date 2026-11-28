import { interview, a, code } from "./_kit.js";

export default interview({
  id: "m02-interview", module: 2,
  title: "Module 2 interview questions: Variables and Data Types",
  about: "variables, types and conversion",
  basic: [
    a("What is a variable in Python?", "basic", ["A name that points at an object. Assigning with = creates the name, if needed, and makes it point at the value on the right. There is no declaration step, and the same name can later point at a value of a different type."]),
    a("What are Python’s basic built-in data types?", "basic", ["int, float and complex for numbers, bool for True and False, str for text, and NoneType for None. Collections such as list, tuple, set and dict are also built in."]),
    a("What is dynamic typing?", "basic", ["You do not declare a variable’s type. The type belongs to the value, not to the name, so a name can refer to an int now and to a str later."], code("x = 5\nx = \"five\"\nprint(type(x).__name__)", "str")),
    a("How do you convert a string to an integer?", "basic", ["Call int() on it. It raises a ValueError if the text is not a whole number, and text with a decimal point such as \"3.5\" needs float() first."], code("print(int(\"42\") + 1)", "43")),
    a("What does the naming convention for variables and constants look like?", "basic", ["Variables and functions use lowercase_with_underscores. Constants use CAPITALS_WITH_UNDERSCORES. Python does not enforce constants, so the capitals are a message to other programmers."]),
  ],
  intermediate: [
    a("Why is 0.1 + 0.2 not equal to 0.3?", "intermediate", ["Floats are stored in binary, and 0.1 and 0.2 have no exact binary form, so the sum is 0.30000000000000004. Compare floats with math.isclose, round for display, and use the decimal module for exact money."], code("import math\nprint(0.1 + 0.2 == 0.3)\nprint(math.isclose(0.1 + 0.2, 0.3))", "False\nTrue")),
    a("What counts as falsy in Python?", "intermediate", ["Zero of any numeric type, empty text and empty collections, None and False. Everything else is truthy, including the text \"False\" and a list that holds only a falsy item."]),
    a("What is the difference between == and is?", "intermediate", ["== compares values and is compares identity, which means whether two names point at the very same object. Use == for almost everything and is for None."], code("a = [1, 2]\nb = [1, 2]\nprint(a == b, a is b)", "True False")),
    a("What does int(3.9) return, and how does that differ from round(3.9)?", "intermediate", ["int(3.9) is 3, because int drops the decimal part toward zero. round(3.9) is 4, because it rounds to the nearest whole number."], code("print(int(3.9), round(3.9))", "3 4")),
    a("How do you read a number from the keyboard?", "intermediate", ["input() always returns text, so you convert it: int(input()) for a whole number or float(input()) for a decimal. If the text is not valid, a ValueError is raised, which Module 7 shows how to handle."]),
    a("What is bool’s relationship to int?", "intermediate", ["bool is a subclass of int, with True equal to 1 and False equal to 0, so True + True is 2. Use it sparingly for clarity."]),
  ],
  advanced: [
    a("What is the difference between mutable and immutable objects, and why does it matter?", "advanced", ["A mutable object can be changed in place, and an immutable one never changes: an operation on it produces a new object. It matters because assignment shares objects. Two names for one list both see a change, while two names for one number never can."], code("a = [1]\nb = a\nb.append(2)\nprint(a)", "[1, 2]")),
    a("How do you make an independent copy of a list?", "advanced", ["Call its copy method, or slice it with [:]. Writing b = a does not copy, it gives the list a second name. For nested lists a deeper copy is needed, which Module 13 covers."]),
    a("Does Python have integer overflow?", "advanced", ["Not for its own int type: integers grow as large as memory allows. Overflow can still happen when a value is converted to a fixed-size type, such as in a C library, a file format or a database column. That is the kind of conversion that failed on Ariane 5."]),
    a("Is it safe to compare small integers with is?", "advanced", ["No. CPython reuses some small integer objects, so is can be True for them, but that is an implementation detail and fails for large numbers. Use == for values, and keep is for None."]),
    a("What happens to the old value when a name is reassigned?", "advanced", ["The name simply points at a new object. The old object stays alive as long as something else refers to it, and CPython frees it when nothing does. Module 23 explains reference counting."]),
  ],
  takeaways: ["A variable is a name pointing at an object, and its type belongs to the value.", "Floats are approximate. Compare with isclose and round for display.", "Know what is falsy, and use is only for None.", "Mutable objects are shared by assignment, and copy() makes an independent one.", "input() returns text, and int() and float() convert it, with ValueError for bad text."],
  references: [{ title: "Built-in types", author: "Python Software Foundation", url: "https://docs.python.org/3/library/stdtypes.html", note: "Numeric types, truth values and text." }, { title: "Data model", author: "Python Software Foundation", url: "https://docs.python.org/3/reference/datamodel.html", note: "Identity, type, value and mutability." }],
});
