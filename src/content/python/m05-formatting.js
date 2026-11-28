// Module 5, Lesson 23: Building text with f-strings.
import { lesson, p, h3, ul, t, note, warn, analogy, code, repl, table, under, part, ex } from "./_kit.js";

export default lesson({
  id: "m05-formatting", n: 23, module: 5,
  title: "Building text with f-strings",
  subtitle: "String formatting and f-strings",
  intro: "Programs turn values into text all the time: a receipt, a log line, a message. Joining pieces with + and converting with str() works, but gets clumsy. An f-string puts the values right inside the text, and a format specifier controls how each one looks.",
  objectives: ["Write an f-string with names and expressions inside braces", "Format numbers: decimals, thousands separators, padding and percentages", "Align text in columns", "Print a value together with its name using =", "Recognise format() and the old % style when you meet them"],
  parts: [
    part("fstring", "f-strings", 3,
      p("Put the letter f before the opening quote, and write names or whole expressions inside braces. Python works them out and puts the result in the text, converting to str for you."),
      code(`name = "Asha"
age = 30
print(f"{name} is {age} years old")
print(f"Next year: {age + 1}")
print(f"Shout: {name.upper()}!")`, `Asha is 30 years old
Next year: 31
Shout: ASHA!`, { filename: "fstring.py", note: "Anything that is a valid expression can go inside the braces." }),
      p("To show a literal brace, double it: {{ and }}."),
      code(`print(f"{{braces}} and {1 + 1}")`, "{braces} and 2", { filename: "braces.py" }),
    ),
    part("spec", "Format specifiers", 4,
      p("After the value, a colon introduces a format specifier that says how to display it. The ones you will use most are these:"),
      table(["Does", "Example", "Shows"],
        [":.2f", "Fixed decimals", "f\"{3.14159:.2f}\"", "3.14"], [":,", "Thousands separators", "f\"{1234567:,}\"", "1,234,567"], [":05d", "Pad a whole number with zeros", "f\"{42:05d}\"", "00042"], [":.1%", "As a percentage", "f\"{0.256:.1%}\"", "25.6%"], [":e", "Scientific notation", "f\"{12345.678:.2e}\"", "1.23e+04"]),
      code(`price = 1234.5
print(f"Total: {price:,.2f}")
print(f"Rate: {0.075:.1%}")
print(f"ID: {7:04d}")`, `Total: 1,234.50
Rate: 7.5%
ID: 0007`, { filename: "numbers.py", note: ":,.2f combines a thousands separator with two decimals." }),
    ),
    part("align", "Alignment and padding", 3,
      p("A number in a specifier sets a minimum width. < aligns left, > aligns right and ^ centres. Text is left-aligned and numbers are right-aligned by default. A character before the alignment symbol is used as the fill."),
      code(`print(f"[{'left':<8}]")
print(f"[{'right':>8}]")
print(f"[{'mid':^8}]")
print(f"[{'pad':*^9}]")`, `[left    ]
[   right]
[  mid   ]
[***pad***]`, { filename: "align.py" }),
      p("Alignment is what makes columns line up in a printed table."),
      code(`items = [("apple", 1.5), ("kiwi", 12.25), ("fig", 0.5)]
for name, price in items:
    print(f"{name:<8}{price:>8.2f}")`, `apple       1.50
kiwi       12.25
fig         0.50`, { filename: "table.py", note: "Each row is a pair, which a for loop unpacks into two names. Tuples are the subject of Lesson 27." }),
    ),
    part("debug", "Showing a value and its name", 2,
      p("Add an equals sign after an expression and the f-string prints the expression, an equals sign and the value. It is a quick way to inspect a variable while debugging."),
      code(`x = 7
total = x * 6
print(f"{x=}, {total=}")
print(f"{x * 2 = }")`, `x=7, total=42
x * 2 = 14`, { filename: "debug.py" }),
      under("The older ways", p("You will meet two earlier styles in older code. str.format uses braces with a method call: \"{} is {}\".format(name, age). The % style comes from the C language: \"%s is %d\" % (name, age). Both still work, and f-strings are shorter and clearer, so prefer them in new code."), code(`name, age = "Asha", 30
print("{} is {}".format(name, age))
print("%s is %d" % (name, age))`, `Asha is 30
Asha is 30`, { filename: "older.py" })),
    ),
  ],
  mistakes: [
    t("Forgetting the f", "\"{name}\" without the f prints the braces literally."),
    t("Using the same kind of quote inside the braces", "On older Pythons f\"{d[\"a\"]}\" is a syntax error. Use different quotes inside."),
    t("Printing floats without a format", "A bare float can show a long tail of digits. Use :.2f for money."),
    t("Padding text with :05d", "The d code is for whole numbers. Text takes <, > and ^."),
    t("Building a message with + and forgetting str()", "An f-string converts for you."),
  ],
  exercises: [
    ex("predict-format", "predict", "How will it look?", "What does this print?",
      `n = 1234.5678
print(f"{n:.1f} | {n:,.0f} | {n:>10.2f}")`, "1234.6 | 1,235 |    1234.57", ["Three separate specifiers for the same number.", "The width 10 pads with spaces on the left."],
      `n = 1234.5678
print(f"{n:.1f} | {n:,.0f} | {n:>10.2f}")`, ":.1f gives one decimal, :,.0f rounds to a whole number with a comma, and :>10.2f gives two decimals, right-aligned in ten characters.", { filename: "e1.py" }),
    ex("predict-expr", "predict", "An expression in braces", "What does this print?",
      `a, b = 6, 4
print(f"{a} + {b} = {a + b}, {a} / {b} = {a / b}")`, "6 + 4 = 10, 6 / 4 = 1.5", ["Braces can hold any expression."],
      `a, b = 6, 4
print(f"{a} + {b} = {a + b}, {a} / {b} = {a / b}")`, "Each pair of braces is replaced by the value of what is inside.", { filename: "e2.py" }),
    ex("fix-fstring", "fix", "Show the value, not the name", "This prints Hello, {name}! instead of the person’s name. Fix it.",
      `name = "Ravi"
print("Hello, {name}!")`, "Hello, Ravi!", ["Something is missing before the opening quote."],
      `name = "Ravi"
print(f"Hello, {name}!")`, "Without the f, Python treats the braces as ordinary characters.", { filename: "e3.py", verify: false, reason: "Starting code prints the wrong thing on purpose." }),
    ex("complete-spec", "complete", "Two decimals", "Replace the underscores with a format specifier so the program prints Price: 9.50.",
      `price = 9.5
print(f"Price: {price:___}")`, "Price: 9.50", ["A fixed number of decimals ends in f."],
      `price = 9.5
print(f"Price: {price:.2f}")`, ".2f means a fixed-point number with two decimals.", { filename: "e4.py" }),
    ex("build-receipt", "build", "A tidy receipt line", "Store item = \"tea\", qty = 3 and price = 2.5. Print the item name left-aligned in 6 characters, then the quantity, then the line total with two decimals, in this form: tea    3 x 2.50 = 7.50",
      `item = "tea"
qty = 3
price = 2.5
# one f-string`, "tea    3 x 2.50 = 7.50", ["Use :<6 for the name.", "The total is qty * price, formatted with :.2f."],
      `item = "tea"
qty = 3
price = 2.5
print(f"{item:<6} {qty} x {price:.2f} = {qty * price:.2f}")`, "The width in :<6 makes the name occupy six characters, which keeps columns lined up across several lines.", { filename: "e5.py" }),
    ex("challenge-percent", "challenge", "A score as a percentage", "A student scored 47 out of 60. Print the result as a percentage with one decimal place, in the form Score: 78.3%, working out the percentage inside the f-string.",
      `score = 47
total = 60
# one f-string`, "Score: 78.3%", ["The % format multiplies by 100 for you.", "Put score / total before the colon."],
      `score = 47
total = 60
print(f"Score: {score / total:.1%}")`, "The % specifier takes a fraction, multiplies it by 100 and adds the sign.", { filename: "e6.py" }),
  ],
  takeaways: ["f\"text {expression}\" puts values inside text. Any expression can go in the braces.", "A format specifier after a colon controls display: :.2f, :, :05d, :.1%.", "<, > and ^ align within a width, and a character before them is the fill.", "{x=} prints a name with its value, which helps when debugging.", "format() and % formatting are older equivalents. Prefer f-strings."],
  next: { id: "m05-lists-basics", connection: "You can build text. Next you meet the collection you will use most: the list." },
  references: [{ title: "Python tutorial: formatted string literals", author: "Python Software Foundation", url: "https://docs.python.org/3/tutorial/inputoutput.html#formatted-string-literals", note: "f-strings." }, { title: "Format specification mini-language", author: "Python Software Foundation", url: "https://docs.python.org/3/library/string.html#format-specification-mini-language", note: "Every format specifier." }],
});
