// Module 4, Lesson 19: Repeating until something changes: while, break and continue.
import { lesson, p, h3, ul, t, note, warn, analogy, code, repl, table, under, part, ex } from "./_kit.js";

export default lesson({
  id: "m04-while-loops", n: 19, module: 4,
  title: "Repeating until something changes: while, break and continue",
  subtitle: "while loops, break, continue, pass, loop else and infinite loops",
  intro: "A for loop repeats over items that are known in advance. A while loop repeats as long as a condition stays true, which suits the cases where you cannot say how many times it will take: waiting for input, searching, retrying. Three small statements, break, continue and pass, steer a loop from inside.",
  objectives: ["Write a while loop with a condition that eventually becomes false", "Stop a loop early with break, and skip an iteration with continue", "Use pass as a placeholder", "Use the else clause of a loop", "Recognise an infinite loop, and use one on purpose"],
  parts: [
    part("while", "The while loop", 3,
      p("while condition: runs its block, and then tests the condition again, and repeats until it is false. Something inside the block has to change the situation, or the loop never ends."),
      code(`count = 3
while count > 0:
    print(count)
    count -= 1
print("Liftoff")`, `3
2
1
Liftoff`, { filename: "while.py", note: "count -= 1 is what eventually makes the condition false." }),
      p("Use while when the number of repeats depends on what happens: until the person types the right word, until a value gets small enough, until a search finds its target."),
      code(`n = 6
while n != 1:
    print(n, end=" ")
    n = n // 2 if n % 2 == 0 else 3 * n + 1
print(n)`, "6 3 10 5 16 8 4 2 1", { filename: "collatz.py", note: "This is the Collatz sequence. Nobody knows in advance how long it will run for a given start, which is a good reason to use while." }),
    ),
    part("steer", "break, continue and pass", 3,
      p("break leaves the loop immediately. continue jumps straight to the next round, skipping the rest of the block. pass does nothing, and is a placeholder where a block is required but you have nothing to put in it yet."),
      code(`for n in range(1, 10):
    if n % 2 == 0:
        continue
    if n > 7:
        break
    print(n)`, `1
3
5
7`, { filename: "steer.py", note: "Even numbers are skipped with continue. When n reaches 9, break ends the loop before it is printed." }),
      code(`for n in range(3):
    pass
print("empty loop done")`, "empty loop done", { filename: "pass.py" }),
    ),
    part("else", "The else of a loop", 2,
      p("A loop can have an else block, which runs when the loop finishes normally, and is skipped if the loop was left with break. It is a neat way to say not found after a search."),
      code(`for n in range(2, 7):
    if n == 9:
        print("found")
        break
else:
    print("not found")`, "not found", { filename: "loopelse.py", note: "Nothing triggered break, so the else ran. Many people never use this, and it is worth recognising when you meet it." }),
    ),
    part("forever", "Loops that never end", 3,
      p("A while loop whose condition never becomes false runs forever, and the program appears to hang. Press Ctrl+C in the terminal to stop it. It is almost always a mistake: the variable the condition depends on is never changed."),
      code(`# Do not run this one: it never ends.
count = 3
while count > 0:
    print(count)`, undefined, { filename: "forever.py", run: false, verify: false, reason: "An infinite loop on purpose." }),
      p("A loop that is meant to run until something happens inside it is written as while True: with a break. It is common for programs that keep asking until they get a good answer."),
      code(`while True:
    word = input()
    if word == "quit":
        break
    print("You typed", word)
print("Bye")`, `You typed hello
You typed again
Bye`, { filename: "forever_ok.py", stdin: "hello\nagain\nquit\n", note: "Type hello, again, then quit." }),
    ),
  ],
  mistakes: [
    t("Forgetting to change the loop variable", "while count > 0: with no count -= 1 never ends. Press Ctrl+C."),
    t("Off by one", "while n < 5 stops before 5, and while n <= 5 includes it."),
    t("Using continue before the update step", "A while loop that skips its own counter update becomes infinite."),
    t("Expecting break to leave two loops", "It leaves only the innermost loop."),
    t("Writing a loop else and expecting it to run on a break", "It runs only when the loop was not broken."),
  ],
  exercises: [
    ex("predict-break", "predict", "Where does it stop?", "What does this print?",
      `for i in range(10):
    if i == 3:
        break
    print(i)`, `0
1
2`, ["break leaves the loop at once."],
      `for i in range(10):
    if i == 3:
        break
    print(i)`, "When i is 3 the break runs before the print, so only 0, 1 and 2 are shown.", { filename: "e1.py" }),
    ex("predict-continue", "predict", "Skip one", "What does this print?",
      `for i in range(5):
    if i == 2:
        continue
    print(i, end=" ")
print()`, "0 1 3 4", ["continue skips the print, but the loop carries on."],
      `for i in range(5):
    if i == 2:
        continue
    print(i, end=" ")
print()`, "Only the round where i is 2 is skipped.", { filename: "e2.py" }),
    ex("fix-forever", "fix", "A loop that never ends", "This loop never ends. Fix it so that it prints 1, 2 and 3.",
      `n = 1
while n <= 3:
    print(n)`, `1
2
3`, ["Nothing changes n inside the loop."],
      `n = 1
while n <= 3:
    print(n)
    n += 1`, "The loop needs a line that moves n toward the end. Without it the condition is true forever.", { filename: "e3.py", verify: false, reason: "Starting code never ends." }),
    ex("complete-else", "complete", "Not found", "Replace the underscore with the keyword that runs only when the loop finishes without a break.",
      `for n in [1, 3, 5]:
    if n % 2 == 0:
        print("even found")
        break
___:
    print("all odd")`, "all odd", ["It is the same word as for if."],
      `for n in [1, 3, 5]:
    if n % 2 == 0:
        print("even found")
        break
else:
    print("all odd")`, "The loop never reached break, so the else block ran.", { filename: "e4.py" }),
    ex("build-halve", "build", "How many times can you halve it?", "Start with n = 100. Count how many times you can halve it (using //) until it is 1 or less, and print the count. It should print 6.",
      `n = 100
# count the halvings`, "6", ["Use a counter variable and a while loop.", "100, 50, 25, 12, 6, 3, 1: count the steps."],
      `n = 100
steps = 0
while n > 1:
    n //= 2
    steps += 1
print(steps)`, "Each pass halves n, rounding down. It takes six passes to go from 100 to 1.", { filename: "e5.py" }),
    ex("challenge-sentinel", "challenge", "Add numbers until stop", "Read lines with input(). Add each one as a number until the person types stop, and then print the total. Use while True and break. With 4, 6, then stop it should print 10.",
      `# loop, read, convert, add`, "10", ["Check for \"stop\" before you convert the text to a number.", "Keep a total outside the loop."],
      `total = 0
while True:
    line = input()
    if line == "stop":
        break
    total += int(line)
print(total)`, "Checking for the sentinel first avoids trying to convert the word stop. The break ends the loop.", { filename: "e6.py", stdin: "4\n6\nstop\n" }),
  ],
  takeaways: ["while repeats as long as its condition is true. The block must change something so that it can end.", "break leaves a loop, continue skips to the next round, and pass does nothing.", "A loop’s else runs only if the loop was not left with break.", "while True with a break is the usual way to keep asking until you get a good answer.", "Ctrl+C stops a loop that will not end."],
  next: { id: "m04-nested-loops", connection: "You can repeat and steer. Next you put a loop inside a loop, and use it to draw patterns with text." },
  references: [{ title: "Python tutorial: break, continue and else on loops", author: "Python Software Foundation", url: "https://docs.python.org/3/tutorial/controlflow.html#break-and-continue-statements-and-else-clauses-on-loops", note: "How the three statements and loop else behave." }, { title: "Compound statements: the while statement", author: "Python Software Foundation", url: "https://docs.python.org/3/reference/compound_stmts.html#the-while-statement", note: "The formal rules." }],
});
