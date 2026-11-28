// Module 2, Lesson 8: Whole numbers, decimals and complex numbers.
import { lesson, p, h3, ul, t, note, warn, analogy, code, repl, table, under, part, ex } from "./_kit.js";

export default lesson({
  id: "m02-numbers", n: 8, module: 2,
  title: "Whole numbers, decimals and complex numbers",
  subtitle: "Built-in data types, int, float and complex",
  intro: "Python has a handful of built-in kinds of value, called data types, and numbers come first. This lesson introduces the three numeric types, shows how to write them, and explains the one surprise that catches almost everyone: decimals are not always exact.",
  objectives: ["Name Python’s built-in data types and say what a type is", "Write integers, including very large ones and other number bases", "Write floats, and explain why 0.1 + 0.2 is not exactly 0.3", "Use complex numbers for a simple calculation", "Choose between int and float for a task"],
  parts: [
    part("types", "Data types", 2,
      p("A data type says what kind of value something is, and so what you can do with it. Numbers can be added, text can be joined, and neither can be done to the other. The built-in types you will meet first are these:"),
      table(["Holds", "Example"],
        ["int", "Whole numbers", "42"], ["float", "Decimal numbers", "3.14"], ["complex", "Numbers with a real and an imaginary part", "3 + 4j"], ["bool", "True or False", "True"], ["str", "Text", "\"Python\""], ["NoneType", "The single value None, meaning nothing", "None"]),
      p("Later modules add collections: lists, tuples, sets and dictionaries. The type function tells you the type of any value."),
      code(`print(type(42))
print(type(3.14))
print(type(3 + 4j))`, `<class 'int'>
<class 'float'>
<class 'complex'>`, { filename: "types.py", note: "A class is the same idea as a type. Module 12 explains classes properly." }),
    ),
    part("integers", "Integers", 3,
      p("An int is a whole number, positive, negative or zero. Unlike many languages, Python’s integers have no fixed size limit: they grow as large as memory allows, so you do not need to worry about overflow."),
      code(`print(2 ** 100)
print(1_000_000 + 1)`, `1267650600228229401496703205376
1000001`, { filename: "ints.py", note: "** means “to the power of”. Underscores inside a number are ignored, and only help you read long numbers." }),
      p("You can also write integers in other bases, by starting with 0b for binary, 0o for octal or 0x for hexadecimal. They are still ordinary integers, and Python prints them in decimal."),
      code(`print(0b101)
print(0o17)
print(0xFF)`, `5
15
255`, { filename: "bases.py" }),
    ),
    part("floats", "Floats", 3,
      p("A float is a number with a decimal point, or one written with an exponent such as 1e3 for 1 × 10³. A calculation that includes a float produces a float."),
      code(`print(3.14)
print(1e3)
print(7 / 2)
print(2 * 1.5)`, `3.14
1000.0
3.5
3.0`, { filename: "floats.py", note: "/ always gives a float, even when the answer is whole. You will see why in Module 3." }),
      warn("Floats are not always exact", "Computers store floats in binary, and some decimal fractions, such as 0.1, have no exact binary form. The result is a tiny error that sometimes shows."),
      code(`print(0.1 + 0.2)
print(round(0.1 + 0.2, 2))`, `0.30000000000000004
0.3`, { filename: "inexact.py", note: "This is not a Python bug. Every language that uses standard floating-point numbers shows it. round(number, digits) tidies the result for display." }),
      p("For money and other exact decimal work, Python has a decimal module, which Module 18 covers. For ordinary calculations, floats are right, and you compare them with care rather than with ==."),
      under("Two ways to compare floats", p("When two floats should be equal but might differ in the last digit, test whether they are close instead of equal. The math module has a function for that."), code(`import math

print(0.1 + 0.2 == 0.3)
print(math.isclose(0.1 + 0.2, 0.3))`, `False
True`, { filename: "close.py" })),
    ),
    part("complex", "Complex numbers", 1,
      p("A complex number has a real and an imaginary part, written with a j after the imaginary number. Most programs never need them, but they are built in, and engineers and scientists use them for waves and signals."),
      code(`z = 3 + 4j
print(z.real, z.imag)
print(abs(z))
print(z * 2)`, `3.0 4.0
5.0
(6+8j)`, { filename: "complex.py", note: "abs of a complex number is its distance from zero, which here is 5.0." }),
    ),
    part("choosing", "int or float?", 1,
      ul(t("Use int", "for counts and positions: people, items, steps. Whole numbers are exact."), t("Use float", "for measurements: height, price per kilo, temperature. A small error is acceptable."), t("Avoid float", "for exact amounts such as currency, where the decimal module is better.")),
    ),
  ],
  mistakes: [
    t("Expecting 0.1 + 0.2 to be exactly 0.3", "It is not. Round for display and use math.isclose to compare."),
    t("Writing a number with a leading zero", "A literal like 007 is not allowed in Python 3. Write 7, or the digits as text if the zeros matter."),
    t("Using commas in numbers", "1,000 is not one thousand. It is two values, 1 and 0. Use 1000 or 1_000."),
    t("Thinking int has a limit", "It does not. Very large integers are fine, though calculating with them takes longer."),
  ],
  exercises: [
    ex("predict-types", "predict", "Name the types", "What do these two lines print?",
      `print(type(10))
print(type(10.0))`, `<class 'int'>
<class 'float'>`, ["The decimal point makes the difference."],
      `print(type(10))
print(type(10.0))`, "Even though 10 and 10.0 are equal in value, a decimal point makes the second one a float.", { filename: "e1.py" }),
    ex("predict-float", "predict", "A very small error", "What does this print?",
      `print(0.1 + 0.2 == 0.3)`, "False", ["Remember what the lesson said about 0.1."],
      `print(0.1 + 0.2 == 0.3)`, "0.1 + 0.2 is 0.30000000000000004, which is not equal to 0.3, so the comparison is False.", { filename: "e2.py" }),
    ex("fix-literal", "fix", "A number with a comma", "This is meant to print 2500000, but it prints a pair of numbers. Fix it without writing the digits in any other way than with underscores.",
      `print(2,500,000)`, "2500000", ["The commas split the line into three values.", "Underscores can separate the digits of a number."],
      `print(2_500_000)`, "A comma separates values. An underscore inside a number is ignored by Python and only helps you read it.", { filename: "e3.py", verify: false, reason: "Starting code prints the wrong thing on purpose." }),
    ex("complete-power", "complete", "A big number", "Replace the underscores so the program prints 1024, which is 2 to the power of 10.",
      `print(2 ___ 10)`, "1024", ["The operator for powers is two stars."],
      `print(2 ** 10)`, "** raises the number on its left to the power on its right.", { filename: "e4.py" }),
    ex("build-circle", "build", "Area of a circle", "Write a program that stores the radius 3 in a variable, uses 3.14159 for pi, and prints the area (pi × radius × radius) rounded to 5 decimal places.",
      `# radius, pi, then print the rounded area`, "28.27431", ["Multiply pi by radius twice, then pass the result to round.", "round(number, 5) keeps five decimal places."],
      `radius = 3
pi = 3.14159
print(round(pi * radius * radius, 5))`, "Without round, the float error from the multiplication would show, as in 28.274309999999996. Rounding to five places gives the tidy answer.", { filename: "e5.py" }),
    ex("challenge-round", "challenge", "Tidy a result", "Print the result of 0.1 + 0.2 rounded to 3 decimal places. It should print 0.3.",
      `# use round`, "0.3", ["round takes the number and then how many digits to keep."],
      `print(round(0.1 + 0.2, 3))`, "round(number, 3) keeps three decimal places and drops the tiny error. 0.300 is shown as 0.3.", { filename: "e6.py" }),
  ],
  takeaways: ["A data type says what kind of value something is. type() tells you.", "int is a whole number with no size limit. 0b, 0o and 0x write other bases, and underscores make long numbers readable.", "float is a decimal number. It is stored in binary, so some results carry a tiny error: round for display and use math.isclose to compare.", "complex numbers are built in, with j for the imaginary part.", "Use int for counts, float for measurements, and the decimal module for exact money."],
  next: { id: "m02-bool-text-none", connection: "Numbers are done. Next come the values that are not numbers at all: True and False, text, and the value that means nothing." },
  references: [{ title: "Numeric types: int, float, complex", author: "Python Software Foundation", url: "https://docs.python.org/3/library/stdtypes.html#numeric-types-int-float-complex", note: "The numeric types and their operations." }, { title: "Floating-point arithmetic: issues and limitations", author: "Python Software Foundation", url: "https://docs.python.org/3/tutorial/floatingpoint.html", note: "Why 0.1 + 0.2 is not exactly 0.3." }],
});
