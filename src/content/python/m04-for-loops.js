// Module 4, Lesson 18: Repeating work: for loops and range.
import { lesson, p, h3, ul, t, note, warn, analogy, code, repl, table, under, part, ex } from "./_kit.js";

export default lesson({
  id: "m04-for-loops", n: 18, module: 4,
  title: "Repeating work: for loops and range",
  subtitle: "Introduction to loops, the for loop and range()",
  intro: "Computers are good at repeating things. A loop runs a block of code again and again, and the for loop does it once for each item in a sequence. Together with range(), which produces a sequence of numbers, it covers most of the repetition you will ever need.",
  objectives: ["Say why loops exist, and when to use for rather than while", "Loop over the characters of text", "Use range() with one, two and three arguments", "Accumulate a total or a count inside a loop", "Print on one line with end"],
  parts: [
    part("for", "The for loop", 3,
      p("for name in sequence: runs its indented block once for each item, and each time it sets name to that item. A piece of text is a sequence of characters, so it is the simplest thing to loop over."),
      code(`for letter in "abc":
    print(letter)`, `a
b
c`, { filename: "for.py", note: "letter is an ordinary variable. It takes the values \"a\", \"b\" and \"c\" in turn." }),
      p("The same shape works for lists, tuples, dictionaries and files, which later modules introduce. The loop variable keeps its last value after the loop ends, which is occasionally useful and occasionally a surprise."),
    ),
    part("range", "range()", 3,
      p("To repeat something a set number of times, or to count, use range(). It produces whole numbers. With one number it counts from 0 up to, but not including, that number."),
      code(`for i in range(4):
    print(i)`, `0
1
2
3`, { filename: "range.py" }),
      table(["Gives", "Example", "Numbers"],
        ["range(stop)", "From 0 up to, not including, stop", "range(3)", "0, 1, 2"],
        ["range(start, stop)", "From start up to, not including, stop", "range(2, 5)", "2, 3, 4"],
        ["range(start, stop, step)", "Counting by step", "range(10, 0, -3)", "10, 7, 4, 1"]),
      code(`for n in range(2, 11, 4):
    print(n)
print(list(range(5, 0, -2)))`, `2
6
10
[5, 3, 1]`, { filename: "step.py", note: "list() turns a range into a list so you can see it. The stop value is never included, which looks odd at first and makes range(len(x)) and range(0, n) fit together neatly." }),
      under("range does not build the numbers up front", p("A range is a small object that remembers its start, stop and step, and produces each number only when asked. range(1_000_000_000) takes no more memory than range(3). That is why it is safe to loop over, and why you wrap it in list() only to look at it.")),
    ),
    part("accumulate", "Building a result", 3,
      p("The classic use of a loop is to build something up: a total, a count, a longer piece of text. Start with a variable before the loop, and update it inside."),
      code(`total = 0
for n in range(1, 6):
    total += n
print(total)`, "15", { filename: "total.py", note: "total is 1, then 3, then 6, then 10, then 15." }),
      code(`count = 0
for letter in "banana":
    if letter == "a":
        count += 1
print(count)`, "3", { filename: "count.py", note: "A loop and an if work together: the loop visits every item and the if picks the ones that count." }),
      p("By default print ends each line with a new line. To keep several values on one line, change end, as Lesson 6 showed."),
      code(`for i in range(1, 6):
    print(i, end=" ")
print()`, "1 2 3 4 5", { filename: "oneline.py", note: "The final print() with nothing in it ends the line." }),
    ),
  ],
  mistakes: [
    t("Expecting range(5) to include 5", "It stops before it. range(5) is 0 to 4."),
    t("Forgetting to start the total", "total += n fails with a NameError if total does not exist yet."),
    t("Changing the thing you are looping over", "Adding to or removing from a list while looping over it gives confusing results. Loop over a copy."),
    t("Using range(len(x)) when you only need the items", "for item in x is simpler. Module 16 shows enumerate for when you need both."),
  ],
  exercises: [
    ex("predict-range", "predict", "Where does it stop?", "What does this print?",
      `for i in range(3, 8, 2):
    print(i)`, `3
5
7`, ["It starts at 3, goes up by 2, and stops before 8."],
      `for i in range(3, 8, 2):
    print(i)`, "The values are 3, 5 and 7. The next would be 9, which is past the stop.", { filename: "e1.py" }),
    ex("predict-count", "predict", "Count the matches", "What does this print?",
      `words = 0
for ch in "a b c":
    if ch == " ":
        words += 1
print(words)`, "2", ["Count only the spaces."],
      `words = 0
for ch in "a b c":
    if ch == " ":
        words += 1
print(words)`, "There are two spaces, so the count ends at 2, which is one less than the number of words.", { filename: "e2.py" }),
    ex("fix-range", "fix", "One short", "This should print the numbers 1 to 5, but it stops at 4. Fix it.",
      `for n in range(1, 5):
    print(n)`, `1
2
3
4
5`, ["The stop value is not included."],
      `for n in range(1, 6):
    print(n)`, "To include 5, the stop has to be 6.", { filename: "e3.py", verify: false, reason: "Starting code prints the wrong thing on purpose." }),
    ex("complete-step", "complete", "Count down", "Replace the underscores so the program counts down from 5 to 1.",
      `for n in range(5, ___, ___):
    print(n)`, `5
4
3
2
1`, ["The stop is one past the last number you want, in the direction of counting.", "Counting down needs a negative step."],
      `for n in range(5, 0, -1):
    print(n)`, "range(5, 0, -1) steps down by one and stops before 0, so the last value is 1.", { filename: "e4.py" }),
    ex("build-sum", "build", "Add up the even numbers", "Print the sum of all the even numbers from 1 to 20. It should print 110.",
      `# loop over 1 to 20`, "110", ["Check each number with % 2 == 0, or use a step of 2.", "Start the total at 0 before the loop."],
      `total = 0
for n in range(2, 21, 2):
    total += n
print(total)`, "Starting at 2 and stepping by 2 visits only the even numbers. 2 + 4 + … + 20 is 110.", { filename: "e5.py" }),
    ex("challenge-table", "challenge", "A times table", "Print the 7 times table from 7 × 1 to 7 × 5, one line each, in the form 7 x 3 = 21.",
      `# loop over 1 to 5`, `7 x 1 = 7
7 x 2 = 14
7 x 3 = 21
7 x 4 = 28
7 x 5 = 35`, ["print can take several values and puts a space between them.", "The multiplication goes in the last value."],
      `for i in range(1, 6):
    print(7, "x", i, "=", 7 * i)`, "Each pass prints the five values separated by spaces. You could also build the text with +.", { filename: "e6.py" }),
  ],
  takeaways: ["A loop repeats a block. for runs it once per item in a sequence.", "range(stop), range(start, stop) and range(start, stop, step) count, and never include stop.", "Accumulate by creating a variable before the loop and updating it inside.", "print(..., end=\" \") keeps several values on one line.", "The loop variable keeps its last value after the loop."],
  next: { id: "m04-while-loops", connection: "for repeats a known number of times. Next is the loop for when you do not know in advance how many times, and the statements that steer any loop." },
  references: [{ title: "Python tutorial: for statements and range()", author: "Python Software Foundation", url: "https://docs.python.org/3/tutorial/controlflow.html#for-statements", note: "How for and range work." }, { title: "Built-in types: ranges", author: "Python Software Foundation", url: "https://docs.python.org/3/library/stdtypes.html#ranges", note: "What a range object is." }],
});
