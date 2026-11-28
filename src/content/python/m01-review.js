// Python course, Module 1 review: recap, mini project, a real-world case and a 15-question quiz.
// The real-world case uses only facts stated on python.org's "Sunsetting Python 2" page and the Python 3.0 release notes.
import { makePythonPage } from "./_kit.js";

export default makePythonPage({
  id: "m01-review",
  number: 7,
  module: 1,
  kind: "review",
  eyebrow: "Module 1 · Review",
  title: "Module 1 review: check yourself and build a small program",
  subtitle: "Recap, quiz, real-world case and mini project",
  introduction:
    "You have finished the six lessons of Module 1. This page pulls them together: a one-page recap, a mini project you build yourself, a real-world case, and a quiz that checks what stuck.",
  minutes: 20,
  objectives: [
    "Recall the main ideas of Module 1 without looking back",
    "Build a small program that uses input, print, comments and a docstring",
    "See why knowing Python’s versions mattered to real teams",
    "Find the gaps in your understanding with a 15-question quiz",
  ],
  sections: [
    {
      id: "introduction",
      short: "Introduction",
      title: "Before you begin",
      blocks: [
        { type: "p", lead: true, text: "Try the recap from memory first: read each line, say the idea aloud, and only then open the lesson if you cannot. Retrieving an idea teaches it better than rereading it." },
      ],
    },
    {
      id: "recap",
      short: "Recap",
      title: "The module in one page",
      minutes: 3,
      blocks: [
        { type: "pages", ids: [
          "m01-what-is-python", "m01-implementations-and-tools", "m01-interpreter-modes", "m01-how-python-runs", "m01-syntax-basics", "m01-style-and-first-program",
        ], notes: [
          "Python is a readable, general-purpose language begun in 1989. Python 3 (2008) replaced Python 2, which was retired on 1 January 2020.",
          "A language is not a program. CPython is the reference implementation. sys.version_info and sys.implementation tell you which one is answering.",
          "Interactive mode shows results for you, and a script only shows what print shows. -c, -m and -i start Python in other ways, and sys.argv holds arguments.",
          "CPython compiles your file to bytecode and a virtual machine runs it. Syntax errors appear before any output. Imported modules are cached in __pycache__.",
          "Indentation groups code, # starts a comment, a docstring is a kept first-statement string, and names are case-sensitive and cannot be keywords.",
          "PEP 8 sets the community’s style. print has sep and end, and input returns text.",
        ] },
      ],
    },
    {
      id: "project",
      short: "Mini project",
      title: "Mini project: a name card",
      minutes: 8,
      blocks: [
        { type: "p", text: "Build this on your own before you look at the sample. It uses nothing that Module 1 has not covered." },
        {
          type: "project",
          title: "Print a name card",
          goal: "Write a program that asks for a name and a city, and then prints them on a simple card with a line of = signs above and below.",
          requirements: [
            "Starts with a docstring that says what the program does",
            "Asks for the name, then for the city, using print for the question and input for the answer",
            "Prints a line of 16 = signs, then the name and the city on their own lines, then another line of 16 = signs",
            "Ends with a thank-you line that includes the name",
            "Follows PEP 8 layout and has at least one comment that explains why, not what",
          ],
          steps: [
            "Write the docstring and the two questions.",
            "Store the two answers in names that say what they hold.",
            "Build the line of = signs once. Repeating text with * works for text, as it did for “py” in Lesson 1.",
            "Print the card, then the thank-you line.",
            "Run it with your own name and city, and read the output as the person using it would.",
          ],
          starter: { filename: "card.py", code: `"""..."""

# Ask the questions and read the answers.
` },
          stretch: [
            "Ask for a third piece of information, such as a job title, and add it to the card.",
            "Make the line of = signs 20 characters long by changing one number.",
            "Print the card with sep and end instead of separate print calls where you can.",
          ],
          solution: { filename: "card.py", stdin: "Asha\nPune\n", output: `Your name?
Your city?
================
Name: Asha
City: Pune
================
Thanks, Asha!`, code: `"""Ask for a name and a city, then print them on a card."""

# Ask the questions and read the answers.
print("Your name?")
name = input()
print("Your city?")
city = input()

# Build the border once so that both lines match.
border = "=" * 16

print(border)
print("Name:", name)
print("City:", city)
print(border)
print("Thanks,", name + "!")` },
          solutionNote: "In your terminal, the name and city you typed also appear on their own lines after each question. The comment explains why the border is built once, which is the kind of note that stays useful. There are many correct answers.",
        },
      ],
    },
    {
      id: "case-study",
      short: "In real projects",
      title: "In real projects",
      minutes: 3,
      blocks: [
        { type: "p", lead: true, text: "Module 1 can feel like preparation for the real thing. These ideas are used every day on real teams, in four ways." },
        { type: "h3", text: "How Module 1 helps on a real project" },
        { type: "list", items: [
          { title: "Version awareness", text: "Every project states which Python it needs, and every library says which versions it supports. Lessons 1 and 2 are why that sentence makes sense." },
          { title: "Reading errors", text: "Knowing that syntax errors come at compile time and run-time errors come later tells you where to look first." },
          { title: "Consistent style", text: "A team reviewing code reads it faster when everyone follows PEP 8, and automatic formatters make it nearly effortless." },
          { title: "Trying things at the prompt", text: "Experienced developers still open the interpreter to check what a function returns before they put it in a file." },
        ] },
        { type: "case", label: "Real-world example", title: "Retiring Python 2", text: [
          "Python 3.0 was released on 3 December 2008, and it was the first Python release that was deliberately not backward compatible. Among its changes, print became a function, text and binary data were separated, and 1 / 2 started to give a decimal result instead of dropping the remainder.",
          "Python 2 kept being used for many years afterwards. When the end date was first announced in 2008, it was 2015. In 2014 it was moved to 2020. On 1 January 2020 the Python Software Foundation stopped all fixes for Python 2, including security fixes, and its last release was 2.7.18 in April 2020. Anyone still running Python 2 code after that date was on their own.",
          "Teams therefore had years of notice and a fixed deadline, and the changes they had to make were exactly the ones you met in this module: brackets around print, careful use of division, and checking which version each tool was running.",
        ], takeaway: "Know which version of Python a project runs, and treat the end-of-support date as part of the plan, not a surprise." },
        { type: "h3", text: "Try it on your own work" },
        { type: "list", style: "numbered", items: [
          "Run python --version in the project you work on or the folder you practise in, and write down the version.",
          "Open the status page for Python versions and find out whether that version is still supported.",
          "Open one of your own files and fix any layout that breaks PEP 8.",
        ] },
      ],
    },
    {
      id: "assessment",
      short: "Quiz",
      title: "Check yourself and recap",
      minutes: 6,
      blocks: [
        { type: "p", text: "Fifteen questions across the whole module. Answer them without looking back, submit, and read the explanations, especially for the ones you got wrong." },
      ],
    },
  ],
  takeaways: [
    "Python is a readable language begun in 1989. Python 3 (2008) replaced Python 2, which ended on 1 January 2020.",
    "CPython compiles your file to bytecode and a virtual machine runs it. The language and the program that runs it are different things.",
    "The prompt shows results for you, a script shows only what print shows, and syntax errors appear before any output.",
    "Indentation, names and keywords are enforced. PEP 8 is a convention, and consistency matters more than any single rule.",
    "Know your Python version, and read errors by asking when they happened.",
  ],
  next: { id: "m01-interview", connection: "Finish the module with the questions that interviewers and colleagues ask about these ideas, and practise answering them out loud." },
  quiz: [
    { level: "concept", prompt: "What does the Python interpreter do?", options: ["It reads your Python code and carries it out", "It converts Python into a Java program", "It only checks spelling in your code", "It makes your files smaller"], correct: 0, explanation: "The interpreter is the program that runs your code. Reading it, compiling it to bytecode and running that bytecode are all part of its job." },
    { level: "concept", prompt: "Who created Python?", options: ["Dennis Ritchie", "Guido van Rossum", "James Gosling", "Tim Berners-Lee"], correct: 1, explanation: "Guido van Rossum began Python during the Christmas holidays of 1989." },
    { level: "concept", prompt: "What happened to Python 2 on 1 January 2020?", options: ["It became the default version", "It was merged into Python 3.0", "The Python Software Foundation retired it, with no more fixes of any kind", "It was renamed Python 2.7"], correct: 2, explanation: "On that date the foundation stopped all fixes, security fixes included. Its last release was 2.7.18, in April 2020." },
    { level: "concept", prompt: "A script contains the line 2 + 3 and nothing else. What does running it print?", options: ["5", "2 + 3", "Nothing", "An error"], correct: 2, explanation: "A script only shows what print shows. The prompt prints the value of an expression for you, but a file does not." },
    { level: "concept", prompt: "Which of these is a valid name for a variable?", options: ["1st_place", "first-place", "first place", "first_place"], correct: 3, explanation: "A name may contain letters, digits and underscores, but it cannot start with a digit or contain hyphens or spaces." },
    { level: "concept", prompt: "Where does CPython save the compiled bytecode of the modules that your program imports?", options: ["In the __pycache__ folder next to the source", "Inside the source file itself", "In the operating system’s registry", "Nowhere, it recompiles every time"], correct: 0, explanation: "Imported modules are cached as .pyc files in __pycache__, named after the Python version. The script you start is not cached." },
    { level: "concept", prompt: "What does sys.argv[0] contain when you run python tool.py data.csv?", options: ["data.csv", "The word python", "The name of the script", "An empty string"], correct: 2, explanation: "The first item of sys.argv is the script’s own name. The arguments you typed after it follow, as text." },
    { level: "scenario", scenario: "You find a sample on the internet that starts with the line print \"Welcome\".", prompt: "It fails in Python 3 with a syntax error. What is the most likely reason?", options: ["Python 3 does not support text", "The sample was written for Python 2, where print had no brackets", "Your computer needs a restart", "print was removed from Python"], correct: 1, explanation: "In Python 3 print is a function, so it needs brackets. The sample is written for Python 2, so check the rest of it for other differences." },
    { level: "scenario", scenario: "Your file has two lines. The first prints a greeting. The last line is missing a closing bracket.", prompt: "You run it. What appears?", options: ["The greeting, and then an error", "A SyntaxError, and no greeting", "The greeting only", "Nothing and no error"], correct: 1, explanation: "Python compiles the whole file before running any of it, so the syntax error is found first and the greeting never prints." },
    { level: "scenario", scenario: "You want to check what a small piece of text does when you call upper on it, and you will not need to keep the code.", prompt: "Which way of running Python is best for this?", options: ["Write a script and run it", "Interactive mode at the prompt", "python -m with a module name", "Compile it with the dis module"], correct: 1, explanation: "Interactive mode is made for trying one idea quickly. A script is better when you want to keep the work." },
    { level: "scenario", scenario: "A colleague wants to run Python code inside an existing Java application.", prompt: "Which kind of implementation is described on python.org for this?", options: ["MicroPython, which runs on microcontrollers", "An implementation that runs on the Java Virtual Machine or embeds in Java, such as Jython or GraalPy", "PyPy, which has a JIT compiler", "CPython, because it is written for Java"], correct: 1, explanation: "python.org describes Jython as Python on the Java Virtual Machine and GraalPy as an embeddable Python runtime for Java. Check a project’s own site before relying on it." },
    { level: "scenario", scenario: "Your team’s code reviews keep getting stuck on arguments about spaces, line length and names.", prompt: "What is the most useful step?", options: ["Let each person choose, so nobody is told what to do", "Agree to follow PEP 8, or a team guide based on it, and use a formatter", "Use tabs for everything", "Remove all comments"], correct: 1, explanation: "A shared standard ends the arguments, and a formatter applies it automatically. PEP 8 itself says that a team’s own guide takes precedence over it." },
    { level: "advanced", prompt: "\"class\".isidentifier() is True. Can class be used as a variable name?", options: ["Yes, because isidentifier says it is valid", "No, because it is a keyword, and isidentifier checks only the shape of the word", "Yes, but only inside a function", "No, because it is longer than five letters"], correct: 1, explanation: "isidentifier only checks the characters. To be a usable name a word must also not be a keyword, which keyword.iskeyword tells you." },
    { level: "advanced", prompt: "Why should a program never depend on the exact bytecode that CPython produces?", options: ["Because bytecode is stored in plain text", "Because the documentation says bytecode is an implementation detail that may change between versions", "Because bytecode only works on Windows", "Because it is always identical, so it has no use"], correct: 1, explanation: "The dis documentation states that there is no guarantee that bytecode will stay the same between versions. Read it to learn, but do not build on it." },
    { level: "advanced", prompt: "Program A prints start and then divides by zero. Program B prints start and then has a missing closing bracket on its second line. You run both. Which one shows start?", options: ["Both do", "Neither does", "Only A, because B fails at compile time before anything runs", "Only B, because syntax errors are checked last"], correct: 2, explanation: "B is a compile-time error, so nothing runs. A compiles fine and runs its first line before the ZeroDivisionError stops it." },
  ],
});
