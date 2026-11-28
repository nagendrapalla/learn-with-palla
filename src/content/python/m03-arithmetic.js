// Module 3, Lesson 12: Doing arithmetic, and updating a value in place.
import { lesson, p, h3, ul, t, note, warn, analogy, code, repl, table, under, part, ex } from "./_kit.js";

export default lesson({
  id: "m03-arithmetic", n: 12, module: 3,
  title: "Doing arithmetic, and updating a value in place",
  subtitle: "Operators, arithmetic operators, assignment and compound assignment",
  intro: "An operator is a symbol that makes Python do something with values: add them, compare them, test them. This lesson covers the first family, arithmetic, and the shorthand for updating a variable with its own value.",
  objectives: ["Say what an operator and an operand are", "Use the seven arithmetic operators, including // and %", "Predict the result of floor division and remainder with negative numbers", "Update a variable with +=, -=, *= and the others", "Use divmod to get a quotient and remainder together"],
  parts: [
    part("operators", "Operators and operands", 1,
      p("In 3 + 4, the plus sign is the operator and the numbers are the operands. Most operators take two operands and are called binary. A few take one, such as the minus in -5, and are called unary. Python’s operators come in families, and this module covers each."),
    ),
    part("arithmetic", "Arithmetic operators", 4,
      table(["What it does", "Example", "Result"],
        ["+", "Add", "7 + 2", "9"], ["-", "Subtract", "7 - 2", "5"], ["*", "Multiply", "7 * 2", "14"], ["/", "Divide, always giving a float", "7 / 2", "3.5"], ["//", "Floor divide: divide and round down", "7 // 2", "3"], ["%", "Remainder (modulo)", "7 % 2", "1"], ["**", "Power", "7 ** 2", "49"]),
      code(`print(7 + 2, 7 - 2, 7 * 2)
print(7 / 2, 7 // 2, 7 % 2, 7 ** 2)`, `9 5 14
3.5 3 1 49`, { filename: "arithmetic.py" }),
      p("The two that need practice are // and %. Floor division rounds down toward negative infinity, not toward zero, so a negative result goes one lower than you might expect. The remainder always takes the sign of the right-hand number."),
      code(`print(-7 // 2)
print(-7 % 3)
print(divmod(7, 2))`, `-4
2
(3, 1)`, { filename: "floor.py", note: "-7 divided by 2 is -3.5, and rounding down gives -4. divmod returns the quotient and the remainder as a pair, so (3, 1) means 3 remainder 1." }),
      p("The remainder operator has everyday uses: testing whether a number is even (n % 2 == 0), wrapping a counter round (such as hour % 12), and picking out the last digit of a number (n % 10). Dividing by zero is an error: 5 / 0, 5 // 0 and 5 % 0 all raise a ZeroDivisionError."),
    ),
    part("assignment", "Assignment and compound assignment", 3,
      p("You already use = to assign. Updating a variable with its own value is so common that Python has a shorthand for each arithmetic operator: write the operator and then the equals sign."),
      table(["Same as", "Example"], ["+=", "x = x + 3", "x += 3"], ["-=", "x = x - 3", "x -= 3"], ["*=", "x = x * 3", "x *= 3"], ["/=", "x = x / 3", "x /= 3"], ["//=", "x = x // 3", "x //= 3"], ["%=", "x = x % 3", "x %= 3"], ["**=", "x = x ** 3", "x **= 3"]),
      code(`total = 10
total += 5
total *= 2
total -= 1
print(total)

message = "Hello"
message += ", world"
print(message)`, `29
Hello, world`, { filename: "compound.py", note: "+= also works on text, where it joins." }),
      under("Compound assignment on a list changes it in place", p("For immutable values such as numbers and text, x += 1 makes a new object and moves the name. For a list, += extends the same list in place, so every name that points at it sees the change. This follows from Lesson 11, and it is a real source of bugs."), code(`a = [1]
b = a
a += [2]
print(b)
a = a + [3]
print(a, b)`, `[1, 2]
[1, 2, 3] [1, 2]`, { filename: "inplace.py", note: "a += [2] changed the one list that a and b share. a = a + [3] built a new list, so only a moved." })),
    ),
  ],
  mistakes: [
    t("Expecting / to give a whole number", "It always gives a float. Use // for a whole-number result."),
    t("Forgetting that // rounds down", "-7 // 2 is -4, not -3."),
    t("Using ^ for power", "^ is a different operator, bitwise exclusive or. Power is **."),
    t("Dividing by zero", "It stops the program with a ZeroDivisionError."),
    t("Writing =+ instead of +=", "x =+ 3 means x = +3. The operator comes first."),
  ],
  exercises: [
    ex("predict-floor", "predict", "Round down, not toward zero", "What does this print?",
      `print(7 // 2, -7 // 2)
print(7 % 3, -7 % 3)`, `3 -4
1 2`, ["Floor division goes toward negative infinity.", "The remainder takes the sign of the right-hand number."],
      `print(7 // 2, -7 // 2)
print(7 % 3, -7 % 3)`, "-3.5 rounds down to -4. For the remainder, -7 = (-3) × 3 + 2, so -7 % 3 is 2.", { filename: "e1.py" }),
    ex("predict-compound", "predict", "Several updates", "What does this print?",
      `n = 6
n += 2
n //= 3
n **= 2
print(n)`, "4", ["Follow n after each line: 6, 8, then 2, then …"],
      `n = 6
n += 2
n //= 3
n **= 2
print(n)`, "n is 6, then 8, then 8 // 3 = 2, then 2 ** 2 = 4.", { filename: "e2.py" }),
    ex("fix-power", "fix", "The wrong power", "This should print 8, which is 2 to the power of 3, but it prints 1. Fix it.",
      `print(2 ^ 3)`, "8", ["^ is not the power operator in Python."],
      `print(2 ** 3)`, "^ is bitwise exclusive or, which gives 1 for 2 and 3. Power is **.", { filename: "e3.py", verify: false, reason: "Starting code prints the wrong thing on purpose." }),
    ex("complete-compound", "complete", "Shorthand", "Replace the underscores with one operator so the program prints 15.",
      `count = 12
count ___ 3
print(count)`, "15", ["The line should add 3 to count."],
      `count = 12
count += 3
print(count)`, "count += 3 is shorthand for count = count + 3.", { filename: "e4.py" }),
    ex("build-time", "build", "Minutes and seconds", "Store 135 in a variable called seconds. Print the whole minutes and then the remaining seconds, on two lines, using // and %. It should print 2 and then 15.",
      `seconds = 135
# minutes, then the remaining seconds`, `2
15`, ["// 60 gives whole minutes.", "% 60 gives what is left over."],
      `seconds = 135
print(seconds // 60)
print(seconds % 60)`, "// and % are the pair for splitting a number into whole units and what remains. divmod(seconds, 60) would give both at once.", { filename: "e5.py" }),
    ex("challenge-digits", "challenge", "Split off the last digit", "The variable n holds 4821. Print its last digit, then print the number without its last digit, on separate lines. It should print 1 and then 482.",
      `n = 4821
# last digit, then the rest`, `1
482`, ["The remainder after dividing by 10 is the last digit.", "Floor division by 10 removes it."],
      `n = 4821
print(n % 10)
print(n // 10)`, "In base ten, dividing by 10 shifts every digit one place: // drops the last one, and % keeps only that one.", { filename: "e6.py" }),
  ],
  takeaways: ["An operator acts on operands. + - * / // % ** are the arithmetic operators.", "/ always gives a float. // rounds down toward negative infinity, and % takes the sign of the right operand.", "divmod gives the quotient and remainder together.", "x += 1 and its relatives update a variable using its own value.", "On a list, += changes the list in place."],
  next: { id: "m03-comparison-logic", connection: "You can calculate. Next you learn to ask questions about values and combine the answers." },
  references: [{ title: "Python tutorial: using Python as a calculator", author: "Python Software Foundation", url: "https://docs.python.org/3/tutorial/introduction.html#numbers", note: "The arithmetic operators." }, { title: "Expressions: binary arithmetic operations", author: "Python Software Foundation", url: "https://docs.python.org/3/reference/expressions.html#binary-arithmetic-operations", note: "Exact rules for //, % and **." }],
});
