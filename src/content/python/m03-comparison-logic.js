// Module 3, Lesson 13: Asking yes-or-no questions: comparisons and logic.
import { lesson, p, h3, ul, t, note, warn, analogy, code, repl, table, under, part, ex } from "./_kit.js";

export default lesson({
  id: "m03-comparison-logic", n: 13, module: 3,
  title: "Asking yes-or-no questions: comparisons and logic",
  subtitle: "Comparison and logical operators, and short-circuit evaluation",
  intro: "Programs make decisions by asking questions of their values: is this bigger, is that empty, are both true? Comparison operators ask the questions, and logical operators combine the answers. Module 4 uses them to choose what to do.",
  objectives: ["Compare values with ==, !=, <, >, <= and >=", "Chain comparisons such as 1 < x < 10", "Combine conditions with and, or and not", "Explain short-circuit evaluation and use it as a guard", "Predict what and and or really return"],
  parts: [
    part("compare", "Comparison operators", 3,
      table(["Asks", "Example", "Result"], ["==", "Equal to?", "3 == 3", "True"], ["!=", "Not equal to?", "3 != 4", "True"], ["<", "Less than?", "3 < 4", "True"], [">", "Greater than?", "3 > 4", "False"], ["<=", "Less than or equal?", "4 <= 4", "True"], [">=", "Greater than or equal?", "3 >= 4", "False"]),
      p("Each one produces a bool. Text is compared letter by letter in dictionary-like order, but with a catch: all capital letters come before all lower-case ones."),
      code(`print("apple" < "banana")
print("Zebra" < "apple")
print(3 == 3.0)`, `True
True
True`, { filename: "compare.py", note: "Capital Z sorts before lower-case a, so \"Zebra\" < \"apple\" is True. 3 and 3.0 are equal in value." }),
      p("Python lets you chain comparisons, as you would write them in mathematics. 1 < x < 10 asks whether x is between 1 and 10, and x is only looked at once."),
      code(`x = 5
print(1 < x < 10)
print(1 < x < 3)`, `True
False`, { filename: "chain.py" }),
      warn("= and == are different", "One equals sign assigns, and two compare. Writing = where you meant == is a classic mistake. Python protects you in some places, but not in all."),
    ),
    part("logic", "Logical operators", 3,
      p("and, or and not combine bool values. and is true only when both sides are. or is true when either side is. not flips a value."),
      table(["Meaning", "Example", "Result"], ["and", "Both must be true", "True and False", "False"], ["or", "At least one must be true", "True or False", "True"], ["not", "Reverses it", "not True", "False"]),
      code(`age = 25
has_ticket = True
print(age >= 18 and has_ticket)
print(age < 18 or not has_ticket)`, `True
False`, { filename: "logic.py" }),
      p("A real surprise is that and and or do not always return True or False. They return one of their two operands: the one that decided the answer. This is useful for defaults."),
      code(`print("" or "default")
print("name" and "other")
print(0 or None)`, `default
other
None`, { filename: "returns.py", note: "or returns the first truthy operand, or the last one if none is. and returns the first falsy operand, or the last one if none is." }),
    ),
    part("short", "Short-circuit evaluation", 3,
      p("Python stops working out an and or an or as soon as the answer is known. In A and B, if A is false the whole thing must be false, so B is never looked at. In A or B, if A is true, B is skipped. This is short-circuit evaluation."),
      code(`def noisy():
    print("noisy ran")
    return True

print(False and noisy())
print(True or noisy())`, `False
True`, { filename: "short.py", note: "Neither call to noisy happened. (This example uses a function, which Module 6 explains. Notice only that the message never appeared.)" }),
      p("The practical use is as a guard: put the safe check first, so that the risky one only runs when it is safe."),
      code(`denominator = 0
print(denominator != 0 and 10 / denominator > 1)`, "False", { filename: "guard.py", note: "Without the guard, 10 / 0 would stop the program. Because denominator != 0 is False, the division never runs." }),
      under("Order matters", p("Because of short-circuiting, A and B and B and A can behave differently when B has a side effect or can fail. Put the cheap or safe condition first.")),
    ),
  ],
  mistakes: [
    t("Writing = in a comparison", "Use == to compare. A single = assigns."),
    t("Writing x == 1 or 2", "That means (x == 1) or 2, and the 2 is always truthy. Write x == 1 or x == 2."),
    t("Comparing text by its meaning", "Text is ordered by character codes, so capitals come first and \"10\" < \"9\"."),
    t("Assuming and and or give a bool", "They give one of their operands. Use bool() if you need True or False."),
    t("Putting the risky check first", "Guard first: denominator != 0 and 10 / denominator > 1."),
  ],
  exercises: [
    ex("predict-chain", "predict", "A chained question", "What does this print?",
      `x = 7
print(1 < x < 10)
print(x < 5 or x > 6)
print(not (x == 7))`, `True
True
False`, ["Work through each line separately."],
      `x = 7
print(1 < x < 10)
print(x < 5 or x > 6)
print(not (x == 7))`, "7 is between 1 and 10. The second line is true because x > 6. The third reverses the True from x == 7.", { filename: "e1.py" }),
    ex("predict-default", "predict", "Which operand comes back?", "What does this print?",
      `name = ""
print(name or "guest")
print("ready" and "go")`, `guest
go`, ["or returns the first truthy operand. and returns the last, if all are truthy."],
      `name = ""
print(name or "guest")
print("ready" and "go")`, "The empty text is falsy, so or moves on to \"guest\". Both operands of and are truthy, so it returns the last one.", { filename: "e2.py" }),
    ex("fix-or", "fix", "A condition that is always true", "This should print False when x is 5, but it prints True. Fix it so that it asks whether x is 1 or 2.",
      `x = 5
print(x == 1 or 2)`, "False", ["x == 1 or 2 means (x == 1) or 2, and 2 is truthy.", "Write the comparison out on both sides."],
      `x = 5
print(x == 1 or x == 2)`, "The second side must be a full comparison. Otherwise the bare 2 is true on its own, and or returns it.", { filename: "e3.py", verify: false, reason: "Starting code prints the wrong thing on purpose." }),
    ex("complete-between", "complete", "Between two numbers", "Replace the underscores so the program prints True when score is from 50 to 100 inclusive.",
      `score = 72
print(___ <= score <= ___)`, "True", ["Use the two ends of the range."],
      `score = 72
print(50 <= score <= 100)`, "The chained comparison reads like mathematics, and score is looked at once.", { filename: "e4.py" }),
    ex("build-leap", "build", "A leap year", "A year is a leap year if it is divisible by 4 and not by 100, or if it is divisible by 400. Store 2024 in year and print True or False for this rule.",
      `year = 2024
# print whether year is a leap year`, "True", ["Divisible by 4 means year % 4 == 0.", "Use parentheses to group the first part before the or."],
      `year = 2024
print((year % 4 == 0 and year % 100 != 0) or year % 400 == 0)`, "2024 is divisible by 4 and not by 100, so the first part is True. For 1900 the first part is False and 1900 % 400 is not 0, so it is not a leap year.", { filename: "e5.py" }),
    ex("challenge-guard", "challenge", "A safe division", "The variable total is 50 and count is 0. Print True if total / count is more than 10, and print False, without an error, when count is 0. Use a guard.",
      `total = 50
count = 0
# guard the division`, "False", ["Put the check that count is not zero first, joined with and."],
      `total = 50
count = 0
print(count != 0 and total / count > 10)`, "Since count != 0 is False, and short-circuits and the division never runs.", { filename: "e6.py" }),
  ],
  takeaways: ["== != < > <= >= compare values and give a bool. Comparisons can be chained.", "and, or and not combine conditions. and and or return one of their operands.", "Python stops evaluating as soon as the answer is known, which makes guards possible.", "Capital letters sort before lower case in text comparisons.", "x == 1 or 2 is a mistake. Write x == 1 or x == 2."],
  next: { id: "m03-membership-identity-bitwise", connection: "You can compare and combine. Next you meet three more families: is a value in a collection, is it the same object, and what are its bits?" },
  references: [{ title: "Expressions: comparisons and boolean operations", author: "Python Software Foundation", url: "https://docs.python.org/3/reference/expressions.html#comparisons", note: "Chaining and short-circuiting." }, { title: "Python tutorial: more on conditions", author: "Python Software Foundation", url: "https://docs.python.org/3/tutorial/datastructures.html#more-on-conditions", note: "How and and or return values." }],
});
