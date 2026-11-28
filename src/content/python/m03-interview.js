import { interview, a, code } from "./_kit.js";

export default interview({
  id: "m03-interview", module: 3,
  title: "Module 3 interview questions: Operators and Expressions",
  about: "operators and expressions",
  basic: [
    a("What is the difference between / and // in Python 3?", "basic", ["/ is true division and always returns a float. // is floor division: it divides and rounds down toward negative infinity, and returns an int when both operands are ints."], code("print(7 / 2, 7 // 2, -7 // 2)", "3.5 3 -4")),
    a("What does the % operator do?", "basic", ["It returns the remainder of a division. It is used to test for even numbers (n % 2 == 0), to wrap values round, and to split a number into units. The result takes the sign of the right-hand operand."], code("print(7 % 3, -7 % 3)", "1 2")),
    a("What is the difference between = and ==?", "basic", ["= assigns a value to a name. == compares two values and returns a bool."]),
    a("What are the logical operators?", "basic", ["and, or and not. and is true when both sides are, or when either is, and not reverses a value."]),
    a("What is operator precedence?", "basic", ["The order in which operators are applied when a line has several. For example ** binds tighter than *, which binds tighter than +, and and binds tighter than or. Parentheses override it."]),
  ],
  intermediate: [
    a("What is short-circuit evaluation?", "intermediate", ["Python stops evaluating an and or or as soon as the result is known. In A and B, B is skipped when A is false, and in A or B, B is skipped when A is true. It allows guards such as x != 0 and total / x > 1."], code("x = 0\nprint(x != 0 and 10 / x > 1)", "False")),
    a("What do and and or actually return?", "intermediate", ["One of their operands, not necessarily a bool. or returns the first truthy operand (or the last one), and and returns the first falsy operand (or the last one). That is why name or \"guest\" works as a default."], code("print(\"\" or \"guest\", \"a\" and \"b\")", "guest b")),
    a("How do chained comparisons work?", "intermediate", ["1 < x < 10 means 1 < x and x < 10, with x evaluated once. It is not (1 < x) < 10."]),
    a("When do you use is and when do you use ==?", "intermediate", ["Use == to compare values and is to compare identity. In practice, is is used for None. Using is on numbers or text can appear to work because CPython reuses some small objects, but that is an implementation detail."]),
    a("What is the difference between and and &?", "intermediate", ["and is a logical operator on truth values, with short-circuiting. & is a bitwise operator that works on the bits of integers. 6 and 3 is 3, and 6 & 3 is 2."], code("print(6 and 3, 6 & 3)", "3 2")),
    a("What does x += 1 do, and is it always the same as x = x + 1?", "intermediate", ["It adds 1 to x and stores the result. For numbers and text the two are equivalent. For a list, += extends the list in place, so other names for the same list see the change, which x = x + [..] does not do."]),
  ],
  advanced: [
    a("Why is ** right-associative, and what is 2 ** 3 ** 2?", "advanced", ["It follows mathematical convention, where a to the power of b to the power of c means a to the power of (b to the power of c). So 2 ** 3 ** 2 is 2 ** 9, which is 512."], code("print(2 ** 3 ** 2)", "512")),
    a("What does -3 ** 2 evaluate to, and why?", "advanced", ["-9. ** has higher priority than the unary minus, so it is -(3 ** 2). Write (-3) ** 2 if you mean 9."]),
    a("How would you store several yes-or-no options in a single integer?", "advanced", ["Give each option its own bit, using powers of two (1, 2, 4, 8). Combine options with |, test one with &, and clear one with & ~flag. File permissions on Unix work this way."], code("READ, WRITE = 1, 2\nperms = READ | WRITE\nprint((perms & WRITE) != 0)", "True")),
    a("Why is ~5 equal to -6?", "advanced", ["Python integers use two’s complement for negatives. Flipping every bit of x gives -x - 1, so ~5 is -6. Python’s integers are unbounded, so the bits are conceptually infinite and the identity ~x == -x - 1 always holds."]),
    a("What is the difference between an expression and a statement?", "advanced", ["An expression produces a value, such as price * 2. A statement performs an action, such as an assignment or an if. Expressions can be used wherever a value is needed, but statements cannot. Since Python 3.8 the walrus operator := lets an assignment appear inside an expression, which Module 19 covers."]),
  ],
  takeaways: ["/ gives a float, // rounds down, and % gives the remainder with the right operand’s sign.", "and and or short-circuit and return operands. Use guards for risky operations.", "Use is for None and == for values.", "Bitwise operators pack flags into integers.", "Know the shape of precedence, and add parentheses when in doubt."],
  references: [{ title: "Expressions", author: "Python Software Foundation", url: "https://docs.python.org/3/reference/expressions.html", note: "Operators, precedence and evaluation order." }],
});
