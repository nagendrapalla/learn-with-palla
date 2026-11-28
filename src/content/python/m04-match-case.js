// Module 4, Lesson 17: Matching a value against patterns.
import { lesson, p, h3, ul, t, note, warn, analogy, code, repl, table, under, part, ex } from "./_kit.js";

export default lesson({
  id: "m04-match-case", n: 17, module: 4,
  title: "Matching a value against patterns",
  subtitle: "The match-case statement",
  intro: "When one value has to be compared with many possibilities, a long elif chain repeats itself. The match statement, added in Python 3.10, is a cleaner way to say it. It can also take values apart, which makes it more than a switch statement.",
  objectives: ["Write a match statement with literal cases and a wildcard", "Match several values in one case with |", "Add a condition to a case with if", "Capture part of a value in a name", "Match the shape of a list of values, and decide between match and elif"],
  parts: [
    part("literals", "Matching literal values", 3,
      p("A match statement looks at one value, the subject, and tries each case in order. The first case whose pattern fits runs, and the others are skipped. The pattern _ is a wildcard that matches anything, so it is usually last, as a default."),
      code(`status = 404

match status:
    case 200:
        print("OK")
    case 404:
        print("Not found")
    case 500:
        print("Server error")
    case _:
        print("Something else")`, "Not found", { filename: "match.py", since: "3.10", note: "Only the block of the first match runs. There is no need for break." }),
      p("Several values can share one case by joining them with |, which reads as or."),
      code(`day = "sat"

match day:
    case "sat" | "sun":
        print("Weekend")
    case "mon" | "tue" | "wed" | "thu" | "fri":
        print("Weekday")
    case _:
        print("Not a day")`, "Weekend", { filename: "alternatives.py", since: "3.10" }),
    ),
    part("guards", "Guards and captures", 3,
      p("A case can carry a guard: an if after the pattern that adds a condition. And a plain name in a pattern is not compared with a variable; it captures the matched value into that name, so you can use it in the block."),
      code(`number = 42

match number:
    case 0:
        print("zero")
    case n if n < 0:
        print("negative")
    case n if n % 2 == 0:
        print(n, "is even")
    case n:
        print(n, "is odd")`, "42 is even", { filename: "guard.py", since: "3.10", note: "n captures the subject. The guard decides whether the case applies." }),
      warn("A name in a pattern captures, it does not compare", "case limit: matches anything and sets limit to it. To match against a stored value, use a dotted name, or a literal, or put the comparison in a guard. This catches almost everybody once."),
    ),
    part("shapes", "Matching a shape", 3,
      p("Patterns can describe the shape of a list: how many items, and what some of them are. This is where match goes beyond a switch. Lists have their own module (Module 5), so here they are written out and kept simple."),
      code(`command = ["move", 3, 4]

match command:
    case ["quit"]:
        print("Bye")
    case ["move", x, y]:
        print("Move to", x, y)
    case _:
        print("Unknown command")`, "Move to 3 4", { filename: "shape.py", since: "3.10", note: "The pattern needs a list of three items whose first is \"move\", and it captures the other two as x and y." }),
      p("Match can also look inside dictionaries and objects of your own classes. Module 24 returns to that when classes are familiar."),
    ),
    part("choosing", "match or elif?", 1,
      ul(t("Use match", "when you compare one value against many fixed possibilities, or when you take a value apart by its shape."), t("Use elif", "when each branch tests a different condition, or when you need to support Python 3.9 or older.")),
      under("Soft keywords", p("match and case are soft keywords, meaning they are keywords only in this position. A variable called match is still allowed elsewhere in a file, which kept old code working when match arrived.")),
    ),
  ],
  mistakes: [
    t("Expecting a name to compare", "case limit: captures. Use a literal or a guard to compare."),
    t("Forgetting the wildcard", "Without case _:, a value that fits no case does nothing, with no error."),
    t("Using match on Python older than 3.10", "It is a SyntaxError there. Check python --version."),
    t("Putting a wildcard or a bare name first", "It matches everything, so the cases below it can never run. Put it last."),
  ],
  exercises: [
    ex("predict-match", "predict", "Which case matches?", "What does this print?",
      `code = 3

match code:
    case 1 | 2:
        print("low")
    case 3 | 4:
        print("mid")
    case _:
        print("high")`, "mid", ["| means or inside a pattern."],
      `code = 3

match code:
    case 1 | 2:
        print("low")
    case 3 | 4:
        print("mid")
    case _:
        print("high")`, "3 matches the second case, so only mid is printed.", { filename: "e1.py", since: "3.10" }),
    ex("predict-guard", "predict", "A guard decides", "What does this print?",
      `value = 7

match value:
    case n if n > 10:
        print("big")
    case n if n > 5:
        print("medium")
    case _:
        print("small")`, "medium", ["The first guard is false, so that case is skipped."],
      `value = 7

match value:
    case n if n > 10:
        print("big")
    case n if n > 5:
        print("medium")
    case _:
        print("small")`, "The guard n > 10 fails for 7, the next passes, and the wildcard is never reached.", { filename: "e2.py", since: "3.10" }),
    ex("fix-capture", "fix", "The case that swallows everything", "This was meant to print Weekday for \"tue\", but it prints Other. Find out why and fix it.",
      `day = "tue"

match day:
    case other:
        print("Other")
    case "tue":
        print("Weekday")`, "Weekday", ["A bare name in a pattern matches anything.", "Cases are tried from the top."],
      `day = "tue"

match day:
    case "tue":
        print("Weekday")
    case _:
        print("Other")`, "A bare name captures anything, so it hides everything below it. Put specific cases first and the catch-all last.", { filename: "e3.py", since: "3.10", verify: false, reason: "Starting code prints the wrong thing on purpose." }),
    ex("complete-wildcard", "complete", "A default", "Replace the underscore with the pattern that matches anything, so the program prints Unknown.",
      `answer = "maybe"

match answer:
    case "yes":
        print("Agreed")
    case "no":
        print("Declined")
    case ___:
        print("Unknown")`, "Unknown", ["It is a single character."],
      `answer = "maybe"

match answer:
    case "yes":
        print("Agreed")
    case "no":
        print("Declined")
    case _:
        print("Unknown")`, "_ is the wildcard pattern. It matches anything and binds no name.", { filename: "e4.py", since: "3.10" }),
    ex("build-menu", "build", "A tiny menu", "Store choice = \"b\". Use match to print Start for \"a\", Stop for \"b\" or \"c\", and Invalid for anything else.",
      `choice = "b"
# match choice`, "Stop", ["Join \"b\" and \"c\" with |."],
      `choice = "b"

match choice:
    case "a":
        print("Start")
    case "b" | "c":
        print("Stop")
    case _:
        print("Invalid")`, "One case can cover several values.", { filename: "e5.py", since: "3.10" }),
    ex("challenge-shape", "challenge", "Take a point apart", "The variable point holds [0, 5]. Use match to print On the y axis when the first item is 0, On the x axis when the second is 0, and Elsewhere otherwise. It should print On the y axis.",
      `point = [0, 5]
# match on the shape [x, y]`, "On the y axis", ["Patterns like [0, y] match a list whose first item is 0 and capture the second.", "Put the more specific patterns before the general one."],
      `point = [0, 5]

match point:
    case [0, y]:
        print("On the y axis")
    case [x, 0]:
        print("On the x axis")
    case _:
        print("Elsewhere")`, "The first pattern fixes the first item at 0 and captures the second as y. A point such as [0, 0] would match it first.", { filename: "e6.py", since: "3.10" }),
  ],
  takeaways: ["match compares one value against patterns in order, and runs the first case that fits.", "_ is the wildcard, and | joins alternatives.", "A guard (if) adds a condition. A bare name captures the value.", "Patterns can match the shape of a list and capture its parts.", "match needs Python 3.10 or newer."],
  next: { id: "m04-for-loops", connection: "You can choose. Next you learn to repeat: doing the same work over a range of values, with the for loop." },
  references: [{ title: "Python tutorial: match statements", author: "Python Software Foundation", url: "https://docs.python.org/3/tutorial/controlflow.html#match-statements", note: "Patterns, guards and captures." }, { title: "PEP 636: Structural Pattern Matching tutorial", author: "Daniel F Moisset", url: "https://peps.python.org/pep-0636/", note: "A longer tutorial." }],
});
