// Module 4, Lesson 20: Loops inside loops, and patterns made of text.
import { lesson, p, h3, ul, t, note, warn, analogy, code, repl, table, under, part, ex } from "./_kit.js";

export default lesson({
  id: "m04-nested-loops", n: 20, module: 4,
  title: "Loops inside loops, and patterns made of text",
  subtitle: "Nested loops and pattern-based programming exercises",
  intro: "A loop can contain another loop. For every step of the outer one, the inner one runs from start to finish. That is how you work through rows and columns, and printing patterns of characters is the classic way to practise it.",
  objectives: ["Predict the output of a nested loop by tracing it", "Print grids and triangles with nested for loops", "Use text repetition to shorten pattern code", "Say what break does inside a nested loop", "Break a pattern problem into rows, spaces and symbols"],
  parts: [
    part("nested", "A loop inside a loop", 3,
      p("The inner loop is indented under the outer one. Each time the outer loop takes a step, the inner loop restarts and runs completely."),
      code(`for row in range(3):
    for col in range(4):
        print("*", end="")
    print()`, `****
****
****`, { filename: "grid.py", note: "The inner loop prints four stars on one line, and the print() after it ends the line. The outer loop does that three times." }),
      p("A good habit is to trace the loop on paper: write a table with a column for each loop variable, and go through the values in the order Python would."),
      table(["col", "Output so far"], ["row = 0", "0, 1, 2, 3", "****"], ["row = 1", "0, 1, 2, 3", "****"]),
      code(`for i in range(1, 4):
    for j in range(1, 4):
        print(i * j, end=" ")
    print()`, `1 2 3 
2 4 6 
3 6 9`, { filename: "times.py", note: "A small multiplication table. The inner loop varies fastest." }),
    ),
    part("triangles", "Triangles and pyramids", 4,
      p("Patterns usually come from making the inner loop’s length depend on the outer variable. In a right-angled triangle, row 1 has one star, row 2 has two, and so on."),
      code(`for row in range(1, 5):
    for _ in range(row):
        print("*", end="")
    print()`, `*
**
***
****`, { filename: "triangle.py", note: "_ is the usual name for a loop variable that you do not use." }),
      p("Because text can be repeated with *, the inner loop can be replaced by one expression. It is shorter and makes the shape easier to see."),
      code(`for row in range(1, 5):
    print("*" * row)`, `*
**
***
****`, { filename: "triangle2.py" }),
      p("For a pyramid, each row needs spaces on the left as well as stars. If there are four rows, row 1 has three spaces and one star, row 2 has two spaces and three stars, and so on."),
      code(`rows = 4
for row in range(1, rows + 1):
    spaces = " " * (rows - row)
    stars = "*" * (2 * row - 1)
    print(spaces + stars)`, `   *
  ***
 *****
*******`, { filename: "pyramid.py", note: "Spaces count down as rows go on, and stars grow by two each time. Always work out the counts for the first two rows on paper." }),
    ),
    part("leaving", "break in a nested loop", 2,
      p("break leaves only the loop it is written in. To stop both, you can use a flag that the outer loop checks, or wrap the loops in a function and return from it (Module 6)."),
      code(`for a in range(1, 4):
    for b in range(1, 4):
        if b == 2:
            break
        print(a, b)`, `1 1
2 1
3 1`, { filename: "inner_break.py", note: "break stops the inner loop each time b reaches 2, but the outer loop carries on." }),
      under("Cost grows with each level", p("A loop inside a loop runs its inner block rows × columns times. Two nested loops over 1,000 items each means a million steps. This is why nesting depth matters for speed, and Module 31 shows how to measure it.")),
    ),
  ],
  mistakes: [
    t("Forgetting the print() that ends the row", "Without it all the stars run together on one line."),
    t("Using the same loop variable in both loops", "The inner one overwrites the outer one. Use different names."),
    t("Getting a pattern’s counts wrong", "Work out the first two rows on paper before you write the loops."),
    t("Expecting break to leave both loops", "It leaves the inner one only."),
  ],
  exercises: [
    ex("predict-nested", "predict", "Trace it", "What does this print?",
      `for a in range(2):
    for b in range(2):
        print(a, b)`, `0 0
0 1
1 0
1 1`, ["The inner loop runs completely for each value of the outer one."],
      `for a in range(2):
    for b in range(2):
        print(a, b)`, "a is 0 while b goes 0 then 1, and then a becomes 1 and b goes through 0 and 1 again.", { filename: "e1.py" }),
    ex("predict-pattern", "predict", "What shape?", "What does this print?",
      `for i in range(3, 0, -1):
    print("#" * i)`, `###
##
#`, ["The loop counts down, and the row length follows it."],
      `for i in range(3, 0, -1):
    print("#" * i)`, "i is 3, 2, 1, so each row has that many hashes. It is a triangle pointing the other way.", { filename: "e2.py" }),
    ex("fix-grid", "fix", "All on one line", "This should print a 2 by 3 grid of stars, but it prints six stars on one line. Fix it.",
      `for row in range(2):
    for col in range(3):
        print("*", end="")`, `***
***`, ["Something has to end each row."],
      `for row in range(2):
    for col in range(3):
        print("*", end="")
    print()`, "A print() with no arguments, written after the inner loop, ends the line once per row.", { filename: "e3.py", verify: false, reason: "Starting code prints the wrong thing on purpose." }),
    ex("complete-triangle", "complete", "A number triangle", "Replace the underscore so that row n prints the numbers 1 up to n on one line.",
      `for n in range(1, 4):
    for k in range(1, ___):
        print(k, end=" ")
    print()`, `1 
1 2 
1 2 3`, ["Row n needs the numbers 1 to n, and the stop is not included."],
      `for n in range(1, 4):
    for k in range(1, n + 1):
        print(k, end=" ")
    print()`, "range(1, n + 1) includes n, because the stop is one past it.", { filename: "e4.py" }),
    ex("build-box", "build", "A hollow box", "Print a box 5 stars wide and 4 rows tall that is hollow inside: the first and last rows are all stars, and the middle rows have a star at each end and spaces between.",
      `# four rows of width 5`, `*****
*   *
*   *
*****`, ["The first and last rows are different from the middle ones.", "A middle row is \"*\" + three spaces + \"*\"."],
      `width = 5
height = 4
for row in range(height):
    if row == 0 or row == height - 1:
        print("*" * width)
    else:
        print("*" + " " * (width - 2) + "*")`, "An if inside the loop picks between the full row and the hollow one.", { filename: "e5.py" }),
    ex("challenge-diamond", "challenge", "A diamond", "Print a diamond with a widest row of five stars: a pyramid of three rows (1, 3, 5 stars) followed by a pyramid of two rows (3, 1 stars), each centred with spaces.",
      `# pyramid up, then pyramid down`, `  *
 ***
*****
 ***
  *`, ["Build the top half with the pyramid code from the lesson.", "The bottom half repeats the rows in reverse, without the middle one."],
      `size = 3
for row in range(1, size + 1):
    print(" " * (size - row) + "*" * (2 * row - 1))
for row in range(size - 1, 0, -1):
    print(" " * (size - row) + "*" * (2 * row - 1))`, "The second loop counts down from size - 1, so the widest row is not printed twice.", { filename: "e6.py" }),
  ],
  takeaways: ["The inner loop runs completely for every step of the outer loop.", "Trace a nested loop on paper, one variable per column.", "Make the inner loop’s length depend on the outer variable to draw triangles. \"*\" * n shortens it.", "break leaves only the innermost loop.", "Nested loops multiply the work, so keep an eye on how deep they go."],
  next: { id: "m04-review", connection: "That is the last lesson of the module. Next you review it, take the quiz, see the ideas in a real bug, and build a small program." },
  references: [{ title: "Python tutorial: for statements", author: "Python Software Foundation", url: "https://docs.python.org/3/tutorial/controlflow.html#for-statements", note: "Loops, and nesting them." }],
});
