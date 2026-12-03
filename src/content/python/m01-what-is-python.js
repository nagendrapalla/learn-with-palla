// Python course, Module 1, Lesson 1: What Python is, and why so many people use it.
// Facts come from the Python FAQ, the Python 2 sunset page, What's New in Python 3.0 and python.org/about (see references).
import { makePythonPage } from "./_kit.js";

export default makePythonPage({
  id: "m01-what-is-python",
  number: 1,
  module: 1,
  eyebrow: "Lesson 1 · Module 1",
  packSlug: "m01",
  title: "What Python is, and why so many people use it",
  subtitle: "Python, its history, its features and where it is used",
  introduction:
    "Python is a general-purpose programming language that is meant to be read easily. In this lesson you will meet its story, its main features and the kinds of work it is used for, and you will run your first few lines.",
  minutes: 10,
  objectives: [
    "Say what Python is in one or two sentences",
    "Place the key moments in Python’s history, including the move from Python 2 to Python 3",
    "Name the main features that make Python easy to start with",
    "Describe where Python is used, and where it is not the first choice",
    "Run short programs and predict what they print",
  ],
  sections: [
    {
      id: "introduction",
      short: "Introduction",
      title: "Why start with the story",
      blocks: [
        { type: "p", lead: true, text: "You can write Python without knowing where it came from. Knowing a little makes the rest easier, because many of Python’s choices (readable code, one obvious way to do things, a large standard library) were made on purpose, and the history explains why." },
        { type: "p", text: "This lesson is short on theory and long on small programs. Run each one, change a value, and run it again. If you have not set up Python yet, do that first with [the setup page](/analyst/python/set-up-python-on-your-computer)." },
      ],
    },
    {
      id: "what",
      short: "What it is",
      title: "What Python is",
      minutes: 2,
      blocks: [
        { type: "p", text: "The Python documentation describes Python as an interpreted, interactive, object-oriented programming language. Each of those words has a plain meaning, and you will learn all three in this course." },
        { type: "list", items: [
          { title: "Programming language", text: "A set of rules for writing instructions that a computer can follow, in a form people can read." },
          { title: "Interpreted", text: "Another program, the interpreter, reads your instructions and carries them out. You run your code directly, without a separate build step. Lesson 4 looks at what really happens." },
          { title: "Interactive", text: "You can type a line, see the result at once, and type the next. That makes it a good place to experiment." },
          { title: "Object-oriented", text: "Everything in Python is an object: a value that has a type and things it can do. You will not need this idea for a while, but it is why Python feels consistent." },
        ] },
        { type: "p", text: "Python also supports other styles of programming, such as procedural and functional, so you can pick whichever suits the problem. It runs on Linux and other Unix systems, macOS and Windows, and the same program normally behaves the same on all of them." },
        { type: "code", filename: "first.py", code: `print("Python is a programming language")
print(2 + 3)
print("py" * 3)`, output: `Python is a programming language
5
pypypy`, note: "Three lines, three results. print shows a value on the screen. The * between a piece of text and a number repeats the text." },
      ],
    },
    {
      id: "history",
      short: "History",
      title: "Where Python came from",
      minutes: 2,
      blocks: [
        { type: "p", text: "Python was created by Guido van Rossum. He began work on it during the Christmas holidays of 1989, in his own time, while he worked at CWI, a research institute in the Netherlands. He took the name from a television comedy, Monty Python’s Flying Circus, which he was reading the scripts of at the time. He wanted a name that was short, unusual and a little mysterious. It has nothing to do with the snake, although the logo and the nickname suggest otherwise." },
        { type: "p", text: "After a little over a year, in February 1991, he posted the code to a public discussion group, and other people began to use it and add to it. Python has been developed in the open ever since. Its rights are held by the Python Software Foundation, an independent non-profit organisation whose job is to support the language and its community." },
        { type: "h3", text: "Three dates worth remembering" },
        { type: "list", items: [
          { title: "2000", text: "Python 2.0 is released." },
          { title: "3 December 2008", text: "Python 3.0 is released. It was the first Python release that was deliberately not compatible with the old ones, so that some long-standing design mistakes could be fixed." },
          { title: "1 January 2020", text: "The Python Software Foundation retires Python 2. There are no more fixes of any kind, including security fixes. Its last release was 2.7.18, in April 2020." },
        ] },
        { type: "p", text: "Today, Python means Python 3. Since version 3.9 a new feature release comes out once a year, in October, and each version is supported for a limited time. The page on [the status of Python versions](https://devguide.python.org/versions/) shows what is current." },
        { type: "aside", title: "Why this matters to you", text: "Many tutorials, answers and code samples on the internet were written for Python 2. They will not run on Python 3. The next section shows the most common difference, and you will meet it again in the exercises." },
        { type: "h3", text: "What Python 3 changed, in three lines" },
        { type: "code", filename: "python3.py", code: `print("print is a function now")
print(1 / 2)
print(7 // 2)`, output: `print is a function now
0.5
3`, note: "In Python 2, print was a statement written without brackets, and 1 / 2 gave 0. In Python 3, print needs brackets, / always gives a decimal result, and // is the operator that divides and drops the remainder." },
      ],
    },
    {
      id: "features",
      short: "Features",
      title: "What makes Python easy to start with",
      minutes: 2,
      blocks: [
        { type: "list", items: [
          { title: "It is readable", text: "Python uses plain words and a clean layout. Indentation, the spaces at the start of a line, shows how code is grouped, so good Python looks tidy almost by force." },
          { title: "It is dynamically typed", text: "You do not declare what kind of value a name will hold. A name can refer to a number now and to text later." },
          { title: "It comes with a large standard library", text: "Python is often described as having batteries included: maths, dates, files, text, networking and much more are available from the first day, with no downloads." },
          { title: "It is free and open", text: "It is released under an open source licence approved by the Open Source Initiative, and anyone can use it, for any purpose, at no cost." },
          { title: "It is portable", text: "The same code runs on the common operating systems with few or no changes." },
        ] },
        { type: "code", filename: "features.py", code: `language = "Python"
print(language)
language = 42
print(language)

import math
print(math.sqrt(16))`, output: `Python
42
4.0`, note: "The name language held text, and then a number, with no declaration in between. The math module is part of the standard library, so import math needs no installation." },
        { type: "aside", title: "An analogy, and where it breaks", text: "Think of Python as a well-stocked kitchen: the knives, pans and common ingredients are already there, so you can start cooking at once. The analogy breaks at quality and speed. A stocked kitchen does not make you a good cook, and a general-purpose kitchen is not the fastest for every dish. Python is the same: easy to start, and you still have to learn to write good programs." },
      ],
    },
    {
      id: "why-where",
      short: "Where it is used",
      title: "Why people choose it, and where it is used",
      minutes: 2,
      blocks: [
        { type: "p", text: "People choose Python mainly because it lets them get an idea working quickly and then keep it readable. The language home page lists a spread of uses:" },
        { type: "list", items: [
          "Web and internet development, and network programming",
          "Working with databases",
          "Desktop applications with graphical windows",
          "Scientific and numeric work, which includes data analysis",
          "Education, because it is easy to start with",
          "Software development in general, and games",
        ] },
        { type: "p", text: "Behind many of these are libraries that other people wrote and shared. Python has a public collection of them, the Python Package Index (PyPI), and you will install from it in Module 8." },
        { type: "h3", text: "Where Python is not the first choice" },
        { type: "p", text: "Python trades some speed for ease of use. A program that does a huge amount of raw calculation can run slower in Python than in a language that is compiled straight to machine code, although libraries often hide that cost. Python is also not the usual choice for the screens of phone apps. Knowing this early saves frustration later. Most programs spend their time waiting for files, networks and people, and for those Python is fast enough." },
        { type: "internals", title: "Why “interpreted” is only half the story", blocks: [
          { type: "p", text: "Calling Python interpreted is a handy simplification. The standard Python first translates your file into a simpler internal form called bytecode, and then a small virtual machine runs that. Lesson 4 follows a program through both steps, and Module 22 goes much deeper." },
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
          { title: "Following Python 2 code", text: "If a sample has print without brackets, it was written for Python 2. Add brackets and check the rest." },
          { title: "Mixing up python and python3", text: "On some systems python means a different version, or does not exist. Check with python --version, or python3 --version on macOS and Linux." },
          { title: "Thinking Python is “just for beginners”", text: "It is easy to start with, and it is also used for large systems and by experienced teams. Ease of use is a feature, not a limit." },
          { title: "Reading without running", text: "Reading code teaches less than running it. Type it out or copy it, run it, and change it." },
        ] },
      ],
    },
    {
      id: "practice",
      short: "Practice",
      title: "Practice",
      minutes: 4,
      blocks: [
        { type: "p", text: "Save each program in a file inside your python-practice folder and run it. Try the prediction exercises on paper first. Open a hint only when you are stuck." },
        {
          type: "exercise", id: "predict-types", kind: "predict", title: "A name that changes its mind",
          prompt: "Decide what this prints, then run it to check.",
          code: `language = "Python"
print(language)
language = 42
print(language)`,
          filename: "e1.py", expected: `Python
42`,
          hints: ["Read the lines in order. The second assignment replaces the first."],
          solution: { code: `language = "Python"
print(language)
language = 42
print(language)`, output: `Python
42`, explanation: "A name is a label that you can move to a different value at any time. print shows whatever the name refers to at that moment." },
        },
        {
          type: "exercise", id: "predict-division", kind: "predict", title: "Python 3 division",
          prompt: "What do these two lines print?",
          code: `print(1 / 2)
print(7 // 2)`,
          filename: "e2.py", expected: `0.5
3`,
          hints: ["One of the operators gives a decimal result, and the other drops the remainder."],
          solution: { code: `print(1 / 2)
print(7 // 2)`, output: `0.5
3`, explanation: "In Python 3, / always gives a decimal result, so 1 / 2 is 0.5. // divides and keeps only the whole part, so 7 // 2 is 3." },
        },
        {
          type: "exercise", id: "fix-print", kind: "fix", title: "A line from Python 2",
          prompt: "This line was written for Python 2, so it fails in Python 3. Save it, run it, read the error, and fix it so that it prints Hello, Python 3!",
          code: `print "Hello, Python 3!"`,
          filename: "e3.py", expected: "Hello, Python 3!",
          hints: ["In Python 3, print is a function, and a function is called with brackets after its name."],
          solution: { code: `print("Hello, Python 3!")`, output: "Hello, Python 3!", explanation: "Python 3 turned print from a statement into a function, so its value goes inside brackets." },
        },
        {
          type: "exercise", id: "complete-math", kind: "complete", title: "Borrow from the standard library",
          prompt: "Replace the three underscores so that the program prints 9.0, the square root of 81.",
          code: `import ___
print(math.sqrt(81))`,
          filename: "e4.py", expected: "9.0",
          hints: ["The name before the dot in math.sqrt must be a module that was imported first.", "The module is the one named in the line below."],
          solution: { code: `import math
print(math.sqrt(81))`, output: "9.0", explanation: "math is a module of the standard library. import makes its contents available, and math.sqrt reaches the function inside it." },
        },
        {
          type: "exercise", id: "build-about", kind: "build", title: "Describe yourself in three lines",
          prompt: "Write a program that prints three lines: your name, the programming language you are learning, and one reason you are learning it. Use three print calls. Your text will differ, so compare with the shape of the sample.",
          code: `# your three lines here`,
          filename: "e5.py", expected: `Asha
Python
I want to automate my spreadsheets`,
          hints: ["Each print call shows one line.", "Text goes inside quotes, and the quotes are not shown in the output."],
          solution: { code: `print("Asha")
print("Python")
print("I want to automate my spreadsheets")`, output: `Asha
Python
I want to automate my spreadsheets`, explanation: "Any three lines are right. What matters is that each print call produced one line, with the quotes left out." },
        },
        {
          type: "exercise", id: "challenge-stats", kind: "challenge", title: "Find a tool in the standard library",
          prompt: "The standard library has a module called statistics. Without searching for a ready-made answer, find out how to use it to print the mean (the average) of 2, 4, 6 and 8. It should print 5.",
          code: `import statistics
# ...`,
          filename: "e6.py", expected: "5",
          hints: ["Open the module’s page in the Python documentation, or run help(statistics) at the prompt, and look at the list of functions.", "A function that takes a list of numbers goes inside square brackets: [2, 4, 6, 8]."],
          solution: { code: `import statistics
print(statistics.mean([2, 4, 6, 8]))`, output: "5", explanation: "statistics.mean takes a list of numbers and returns their average. Because all four numbers are whole and the average is whole, it prints 5, with no decimal point." },
        },
      ],
    },
  ],
  takeaways: [
    "Python is a general-purpose, interpreted language designed to be easy to read. Guido van Rossum began it in 1989, and the Python Software Foundation looks after it.",
    "Python 3.0 (December 2008) deliberately broke compatibility, and Python 2 was retired on 1 January 2020. Today, Python means Python 3.",
    "A name can refer to any kind of value, and the standard library gives you a lot with nothing to install.",
    "Python is used widely, from the web to science and teaching. It is not the fastest language for heavy calculation.",
    "Code you find online may be for Python 2. If print has no brackets, it is.",
  ],
  next: { id: "m01-implementations-and-tools", connection: "Python is a language, and there is more than one program that can run it. Next you meet the main ones, and the tools you write code in." },
  references: [
    { title: "General Python FAQ", author: "Python Software Foundation", url: "https://docs.python.org/3/faq/general.html", note: "What Python is, its name and its origins." },
    { title: "Sunsetting Python 2", author: "Python Software Foundation", url: "https://www.python.org/doc/sunset-python-2/", note: "The end of Python 2 and its last releases." },
    { title: "What’s New In Python 3.0", author: "Python Software Foundation", url: "https://docs.python.org/3/whatsnew/3.0.html", note: "The release date and the changes to print, text and division." },
    { title: "About Python", author: "Python Software Foundation", url: "https://www.python.org/about/", note: "What Python is used for." },
    { title: "PEP 602: Annual Release Cycle for Python", author: "Łukasz Langa", url: "https://peps.python.org/pep-0602/", note: "Why a new version arrives every October." },
  ],
});
