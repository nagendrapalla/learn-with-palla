// Module 3, Lesson 14: Is it in there? Is it the same? Bit by bit.
import { lesson, p, h3, ul, t, note, warn, analogy, code, repl, table, under, part, ex } from "./_kit.js";

export default lesson({
  id: "m03-membership-identity-bitwise", n: 14, module: 3,
  title: "Is it in there? Is it the same? Bit by bit",
  subtitle: "Membership, identity and bitwise operators",
  intro: "Three smaller families of operators finish the set. Membership operators ask whether something is inside something else. Identity operators ask whether two names are one object. Bitwise operators work on the individual binary digits of whole numbers. Each is simple, and each has a job it does better than anything else.",
  objectives: ["Test membership with in and not in", "Use is and is not for identity, and say when to prefer == instead", "Read and write the bitwise operators & | ^ ~ << >>", "Use bit flags to store several yes-or-no choices in one number", "Show a number in binary with bin()"],
  parts: [
    part("membership", "Membership: in and not in", 2,
      p("in asks whether a value is inside a collection. For text, it asks whether a piece of text is a substring. For lists and the other collections of Module 5, it asks whether a value is one of the items."),
      code(`print("py" in "python")
print("x" not in "python")
print(3 in [1, 2, 3])
print("Py" in "python")`, `True
True
True
False`, { filename: "membership.py", note: "Text membership is case-sensitive, so \"Py\" is not found in \"python\"." }),
      p("not in is simply the reverse, and reads naturally. It is one of the most common checks in real programs: is this word in the sentence, is this id on the list."),
    ),
    part("identity", "Identity: is and is not", 2,
      p("Lesson 11 introduced is, which asks whether two names point at the very same object. is not is its reverse. Its one everyday use is to compare with None, because there is only one None."),
      code(`value = None
print(value is None)
print(value is not None)`, `True
False`, { filename: "identity.py" }),
      warn("is is not a stronger ==", "Do not use is to compare numbers or text. It may seem to work for small values, because CPython reuses them, and then fail for larger ones. Use == for values, and is only for None."),
    ),
    part("bitwise", "Bitwise operators", 5,
      p("Inside the computer, every whole number is a row of bits, each a 0 or a 1. Bitwise operators work on those bits, one position at a time. bin() shows a number in binary, with a 0b in front."),
      table(["What it does", "Example", "Result"],
        ["&", "AND: 1 where both bits are 1", "5 & 3", "1"], ["|", "OR: 1 where either bit is 1", "5 | 3", "7"], ["^", "XOR: 1 where the bits differ", "5 ^ 3", "6"], ["~", "NOT: flips every bit", "~5", "-6"], ["<<", "Shift left: add zeros on the right", "5 << 1", "10"], [">>", "Shift right: drop bits on the right", "5 >> 1", "2"]),
      code(`print(bin(5), bin(3))
print(bin(5 & 3), 5 & 3)
print(5 | 3, 5 ^ 3)
print(5 << 1, 5 >> 1)`, `0b101 0b11
0b1 1
7 6
10 2`, { filename: "bits.py", note: "5 is 101 and 3 is 011. Where both are 1 (only the last place), & gives 001. | gives 111, and ^ gives 110." }),
      p("Shifting left by one doubles a whole number, and shifting right halves it, dropping the remainder. ~5 is -6 because Python uses a system called two’s complement for negative numbers: ~x is always -x - 1."),
      h3("Flags: many yes-or-no choices in one number"),
      p("The classic use is a set of flags. Give each option its own bit, combine the chosen options with |, and test one with &. File permissions work this way, and so do the options of many libraries."),
      code(`READ = 1
WRITE = 2
EXECUTE = 4

permissions = READ | WRITE
print(permissions)
print(permissions & WRITE != 0)
print(permissions & EXECUTE != 0)`, `3
True
False`, { filename: "flags.py", note: "Each flag is a different power of two, so each has its own bit. permissions & WRITE is non-zero only if the WRITE bit is set." }),
    ),
  ],
  mistakes: [
    t("Using and, or where you meant &, |", "and and or work on whole truth values. & and | work on the bits of numbers. They give different answers."),
    t("Using is for numbers or text", "Use ==. is is for None."),
    t("Expecting in to search for meaning", "Text membership is an exact, case-sensitive substring test."),
    t("Forgetting the parentheses with &", "& has lower priority than comparisons, so write (flags & WRITE) != 0 if in doubt. Lesson 15 explains why."),
  ],
  exercises: [
    ex("predict-in", "predict", "Is it in there?", "What does this print?",
      `print("ho" in "python")
print("pyt" in "python")
print(2 not in [1, 3, 5])`, `True
True
True`, ["A substring must appear exactly, in order."],
      `print("ho" in "python")
print("pyt" in "python")
print(2 not in [1, 3, 5])`, "\"ho\" is inside \"python\" (pytHOn), \"pyt\" is its start, and 2 is not in the list.", { filename: "e1.py" }),
    ex("predict-bits", "predict", "Work the bits", "What does this print?",
      `print(6 & 3)
print(6 | 3)
print(6 ^ 3)
print(1 << 4)`, `2
7
5
16`, ["6 is 110 and 3 is 011.", "1 << 4 moves the 1 four places to the left."],
      `print(6 & 3)
print(6 | 3)
print(6 ^ 3)
print(1 << 4)`, "110 AND 011 is 010 (2). OR is 111 (7). XOR is 101 (5). Shifting 1 left four places gives 10000, which is 16.", { filename: "e2.py" }),
    ex("fix-none", "fix", "Use the right test", "This works today but is not the recommended way to check for None. Fix it using the operator the lesson recommends.",
      `result = None
print(result == None)`, "True", ["The usual test for None asks about identity."],
      `result = None
print(result is None)`, "There is only one None, so is asks exactly what you mean. == can be fooled by objects that define their own equality.", { filename: "e3.py" }),
    ex("complete-flags", "complete", "Set a flag", "Replace the underscores so that permissions has both the READ and EXECUTE bits set. It should print 5.",
      `READ = 1
WRITE = 2
EXECUTE = 4
permissions = READ ___ EXECUTE
print(permissions)`, "5", ["Combine two flags with the bitwise OR operator."],
      `READ = 1
WRITE = 2
EXECUTE = 4
permissions = READ | EXECUTE
print(permissions)`, "1 OR 4 is 101 in binary, which is 5.", { filename: "e4.py" }),
    ex("build-even", "build", "Even or odd, with a bit", "Store 42 in n. Print True if n is even, using n & 1 and a comparison. The lowest bit of an even number is 0.",
      `n = 42
# use n & 1`, "True", ["n & 1 is 0 for even numbers and 1 for odd ones.", "& has lower priority than ==, so the & part needs parentheses."],
      `n = 42
print((n & 1) == 0)`, "Without the parentheses, n & 1 == 0 is read as n & (1 == 0), which is 42 & False and gives 0. Parentheses make the & happen first.", { filename: "e5.py" }),
    ex("challenge-shift", "challenge", "Multiply by eight with a shift", "Print 5 multiplied by 8 without using the * operator, with one shift. It should print 40.",
      `# one shift`, "40", ["Shifting left by n places multiplies by 2 to the power of n.", "8 is 2 to the power of 3."],
      `print(5 << 3)`, "Each place shifted left doubles the number, so three places multiplies by 8.", { filename: "e6.py" }),
  ],
  takeaways: ["in and not in test membership: items in a collection, or a substring in text.", "is and is not test identity. Use them for None, and use == for values.", "& | ^ ~ << >> work on the bits of whole numbers, and bin() shows them.", "Flags store many yes-or-no options in one number: combine with |, test with &.", "and and or are not the same as & and |."],
  next: { id: "m03-precedence-expressions", connection: "You now have every family of operators. Next you learn which one wins when they appear together in one line." },
  references: [{ title: "Expressions: membership and identity tests", author: "Python Software Foundation", url: "https://docs.python.org/3/reference/expressions.html#membership-test-operations", note: "How in and is work." }, { title: "Bitwise operations on integer types", author: "Python Software Foundation", url: "https://docs.python.org/3/library/stdtypes.html#bitwise-operations-on-integer-types", note: "The bit operators and shifts." }],
});
