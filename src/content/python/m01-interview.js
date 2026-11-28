// Python course, Module 1 interview questions. Answers use only facts established in Module 1 and its sources.
import { makePythonPage } from "./_kit.js";

export default makePythonPage({
  id: "m01-interview",
  number: 8,
  module: 1,
  kind: "interview",
  eyebrow: "Module 1 · Interview questions",
  title: "Module 1 interview questions: Introduction to Python",
  subtitle: "Questions asked about Python basics, with answers",
  introduction:
    "These are the questions people are asked about the ideas in Module 1, in job interviews and in everyday conversations with colleagues. Cover each answer, say yours out loud, and then open it to compare.",
  minutes: 15,
  objectives: [
    "Explain Python’s basics in plain words, out loud",
    "Compare Python 2 and Python 3, and CPython and other implementations",
    "Describe how a Python file is run, including bytecode and caching",
    "Answer follow-up questions about syntax, names and style",
  ],
  sections: [
    {
      id: "introduction",
      short: "Introduction",
      title: "How to use this page",
      blocks: [
        { type: "p", lead: true, text: "A good answer is short, correct and then stops. Aim for two or three sentences, add a tiny example if it helps, and be ready for the follow-up question." },
        { type: "list", items: [
          { title: "Say it first", text: "Answer out loud before opening the answer. Speaking exposes gaps that reading hides." },
          { title: "Mind the level", text: "Basic questions are warm-ups, and intermediate and advanced ones check that you understand why, not only what." },
          { title: "Be honest about limits", text: "“I would check the documentation for the exact version” is a good answer when it is true." },
        ] },
      ],
    },
    {
      id: "basic",
      short: "Basic",
      title: "Basic questions",
      minutes: 4,
      blocks: [
        { type: "qa", items: [
          { q: "What is Python?", level: "basic", a: ["Python is a general-purpose programming language that is designed to be readable. The Python documentation describes it as interpreted, interactive and object-oriented, and it also supports procedural and functional styles.", "It was created by Guido van Rossum, who began it in 1989, and it is looked after by the Python Software Foundation."] },
          { q: "Is Python compiled or interpreted?", level: "basic", a: ["Both, in a way. In CPython your source is first compiled to bytecode, and then a virtual machine runs the bytecode. Because that machine interprets the instructions, Python is usually called interpreted.", "The bytecode is not machine code, so your processor cannot run it directly."] },
          { q: "What is the difference between interactive mode and script mode?", level: "basic", a: ["In interactive mode you type one statement at a time at the >>> prompt, and the result of each expression is printed for you. In script mode you give the interpreter a file, which it runs from top to bottom, and only what print shows appears.", "So a line such as 2 + 3 shows 5 at the prompt, but nothing in a script."] },
          { q: "How does Python group statements into blocks?", level: "basic", a: ["With indentation. A line that ends in a colon starts a block, and the lines indented under it belong to that block. The convention is four spaces per level, and tabs and spaces must not be mixed in a way that makes the meaning depend on tab width."] },
          { q: "How do you write a comment, and how is a docstring different?", level: "basic", a: ["A comment starts with # and runs to the end of the line. Python ignores it. A docstring is a string, in triple double quotes, that is the first statement of a module, function or class. Python keeps it, so it is available as __doc__ and to the help system.", "Comments explain why the code does something. Docstrings describe what a module, function or class is for."], code: { code: `"""Greets the user."""

print(__doc__)  # the docstring is a real value`, output: "Greets the user." } },
          { q: "What is PEP 8?", level: "basic", a: ["PEP 8 is the Python style guide, a Python Enhancement Proposal that describes how Python code should be laid out and named. Its headline rules are four spaces per indentation level, lines of at most 79 characters, spaces around operators, and lowercase_with_underscores for variables and functions.", "It is a convention, not something Python enforces, and a team’s own guide takes precedence over it."] },
        ] },
      ],
    },
    {
      id: "intermediate",
      short: "Intermediate",
      title: "Intermediate questions",
      minutes: 5,
      blocks: [
        { type: "qa", items: [
          { q: "What are the main differences between Python 2 and Python 3?", level: "intermediate", a: ["Python 3.0, released on 3 December 2008, was deliberately not backward compatible. Three of its headline changes are that print became a function, that text became a Unicode str type and binary data became bytes, and that / between integers gives a decimal result.", "Python 2 was retired on 1 January 2020, so new work should always use Python 3."], code: { code: `print(1 / 2)
print(7 // 2)`, output: `0.5
3` } },
          { q: "What is CPython, and are there other implementations?", level: "intermediate", a: ["CPython is the reference implementation that python.org distributes, and the one almost everyone means by “Python”. Others include PyPy, which has a JIT compiler, Jython on the Java Virtual Machine, IronPython on .NET, MicroPython for microcontrollers, and GraalPy, an embeddable runtime for Java.", "They aim to run the same language, but a library may not support every implementation, so you check before you rely on one."] },
          { q: "What is bytecode, and what is __pycache__?", level: "intermediate", a: ["Bytecode is the compact internal form that the compiler produces from your source, and that the virtual machine runs. For modules you import, CPython saves it in .pyc files inside a __pycache__ folder, with the Python version in the name, such as module.cpython-312.pyc.", "It makes loading faster. It does not make the program run faster, and the script you start directly is not saved."] },
          { q: "What is in sys.argv?", level: "intermediate", a: ["A list of text values. Item 0 is the script’s name, and the items after it are the arguments you typed on the command line. They are always text, even if they look like numbers."], code: { code: `import sys

print(len(sys.argv))`, output: "1" } },
          { q: "What does it mean that Python is dynamically typed?", level: "intermediate", a: ["You do not declare the type of a name. A name is a label, and it can refer to a value of any type, and later to a value of a different type. The type belongs to the value, not to the name."], code: { code: `x = 5
print(type(x).__name__)
x = "five"
print(type(x).__name__)`, output: `int
str` } },
          { q: "What do -c, -m and -i do when you start Python?", level: "intermediate", a: ["-c runs the statements in the text that follows it. -m finds a module and runs it as a program. -i runs a script (or -c or -m) and then leaves you at the interactive prompt, with the script’s names still defined."] },
        ] },
      ],
    },
    {
      id: "advanced",
      short: "Advanced",
      title: "Advanced questions",
      minutes: 4,
      blocks: [
        { type: "qa", items: [
          { q: "A file prints a line and then has a syntax error further down. Why is nothing printed?", level: "advanced", a: ["CPython compiles the whole file before it runs any of it. A syntax error, including an indentation error, is found at compile time, so the first line never runs. An error that is only found when a statement executes, such as dividing by zero, is a run-time error, and everything before it has already run."] },
          { q: "Can you depend on the bytecode CPython produces?", level: "advanced", a: ["No. The documentation of the dis module says that bytecode is an implementation detail of CPython and that there is no guarantee it stays the same between versions. You can read it to learn how Python works, but code should not rely on it."] },
          { q: "\"class\".isidentifier() is True. Why can you not name a variable class?", level: "advanced", a: ["isidentifier only checks that a string has the right shape: letters, digits and underscores, not starting with a digit. class has that shape but is also a keyword, which is reserved. To judge whether a word is usable as a name you also check keyword.iskeyword."], code: { code: `import keyword

print("class".isidentifier())
print(keyword.iskeyword("class"))`, output: `True
True` } },
          { q: "How does CPython decide whether to recompile an imported module?", level: "advanced", a: ["It compares the modification time of the source file with the time recorded in the cached .pyc file. If the source is newer, it recompiles and updates the cache. The check is automatic, so you never need to delete .pyc files to see a change."] },
          { q: "Is Python slow?", level: "advanced", a: ["It depends on the work. Python trades some speed for ease of use, so a program that does heavy raw calculation in pure Python can be slower than the same program in a language compiled to machine code. Most programs spend their time waiting for files, networks and people, and for those the difference rarely matters.", "When speed does matter, you can use libraries that do the heavy work in faster code, an implementation with a JIT compiler such as PyPy, or measure first and optimise only the real bottleneck. Module 31 covers this."] },
          { q: "Why does PEP 8 say that consistency can matter more than following it?", level: "advanced", a: ["Because the point of the guide is readable code. PEP 8 says that consistency with the guide matters, consistency within a project matters more, and consistency within one module or function matters most. It lists good reasons to break a rule, such as when following it makes the code harder to read or when the surrounding code already does otherwise."] },
        ] },
      ],
    },
  ],
  takeaways: [
    "Python is compiled to bytecode and then run by a virtual machine, so it is both compiled and interpreted.",
    "Know the two modes, the three command-line options, and what sys.argv holds.",
    "Be able to explain Python 2 and Python 3, and CPython and the other implementations, in a few sentences each.",
    "Syntax errors appear at compile time, before any output. Other errors appear when the statement runs.",
    "isidentifier checks a name’s shape, keyword.iskeyword checks whether it is reserved, and PEP 8 is a convention.",
  ],
  references: [
    { title: "General Python FAQ", author: "Python Software Foundation", url: "https://docs.python.org/3/faq/general.html", note: "What Python is and where it came from." },
    { title: "PEP 8: Style Guide for Python Code", author: "Guido van Rossum, Barry Warsaw and Alyssa Coghlan", url: "https://peps.python.org/pep-0008/", note: "The style guide." },
    { title: "dis: disassembler for Python bytecode", author: "Python Software Foundation", url: "https://docs.python.org/3/library/dis.html", note: "Bytecode is an implementation detail." },
  ],
});
