// Module 2, Lesson 10: Asking for a type, and changing one into another.
import { lesson, p, h3, ul, t, note, warn, analogy, code, repl, table, under, part, ex } from "./_kit.js";

export default lesson({
  id: "m02-types-and-conversion", n: 10, module: 2,
  title: "Asking for a type, and changing one into another",
  subtitle: "type(), isinstance() and type conversion",
  intro: "A program often receives a value of one type and needs another: text typed by a person that has to become a number, a number that has to go into a message. This lesson shows how to ask what type a value has, and how to convert it, both when Python does it for you and when you do it yourself.",
  objectives: ["Check a value’s type with type() and isinstance()", "Explain implicit conversion, and when Python does it", "Convert values explicitly with int(), float(), str() and bool()", "Predict what happens when a conversion is not possible", "Turn the text from input() into a number"],
  parts: [
    part("asking", "Asking for a type", 2,
      p("type(value) returns the type of a value. isinstance(value, type) answers a yes-or-no question: is this value of that type? A tuple of types asks whether it is any one of them."),
      code(`x = 3.5
print(type(x))
print(isinstance(x, float))
print(isinstance(x, (int, float)))
print(isinstance(True, int))`, `<class 'float'>
True
True
True`, { filename: "asking.py", note: "isinstance(True, int) is True because bool is a kind of int, as Lesson 9 mentioned." }),
      p("isinstance is the better tool in a condition, because it also accepts values of types built on the one you name. Use type mostly to look at a value while you are learning."),
    ),
    part("implicit", "Implicit conversion", 2,
      p("Sometimes Python converts for you. When you mix an int and a float in arithmetic, the int is converted to a float first, so that nothing is lost. This is implicit conversion, also called coercion."),
      code(`result = 3 + 2.5
print(result)
print(type(result))
print(True + 4)`, `5.5
<class 'float'>
5`, { filename: "implicit.py" }),
      p("Python only does this where the conversion is safe and obvious. It will not turn text into a number or the reverse, because it cannot know what you meant."),
      code(`print("5" * 3)`, "555", { filename: "notmath.py", note: "Here * repeats the text. Text is never silently treated as a number." }),
    ),
    part("explicit", "Explicit conversion", 4,
      p("When you want a conversion, ask for it by calling the type’s name as a function: int(), float(), str(), bool(). This is explicit conversion, sometimes called casting."),
      table(["What it does", "Example", "Result"],
        ["int()", "Makes a whole number. From a float it drops the decimal part, without rounding.", "int(3.9)", "3"],
        ["int()", "From text, reads the digits.", "int(\"42\")", "42"],
        ["float()", "Makes a decimal number.", "float(\"2.5\")", "2.5"],
        ["str()", "Makes text from any value.", "str(7)", "\"7\""],
        ["bool()", "Gives the truthiness of a value.", "bool(\"\")", "False"]),
      code(`print(int(3.9))
print(int(-3.9))
print(int("42") + 1)
print(float("2.5") * 2)
print("Total: " + str(7))`, `3
-3
43
5.0
Total: 7`, { filename: "explicit.py", note: "int() cuts the decimals off, so -3.9 becomes -3, not -4. Use round() if you want rounding." }),
      p("When the value cannot be converted, Python raises a ValueError. The program stops there, so it is better to know the risk before you write the line."),
      repl(`>>> int("abc")
ValueError: invalid literal for int() with base 10: 'abc'
>>> int("3.5")
ValueError: invalid literal for int() with base 10: '3.5'`, { verify: false, reason: "Shows error messages." }),
      p("Notice the second one: text with a decimal point cannot go straight to an int. Convert to a float first, then to an int. Module 7 shows how to catch the error and carry on."),
      code(`print(int(float("3.5")))`, "3", { filename: "twostep.py" }),
    ),
    part("input", "Numbers from input", 2,
      p("input() always gives back text, even when the person types digits. To calculate with it, convert it."),
      code(`age = input()
next_year = int(age) + 1
print(next_year)`, "31", { filename: "input.py", stdin: "30\n", note: "Type 30 and press Enter. Without int(), age + 1 would be a TypeError, because it would try to add a number to text." }),
    ),
  ],
  mistakes: [
    t("Forgetting to convert input()", "The answer is text. \"5\" + 1 fails, and \"5\" * 2 gives 55."),
    t("Expecting int() to round", "int(3.9) is 3. Use round(3.9), which is 4, when you want rounding."),
    t("Converting text that is not a number", "int(\"12abc\") is a ValueError. Check what you are converting."),
    t("Going straight from \"3.5\" to int", "Convert to float first."),
    t("Using type() == in conditions", "isinstance is more flexible and is the usual choice."),
  ],
  exercises: [
    ex("predict-mixed", "predict", "A mixed sum", "What do these lines print?",
      `value = 4 + 1.0
print(value)
print(type(value).__name__)`, `5.0
float`, ["Python converts the int to a float before adding."],
      `value = 4 + 1.0
print(value)
print(type(value).__name__)`, "Mixing an int and a float gives a float, so the result is 5.0 and its type is float. .__name__ gives the type’s plain name.", { filename: "e1.py" }),
    ex("predict-int", "predict", "Drop the decimals", "What does this print?",
      `print(int(7.99))
print(int(-7.99))
print(round(7.99))`, `7
-7
8`, ["int removes the decimal part. round goes to the nearest whole number."],
      `print(int(7.99))
print(int(-7.99))
print(round(7.99))`, "int always moves toward zero, so both give 7 and -7. round picks the nearest whole number, 8.", { filename: "e2.py" }),
    ex("fix-input", "fix", "Add one to the answer", "This program should print 11 when the person types 10, but it stops with a TypeError. Fix it.",
      `n = input()
print(n + 1)`, "11", ["input() returns text, and you cannot add a number to text.", "Convert before adding."],
      `n = input()
print(int(n) + 1)`, "int(n) turns the typed text into a number, so the addition works.", { filename: "e3.py", stdin: "10\n", verify: false, reason: "Starting code fails on purpose." }),
    ex("complete-float", "complete", "Half of a typed number", "Replace the underscores so the program prints 4.5 when the person types 9.",
      `n = ___(input())
print(n / 2)`, "4.5", ["Use the conversion that can handle decimals, in case the person types one."],
      `n = float(input())
print(n / 2)`, "float() accepts whole numbers and decimals, so it is a safe choice when you do not know which will be typed.", { filename: "e4.py", stdin: "9\n" }),
    ex("build-total", "build", "Price with a label", "Read a price from the keyboard as text, and print Total: followed by the price doubled. When 7.5 is typed, it should print Total: 15.0.",
      `# read, convert, double, print`, "Total: 15.0", ["Convert the text to a float, double it, then convert the result back to text, or give print two values."],
      `price = float(input())
print("Total:", price * 2)`, "print with two values puts a space between them, which avoids the need for str(). Joining with + would need str(price * 2).", { filename: "e5.py", stdin: "7.5\n" }),
    ex("challenge-isinstance", "challenge", "Number or not?", "Print True if the value in the variable is an int or a float, and False otherwise. Check with the value 3.5 and then change it to \"3.5\". It should print True for the first.",
      `value = 3.5
# use isinstance with a tuple of types`, "True", ["isinstance accepts a tuple of types, as in (int, float)."],
      `value = 3.5
print(isinstance(value, (int, float)))`, "The tuple lists the types that are acceptable. With \"3.5\" the answer is False, because that is text.", { filename: "e6.py" }),
  ],
  takeaways: ["type() shows a value’s type, and isinstance() checks it, including for several types at once.", "Python converts implicitly only when it is safe, such as an int to a float in arithmetic.", "Ask for a conversion with int(), float(), str() and bool().", "int() drops decimals without rounding, and conversion of the wrong kind of text raises ValueError.", "input() returns text, so convert it before doing arithmetic."],
  next: { id: "m02-mutability-and-identity", connection: "You can change one type into another. Next you look at what a value really is in memory: which ones can change, and when two names share one object." },
  references: [{ title: "Built-in functions: type, isinstance, int, float, str, bool", author: "Python Software Foundation", url: "https://docs.python.org/3/library/functions.html", note: "The functions used in this lesson." }, { title: "Python tutorial: numbers", author: "Python Software Foundation", url: "https://docs.python.org/3/tutorial/introduction.html#numbers", note: "Mixed-type arithmetic." }],
});
