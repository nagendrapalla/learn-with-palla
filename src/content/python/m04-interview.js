import { interview, a, code } from "./_kit.js";

export default interview({
  id: "m04-interview", module: 4,
  title: "Module 4 interview questions: Conditional Statements and Loops",
  about: "conditions and loops",
  basic: [
    a("How does Python know which statements belong to an if block?", "basic", ["By indentation. The if line ends with a colon, and the lines indented beneath it form the block. Four spaces per level is the convention."]),
    a("What is the difference between if and elif?", "basic", ["if starts a chain of tests. elif adds another test that is checked only if all the earlier ones were false. Several separate ifs are each tested on their own, while an if-elif chain stops at the first true condition."]),
    a("What does range(5) produce?", "basic", ["The numbers 0, 1, 2, 3 and 4. The stop value is never included. range(a, b) starts at a, and range(a, b, step) counts by step."], code("print(list(range(5)))", "[0, 1, 2, 3, 4]")),
    a("What is the difference between a for loop and a while loop?", "basic", ["A for loop goes through the items of a sequence, so it suits a known set of items or a count. A while loop repeats as long as a condition is true, so it suits an unknown number of repeats."]),
    a("What do break and continue do?", "basic", ["break leaves the innermost loop immediately. continue skips the rest of the current round and goes on to the next one."]),
  ],
  intermediate: [
    a("What does a loop’s else clause do?", "intermediate", ["It runs when the loop finishes without being left by break. It is useful for a search that reports not found."], code("for n in [1, 3, 5]:\n    if n == 4:\n        break\nelse:\n    print(\"not found\")", "not found")),
    a("What is a conditional expression?", "intermediate", ["A one-line either-or value: a if condition else b. It is an expression, so it can be assigned or passed on. Use it only when it reads naturally."], code("n = 7\nprint(\"even\" if n % 2 == 0 else \"odd\")", "odd")),
    a("What is the difference between match and an if-elif chain?", "intermediate", ["match, added in Python 3.10, compares one subject with patterns, and can take its shape apart and capture parts of it. An elif chain tests arbitrary conditions and works on every version. Use match for one value against many fixed possibilities or shapes."]),
    a("How do you stop an infinite loop?", "intermediate", ["Press Ctrl+C in the terminal to interrupt it. To prevent one, make sure the loop body changes something the condition depends on, or use while True with a clear break."]),
    a("How do you loop until valid input is given?", "intermediate", ["Use while True, read the input, check it, and break when it is valid. Otherwise print a message and the loop asks again."]),
    a("What does pass do?", "intermediate", ["Nothing. It is a placeholder for a block that must exist but has nothing in it yet."]),
  ],
  advanced: [
    a("How would you stop two nested loops at once?", "advanced", ["break only leaves the innermost loop. You can set a flag in the inner loop and check it in the outer one, or put the loops in a function and return from it, which is the cleanest option."]),
    a("What is a guard in a match case, and what does a bare name do in a pattern?", "advanced", ["A guard is an if after the pattern that adds a condition. A bare name in a pattern captures the matched value into that name and always matches, it does not compare with an existing variable. To compare, use a literal, a dotted name, or a guard."]),
    a("Why does the order of conditions in an elif chain matter?", "advanced", ["Because the first true condition wins and the rest are skipped. A broad test placed early can hide narrower ones, as with a grade of 95 matching score >= 70 first."]),
    a("Why is range(10**9) safe to loop over?", "advanced", ["A range is a small lazy object. It stores only its start, stop and step and computes each number when it is asked for, so it uses almost no memory however large the range."]),
    a("How does the nesting of loops affect performance?", "advanced", ["The inner block runs once for every combination, so two nested loops over n items do about n squared steps. Deeply nested loops over large data become slow, and are worth measuring and reconsidering."]),
  ],
  takeaways: ["Indentation and colons define blocks.", "if-elif chains run one block, and the order of tests matters.", "for visits a sequence, while repeats on a condition, and range counts without including its stop.", "break, continue, pass and loop else steer a loop.", "match is for one value against many patterns, and needs Python 3.10."],
  references: [{ title: "Python tutorial: more control flow tools", author: "Python Software Foundation", url: "https://docs.python.org/3/tutorial/controlflow.html", note: "if, for, range, break, continue, else on loops, pass and match." }],
});
