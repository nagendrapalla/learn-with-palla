// Module 2, Lesson 9: True, False, text and nothing.
import { lesson, p, h3, ul, t, note, warn, analogy, code, repl, table, under, part, ex } from "./_kit.js";

export default lesson({
  id: "m02-bool-text-none", n: 9, module: 2,
  title: "True, False, text and nothing",
  subtitle: "Booleans, strings and None",
  intro: "Three more types complete the basic set: bool, for yes-or-no answers, str, for text, and None, which stands for no value at all. They look simple, and each has a detail worth learning now.",
  objectives: ["Use True and False, and say what makes a value count as true or false", "Write text with single, double and triple quotes, and use escape sequences", "Join and repeat text, and measure it with len", "Use None to mean no value, and test for it with is", "Name the type of each of these values"],
  parts: [
    part("bool", "Booleans", 3,
      p("A bool has only two values, True and False, both written with a capital first letter. They are the answers to yes-or-no questions: is the number bigger, is the text empty. Comparisons produce them, and Module 4 uses them to make decisions."),
      code(`print(5 > 3)
print(5 == 3)
print(type(True))`, `True
False
<class 'bool'>`, { filename: "bool.py" }),
      p("Any value can be treated as true or false. Python calls a value falsy when it counts as False: zero, empty text, None and other empty things. Everything else is truthy. The bool function shows how Python judges a value."),
      code(`print(bool(0))
print(bool(42))
print(bool(""))
print(bool("False"))`, `False
True
False
True`, { filename: "truthy.py", note: "The text \"False\" is not empty, so it counts as true. Only emptiness matters." }),
      under("bool is a kind of int", p("For historical reasons bool is built on top of int, so True behaves as 1 and False as 0 in arithmetic. It is occasionally useful for counting, and nothing to rely on for clarity."), code(`print(True + True)
print(isinstance(True, int))`, `2
True`, { filename: "boolint.py" })),
    ),
    part("text", "Text", 4,
      p("A str, short for string, is a sequence of characters. Write it between quotes. Single and double quotes mean the same thing, so choose whichever lets you avoid escaping a quote inside the text."),
      code(`print('single')
print("double")
print("It's fine")
print('She said "hi"')`, `single
double
It's fine
She said "hi"`, { filename: "quotes.py" }),
      p("Triple quotes let text run over several lines. A backslash starts an escape sequence, a special character written with two: \\n is a new line and \\t is a tab. Put an r in front of the quotes to make a raw string, in which backslashes are kept as they are, which is useful for Windows paths."),
      code(`print("""one
two""")
print("a\\tb")
print(r"C:\\new\\table")`, `one
two
a	b
C:\\new\\table`, { filename: "escapes.py" }),
      p("Text can be joined with + and repeated with *, and len counts its characters. The next module shows many more things you can do with text."),
      code(`first = "Py"
second = "thon"
word = first + second
print(word)
print(word * 2)
print(len(word))`, `Python
PythonPython
6`, { filename: "joining.py" }),
      warn("Text and numbers do not mix", "\"Age: \" + 30 stops with a TypeError, because Python will not guess whether you meant to add or to join. Convert the number to text with str(30), which Lesson 10 covers."),
    ),
    part("none", "None", 2,
      p("None is a value that means there is no value. It is the only value of its own type, NoneType. Python uses it as the answer when there is nothing to answer, and you use it to say not yet known."),
      code(`result = None
print(result)
print(result is None)
print(type(result))`, `None
True
<class 'NoneType'>`, { filename: "none.py", note: "Check for None with is, not with ==. There is only one None, so is asks whether it is that very object." }),
      p("None is falsy, and it is not the same as zero or empty text. A score of 0 is a score, and None means no score was recorded."),
    ),
  ],
  mistakes: [
    t("Writing true or false in lower case", "true is just a name that does not exist. The values are True and False."),
    t("Expecting \"False\" to be false", "Any non-empty text is truthy, whatever it says."),
    t("Mixing text and numbers with +", "Convert one of them first, so that Python knows whether you want to join or to add."),
    t("Comparing with None using ==", "It usually works, but is the correct and conventional way."),
    t("Forgetting that a backslash is special in text", "Use a raw string or a doubled backslash for paths."),
  ],
  exercises: [
    ex("predict-truthy", "predict", "True or false?", "What do these lines print?",
      `print(bool(""))
print(bool(" "))
print(bool(0.0))`, `False
True
False`, ["Only emptiness matters for text, and zero is falsy in any number type."],
      `print(bool(""))
print(bool(" "))
print(bool(0.0))`, "An empty string is falsy, but a string with one space in it is not empty. 0.0 is a float zero, which is also falsy.", { filename: "e1.py" }),
    ex("predict-join", "predict", "Join and repeat", "What does this print?",
      `word = "ab" * 3 + "c"
print(word)
print(len(word))`, `abababc
7`, ["Repeat first, then join."],
      `word = "ab" * 3 + "c"
print(word)
print(len(word))`, "* is done before +, so \"ab\" * 3 is ababab, and joining c gives abababc, which has 7 characters.", { filename: "e2.py" }),
    ex("fix-mix", "fix", "Text and a number", "This stops with a TypeError. Fix it so that it prints Age: 30 without changing the variable age.",
      `age = 30
print("Age: " + age)`, "Age: 30", ["Python will not join text and a number.", "str turns a number into text. Another way is to give print two values."],
      `age = 30
print("Age: " + str(age))`, "str(age) makes the text 30, which can be joined to the label. print(\"Age:\", age) would also work.", { filename: "e3.py", verify: false, reason: "Starting code fails on purpose." }),
    ex("complete-none", "complete", "Is there a value?", "Replace the underscores so that the program prints True.",
      `answer = None
print(answer ___ None)`, "True", ["Use the word that checks for the very same object."],
      `answer = None
print(answer is None)`, "is asks whether two names point at the same object, and None is a single object.", { filename: "e4.py" }),
    ex("build-banner", "build", "Build a banner", "Print a banner made of 20 equals signs, then the text PYTHON, then 20 equals signs again, each on its own line. Use repetition for the lines.",
      `# three print calls`, `====================
PYTHON
====================`, ["\"=\" * 20 makes the line."],
      `line = "=" * 20
print(line)
print("PYTHON")
print(line)`, "Keeping the line in a variable means you build it once and print it twice.", { filename: "e5.py" }),
    ex("challenge-path", "challenge", "A Windows path", "Print the path C:\\temp\\new exactly as written, without any of the backslashes being treated as escapes. Use a raw string.",
      `# print the path`, `C:\\temp\\new`, ["A leading r turns off escape sequences."],
      `print(r"C:\\temp\\new")`, "In a normal string, \\t is a tab and \\n is a new line, so the path would be broken. The r prefix keeps every backslash as it is.", { filename: "e6.py" }),
  ],
  takeaways: ["bool has two values, True and False. Zero, empty text and None are falsy, and almost everything else is truthy.", "Text uses single, double or triple quotes. Backslash escapes include \\n and \\t, and a raw string (r\"\") keeps backslashes.", "+ joins text, * repeats it and len counts it. Text and numbers do not mix without conversion.", "None means no value. Test for it with is."],
  next: { id: "m02-types-and-conversion", connection: "You have seen the main types. Next you learn to ask a value what it is, and to change one type into another." },
  references: [{ title: "Built-in types: truth value testing", author: "Python Software Foundation", url: "https://docs.python.org/3/library/stdtypes.html#truth-value-testing", note: "Which values count as false." }, { title: "Text in the Python tutorial", author: "Python Software Foundation", url: "https://docs.python.org/3/tutorial/introduction.html#text", note: "Quotes, escapes, raw strings and joining." }],
});
