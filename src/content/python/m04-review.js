import { review, q, qs } from "./_kit.js";

export default review({
  id: "m04-review", module: 4,
  title: "Module 4 review: check yourself and build FizzBuzz",
  intro: "You have finished the five lessons of Module 4. This page pulls them together: a recap, a famous small program to build, a real-world case about an if statement gone wrong, and a quiz.",
  objectives: ["Recall the main ideas of Module 4 without looking back", "Build FizzBuzz, which combines a loop, remainders and an elif chain", "See how a misleading block caused a real security flaw", "Find the gaps in your understanding with a 15-question quiz"],
  ids: ["m04-if-elif-else", "m04-match-case", "m04-for-loops", "m04-while-loops", "m04-nested-loops"],
  notes: ["if, elif and else run the first block whose condition is true. A conditional expression picks a value in one line.", "match compares a subject with patterns. | joins alternatives, guards add conditions, and a bare name captures. It needs Python 3.10.", "for visits each item of a sequence. range(start, stop, step) counts and never includes stop.", "while repeats while a condition holds. break leaves, continue skips to the next round, and a loop else runs when there was no break.", "A nested loop runs its inner loop fully for each step of the outer one. Build patterns by making counts depend on the row."],
  project: {
    short: "FizzBuzz", block: {
      title: "FizzBuzz",
      goal: "Print the numbers from 1 to 15, one per line, but print Fizz instead of a multiple of 3, Buzz instead of a multiple of 5, and FizzBuzz instead of a multiple of both.",
      requirements: ["Starts with a docstring", "Uses a for loop over range", "Uses an if, elif and else chain, with the right order of tests", "Prints exactly one value per number", "Has a comment that says why the both-multiples case comes first"],
      steps: ["Loop over the numbers 1 to 15.", "Test for 15 first (or for both 3 and 5), because it is the narrowest case.", "Then test for 3, then for 5.", "Otherwise print the number itself."],
      starter: { filename: "fizzbuzz.py", code: `"""..."""\n\n# Loop over 1 to 15 and decide what to print for each.\n` },
      stretch: ["Make the upper limit a variable you can change.", "Print the words on one line, separated by spaces.", "Add a third word: print Bang for multiples of 7, and combine words when several apply."],
      solution: { filename: "fizzbuzz.py", output: "1\n2\nFizz\n4\nBuzz\nFizz\n7\n8\nFizz\nBuzz\n11\nFizz\n13\n14\nFizzBuzz", code: `"""Print 1 to 15, replacing multiples of 3 and 5 with words."""

for number in range(1, 16):
    # The case for both comes first, or the shorter tests would catch it.
    if number % 15 == 0:
        print("FizzBuzz")
    elif number % 3 == 0:
        print("Fizz")
    elif number % 5 == 0:
        print("Buzz")
    else:
        print(number)` },
      solutionNote: "A multiple of 15 is a multiple of both 3 and 5. If the test for 3 came first, 15 would print Fizz and the FizzBuzz case could never run. This is the ordering rule from Lesson 16. There are other correct answers.",
    },
  },
  real: {
    lead: "Decisions and loops are in every program, and a small slip in one can be costly. This module helps in four everyday ways.",
    helps: [
      { title: "Handling every case", text: "An elif chain with a final else forces you to decide what happens when nothing matches." },
      { title: "Processing all your data", text: "for loops are how you apply the same step to every record, file or line." },
      { title: "Waiting and retrying", text: "while loops with a break are the basis of retry logic, input validation and polling." },
      { title: "Readable structure", text: "In Python the shape of the code on the page is the shape of the logic, so a reader sees what runs." },
    ],
    title: "The “goto fail” bug",
    text: ["In February 2014, a flaw was found in the code Apple used to check secure connections on its phones and computers, officially tracked as CVE-2014-1266 and widely called the goto fail bug. It sat in a function named SSLVerifySignedServerKeyExchange, and it let a connection be accepted without properly checking the server’s signature.", "The cause was a single repeated line. The code was written in C, where an if with no braces controls only the one statement that follows it. Someone had written two goto fail; lines in a row after one such if. The second line looked as if it belonged to the if, because of the way it was indented, but it did not. It always ran, so the code jumped past the signature check every time.", "A compiler can warn about code that can never be reached, and Clang’s unreachable-code check would have flagged it. In Python, the same mistake is very hard to make: the indentation is the structure, so what you see on the page is what runs."],
    takeaway: "Make the layout of your code tell the truth about its logic. Python’s indentation does that by force, and in any language, reviews and warnings should be turned up for the code that makes security decisions.",
    tryIt: ["Find the longest if chain in a program you use or have written, and check that its tests are in the right order.", "Add a final else to an if chain that lacks one, and decide what should happen there.", "Switch on your editor’s or a linter’s warnings for unreachable code, and read what it reports."],
  },
  takeaways: ["if, elif and else choose, and the first true condition wins, so order matters.", "match is a tidy way to compare one value with many patterns (Python 3.10+).", "for repeats over a sequence and range counts. while repeats until a condition changes.", "break, continue, pass and loop else steer a loop.", "A nested loop runs the inner loop fully for each outer step, and is how patterns are drawn."],
  next: { id: "m04-interview", connection: "Finish the module with the questions that interviewers and colleagues ask about these ideas, and practise answering them out loud." },
  references: [{ title: "Unreachable code: the goto fail bug", author: "Wikipedia", url: "https://en.wikipedia.org/wiki/Unreachable_code", note: "A short account of CVE-2014-1266." }],
  quiz: [
    q("concept", "What ends the first line of an if statement?", ["A semicolon", "A colon", "A closing bracket", "A full stop"], 1, "Every if, elif, else, for and while line ends with a colon, and its block is indented below it."),
    q("concept", "In an if-elif-else chain, how many blocks can run?", ["All the true ones", "At most one", "At least two", "Only the else"], 1, "The first true condition wins, its block runs, and the rest are skipped. If none is true, the else runs."),
    q("concept", "What does range(2, 8, 3) produce?", ["2, 5, 8", "2, 5", "3, 6", "2, 3, 4"], 1, "It starts at 2, steps by 3 and stops before 8, so the values are 2 and 5."),
    q("concept", "What does break do inside a loop?", ["Skips to the next round", "Leaves the loop at once", "Does nothing", "Stops the whole program"], 1, "break ends the innermost loop immediately. continue is the one that skips to the next round."),
    q("concept", "Which loop is best when you do not know in advance how many times to repeat?", ["for over range(10)", "while", "match", "if"], 1, "A while loop repeats until a condition changes, which suits waiting, searching and retrying."),
    q("concept", "What is the wildcard pattern in match?", ["*", "_", "?", "any"], 1, "_ matches anything and binds no name, so it is the usual last case."),
    q("concept", "What does the else of a for loop do?", ["Runs when the loop is broken", "Runs when the loop finishes without a break", "Runs before the loop", "Is a syntax error"], 1, "A loop else runs only if the loop completed normally, so it is skipped if break was used."),
    qs("A grade program tests score >= 70 first, and then score >= 90 as an elif.", "What happens for a score of 95?", ["It prints the higher grade", "It prints the 70 grade, because the first true test wins", "It prints both", "It raises an error"], 1, "95 is also >= 70, so the first block runs and the elif is never tested. Put the narrowest test first."),
    qs("You run a while loop whose counter is never changed inside it.", "What happens?", ["It runs once", "It never ends, until you press Ctrl+C", "A SyntaxError", "It runs ten times"], 1, "The condition stays true forever. Ctrl+C interrupts the program."),
    qs("You want to print a square of stars with 3 rows and 5 columns.", "Which structure fits?", ["One for loop with range(15)", "A for loop over rows with a for loop over columns inside, and a print() after the inner loop", "A while True with no break", "Three match statements"], 1, "The inner loop prints one row, and the print() after it ends the line. The outer loop repeats that for each row."),
    qs("You need to add numbers typed by the user until they type stop.", "Which pattern is the best?", ["for with range(1)", "while True, with a break when the text is stop", "match with one case", "An if statement"], 1, "You cannot know how many numbers will come, so loop forever and break on the sentinel."),
    qs("A function must support Python 3.9.", "Should it use match?", ["Yes, always", "No, because match needs Python 3.10, so use elif", "Only inside a loop", "Yes, but spelt switch"], 1, "match is a SyntaxError before Python 3.10. Use an if-elif chain for older versions."),
    q("advanced", "In a nested loop, a break is run in the inner loop. What stops?", ["Both loops", "Only the inner loop", "The program", "Only the outer loop"], 1, "break always leaves the innermost loop. The outer loop carries on with its next step."),
    q("advanced", "Why did the “goto fail” bug skip the signature check?", ["Python has no if statement", "A second line, indented to look as if it belonged to an unbraced if, always ran", "The loop never ended", "A match statement had no wildcard"], 1, "In C, an un-braced if controls only one statement. The duplicated line looked as if it was inside the if, but always ran, jumping past the check."),
    q("advanced", "What does case limit: do in a match statement, where limit is a variable you set earlier?", ["Compares the subject with limit", "Captures the subject into a new name limit, and always matches", "Raises a NameError", "Matches only when the subject is zero"], 1, "A bare name in a pattern is a capture, not a comparison. To compare, use a literal, a dotted name or a guard."),
  ],
});
