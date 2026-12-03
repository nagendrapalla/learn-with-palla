// Python course, Module 1, Lesson 2: One language, several implementations.
// Implementation descriptions follow python.org/download/alternatives; no maintenance status is claimed.
import { makePythonPage } from "./_kit.js";

export default makePythonPage({
  id: "m01-implementations-and-tools",
  number: 2,
  module: 1,
  eyebrow: "Lesson 2 · Module 1",
  packSlug: "m01",
  title: "One language, several implementations",
  subtitle: "CPython and the others, Python versions, editors and IDEs",
  introduction:
    "“Python” names both a language and the programs that run it. This lesson separates the two, shows how to ask your own Python which one it is, and compares the tools you can write code in.",
  minutes: 10,
  objectives: [
    "Explain the difference between a language and an implementation",
    "Name the main implementations of Python and what each is for",
    "Ask your Python which implementation and version it is",
    "Choose between a text editor and an IDE for this course",
    "Know where the setup steps for your computer are",
  ],
  sections: [
    {
      id: "introduction",
      short: "Introduction",
      title: "A language is not a program",
      blocks: [
        { type: "p", lead: true, text: "When you type python file.py, a program on your computer reads the file and does what it says. That program is not “Python the language”. It is one implementation of it. There are several, and for nearly everything in this course you can ignore the difference. It still helps to know it exists." },
        { type: "p", text: "Setting up your computer, including installing Python and choosing an editor, is covered on [the setup page](/analyst/python/set-up-python-on-your-computer). This lesson explains the choices behind those steps." },
      ],
    },
    {
      id: "language-vs-implementation",
      short: "Language and implementation",
      title: "The language and the programs that run it",
      minutes: 2,
      blocks: [
        { type: "p", text: "The Python language is a description: what the words mean, how the code is laid out, what each built-in does. An implementation is a real program that follows that description. Different implementations can run the same Python code, in different ways and for different purposes." },
        { type: "aside", title: "An analogy, and where it breaks", text: "A piece of sheet music is the language, and an orchestra playing it is an implementation. Two orchestras can play the same piece on different instruments. The analogy breaks because sheet music is fixed, while Python keeps changing, so an implementation can support an older version of the language than the newest one." },
        { type: "p", text: "The implementation you get from python.org, and almost certainly the one on your computer, is called CPython. It is the reference implementation, the one that the others are compared with, and the one this whole course uses." },
        { type: "code", filename: "which.py", code: `import platform
import sys

print(platform.python_implementation())
print(sys.implementation.name)`, output: `CPython
cpython`, note: "Your Python answers about itself. platform and sys are modules of the standard library, which you will meet again in Module 18." },
      ],
    },
    {
      id: "implementations",
      short: "The main ones",
      title: "The main implementations",
      minutes: 2,
      blocks: [
        { type: "p", text: "python.org lists these alternatives. They are described here in the page’s own terms, and nothing is claimed about how current each one is. Check a project’s own site before relying on it." },
        { type: "table", columns: ["What it is", "Why you might use it"], rows: [
          { label: "CPython", cells: ["The traditional, reference implementation, from python.org", "The default. Everything in this course. Most libraries are written for it."] },
          { label: "PyPy", cells: ["A fast implementation of Python with a JIT compiler", "Long-running programs that spend a lot of time calculating."] },
          { label: "MicroPython", cells: ["Python for microcontrollers and in the web browser", "Small devices that have very little memory."] },
          { label: "Jython", cells: ["Python running on the Java Virtual Machine", "Mixing Python with Java code."] },
          { label: "IronPython", cells: ["Python running on .NET", "Mixing Python with .NET code."] },
          { label: "GraalPy", cells: ["An embeddable Python runtime for Java", "Running Python inside a Java application."] },
        ] },
        { type: "p", text: "A JIT (just-in-time) compiler turns the parts of a program that run often into faster machine code while the program is running. You do not need it yet, but you will see the idea again in the performance module." },
        { type: "aside", tone: "warn", title: "Compatibility is not automatic", text: "A different implementation may not support every library that works on CPython, and may support an older version of the language. If your code relies on a library written partly in C, check that your implementation supports it before you commit to it." },
      ],
    },
    {
      id: "versions",
      short: "Versions",
      title: "Which version are you running?",
      minutes: 2,
      blocks: [
        { type: "p", text: "A version has three numbers, such as 3.13.2: the major, minor and micro parts. For this course, the first two matter. Python 3.12 or newer is ideal, and 3.11 will do. When a lesson needs a newer version, its code carries a badge such as “Python 3.10+”." },
        { type: "code", filename: "version.py", code: `import sys

print(sys.version_info.major)
print(sys.version_info.major >= 3)`, output: `3
True`, note: "version_info holds the version as numbers. The first line prints the major number, which is 3 for every Python 3. The second asks a yes-or-no question and prints True or False." },
        { type: "p", text: "The same information is available from the terminal. This is the command you used on the setup page:" },
        { type: "code", lang: "bash", code: "python --version", verify: false, reason: "The version depends on the machine.", note: "Use python3 on macOS and Linux, or uv run python --version if you installed Python with uv." },
        { type: "p", text: "New versions arrive once a year, and each one is supported for a limited time. [The status of Python versions](https://devguide.python.org/versions/) shows which are current, which only receive security fixes, and which have ended." },
      ],
    },
    {
      id: "tools",
      short: "Editors and IDEs",
      title: "Choosing where you write code",
      minutes: 2,
      blocks: [
        { type: "p", text: "Python files are plain text, so the tool you write them in is a matter of comfort. There are two broad kinds." },
        { type: "pair", columns: [
          { title: "Code editor", style: "check", items: ["Light and quick to open", "Colours the code and helps with indentation", "Gets extra abilities from extensions", "Examples: [Visual Studio Code](https://code.visualstudio.com/), IDLE"] },
          { title: "IDE", style: "check", items: ["An integrated development environment, with more built in", "Runs, tests and debugs your code in one window", "Understands a whole project, not only one file", "Example: [PyCharm](https://www.jetbrains.com/pycharm/)"] },
        ] },
        { type: "p", text: "For this course, any of them will do, and a plain editor plus a terminal is the best way to see what is really happening. You can move to a larger tool when you want one." },
        { type: "internals", title: "What sys.implementation tells you", blocks: [
          { type: "p", text: "sys.implementation is an object that describes the implementation in use. Besides name, it has a version and a cache_tag, which Python uses to name its saved bytecode files. You will see the cache tag in Lesson 4." },
          { type: "code", lang: "repl", code: ">>> import sys\n>>> sys.implementation.name\n'cpython'" },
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
          { title: "Not knowing which Python you are running", text: "A computer can have several. If a command behaves oddly, run python -c \"import sys; print(sys.executable)\" to see which one answered." },
          { title: "Assuming every library works everywhere", text: "A library can depend on a particular implementation or version. The library’s page says which." },
          { title: "Picking a heavy tool too early", text: "A large IDE has many buttons that hide how Python actually runs. Start simple and add tools when you feel their absence." },
        ] },
      ],
    },
    {
      id: "practice",
      short: "Practice",
      title: "Practice",
      minutes: 4,
      blocks: [
        { type: "p", text: "These need only the Python you installed. Run each one in a file." },
        {
          type: "exercise", id: "predict-impl", kind: "predict", title: "Which implementation?",
          prompt: "Assuming you run this on the Python from python.org, what does it print?",
          code: `import sys
print(sys.implementation.name)`,
          filename: "e1.py", expected: "cpython",
          hints: ["The lesson says which implementation the standard download is."],
          solution: { code: `import sys
print(sys.implementation.name)`, output: "cpython", explanation: "The name is written in lower case. platform.python_implementation() returns the same idea with a capital C and P: CPython." },
        },
        {
          type: "exercise", id: "predict-major", kind: "predict", title: "The major number",
          prompt: "What does this print on any Python 3?",
          code: `import sys
print(sys.version_info.major)`,
          filename: "e2.py", expected: "3",
          hints: ["Python 3.12, 3.13 and 3.14 all share the same major number."],
          solution: { code: `import sys
print(sys.version_info.major)`, output: "3", explanation: "In 3.13.2 the major part is 3, the minor part is 13 and the micro part is 2." },
        },
        {
          type: "exercise", id: "fix-import", kind: "fix", title: "A missing import",
          prompt: "This program should print 3 but stops with a NameError. Read the message, and fix the program.",
          code: `print(sys.version_info.major)`,
          filename: "e3.py", expected: "3",
          hints: ["The error says that a name is not defined. Which name?", "A module has to be imported before you use its name."],
          solution: { code: `import sys
print(sys.version_info.major)`, output: "3", explanation: "sys is a module. Python only knows its name after import sys has run, so the import goes first." },
        },
        {
          type: "exercise", id: "complete-platform", kind: "complete", title: "Ask platform",
          prompt: "Replace the underscores so that the program prints CPython.",
          code: `import ___
print(___.python_implementation())`,
          filename: "e4.py", expected: "CPython",
          hints: ["The same module name goes in both gaps.", "Its name appears in the lesson, in the first example."],
          solution: { code: `import platform
print(platform.python_implementation())`, output: "CPython", explanation: "import platform loads the module, and platform.python_implementation() asks it which implementation is running." },
        },
        {
          type: "exercise", id: "build-recent", kind: "build", title: "Is this Python 3?",
          prompt: "Write a program that prints True when you are running Python 3 or newer, using sys.version_info.major and a comparison with >=.",
          code: `import sys
# print the answer here`,
          filename: "e5.py", expected: "True",
          hints: ["A comparison such as 5 >= 3 produces True or False, and print can show it."],
          solution: { code: `import sys
print(sys.version_info.major >= 3)`, output: "True", explanation: "The comparison runs first and produces a True or False value, and print shows it." },
        },
        {
          type: "exercise", id: "challenge-upper", kind: "challenge", title: "Shout the name",
          prompt: "Print the implementation name in capital letters, so that it shows CPYTHON. Look up what you can add after a piece of text to change its case.",
          code: `import sys
# ...`,
          filename: "e6.py", expected: "CPYTHON",
          hints: ["Text has built-in abilities called methods, which you call with a dot and brackets after the value.", "The method you want has upper in its name."],
          solution: { code: `import sys
print(sys.implementation.name.upper())`, output: "CPYTHON", explanation: "name is a piece of text, and text has an upper method that returns a capitalised copy. You will learn text methods properly in Module 5." },
        },
      ],
    },
  ],
  takeaways: [
    "Python the language and the program that runs it are different things. The program is an implementation.",
    "CPython, from python.org, is the reference implementation and the one used in this course.",
    "PyPy, MicroPython, Jython, IronPython and GraalPy exist for particular needs, such as speed, tiny devices or running alongside Java or .NET.",
    "sys.version_info and sys.implementation.name tell you which Python is answering.",
    "Any editor is fine to start with. An IDE adds convenience, not capability.",
  ],
  next: { id: "m01-interpreter-modes", connection: "You know which program runs your code. Next you see the two ways of talking to it: one line at a time, or a whole file at once." },
  references: [
    { title: "Alternative Python Implementations", author: "Python Software Foundation", url: "https://www.python.org/download/alternatives/", note: "The list of implementations and how python.org describes them." },
    { title: "sys.implementation", author: "Python Software Foundation", url: "https://docs.python.org/3/library/sys.html#sys.implementation", note: "What the object contains." },
    { title: "Status of Python versions", author: "Python Developer’s Guide", url: "https://devguide.python.org/versions/", note: "Which versions are current." },
  ],
});
