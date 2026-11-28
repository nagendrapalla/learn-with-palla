// Module 3, Lesson 15: Which part is worked out first.
import { lesson, p, h3, ul, t, note, warn, analogy, code, repl, table, under, part, ex } from "./_kit.js";

export default lesson({
  id: "m03-precedence-expressions", n: 15, module: 3,
  title: "Which part is worked out first",
  subtitle: "Operator precedence and associativity, expressions and statements",
  intro: "When a line holds several operators, Python needs a rule for which to do first. Precedence says which operator wins, and associativity says what happens between two of the same rank. Knowing both, and using parentheses when in doubt, prevents a whole class of wrong answers.",
  objectives: ["Predict the result of a line with mixed operators", "Use the precedence table, and parentheses to override it", "Explain left-to-right and right-to-left associativity, and name the exceptions", "Tell an expression from a statement", "Write expressions that other people can read at a glance"],
  parts: [
    part("expressions", "Expressions and statements", 2,
      p("An expression is anything that produces a value: 3, price * 2, name.upper(), x > 5. A statement is an instruction that does something: an assignment, a print call, an if. Every expression can sit inside a statement, but a statement is not a value."),
      code(`total = (3 + 4) * 2
print(total)`, "14", { filename: "expression.py", note: "(3 + 4) * 2 is an expression, and the whole line is an assignment statement that stores its value." }),
      p("This matters most when you read a long line: break it into the expressions it contains, and work from the inside out."),
    ),
    part("precedence", "Precedence", 4,
      p("Precedence is the order of priority. As in school arithmetic, multiplication happens before addition. Python’s full order, from first to last, is:"),
      table(["Operators"], ["1 (first)", "Parentheses ( )"], ["2", "Power **"], ["3", "Unary +x, -x, ~x"], ["4", "* / // %"], ["5", "+ -"], ["6", "<< >>"], ["7", "&"], ["8", "^"], ["9", "|"], ["10", "Comparisons, in, not in, is, is not"], ["11", "not"], ["12", "and"], ["13 (last)", "or"]),
      code(`print(2 + 3 * 4)
print((2 + 3) * 4)
print(2 + 3 * 4 ** 2)
print(-3 ** 2)`, `14
20
50
-9`, { filename: "precedence.py", note: "** is done before the minus sign, so -3 ** 2 means -(3 ** 2). Parentheses always win: (-3) ** 2 is 9." }),
      p("You do not need to memorise the table. Remember the main shape: arithmetic, then comparisons, then not, and, or. When a line mixes more than two families, add parentheses. They cost nothing and say what you mean."),
      code(`age = 20
member = False
print(age > 18 and not member or age > 60)
print((age > 18 and not member) or age > 60)`, `True
True`, { filename: "logic.py", note: "Both lines mean the same thing. The second tells the reader so." }),
    ),
    part("assoc", "Associativity", 3,
      p("When two operators of the same rank sit side by side, associativity decides the order. Most operators work from left to right."),
      code(`print(10 - 4 - 3)
print(100 / 10 / 5)`, `3
2.0`, { filename: "left.py", note: "10 - 4 - 3 is (10 - 4) - 3. If it went the other way it would be 9." }),
      p("The exception is ** , which works from right to left, as in mathematics. Assignment also works from right to left, which is why a = b = 0 gives both names the value 0."),
      code(`print(2 ** 3 ** 2)
print((2 ** 3) ** 2)`, `512
64`, { filename: "right.py", note: "2 ** 3 ** 2 is 2 ** (3 ** 2), which is 2 ** 9." }),
      under("Comparisons chain, rather than nest", p("In 1 < x < 10 the comparisons do not form (1 < x) < 10. Python treats the line as 1 < x and x < 10, with x looked at once. That is a special rule for comparisons, and it is why chained comparisons read the way they do in mathematics.")),
    ),
  ],
  mistakes: [
    t("Relying on memory of the table", "Add parentheses. A reader should not have to remember the table either."),
    t("Writing -x ** 2 and expecting x squared and negated the other way", "** wins over the minus, so -3 ** 2 is -9."),
    t("Forgetting that and binds tighter than or", "a or b and c is a or (b and c)."),
    t("Writing a long line when two short ones would do", "Name an intermediate result. It documents the step."),
  ],
  exercises: [
    ex("predict-mixed", "predict", "Work it out in order", "What does this print?",
      `print(2 + 3 * 4 ** 2)
print((2 + 3) * 4 ** 2)
print(-2 ** 2)`, `50
80
-4`, ["** first, then *, then +.", "Parentheses force the addition first."],
      `print(2 + 3 * 4 ** 2)
print((2 + 3) * 4 ** 2)
print(-2 ** 2)`, "4 ** 2 is 16. Then 3 * 16 is 48 and 2 + 48 is 50. With parentheses, 5 * 16 is 80. The last is -(2 ** 2).", { filename: "e1.py" }),
    ex("predict-assoc", "predict", "Left or right?", "What does this print?",
      `print(20 - 5 - 3)
print(2 ** 2 ** 3)`, `12
256`, ["Subtraction goes left to right and ** goes right to left."],
      `print(20 - 5 - 3)
print(2 ** 2 ** 3)`, "20 - 5 - 3 is (20 - 5) - 3. 2 ** 2 ** 3 is 2 ** (2 ** 3), which is 2 ** 8.", { filename: "e2.py" }),
    ex("fix-average", "fix", "The average of two numbers", "This is meant to print the average of 10 and 20, which is 15.0, but it prints 20.0. Fix it with parentheses.",
      `a = 10
b = 20
print(a + b / 2)`, "15.0", ["Division happens before addition."],
      `a = 10
b = 20
print((a + b) / 2)`, "Without parentheses, b / 2 is worked out first and added to a. The parentheses make the sum happen first.", { filename: "e3.py", verify: false, reason: "Starting code prints the wrong thing on purpose." }),
    ex("complete-parens", "complete", "Add the brackets", "Place one pair of parentheses so that the line prints 24 instead of 14.",
      `print(2 + 3 * 4 + 2 * 2)`, "24", ["Which part could be grouped to be added before it is multiplied?"],
      `print((2 + 3) * 4 + 2 * 2)`, "(2 + 3) * 4 is 20, and adding 4 gives 24. Other groupings can also reach 24, and a correct answer is any that does.", { filename: "e4.py" }),
    ex("build-temp", "build", "Celsius to Fahrenheit", "Store 37 in celsius. Print the temperature in Fahrenheit, using the formula celsius × 9 / 5 + 32, rounded to one decimal place. It should print 98.6.",
      `celsius = 37
# fahrenheit = celsius * 9 / 5 + 32`, "98.6", ["Multiplication and division go left to right, then addition.", "Wrap the result in round(…, 1)."],
      `celsius = 37
print(round(celsius * 9 / 5 + 32, 1))`, "The formula needs no parentheses, because * and / come before +. Rounding keeps the display tidy.", { filename: "e5.py" }),
    ex("challenge-access", "challenge", "Who may enter?", "A person may enter if they are an adult with a ticket, or if they are staff. Store age = 15, has_ticket = True and is_staff = True, and print the answer in a single line using and and or, with parentheses so that the meaning is clear. It should print True.",
      `age = 15
has_ticket = True
is_staff = True
# adult with ticket, or staff`, "True", ["The first part is age >= 18 and has_ticket.", "Join it to is_staff with or."],
      `age = 15
has_ticket = True
is_staff = True
print((age >= 18 and has_ticket) or is_staff)`, "The first group is False for age 15, but is_staff is True, so or returns True.", { filename: "e6.py" }),
  ],
  takeaways: ["An expression produces a value. A statement does something, and may contain expressions.", "Precedence, from first: parentheses, **, unary signs, * / // %, + -, shifts, &, ^, |, comparisons, not, and, or.", "Most operators work left to right. ** and assignment work right to left.", "-3 ** 2 is -9. Use parentheses whenever a reader might hesitate.", "Chained comparisons mean “and”, with the middle value looked at once."],
  next: { id: "m03-review", connection: "That is the last lesson of the module. Next you review it, take the quiz, see the ideas in a real system, and build a small program." },
  references: [{ title: "Expressions: operator precedence", author: "Python Software Foundation", url: "https://docs.python.org/3/reference/expressions.html#operator-precedence", note: "The full precedence table." }, { title: "PEP 8: whitespace in expressions and statements", author: "Guido van Rossum, Barry Warsaw and Alyssa Coghlan", url: "https://peps.python.org/pep-0008/#whitespace-in-expressions-and-statements", note: "How to lay out operators so that precedence shows." }],
});
