// Module 4, Lesson 16: Choosing what to do: if, elif and else.
import { lesson, p, h3, ul, t, note, warn, analogy, code, repl, table, under, part, ex } from "./_kit.js";

export default lesson({
  id: "m04-if-elif-else", n: 16, module: 4,
  title: "Choosing what to do: if, elif and else",
  subtitle: "Decision making, if, if-else, if-elif-else, nested conditions and conditional expressions",
  intro: "Until now every program ran its lines in order. A program that decides has to be able to skip some of them. The if statement lets your code choose, based on a condition, and it is the tool you will use more than any other.",
  objectives: ["Write an if statement with the right colon and indentation", "Choose between two paths with if and else, and between many with elif", "Predict which branch runs, knowing that the first true one wins", "Nest conditions, and say when it is better to combine them", "Use a conditional expression for a short either-or value"],
  parts: [
    part("if", "if and else", 3,
      p("An if statement tests a condition, any expression that is true or false, and runs its block only when the condition is true. The line ends with a colon, and the block under it is indented, exactly as Lesson 5 showed."),
      code(`temperature = 31

if temperature > 30:
    print("It is hot")
print("Done")`, `It is hot
Done`, { filename: "if.py", note: "The last line is not indented, so it is outside the if and always runs." }),
      p("Add an else block for the other case. Exactly one of the two blocks runs."),
      code(`age = 16

if age >= 18:
    print("Adult")
else:
    print("Minor")`, "Minor", { filename: "ifelse.py" }),
      p("The condition does not have to be a comparison. Any value can be used, and Lesson 9 told you which values count as false: zero, empty text, None and empty collections."),
      code(`name = ""

if name:
    print("Hello,", name)
else:
    print("No name given")`, "No name given", { filename: "truthy.py" }),
    ),
    part("elif", "Many choices with elif", 3,
      p("For more than two paths, put elif (short for else if) between if and else. Python tests the conditions from the top, runs the block of the first one that is true, and skips all the rest."),
      code(`score = 72

if score >= 90:
    grade = "A"
elif score >= 80:
    grade = "B"
elif score >= 70:
    grade = "C"
else:
    grade = "F"

print(grade)`, "C", { filename: "grades.py", note: "72 fails the first two tests and passes the third. The else is optional, and runs only when nothing above matched." }),
      warn("Order matters", "Because the first true condition wins, a broad test placed too early hides the narrower ones below it. If score >= 70 came first here, a score of 95 would be a C. Put the most specific tests first."),
    ),
    part("nested", "Nested conditions", 2,
      p("A block can contain another if, which is called nesting. Each level is indented one step further."),
      code(`age = 20
has_ticket = True

if age >= 18:
    if has_ticket:
        print("Welcome")
    else:
        print("Buy a ticket")
else:
    print("Too young")`, "Welcome", { filename: "nested.py" }),
      p("Deep nesting is hard to read. When two tests lead to one block, join them with and instead: if age >= 18 and has_ticket:. Use nesting when the inner decision only makes sense inside the outer one, or when the branches differ."),
    ),
    part("ternary", "A conditional expression", 2,
      p("For a short either-or value, Python has a one-line form: value_if_true if condition else value_if_false. It is an expression, so it can be assigned or printed directly."),
      code(`n = 7
parity = "even" if n % 2 == 0 else "odd"
print(parity)`, "odd", { filename: "ternary.py" }),
      p("Use it when it reads like a sentence. If it needs a second condition or does not fit comfortably on a line, use a normal if."),
      under("Why Python has no braces to forget", p("In languages that group statements with braces, the braces can be left out around a single statement after an if, and then a second statement that only looks as if it were part of the block is not. Python groups by indentation alone, so what you see is what runs. Lesson 5 explained the rule, and this module’s review has a famous example of what happens without it.")),
    ),
  ],
  mistakes: [
    t("Forgetting the colon", "A SyntaxError points at the line. Every if, elif and else ends with a colon."),
    t("Forgetting to indent the block", "An IndentationError. The line after the colon must be indented."),
    t("Using = instead of ==", "if x = 5: is a syntax error. Compare with ==."),
    t("Putting a broad condition first in an elif chain", "The first true one wins, so put the narrow ones first."),
    t("Writing elif after else", "else must be last, and there can be only one."),
  ],
  exercises: [
    ex("predict-chain", "predict", "Which branch runs?", "What does this print?",
      `n = 15

if n % 3 == 0:
    print("three")
elif n % 5 == 0:
    print("five")
else:
    print("neither")`, "three", ["Both of the first two conditions are true. Only one block runs."],
      `n = 15

if n % 3 == 0:
    print("three")
elif n % 5 == 0:
    print("five")
else:
    print("neither")`, "15 is divisible by 3, so the first block runs, and the elif is never tested.", { filename: "e1.py" }),
    ex("predict-two-ifs", "predict", "Two ifs, not an elif", "What does this print?",
      `x = 10

if x > 5:
    print("big")
if x > 8:
    print("huge")`, `big
huge`, ["These are two separate statements, not a chain."],
      `x = 10

if x > 5:
    print("big")
if x > 8:
    print("huge")`, "Each if is tested on its own. With elif for the second, only big would print.", { filename: "e2.py" }),
    ex("fix-colon", "fix", "A missing colon", "This stops with a SyntaxError. Fix it so that it prints Open.",
      `hour = 10
if hour >= 9
    print("Open")`, "Open", ["Read the error message: it points at the end of the if line."],
      `hour = 10
if hour >= 9:
    print("Open")`, "The line that starts a block ends with a colon.", { filename: "e3.py", verify: false, reason: "Starting code fails on purpose." }),
    ex("complete-else", "complete", "Both sides", "Replace the underscores so that the program prints Minor for age 12.",
      `age = 12
if age >= 18:
    print("Adult")
___:
    print("Minor")`, "Minor", ["The block that runs when the condition is false needs one word."],
      `age = 12
if age >= 18:
    print("Adult")
else:
    print("Minor")`, "else has no condition. It runs when the if was not true.", { filename: "e4.py" }),
    ex("build-ticket", "build", "Ticket price", "A ticket costs 5 for children under 13, 8 for teenagers from 13 to 17, and 12 for everyone else. Store age = 15 and print the price.",
      `age = 15
# if, elif, else`, "8", ["Test the youngest group first.", "You do not need and: the elif only runs when the first test failed."],
      `age = 15

if age < 13:
    price = 5
elif age < 18:
    price = 8
else:
    price = 12

print(price)`, "Because the chain stops at the first true test, the elif does not need to repeat age >= 13.", { filename: "e5.py" }),
    ex("challenge-ternary", "challenge", "Say it in one line", "Print the larger of two numbers a = 4 and b = 9 using a single conditional expression, without calling max.",
      `a = 4
b = 9
# one conditional expression`, "9", ["The shape is: value if condition else other_value."],
      `a = 4
b = 9
print(a if a > b else b)`, "The condition a > b picks a when it is true, and b otherwise.", { filename: "e6.py" }),
  ],
  takeaways: ["if tests a condition and runs its indented block when it is true. The line ends with a colon.", "else covers the other case, and elif adds more tests between them. The first true condition wins.", "Any value can be a condition. Zero, empty text and None are false.", "Prefer and to deep nesting when two tests lead to one block.", "value if condition else other is a one-line conditional expression."],
  next: { id: "m04-match-case", connection: "if chains work for any condition. Next you meet a tidier tool for the common case of comparing one value against many possibilities." },
  references: [{ title: "Python tutorial: if statements", author: "Python Software Foundation", url: "https://docs.python.org/3/tutorial/controlflow.html#if-statements", note: "if, elif and else." }, { title: "Compound statements: the if statement", author: "Python Software Foundation", url: "https://docs.python.org/3/reference/compound_stmts.html#the-if-statement", note: "The formal rules." }],
});
