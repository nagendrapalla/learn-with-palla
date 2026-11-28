// Python course, Module 1, Lesson 5: Indentation, comments and names are Python's grammar.
// Rules follow the Python language reference (lexical analysis) and PEP 257 (docstrings).
import { makePythonPage } from "./_kit.js";

export default makePythonPage({
  id: "m01-syntax-basics",
  number: 5,
  module: 1,
  eyebrow: "Lesson 5 · Module 1",
  packSlug: "m01",
  title: "Indentation, comments and names are Python’s grammar",
  subtitle: "Syntax, indentation, comments, docstrings, keywords and identifiers",
  introduction:
    "Every language has rules for how a line is laid out and what a word may be. This lesson covers the rules that decide whether your Python is accepted: how lines and indentation work, how to leave notes, which words are reserved, and how to name things.",
  minutes: 12,
  objectives: [
    "Write statements on lines, and continue a long one over several lines",
    "Use indentation to group code, and fix an indentation error",
    "Write comments and a docstring, and say how they differ",
    "List what makes a valid name, and say why class cannot be one",
    "Check names and keywords with isidentifier and the keyword module",
  ],
  sections: [
    {
      id: "introduction",
      short: "Introduction",
      title: "Grammar before programs",
      blocks: [
        { type: "p", lead: true, text: "Lesson 4 showed that Python checks your file before it runs anything. This lesson is about what it checks. The rules are few, and they are strict, so it is worth learning them properly once." },
      ],
    },
    {
      id: "lines",
      short: "Lines",
      title: "Statements and lines",
      minutes: 2,
      blocks: [
        { type: "p", text: "A Python program is a list of statements, and normally one statement sits on one line. You do not end lines with a semicolon. A new line ends the statement." },
        { type: "p", text: "A line that gets too long can be continued. The tidy way is to break it inside brackets, where Python knows the statement is not finished yet. A backslash at the very end of a line also joins it to the next, but brackets are easier to read." },
        { type: "code", filename: "long.py", code: `total = (1 + 2 +
         3 + 4)
print(total)`, output: "10", note: "The bracket after the equals sign is still open at the end of the first line, so the statement carries on to the second." },
        { type: "p", text: "Blank lines are ignored, so use them to separate steps. Spaces between the parts of a line do not change the meaning either, so 1+2 and 1 + 2 mean the same. Only spaces at the start of a line matter, and that is the next idea." },
      ],
    },
    {
      id: "indentation",
      short: "Indentation",
      title: "Indentation groups code",
      minutes: 3,
      blocks: [
        { type: "p", text: "Many languages use braces to group statements. Python uses indentation, the spaces at the start of a line. Lines indented the same amount belong together, and a line that ends in a colon expects an indented group underneath." },
        { type: "p", text: "You have not met if yet (that is Module 4), but it makes the idea easy to see. Read this as: when the condition is true, do the indented lines." },
        { type: "code", filename: "blocks.py", code: `if 3 > 2:
    print("yes")
    print("this is also inside")
print("this is outside")`, output: `yes
this is also inside
this is outside`, note: "The two indented lines run only when the condition is true. The last line is not indented, so it always runs." },
        { type: "list", items: [
          { title: "Use four spaces for each level", text: "This is the Python community’s convention, and the next lesson says more. Most editors insert them when you press Tab." },
          { title: "Be consistent within a block", text: "Every line of a group must have the same indentation. Python raises an IndentationError if a line is indented when it should not be, or if a block that needs indentation has none." },
          { title: "Do not mix tabs and spaces", text: "A tab counts as moving to the next multiple of eight columns, which looks different in different editors. Python refuses code where the meaning would depend on that width, with a TabError." },
        ] },
        { type: "aside", title: "An analogy, and where it breaks", text: "Indentation is like the indented items of a list in a document: the indent shows what belongs under what. It breaks because in a document an indent is only decoration, while in Python it changes what the program does." },
        { type: "internals", title: "How Python tracks indentation", blocks: [
          { type: "p", text: "Behind the scenes, the compiler keeps a stack of indentation levels. When a line is indented more than the last one, it begins a new group. When it is indented less, groups end, and the new indentation must match one of the levels already on the stack. If it matches none, Python reports an error. IndentationError is a kind of SyntaxError, and TabError is a kind of IndentationError:" },
          { type: "code", lang: "repl", code: ">>> IndentationError.__mro__[1].__name__\n'SyntaxError'\n>>> TabError.__mro__[1].__name__\n'IndentationError'" },
        ] },
      ],
    },
    {
      id: "comments",
      short: "Comments and docstrings",
      title: "Comments and docstrings",
      minutes: 2,
      blocks: [
        { type: "p", text: "A comment starts with a # and runs to the end of the line. Python ignores it, so it is a place for notes to the next reader, who may be you in a month. A # inside text is just a character, not the start of a comment." },
        { type: "code", filename: "comments.py", code: `# Show a greeting
print("Hello")  # this note follows the code
print("# not a comment")`, output: `Hello
# not a comment` },
        { type: "p", text: "A docstring is different. It is a piece of text, written in triple double quotes, that is the very first statement of a module, function or class. Python keeps it, so tools and the help system can show it. For a whole file, it is the module’s docstring, and it is available as __doc__." },
        { type: "code", filename: "docstring.py", code: `"""Greets the user."""

print(__doc__)`, output: "Greets the user.", note: "The docstring is a real value that the program can read, which a comment never is." },
        { type: "pair", columns: [
          { title: "Comment", style: "check", items: ["Starts with #", "Ignored completely", "Explains why the code does something", "Can go anywhere"] },
          { title: "Docstring", style: "check", items: ["Text in triple quotes", "Kept as __doc__", "Describes what a module, function or class is for", "Must be the first statement of it"] },
        ] },
        { type: "p", text: "A good comment says why, not what. A note such as # add one to count only repeats the code, and goes out of date when the code changes. You will write docstrings for your own functions from Module 6." },
      ],
    },
    {
      id: "names",
      short: "Keywords and names",
      title: "Keywords and identifiers",
      minutes: 3,
      blocks: [
        { type: "p", text: "A name that you invent for a value, such as language or total, is called an identifier. Python has a short list of rules for them:" },
        { type: "list", items: [
          "They may contain letters, digits and the underscore.",
          "They cannot start with a digit, so 2nd is not valid but second is.",
          "They are case-sensitive, so age and Age are two different names.",
          "They cannot contain spaces or symbols such as -, so first-name is read as a subtraction.",
          "They cannot be a keyword.",
        ] },
        { type: "p", text: "A keyword is a word that Python reserves for its own use. Words such as if, for, class, def, import and return already mean something, so you cannot use them as names. Python 3 has 35 of them. You do not need to memorise the list. Python can tell you:" },
        { type: "code", filename: "names.py", code: `import keyword

print(len(keyword.kwlist))
print(keyword.iskeyword("class"))
print("total".isidentifier(), "2nd".isidentifier())`, output: `35
True
True False`, note: "kwlist is the list of keywords. iskeyword checks one word. isidentifier checks only the shape of a name, which is not the same as being allowed." },
        { type: "aside", tone: "warn", title: "A valid shape is not always a valid name", text: "\"class\".isidentifier() is True, because class is made of the right kinds of characters, yet you cannot use it as a name. To be sure a word is usable, check both: isidentifier and not iskeyword." },
        { type: "p", text: "Python also has a few soft keywords, such as match and case, which are reserved only in the place where they are used. You will meet them in Module 4." },
        { type: "h3", text: "Names that start with an underscore" },
        { type: "p", text: "A name that begins with an underscore, such as _total, is a signal to other programmers that it is for internal use. A name with double underscores on both sides, such as __doc__, is reserved for Python’s own purposes, so do not invent your own." },
      ],
    },
    {
      id: "mistakes",
      short: "Common mistakes",
      title: "Common mistakes at this stage",
      minutes: 1,
      blocks: [
        { type: "list", items: [
          { title: "Forgetting to indent after a colon", text: "A line that ends in a colon needs an indented line under it. The error names the line." },
          { title: "Indenting a line that should not be", text: "An unexpected indent is also an IndentationError." },
          { title: "Mixing tabs and spaces", text: "Set your editor to insert four spaces when you press Tab." },
          { title: "Using a keyword as a name", text: "class = 5 is a SyntaxError. Add a trailing underscore (class_) or choose a different word." },
          { title: "Misreading case", text: "Name and name are different. A NameError for a name you are sure you defined is often a capital letter." },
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
          type: "exercise", id: "predict-blocks", kind: "predict", title: "Which lines are inside?",
          prompt: "What does this print?",
          code: `if 3 > 2:
    print("yes")
    print("always")
print("end")`,
          filename: "e1.py", expected: `yes
always
end`,
          hints: ["3 > 2 is true. Which lines are indented under the if?"],
          solution: { code: `if 3 > 2:
    print("yes")
    print("always")
print("end")`, output: `yes
always
end`, explanation: "The condition is true, so both indented lines run. The last line is outside the group and runs regardless." },
        },
        {
          type: "exercise", id: "predict-case", kind: "predict", title: "Two names or one?",
          prompt: "What does this print?",
          code: `age = 30
Age = 31
print(age, Age)`,
          filename: "e2.py", expected: "30 31",
          hints: ["Names are case-sensitive.", "print with several values puts a space between them."],
          solution: { code: `age = 30
Age = 31
print(age, Age)`, output: "30 31", explanation: "age and Age are different names, each with its own value." },
        },
        {
          type: "exercise", id: "fix-indent", kind: "fix", title: "Indent the group",
          prompt: "This file stops with an IndentationError. Fix it so that it prints ok.",
          code: `if True:
print("ok")`,
          filename: "e3.py", expected: "ok",
          hints: ["Read the error. It says an indented block was expected.", "A line that ends with a colon needs the line below it to be indented."],
          solution: { code: `if True:
    print("ok")`, output: "ok", explanation: "The colon after if promises a group. Four spaces in front of print puts the line inside that group." },
        },
        {
          type: "exercise", id: "complete-doc", kind: "complete", title: "Write the docstring",
          prompt: "Replace the underscores with text, so that the program prints your sentence. For the checking below, use Greets the user.",
          code: `"""___"""

print(__doc__)`,
          filename: "e4.py", expected: "Greets the user.",
          hints: ["The text goes between the triple quotes, with nothing else around it."],
          solution: { code: `"""Greets the user."""

print(__doc__)`, output: "Greets the user.", explanation: "The first statement of the file is a string, so Python keeps it as __doc__, and print shows it." },
        },
        {
          type: "exercise", id: "build-identifiers", kind: "build", title: "Which names are valid in shape?",
          prompt: "Print the result of isidentifier() for each of these five words, one per line, in this order: total, 2nd, first-name, class, _hidden.",
          code: `# five lines, one per word`,
          filename: "e5.py", expected: `True
False
False
True
True`,
          hints: ["Call isidentifier on a piece of text like this: \"total\".isidentifier().", "Use five print calls."],
          solution: { code: `print("total".isidentifier())
print("2nd".isidentifier())
print("first-name".isidentifier())
print("class".isidentifier())
print("_hidden".isidentifier())`, output: `True
False
False
True
True`, explanation: "2nd starts with a digit and first-name contains a minus sign, so they fail. class has a valid shape, so isidentifier says True even though it is a reserved word." },
        },
        {
          type: "exercise", id: "challenge-keywords", kind: "challenge", title: "How many keywords?",
          prompt: "Use the keyword module to print how many keywords Python has. The answer is 35 on every recent Python 3.",
          code: `import keyword
# ...`,
          filename: "e6.py", expected: "35",
          hints: ["The lesson shows the list that holds them.", "len gives the number of items in a list."],
          solution: { code: `import keyword
print(len(keyword.kwlist))`, output: "35", explanation: "keyword.kwlist is a list of the keywords, and len counts its items." },
        },
      ],
    },
  ],
  takeaways: [
    "A statement normally sits on one line. Break long ones inside brackets.",
    "Indentation groups code: four spaces per level, the same within a block, and never tabs mixed with spaces.",
    "A comment starts with # and is ignored. A docstring is a first-statement string that Python keeps as __doc__.",
    "Names may contain letters, digits and underscores, cannot start with a digit, are case-sensitive and cannot be keywords.",
    "keyword.kwlist lists the 35 keywords. isidentifier checks a name’s shape, not whether it is reserved.",
  ],
  next: { id: "m01-style-and-first-program", connection: "You know the rules Python enforces. Next come the conventions it does not enforce but every Python programmer follows, and you write your first complete program." },
  references: [
    { title: "Lexical analysis", author: "Python Software Foundation", url: "https://docs.python.org/3/reference/lexical_analysis.html", note: "Lines, indentation, comments, identifiers and keywords." },
    { title: "PEP 257: Docstring Conventions", author: "David Goodger and Guido van Rossum", url: "https://peps.python.org/pep-0257/", note: "How to write docstrings." },
    { title: "keyword: testing for Python keywords", author: "Python Software Foundation", url: "https://docs.python.org/3/library/keyword.html", note: "kwlist and iskeyword." },
  ],
});
