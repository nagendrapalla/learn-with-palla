// Module 5, Lesson 26: Lists of lists, and building lists in one line.
import { lesson, p, h3, ul, t, note, warn, analogy, code, repl, table, under, part, ex } from "./_kit.js";

export default lesson({
  id: "m05-lists-nested", n: 26, module: 5,
  title: "Lists of lists, and building lists in one line",
  subtitle: "Nested lists and basic list comprehensions",
  intro: "A list can hold other lists, which is how you store a grid, a table or a set of records. And a very common job, building a new list from an old one, has its own short form called a comprehension. Both come with a trap worth learning now.",
  objectives: ["Create a nested list and reach an item with two indexes", "Loop over rows and columns", "Avoid the shared-rows trap when building a grid", "Write a list comprehension with a condition", "Decide when a comprehension is clearer than a loop"],
  parts: [
    part("nested", "Nested lists", 3,
      p("A list of lists is read as rows and columns: the first index picks the row, and the second picks the item in it."),
      code(`grid = [
    [1, 2, 3],
    [4, 5, 6],
    [7, 8, 9],
]
print(grid[1])
print(grid[1][2])
print(len(grid), len(grid[0]))`, `[4, 5, 6]
6
3 3`, { filename: "nested.py", note: "grid[1] is the middle row, and grid[1][2] is the third item of it." }),
      code(`for row in grid:
    for value in row:
        print(value, end=" ")
    print()`, `1 2 3 
4 5 6 
7 8 9`, { filename: "walk.py", verify: false, reason: "Continues the grid from the example above, so it cannot run on its own." }),
      p("The same nested-loop shape from Lesson 20 reaches every value: the outer loop takes each row, and the inner loop takes each item of the row."),
    ),
    part("trap", "The shared-rows trap", 3,
      p("To build an empty 3 by 3 grid it is tempting to repeat a row: [[0] * 3] * 3. That makes three names for one row, not three rows."),
      code(`grid = [[0] * 3] * 3
grid[0][0] = 1
print(grid)`, "[[1, 0, 0], [1, 0, 0], [1, 0, 0]]", { filename: "trap.py", note: "Changing one row changed all three, because there is only one row object, referred to three times." }),
      p("Build each row separately instead, so every row is its own list. A comprehension does it neatly."),
      code(`grid = [[0] * 3 for _ in range(3)]
grid[0][0] = 1
print(grid)`, "[[1, 0, 0], [0, 0, 0], [0, 0, 0]]", { filename: "separate.py" }),
    ),
    part("comp", "List comprehensions", 4,
      p("A list comprehension builds a list from a loop in one expression: [expression for item in sequence]. Add if on the end to keep only some items. It is a for loop and an append, rolled into one line."),
      code(`squares = [n * n for n in range(1, 6)]
print(squares)

evens = [n for n in range(10) if n % 2 == 0]
print(evens)

words = ["Tea", "coffee", "milk"]
lengths = [len(w) for w in words]
print(lengths)`, `[1, 4, 9, 16, 25]
[0, 2, 4, 6, 8]
[3, 6, 4]`, { filename: "comp.py" }),
      p("The loop version of the first one is shown below. Use a comprehension when the result is a simple transformation or filter that fits on a line, and a loop when it needs several steps."),
      code(`squares = []
for n in range(1, 6):
    squares.append(n * n)
print(squares)`, "[1, 4, 9, 16, 25]", { filename: "loopversion.py" }),
      under("Dictionaries and sets have comprehensions too", p("The same idea builds sets and dictionaries, with braces. Module 13 covers them, along with nested comprehensions and the lazy cousin called a generator expression.")),
    ),
  ],
  mistakes: [
    t("Building a grid with [[0] * 3] * 3", "All the rows are one list. Use a comprehension, or append a fresh row each time."),
    t("Mixing up row and column", "grid[row][column]: the first index picks the inner list."),
    t("Writing a comprehension that is too clever", "If it needs two conditions and a nested loop, use a normal loop."),
    t("Expecting a comprehension to modify a list in place", "It builds a new list."),
  ],
  exercises: [
    ex("predict-nested", "predict", "Two indexes", "What does this print?",
      `table = [[1, 2], [3, 4], [5, 6]]
print(table[2][0], table[0][1], len(table))`, "5 2 3", ["The first index picks the row."],
      `table = [[1, 2], [3, 4], [5, 6]]
print(table[2][0], table[0][1], len(table))`, "table[2] is [5, 6] and its first item is 5. table[0][1] is 2. There are three rows.", { filename: "e1.py" }),
    ex("predict-comp", "predict", "What does it build?", "What does this print?",
      `result = [c.upper() for c in "abc" if c != "b"]
print(result)`, "['A', 'C']", ["The condition filters, and the expression transforms."],
      `result = [c.upper() for c in "abc" if c != "b"]
print(result)`, "b is skipped by the condition, and the other letters are made upper case.", { filename: "e2.py" }),
    ex("fix-trap", "fix", "The shared rows", "This should change only the first row, but it changes all of them. Fix the way the grid is built.",
      `grid = [[0] * 2] * 2
grid[0][0] = 5
print(grid)`, "[[5, 0], [0, 0]]", ["All the rows are the same list.", "Use a comprehension to make each row separately."],
      `grid = [[0] * 2 for _ in range(2)]
grid[0][0] = 5
print(grid)`, "The comprehension runs [0] * 2 once per row, so every row is its own list.", { filename: "e3.py", verify: false, reason: "Starting code prints the wrong thing on purpose." }),
    ex("complete-comp", "complete", "Doubles", "Replace the underscores so the program prints [2, 4, 6, 8].",
      `doubled = [n * ___ for n in range(1, ___)]
print(doubled)`, "[2, 4, 6, 8]", ["Doubling is multiplication by 2.", "range(1, 5) gives 1 to 4."],
      `doubled = [n * 2 for n in range(1, 5)]
print(doubled)`, "range(1, 5) gives 1, 2, 3, 4, and each is multiplied by 2.", { filename: "e4.py" }),
    ex("build-diagonal", "build", "The diagonal", "From the grid [[1, 2, 3], [4, 5, 6], [7, 8, 9]], print the list of the diagonal items [1, 5, 9] using a comprehension.",
      `grid = [[1, 2, 3], [4, 5, 6], [7, 8, 9]]
# items where the row and column are the same`, "[1, 5, 9]", ["Use range(3) for the position, and grid[i][i]."],
      `grid = [[1, 2, 3], [4, 5, 6], [7, 8, 9]]
print([grid[i][i] for i in range(3)])`, "On the diagonal, the row index and the column index are the same.", { filename: "e5.py" }),
    ex("challenge-flatten", "challenge", "Flatten a table", "Turn [[1, 2], [3, 4], [5, 6]] into the flat list [1, 2, 3, 4, 5, 6], using a comprehension with two for clauses.",
      `table = [[1, 2], [3, 4], [5, 6]]
# two for clauses`, "[1, 2, 3, 4, 5, 6]", ["The clauses read in the same order as nested loops: the outer one first."],
      `table = [[1, 2], [3, 4], [5, 6]]
print([value for row in table for value in row])`, "for row in table is the outer loop, and for value in row is the inner loop. The expression, value, comes first.", { filename: "e6.py" }),
  ],
  takeaways: ["A list can contain lists. grid[row][column] reaches an item, and nested loops visit them all.", "[[0] * 3] * 3 makes one row three times. Build each row with a comprehension.", "[expression for item in sequence if condition] builds a new list in one line.", "Use a comprehension for a simple map or filter, and a loop for anything longer."],
  next: { id: "m05-tuples", connection: "You can build and reshape lists. Next you meet their fixed-size, unchangeable cousin: the tuple." },
  references: [{ title: "Python tutorial: list comprehensions", author: "Python Software Foundation", url: "https://docs.python.org/3/tutorial/datastructures.html#list-comprehensions", note: "Comprehensions, including nested ones." }],
});
