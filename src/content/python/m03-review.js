import { review, q, qs } from "./_kit.js";

export default review({
  id: "m03-review", module: 3,
  title: "Module 3 review: check yourself and build a time converter",
  intro: "You have finished the four lessons of Module 3. This page pulls them together: a recap, a small program to build, a real-world case about bit flags, and a quiz.",
  objectives: ["Recall the main ideas of Module 3 without looking back", "Build a program that uses // and % to split a number into units", "See how real systems use bit flags", "Find the gaps in your understanding with a 15-question quiz"],
  ids: ["m03-arithmetic", "m03-comparison-logic", "m03-membership-identity-bitwise", "m03-precedence-expressions"],
  notes: ["+ - * / // % **. / is always a float, // rounds down and % takes the sign of the right operand. x += 1 updates in place.", "Comparisons give a bool and can be chained. and, or and not combine them and return an operand. Evaluation stops when the answer is known.", "in tests membership, is tests identity (use it for None), and & | ^ ~ << >> work on bits. Flags store many choices in one number.", "Precedence runs from parentheses and ** down to and and or. Most operators go left to right, but ** goes right to left. Add parentheses when in doubt."],
  project: {
    short: "a time converter", block: {
      title: "Time converter",
      goal: "Write a program that reads a number of seconds and prints it as hours, minutes and seconds.",
      requirements: ["Starts with a docstring", "Asks for the number of seconds and converts the answer to an int", "Uses // and % (or divmod) to split it into hours, minutes and seconds", "Prints the three parts on one line, such as 1 hour(s) 2 minute(s) 5 second(s)", "Uses clear variable names"],
      steps: ["Read the seconds with int(input()).", "Work out the hours with // 3600, and the seconds left over with % 3600.", "Split the leftover seconds into minutes and seconds the same way.", "Print the three values with labels."],
      starter: { filename: "time_converter.py", code: `"""..."""\n\n# Ask for the seconds.\n` },
      stretch: ["Also print the total as a clock time such as 1:02:05, with the minutes and seconds padded to two digits (you will learn how in Module 5).", "Handle a value under one hour without printing 0 hour(s).", "Ask for days as well."],
      solution: { filename: "time_converter.py", stdin: "3725\n", output: "Seconds?\n1 hour(s) 2 minute(s) 5 second(s)", code: `"""Convert a number of seconds into hours, minutes and seconds."""

print("Seconds?")
total_seconds = int(input())

hours = total_seconds // 3600
remaining = total_seconds % 3600
minutes = remaining // 60
seconds = remaining % 60

print(hours, "hour(s)", minutes, "minute(s)", seconds, "second(s)")` },
      solutionNote: "// gives whole units and % keeps what is left over, so the pair splits a number into units. divmod(total_seconds, 3600) would return both in one call. There are many correct answers.",
    },
  },
  real: {
    lead: "Operators look like school arithmetic, but a few of them run real systems. This module helps in four everyday ways.",
    helps: [
      { title: "Remainders everywhere", text: "% tells you whether a number is even, wraps a counter round and splits seconds into minutes. It appears in schedulers, pagination and clocks." },
      { title: "Guards with short-circuiting", text: "Putting the safe test first (x != 0 and total / x > 1) avoids errors, and shows up in almost every codebase." },
      { title: "Flags", text: "Bitwise operators pack many options into one number. Libraries, file systems and network protocols use them." },
      { title: "Readable expressions", text: "Knowing precedence lets you spot a wrong answer and fix it with parentheses." },
    ],
    title: "Unix file permissions are bit flags",
    text: ["Every file on a Unix-like system, such as Linux or macOS, carries a set of permissions: who may read it, write to it and run it. These are stored as bits. Each of three groups of people (the owner, the group and everyone else) has three bits: read has the value 4, write has 2 and execute has 1.", "The command chmod 755 means the owner gets 7, which is 4 + 2 + 1, so read, write and execute, while the group and everyone else get 5, which is 4 + 1, read and execute. A program tests a permission with a bitwise AND, and grants one with a bitwise OR, exactly as in Lesson 14.", "Python’s own stat module defines these as constants, for example S_IRUSR for the owner’s read bit, written 0o400 in octal. You can combine and test them with | and &."],
    takeaway: "A single whole number can hold many yes-or-no choices. Bit flags are compact and fast, which is why operating systems and libraries use them.",
    tryIt: ["Look at the permissions of a file with ls -l (macOS and Linux) and decode the three groups as sums of 4, 2 and 1.", "Open a Python prompt and import stat, then print oct(stat.S_IRWXU).", "Write your own flags for a settings screen: three options, one bit each."],
  },
  takeaways: ["// and % split a number into whole units and a remainder.", "Comparisons and logical operators ask and combine questions, and short-circuiting makes guards possible.", "in, is and the bitwise operators complete the set. Use is for None, and flags for many choices in one number.", "Precedence decides what runs first. Parentheses make it plain."],
  next: { id: "m03-interview", connection: "Finish the module with the questions that interviewers and colleagues ask about these ideas, and practise answering them out loud." },
  references: [{ title: "stat: interpreting stat() results", author: "Python Software Foundation", url: "https://docs.python.org/3/library/stat.html", note: "The permission constants such as S_IRUSR." }],
  quiz: [
    q("concept", "What is the result of 7 // 2?", ["3.5", "3", "4", "1"], 1, "// is floor division: it divides and rounds down, so 7 // 2 is 3."),
    q("concept", "What does -7 // 2 give?", ["-3", "-4", "3", "-3.5"], 1, "Floor division rounds toward negative infinity. -3.5 rounds down to -4."),
    q("concept", "What does the remainder operator % do?", ["Gives a percentage", "Gives what is left after division", "Divides and rounds up", "Raises to a power"], 1, "7 % 3 is 1, because 7 is two threes with 1 left over."),
    q("concept", "Which operator is for power?", ["^", "**", "^^", "pow only"], 1, "** raises to a power. ^ is bitwise exclusive or."),
    q("concept", "What does 1 < x < 10 mean?", ["(1 < x) < 10", "1 < x and x < 10", "x is between 1 and 10 only if x is a float", "A syntax error"], 1, "Chained comparisons mean “and”, and the middle value is looked at once."),
    q("concept", "Which operator should you normally use to test for None?", ["==", "is", "in", "="], 1, "is checks identity, and there is only one None, so is None is the clear test."),
    q("concept", "What is 5 & 3?", ["8", "1", "7", "2"], 1, "101 AND 011 is 001, which is 1."),
    qs("A script runs print(\"\" or \"guest\").", "What does it print?", ["Nothing", "guest", "True", "An empty line"], 1, "or returns the first truthy operand. The empty text is falsy, so it returns \"guest\"."),
    qs("You compute 10 / x, but x can be 0 for some inputs.", "How can you avoid an error in a single condition?", ["Use or instead of and", "Check x != 0 first, joined with and", "Convert x to a string", "Use is instead of =="], 1, "x != 0 and 10 / x > 1 never runs the division when x is 0, because and stops at the first false operand."),
    qs("A total in seconds is 3725.", "How do you get the whole hours?", ["3725 % 3600", "3725 // 3600", "3725 / 3600", "3725 ** 3600"], 1, "// gives the whole number of 3600-second hours, which is 1. 3725 % 3600 would give the 125 seconds that remain."),
    qs("A settings number stores options as flags: READ = 1, WRITE = 2, EXECUTE = 4.", "How do you check whether WRITE is set in perms?", ["perms and WRITE", "perms & WRITE != 0, with care over precedence", "perms is WRITE", "perms in WRITE"], 1, "A bitwise AND with the flag is non-zero when the bit is set. Add parentheses, (perms & WRITE) != 0, because & ranks below comparisons."),
    qs("You wrote x == 1 or 2 to test for either value, and it is always truthy.", "What is the fix?", ["x == 1 or 2 == x", "x == 1 or x == 2", "x is 1 or 2", "x = 1 or 2"], 1, "The bare 2 is truthy on its own. Each side of or needs a complete comparison."),
    q("advanced", "What does print(2 ** 3 ** 2) print?", ["64", "512", "36", "81"], 1, "** works from right to left, so it is 2 ** (3 ** 2), which is 2 ** 9, or 512."),
    q("advanced", "What does -3 ** 2 evaluate to?", ["9", "-9", "6", "An error"], 1, "** has higher priority than the unary minus, so it is -(3 ** 2), which is -9. Write (-3) ** 2 for 9."),
    q("advanced", "Why can a or b and c differ from (a or b) and c?", ["and has higher precedence than or, so the first means a or (b and c)", "or always runs last, so they are identical", "The first is a syntax error", "Python evaluates right to left"], 0, "and binds tighter than or, so a or b and c is a or (b and c). Parentheses make a different grouping."),
  ],
});
