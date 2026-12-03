// Python course, Module 1, Lesson 3: Two ways to run Python: the prompt and the script.
// Commands and behaviour follow the Python tutorial (the interpreter) and the command-line reference.
import { makePythonPage } from "./_kit.js";

export default makePythonPage({
  id: "m01-interpreter-modes",
  number: 3,
  module: 1,
  eyebrow: "Lesson 3 · Module 1",
  packSlug: "m01",
  title: "Two ways to run Python: the prompt and the script",
  subtitle: "The interpreter, interactive mode, script mode and running programs",
  introduction:
    "The interpreter is the program that runs your Python code. You can talk to it one line at a time at its prompt, or hand it a whole file. This lesson shows both, when to use each, and a few handy ways of starting it.",
  minutes: 11,
  objectives: [
    "Say what the interpreter is and what it does",
    "Use interactive mode to try ideas, and leave it again",
    "Write and run a script, and explain why it prints less than the prompt does",
    "Run a snippet with -c and pass arguments to a script",
    "Choose between interactive and script mode for a task",
  ],
  sections: [
    {
      id: "introduction",
      short: "Introduction",
      title: "The program that runs your program",
      blocks: [
        { type: "p", lead: true, text: "Your Python code is only text until something carries it out. That something is the interpreter. When you type python in a terminal, you start the interpreter, and what it does next depends on whether you gave it a file." },
        { type: "p", text: "This lesson assumes you can open a terminal and start Python, as in [the setup page](/analyst/python/set-up-python-on-your-computer). If you installed with uv, put uv run in front of python in every command below." },
      ],
    },
    {
      id: "interactive",
      short: "Interactive mode",
      title: "Interactive mode: one line at a time",
      minutes: 3,
      blocks: [
        { type: "p", text: "Start Python with no file name and it waits for you at a >>> prompt, after printing the version. It reads one statement, runs it, shows the result, and asks for the next. This read, run, print, repeat cycle is often called a REPL, short for read-eval-print loop." },
        { type: "code", lang: "repl", code: `>>> 6 * 7
42
>>> "Python".lower()
'python'
>>> len("interpreter")
11`, note: "Do not type the >>> part. A result with quotes, such as 'python', is how the prompt shows a piece of text." },
        { type: "p", text: "If a statement needs more than one line, the prompt changes to ... until the block is complete. A blank line ends it." },
        { type: "p", text: "The last value the prompt printed is kept under the name _, which saves retyping it. The Python tutorial suggests treating it as read-only: use it, but do not assign to it." },
        { type: "code", lang: "repl", code: `>>> 6 * 7
42
>>> _ + 1
43`, note: "_ held 42 after the first line." },
        { type: "h3", text: "Getting out" },
        { type: "p", text: "Type quit() and press Enter, or send the end-of-file key: Ctrl+D on macOS and Linux, Ctrl+Z and then Enter on Windows. Typing help() starts a built-in help system, and help(len) shows the help for one thing." },
        { type: "aside", title: "Good for, and not good for", text: "Interactive mode is excellent for testing an idea, checking what a function does, and using Python as a calculator. It is poor for anything you want to keep, because nothing you type is saved. For that you need a file." },
      ],
    },
    {
      id: "script",
      short: "Script mode",
      title: "Script mode: a whole file",
      minutes: 3,
      blocks: [
        { type: "p", text: "In script mode you put the statements in a file, usually ending in .py, and give its name to the interpreter. It reads the file from the top, runs everything and stops. A file that you run directly is called a script." },
        { type: "code", filename: "script.py", code: `2 + 3
print("done")`, output: "done", note: "Only done appears. The line 2 + 3 produced a value, and a script does not print it." },
        { type: "code", lang: "bash", code: "python script.py", verify: false, reason: "Same program as script.py above, which is checked." },
        { type: "p", text: "That difference surprises almost everyone once. At the prompt, a bare expression such as 2 + 3 shows its value, because the prompt prints results for you. In a file, nothing is printed unless you ask with print. A script that has to show a value must say so." },
        { type: "p", text: "Compare with the same two lines typed at the prompt:" },
        { type: "code", lang: "repl", code: `>>> 2 + 3
5
>>> print("done")
done` },
        { type: "h3", text: "Both at once: -i" },
        { type: "p", text: "Adding -i before the file name runs the script and then leaves you at the prompt with all its names still defined. It is a good way to explore what your program built." },
        { type: "code", lang: "bash", code: "python -i script.py", verify: false, reason: "Opens an interactive prompt." },
      ],
    },
    {
      id: "more-ways",
      short: "More ways to run",
      title: "More ways to start Python",
      minutes: 2,
      blocks: [
        { type: "table", columns: ["What it does", "Example"], rows: [
          { label: "python file.py", cells: ["Runs a script", "python hello.py"] },
          { label: "python -c command", cells: ["Runs the statements in the text that follows. Quote the whole command, because shells treat many characters specially.", "python -c \"print(2 + 3)\""] },
          { label: "python -m module", cells: ["Finds a module and runs it as a program", "python -m this"] },
          { label: "python -i file.py", cells: ["Runs the file, then leaves you at the prompt", "python -i hello.py"] },
          { label: "python --version", cells: ["Prints the version and exits", "python --version"] },
        ] },
        { type: "h3", text: "Passing arguments to a script" },
        { type: "p", text: "Anything you type after the file name arrives in the script as a list of text values called sys.argv. The first item, sys.argv[0], is the script’s own name, and the rest are your arguments, always as text." },
        { type: "code", filename: "greet.py", code: `import sys

print("Hello, " + sys.argv[1])`, args: ["Asha"], output: "Hello, Asha", note: "Run it as python greet.py Asha. Putting [1] after a list picks its second item, because counting starts at 0." },
        { type: "code", lang: "bash", code: "python greet.py Asha", verify: false, reason: "Same program as greet.py above, which is checked with the argument Asha." },
        { type: "internals", title: "What -c and -m really do with sys.argv", blocks: [
          { type: "p", text: "With -c, sys.argv[0] is the text -c. With -m, Python finds the module in the usual way and runs it as the main program. The command-line reference describes every option, and you will use -m again when you install packages with pip." },
        ] },
      ],
    },
    {
      id: "choosing",
      short: "Which to use",
      title: "Choosing between them",
      minutes: 1,
      blocks: [
        { type: "pair", columns: [
          { title: "Use the prompt to", style: "check", items: ["Try one idea quickly", "Check what a function returns", "Use Python as a calculator", "Read help for something"] },
          { title: "Use a script to", style: "check", items: ["Keep your work and run it again", "Write more than a few lines", "Share it or run it on a schedule", "Change one line and rerun the whole thing"] },
        ] },
        { type: "list", items: [
          { title: "Forgetting print in a script", text: "A bare expression shows nothing in a file. Wrap the value in print." },
          { title: "Typing >>> into a file", text: "The prompt marks what Python shows you. It is never part of the code you type." },
          { title: "Running the wrong file", text: "If the message says “can’t open file”, your terminal is in a different folder than the file." },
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
          type: "exercise", id: "predict-script", kind: "predict", title: "What does a script show?",
          prompt: "This file is run as a script. What does it print?",
          code: `5 * 5
print("squared")
10 + 1`,
          filename: "e1.py", expected: "squared",
          hints: ["Which of the three lines asks for something to be shown?"],
          solution: { code: `5 * 5
print("squared")
10 + 1`, output: "squared", explanation: "A script only shows what print shows. The two bare expressions are calculated and then forgotten. At the prompt, each would have shown its value." },
        },
        {
          type: "exercise", id: "predict-argv", kind: "predict", title: "How many arguments?",
          prompt: "You run this file with no arguments after its name. What does it print?",
          code: `import sys
print(len(sys.argv))`,
          filename: "e2.py", expected: "1",
          hints: ["sys.argv always contains the script’s own name as its first item."],
          solution: { code: `import sys
print(len(sys.argv))`, output: "1", explanation: "sys.argv[0] is the script’s name, so with no further arguments the list has one item." },
        },
        {
          type: "exercise", id: "fix-print", kind: "fix", title: "The silent script",
          prompt: "You expected this script to show 12, but it shows nothing. Fix it.",
          code: `3 * 4`,
          filename: "e3.py", expected: "12",
          hints: ["It worked at the prompt because the prompt prints results for you. A file does not."],
          solution: { code: `print(3 * 4)`, output: "12", explanation: "print is the way a script shows a value." },
        },
        {
          type: "exercise", id: "complete-argv", kind: "complete", title: "Use the first argument",
          prompt: "Replace the underscores so that the program prints the first argument you give it. Run it as python e4.py Python and it should print Python.",
          code: `import sys
print(sys.argv[___])`,
          filename: "e4.py", args: ["Python"], expected: "Python",
          hints: ["Position 0 is the script’s name. Which position comes next?"],
          solution: { code: `import sys
print(sys.argv[1])`, output: "Python", explanation: "Counting starts at 0, so [1] is the first argument after the script’s name." },
        },
        {
          type: "exercise", id: "build-shout", kind: "build", title: "A script that shouts",
          prompt: "Write a script that prints its first argument in capital letters. Run as python e5.py hello, it should print HELLO.",
          code: `import sys
# print the first argument in capitals`,
          filename: "e5.py", args: ["hello"], expected: "HELLO",
          hints: ["The first argument is sys.argv[1].", "Text has an upper method, which you call with a dot and brackets."],
          solution: { code: `import sys
print(sys.argv[1].upper())`, output: "HELLO", explanation: "sys.argv[1] is a piece of text, and upper returns a capitalised copy of it." },
        },
        {
          type: "exercise", id: "challenge-input", kind: "challenge", title: "Ask, then answer",
          prompt: "A script can also ask the person at the keyboard for text using input(). Write a script that asks for a name and prints Hello, followed by that name. When it runs, type Asha and press Enter. It should print Hello, Asha.",
          code: `# use input() to read a line of text`,
          filename: "e6.py", stdin: "Asha\n", expected: "Hello, Asha",
          hints: ["input() waits for a line and returns it as text. Store it in a name.", "Join the pieces with +, as in the earlier examples."],
          solution: { code: `name = input()
print("Hello, " + name)`, output: "Hello, Asha", explanation: "input() returns what was typed, without the final Enter. Joining it to Hello, with + builds the message. You will use input again in Lesson 6." },
        },
      ],
    },
  ],
  takeaways: [
    "The interpreter reads Python code and carries it out. It starts in interactive mode with no file, and in script mode when you give it one.",
    "At the >>> prompt, results are printed for you and _ holds the last one. In a script, only print shows anything.",
    "Leave the prompt with quit() or Ctrl+D (Ctrl+Z then Enter on Windows).",
    "python -c runs a snippet, python -m runs a module, and python -i runs a file and then leaves you at the prompt.",
    "Arguments after a script’s name arrive in sys.argv as text, with the script’s own name at position 0.",
  ],
  next: { id: "m01-how-python-runs", connection: "You can run Python two ways. Next you look inside the run itself: what Python does with your text before anything appears on screen." },
  references: [
    { title: "Using the Python Interpreter", author: "Python Software Foundation", url: "https://docs.python.org/3/tutorial/interpreter.html", note: "Interactive mode, scripts, arguments and quitting." },
    { title: "Command line and environment", author: "Python Software Foundation", url: "https://docs.python.org/3/using/cmdline.html", note: "Every option, including -c, -m and -i." },
  ],
});
