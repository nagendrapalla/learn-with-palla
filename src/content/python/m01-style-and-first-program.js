// Python course, Module 1, Lesson 6: Write it the way other Python programmers do.
// Style rules follow PEP 8; print and input follow the built-in functions reference.
import { makePythonPage } from "./_kit.js";

export default makePythonPage({
  id: "m01-style-and-first-program",
  number: 6,
  module: 1,
  eyebrow: "Lesson 6 · Module 1",
  packSlug: "m01",
  packTitle: "Module 1: Introduction to Python",
  title: "Write it the way other Python programmers do",
  subtitle: "PEP 8 and your first complete program",
  introduction:
    "Python accepts code laid out in many ways, but the community follows one style guide. You will meet it in this lesson, and then use it to write a complete program that asks a question and answers it.",
  minutes: 12,
  objectives: [
    "Say what PEP 8 is, and why consistent style matters",
    "Apply the main layout and naming conventions",
    "Use print with sep and end, and read a line with input",
    "Write, run and describe a complete program of your own",
    "Know when it is acceptable to break a style rule",
  ],
  sections: [
    {
      id: "introduction",
      short: "Introduction",
      title: "Code is read more than it is written",
      blocks: [
        { type: "p", lead: true, text: "The previous lesson covered the rules Python enforces. This one covers the conventions it does not. Code that follows them is easier to read, and you read far more code than you write, including your own from last month." },
      ],
    },
    {
      id: "pep8",
      short: "PEP 8",
      title: "PEP 8: the style guide",
      minutes: 3,
      blocks: [
        { type: "p", text: "A PEP, a Python Enhancement Proposal, is a document that describes a feature or a convention in the Python world. PEP 8, titled Style Guide for Python Code, is the one about how code should look. The tutorial points beginners to it, and most Python projects follow it." },
        { type: "table", columns: ["The convention", "Example"], rows: [
          { label: "Indent with four spaces", cells: ["Each level of indentation is four spaces. Spaces are preferred over tabs.", "    print(\"hi\")"] },
          { label: "Keep lines short", cells: ["At most 79 characters for code, and 72 for long comments and docstrings. Teams may agree on a longer limit.", "A line that wraps in a small editor is too long."] },
          { label: "Spaces around operators", cells: ["One space on each side of =, + and comparisons. No space inside brackets, and none before a comma.", "total = price + tax"] },
          { label: "Blank lines", cells: ["Two blank lines around top-level functions and classes, which you will meet later.", "Single blank lines separate the steps of a program."] },
          { label: "Imports at the top", cells: ["One module per import line, grouped at the top of the file.", "import os\nimport sys"] },
        ] },
        { type: "h3", text: "Naming conventions" },
        { type: "table", columns: ["Style", "Example"], rows: [
          { label: "Variables and functions", cells: ["lowercase words joined with underscores", "user_name, total_price"] },
          { label: "Constants", cells: ["capital letters joined with underscores", "MAX_RETRIES"] },
          { label: "Classes", cells: ["each word capitalised, no underscores", "ShoppingCart"] },
          { label: "Modules", cells: ["short lowercase names", "math, random"] },
        ] },
        { type: "p", text: "Avoid the single letters l, O and I as names, because they look like digits." },
        { type: "p", text: "The same two lines, before and after:" },
        { type: "code", filename: "harder.py", code: `x=5
y =  x+1
print( y )`, output: "6", outputLabel: "Output (it works, but it is harder to read)" },
        { type: "code", filename: "easier.py", code: `x = 5
y = x + 1
print(y)`, output: "6", outputLabel: "Output (the same)" },
        { type: "aside", title: "Consistency beats a rule", text: "PEP 8 itself says that a foolish consistency is not the goal. Being consistent with the guide matters, being consistent within your project matters more, and being consistent inside one file matters most. It is fine to break a rule when following it would make the code harder to read, or when the code around it already does something else. A team’s own guide wins over PEP 8." },
        { type: "p", text: "You do not need to check all of this by eye. Tools such as [Ruff](https://docs.astral.sh/ruff/) and [Black](https://black.readthedocs.io/) can check or fix layout for you, and many editors can run them each time you save. For now, practise typing it right." },
        { type: "internals", title: "The Zen of Python", blocks: [
          { type: "p", text: "PEP 20, The Zen of Python, is a short list of guiding thoughts. Run the line below in a terminal and read them. One of them, “Readability counts”, is the reason PEP 8 exists." },
          { type: "code", lang: "bash", code: "python -m this", verify: false, reason: "Prints a fixed text to the terminal." },
        ] },
      ],
    },
    {
      id: "print-input",
      short: "print and input",
      title: "print and input",
      minutes: 2,
      blocks: [
        { type: "p", text: "You have used print since the first lesson. It can show several values, and two options control how it does so. sep is placed between the values, and is a single space unless you change it. end is placed after the last value, and is a new line unless you change it." },
        { type: "code", filename: "options.py", code: `print("a", "b", sep="-")
print("c", end="!")
print("d")`, output: `a-b
c!d`, note: "sep and end must be written with their names. The second line did not move to a new line, so d continued after the exclamation mark." },
        { type: "p", text: "input reads a line that a person types and gives it back as text. You can store it in a name. It always returns text, even if the person typed digits, and you will learn to convert it in Module 2." },
        { type: "code", lang: "repl", code: `>>> name = input()
Asha
>>> name
'Asha'`, note: "The line Asha is what you type, so do not type the >>> part, and expect the reply to start on a new line.", verify: false, reason: "Reads from the keyboard." },
      ],
    },
    {
      id: "first-program",
      short: "First program",
      title: "Your first complete program",
      minutes: 2,
      blocks: [
        { type: "p", text: "This program uses what the last six lessons covered: a docstring, comments, a name, input and print. Save it as welcome.py and run it. When it asks, type your name." },
        { type: "code", filename: "welcome.py", code: `"""Ask for a name and greet the user."""

# Ask the question, then read the answer.
print("What is your name?")
name = input()

print("Hello,", name)
print("Welcome to Python!")`, stdin: "Asha\n", output: `What is your name?
Hello, Asha
Welcome to Python!`, outputLabel: "Output (your own name will appear instead of Asha)", note: "In your terminal, the name you typed also shows up on its own line after the question." },
        { type: "list", items: [
          { title: "The docstring", text: "Says what the whole file is for." },
          { title: "The comment", text: "Explains the step that follows. It does not repeat the code." },
          { title: "name", text: "A lowercase name that says what it holds." },
          { title: "print(\"Hello,\", name)", text: "Two values with the default separator, so a space appears between them." },
        ] },
      ],
    },
    {
      id: "mistakes",
      short: "Common mistakes",
      title: "Common mistakes at this stage",
      minutes: 1,
      blocks: [
        { type: "list", items: [
          { title: "Cramming lines together", text: "Spaces around operators are free and make code much easier to scan." },
          { title: "Misleading names", text: "A name such as x or data tells the reader nothing. Say what it holds." },
          { title: "Comments that repeat the code", text: "# print the name above print(name) adds nothing. Say why, or leave it out." },
          { title: "Treating input as a number", text: "input returns text. Adding 1 to it fails, and Module 2 shows how to convert it." },
        ] },
      ],
    },
    {
      id: "practice",
      short: "Practice",
      title: "Practice",
      minutes: 4,
      blocks: [
        {
          type: "exercise", id: "predict-options", kind: "predict", title: "Separators and endings",
          prompt: "What does this print?",
          code: `print("x", "y", "z", sep="")
print("one", end=" ")
print("two")`,
          filename: "e1.py", expected: `xyz
one two`,
          hints: ["sep=\"\" puts nothing between the values.", "end=\" \" ends the first print with a space instead of a new line."],
          solution: { code: `print("x", "y", "z", sep="")
print("one", end=" ")
print("two")`, output: `xyz
one two`, explanation: "With an empty separator the letters join up. The second print ends with a space, so the third starts on the same line." },
        },
        {
          type: "exercise", id: "fix-style", kind: "fix", title: "Tidy it up",
          prompt: "This program works, but its layout breaks PEP 8. Rewrite it with spaces around the operators and none inside the brackets, without changing the output.",
          code: `price=20
tax =  price*2
print( price+tax )`,
          filename: "e2.py", expected: "60",
          hints: ["One space on each side of =, * and +.", "print( price+tax ) has spaces just inside the brackets."],
          solution: { code: `price = 20
tax = price * 2
print(price + tax)`, output: "60", explanation: "The behaviour is the same. Only the layout changed, which is what a formatter would do for you." },
        },
        {
          type: "exercise", id: "complete-input", kind: "complete", title: "Read a name",
          prompt: "Replace the underscores so that the program asks for a name and then greets that person. When it runs, type Asha.",
          code: `print("What is your name?")
name = ___()
print("Hello, " + name)`,
          filename: "e3.py", stdin: "Asha\n", expected: `What is your name?
Hello, Asha`,
          hints: ["The function that reads a line from the keyboard has the same name as in the lesson."],
          solution: { code: `print("What is your name?")
name = input()
print("Hello, " + name)`, output: `What is your name?
Hello, Asha`, explanation: "input() waits for a line and returns it as text, which the program joins to Hello, ." },
        },
        {
          type: "exercise", id: "build-card", kind: "build", title: "Make a name card",
          prompt: "A ready-made function card(name, role) is waiting in exercises.py of the practice pack. Replace its three dots with a line that returns the name, then a dash with a space on each side, then the role. For example, card(\"Asha\", \"Engineer\") should return Asha - Engineer. You have not met functions yet (that is Module 6), so only the line inside matters here. Then check your answer with the pack’s tests.",
          starter: `def card(name, role):
    """Return the name and role as one line, like "Asha - Engineer"."""
    ...`,
          code: `def card(name, role):
    ...

print(card("Asha", "Engineer"))`,
          filename: "e4.py", expected: "Asha - Engineer",
          hints: ["return gives back the value of what follows it.", "Join text with +, and put the dash inside quotes: \" - \"."],
          solution: { code: `def card(name, role):
    """Return the name and role as one line, like "Asha - Engineer"."""
    return name + " - " + role

print(card("Asha", "Engineer"))`, output: "Asha - Engineer", explanation: "The + joins three pieces of text into one, and return hands the result back so that print, or a test, can use it." },
          tests: `def test_joins_name_and_role(self):
    self.assertEqual(ex.card("Asha", "Engineer"), "Asha - Engineer")

def test_other_values(self):
    self.assertEqual(ex.card("Ravi", "Designer"), "Ravi - Designer")

def test_returns_text(self):
    self.assertIsInstance(ex.card("Mei", "Analyst"), str)`,
        },
        { type: "pack", slug: "m01", title: "Module 1 practice pack", text: "The name card exercise and its tests. More exercises join this pack as you move through Module 1." },
        {
          type: "exercise", id: "challenge-sep", kind: "challenge", title: "One line, no loop",
          prompt: "Print the numbers 1 to 5 on a single line, separated by commas with no spaces: 1,2,3,4,5. Use one print call and no repetition.",
          code: `# one print call`,
          filename: "e5.py", expected: "1,2,3,4,5",
          hints: ["print accepts any number of values.", "Which option changes what goes between the values?"],
          solution: { code: `print(1, 2, 3, 4, 5, sep=",")`, output: "1,2,3,4,5", explanation: "sep replaces the default space between the values with a comma." },
        },
        {
          type: "exercise", id: "predict-comment", kind: "predict", title: "Comment or text?",
          prompt: "What does this print?",
          code: `print("a # b")  # print("c")`,
          filename: "e6.py", expected: "a # b",
          hints: ["A # inside quotes is part of the text.", "A # after the code starts a comment."],
          solution: { code: `print("a # b")  # print("c")`, output: "a # b", explanation: "The first # is inside a piece of text, so it is shown. The second # starts a comment, so the second print never runs." },
        },
      ],
    },
  ],
  takeaways: [
    "PEP 8 is the community’s style guide: four-space indentation, short lines, spaces around operators, and clear names.",
    "Variables and functions use lowercase_with_underscores, classes use CapWords, and constants use ALL_CAPS.",
    "Consistency matters more than any one rule, and a team’s guide beats PEP 8.",
    "print takes sep and end to control how values are joined and how the line ends. input reads a line and returns text.",
    "A complete small program: a docstring, a comment where it helps, a clear name, input and print.",
  ],
  next: { id: "m01-review", connection: "That is the last lesson of the module. Next you review it, take the quiz, see the ideas in a real project, and build a small program of your own." },
  references: [
    { title: "PEP 8: Style Guide for Python Code", author: "Guido van Rossum, Barry Warsaw and Alyssa Coghlan", url: "https://peps.python.org/pep-0008/", note: "The full guide." },
    { title: "PEP 20: The Zen of Python", author: "Tim Peters", url: "https://peps.python.org/pep-0020/", note: "Guiding principles, printed by import this." },
    { title: "Built-in functions: print and input", author: "Python Software Foundation", url: "https://docs.python.org/3/library/functions.html", note: "The parameters of print and the behaviour of input." },
  ],
});
