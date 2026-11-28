// Module 2, Lesson 7: A variable is a name for a value.
import { lesson, p, h3, ul, ol, t, note, warn, analogy, code, repl, table, under, part, ex } from "./_kit.js";

export default lesson({
  id: "m02-variables", n: 7, module: 2,
  title: "A variable is a name for a value",
  subtitle: "Variables, assignment, dynamic typing, naming and constants",
  intro: "Almost every program remembers things: a name, a total, a score. A variable is how Python remembers a value so that you can use it later. This lesson shows how to create one, change it, name it well and mark a value as a constant.",
  objectives: ["Create a variable with assignment and read it back", "Explain that a name is a label, and that the same name can later label a different value", "Name variables clearly, following Python’s rules and conventions", "Assign several names at once, and swap two values", "Use a constant by convention, and say why Python cannot enforce one"],
  parts: [
    part("assignment", "Assignment", 3,
      p("A variable is created the moment you give it a value with the assignment operator, a single equals sign. The name goes on the left, and the value on the right. There is no separate declaration step as in some languages."),
      code(`price = 20
quantity = 3
total = price * quantity
print(total)`, "60", { filename: "assign.py", note: "Python works out the right-hand side first, and then attaches the name on the left to the result." }),
      p("A variable has to exist before you use it. Reading a name that has never been assigned stops the program with a NameError."),
      repl(`>>> print(missing)
NameError: name 'missing' is not defined`, { verify: false, reason: "Shows an error message." }),
      analogy("Think of a name as a sticky label on a box. Assigning puts the label on a box that already holds a value. The analogy breaks because in Python the value is not copied into a box: the label simply points at it, and two labels can point at the same value."),
    ),
    part("dynamic", "Dynamic typing", 2,
      p("You never say what kind of value a name will hold. Python knows the kind from the value itself, and the same name can later label a value of a different kind. This is called dynamic typing."),
      code(`item = 5
print(item)
item = "five"
print(item)`, `5
five`, { filename: "dynamic.py" }),
      p("It is flexible, and it is also a way to make mistakes: a name can quietly change into something you did not expect. Use names that say what they hold, and avoid reusing one name for unrelated things."),
    ),
    part("naming", "Naming", 2,
      p("Lesson 5 gave the rules: letters, digits and underscores, no leading digit, no keywords, case-sensitive. Conventions go further. PEP 8 asks for lowercase words joined with underscores, which is called snake_case."),
      table(["Instead of", "Why"],
        ["customer_name", "x", "A name should say what the value is"],
        ["total_price", "totalPrice", "Python style uses underscores, not camelCase"],
        ["user_name", "UserName", "Capitals are for classes"],
        ["count", "l", "A lone l looks like the digit 1"]),
      p("Two short rules give most of the benefit: write names that someone else could understand without reading the code around them, and keep them as short as that allows."),
    ),
    part("several", "Several at once", 2,
      p("Python lets you assign several names in one line, which is handy for related values, and for swapping two values without a spare name."),
      code(`width, height = 4, 3
print(width, height)

a = b = 0
print(a, b)

first, second = 1, 2
first, second = second, first
print(first, second)`, `4 3
0 0
2 1`, { filename: "several.py", note: "The right side is worked out completely before any name is changed, which is why the swap works." }),
      p("A name can also change using its own value, and a shorthand exists for that. Module 3 covers it in full."),
      code(`score = 10
score = score + 5
print(score)`, "15", { filename: "update.py" }),
    ),
    part("constants", "Constants", 2,
      p("A constant is a value that should never change while the program runs, such as a tax rate or a maximum size. Python has no way to lock a name. Instead there is a convention: write the name in capital letters with underscores, and then everyone knows not to reassign it."),
      code(`TAX_RATE = 0.2
price = 50
print(price * TAX_RATE)`, "10.0", { filename: "constant.py" }),
      warn("Python will not stop you", "TAX_RATE = 0.3 on a later line is perfectly legal. The capitals are a message to people, not a lock. Tools such as type checkers can warn about it, and Module 19 shows how."),
      under("Names point at objects", p("Behind the scenes, Python keeps a table of names, and each name points at an object in memory. Assignment never copies the value: it makes the name point at the object on the right. Lesson 11 returns to this with id() and the idea of two names for one object.")),
    ),
  ],
  mistakes: [
    t("Using a name before assigning it", "A NameError names the missing name. Check for a typo or an assignment that happens later in the file."),
    t("Confusing = with ==", "A single equals sign assigns. Two equals signs compare, and you will use them in Module 3."),
    t("Reusing one name for unrelated things", "total meaning a price in one place and a count in another makes bugs hard to find."),
    t("Misspelling a name", "Names are case-sensitive, so score and Score are different names."),
  ],
  exercises: [
    ex("predict-swap", "predict", "Swap and print", "What does this print?",
      `x, y = 1, 2
x, y = y, x
print(x, y)`, "2 1", ["Python works out the whole right side first, then assigns."],
      `x, y = 1, 2
x, y = y, x
print(x, y)`, "The right side becomes the pair (2, 1) before any name changes, so x gets 2 and y gets 1.", { filename: "e1.py" }),
    ex("predict-update", "predict", "Update a variable", "What does this print?",
      `count = 5
count = count + 2
count = count * 2
print(count)`, "14", ["Follow the value after each line: 5, then 7, then …"],
      `count = 5
count = count + 2
count = count * 2
print(count)`, "count is 5, then 7, then 14. Each line uses the current value to make the next one.", { filename: "e2.py" }),
    ex("fix-name", "fix", "A name that is not there", "This program fails with a NameError. Fix it so that it prints 12.",
      `price = 4
print(price * qty)
qty = 3`, "12", ["A name has to exist before a line reads it.", "Which line should come first?"],
      `price = 4
qty = 3
print(price * qty)`, "Python runs lines in order. qty did not exist yet when the print ran, so the assignment has to come first.", { filename: "e3.py", verify: false, reason: "Starting code fails on purpose." }),
    ex("complete-swap", "complete", "Swap without a spare", "Replace the underscores so that the two names swap their values. It should print 8 5.",
      `a, b = 5, 8
a, b = ___, ___
print(a, b)`, "8 5", ["Put each name on the right where the other value should come from."],
      `a, b = 5, 8
a, b = b, a
print(a, b)`, "The right side is (b, a), which is (8, 5), and it is assigned to a and b in one step.", { filename: "e4.py" }),
    ex("build-bill", "build", "A small bill", "Write a program with three variables: price (25), quantity (4) and TAX_RATE (0.1), and print the total including tax: price × quantity, plus that amount times TAX_RATE. It should print 110.0.",
      `# price, quantity, TAX_RATE, then print the total`, "110.0", ["Work out the subtotal first and keep it in a variable.", "Total = subtotal + subtotal * TAX_RATE."],
      `price = 25
quantity = 4
TAX_RATE = 0.1

subtotal = price * quantity
total = subtotal + subtotal * TAX_RATE
print(total)`, "A decimal rate makes the result a decimal, so 110.0 is printed. Capital letters mark TAX_RATE as a constant.", { filename: "e5.py" }),
    ex("challenge-chain", "challenge", "Chained assignment", "Make three names hold the same value in one line, and then change only one of them. Print the three names. Start with all three at 0 and then set the second to 9. It should print 0 9 0.",
      `# one line to create x, y and z`, "0 9 0", ["a = b = 0 gives both names the value 0.", "Assigning to one name later does not change the others."],
      `x = y = z = 0
y = 9
print(x, y, z)`, "All three names first point at 0. Changing y makes only y point at 9, and x and z are unaffected.", { filename: "e6.py" }),
  ],
  takeaways: ["A variable is a name that points at a value, created by assignment with =.", "A name can later point at a value of a different kind, which is dynamic typing.", "Name things clearly, in lowercase_with_underscores.", "Several names can be assigned in one line, and two values can be swapped without a spare name.", "Constants are written in CAPITALS by convention. Python does not enforce them."],
  next: { id: "m02-numbers", connection: "You can name a value. Next you meet the first kinds of value: whole numbers, decimals and complex numbers." },
  references: [{ title: "The Python tutorial: an informal introduction", author: "Python Software Foundation", url: "https://docs.python.org/3/tutorial/introduction.html", note: "Numbers, text and variables." }, { title: "PEP 8: Naming Conventions", author: "Guido van Rossum, Barry Warsaw and Alyssa Coghlan", url: "https://peps.python.org/pep-0008/#naming-conventions", note: "How to name variables and constants." }],
});
