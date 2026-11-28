// Python course, Module 1, Lesson 4: What happens between your file and the output.
// Facts follow the Python tutorial (compiled files), the glossary (bytecode), the dis documentation and the command-line reference.
import { makePythonPage } from "./_kit.js";

export default makePythonPage({
  id: "m01-how-python-runs",
  number: 4,
  module: 1,
  eyebrow: "Lesson 4 · Module 1",
  packSlug: "m01",
  title: "What happens between your file and the output",
  subtitle: "Compiling to bytecode, the virtual machine and the execution process",
  introduction:
    "Python is called an interpreted language, but it does more than read your text line by line. This lesson follows a program from source file to output, and shows you each stage using Python itself.",
  minutes: 12,
  objectives: [
    "Describe the stages from source code to output in CPython",
    "Explain what bytecode is and why it is not the same as machine code",
    "Tell a compile-time error from a run-time error by when it appears",
    "Use compile and exec to run code held in text",
    "Say what the __pycache__ folder is and which files it holds",
  ],
  sections: [
    {
      id: "introduction",
      short: "Introduction",
      title: "Why look inside",
      blocks: [
        { type: "p", lead: true, text: "You do not need this lesson to write Python. It makes later lessons clearer, because it explains why some errors appear before any output, why a __pycache__ folder shows up beside your files, and what people mean when they say Python is “compiled to bytecode”." },
        { type: "p", text: "Everything here describes CPython, the implementation you installed. Other implementations work differently, as Lesson 2 explained." },
      ],
    },
    {
      id: "pipeline",
      short: "The pipeline",
      title: "From source to output",
      minutes: 3,
      blocks: [
        { type: "p", text: "When you run a script, CPython does four things, in this order:" },
        { type: "list", style: "numbered", items: [
          { title: "Read", text: "It reads your source file, which is plain text, as UTF-8 unless the file says otherwise." },
          { title: "Compile", text: "It checks that the text follows Python’s grammar and translates it into bytecode, a compact list of simple instructions." },
          { title: "Run", text: "A piece of the interpreter called the virtual machine carries out the bytecode, one instruction at a time." },
          { title: "Show", text: "Whatever your program prints or does happens as a result of those instructions." },
        ] },
        { type: "p", text: "Bytecode is not machine code. Your processor cannot run it directly. The Python glossary describes it as the internal form that runs on a virtual machine, which is software that pretends to be a simple computer. That is the real meaning of Python being interpreted: the virtual machine interprets the bytecode." },
        { type: "aside", title: "An analogy, and where it breaks", text: "It is like a translator who first rewrites a whole speech into short numbered cue cards, and then reads them out in order. The cue cards are the bytecode. The analogy breaks because the cue cards are for Python’s own use and change between versions, so you should not write them yourself." },
        { type: "h3", text: "Doing the stages yourself" },
        { type: "p", text: "Python lets you perform the stages by hand. The built-in compile turns source text into a code object, and exec runs a code object." },
        { type: "code", filename: "stages.py", code: `source = "print(2 * 5)"
code = compile(source, "<string>", "exec")
exec(code)`, output: "10", note: "The three pieces of compile are the source text, a name to use in error messages, and the word exec, which means the source is a sequence of statements." },
        { type: "p", text: "A code object keeps what the compiler found. For example, co_names lists the names the code uses, in the order the instructions use them." },
        { type: "code", filename: "names.py", code: `code = compile("total = price + tax", "<string>", "exec")
print(code.co_names)`, output: "('price', 'tax', 'total')", note: "The compiler looks at the line without running it. price and tax are read first, and total is written last." },
      ],
    },
    {
      id: "errors",
      short: "Two kinds of error",
      title: "Errors before the output, and errors during it",
      minutes: 2,
      blocks: [
        { type: "p", text: "The pipeline explains a pattern you will see constantly. A SyntaxError, such as a missing bracket or bad indentation, is found while compiling, before anything runs. So a program with a syntax error on its last line prints nothing at all, even if the first lines were fine." },
        { type: "p", text: "A mistake that is only discovered when an instruction runs, such as dividing by zero or using a name that does not exist, is a run-time error. Everything before it has already happened." },
        { type: "table", columns: ["When Python finds it", "What you see before it"], rows: [
          { label: "Compile time: a syntax error", cells: ["While reading the whole file, before running", "Nothing from the program"] },
          { label: "Run time: an error in a statement", cells: ["When that statement runs", "All the output of the earlier statements"] },
        ] },
        { type: "p", text: "Indentation mistakes are caught at compile time as well. They have their own names: IndentationError, a kind of SyntaxError, and TabError, a kind of IndentationError that Python raises when tabs and spaces are mixed so that the meaning would depend on the width of a tab." },
      ],
    },
    {
      id: "pycache",
      short: "Saved bytecode",
      title: "The __pycache__ folder",
      minutes: 2,
      blocks: [
        { type: "p", text: "Compiling takes a little time, so Python saves the result of compiling any module you import, and reuses it next time. It keeps these files in a folder named __pycache__ beside the source, with names such as greeting.cpython-312.pyc. The number is the version of Python that made the file, so different versions can share a folder." },
        { type: "code", filename: "main.py", code: `import greeting

print(greeting.hi())`, files: { "greeting.py": `def hi():
    return "Hello"
` }, output: "Hello", note: "main.py imports a second file, greeting.py, which sits next to it. Its two lines are shown below this block. After running main.py, look for the new __pycache__ folder." },
        { type: "code", filename: "greeting.py", code: `def hi():
    return "Hello"` },
        { type: "list", items: [
          { title: "Python checks for changes itself", text: "It compares the time your source file was last changed with the saved file, and recompiles when the source is newer. You never need to delete .pyc files to see an edit." },
          { title: "Only imported modules are cached", text: "The script you start with is compiled every time and not saved. That is why running a file directly leaves no .pyc for it." },
          { title: "Caching speeds up loading, not running", text: "A program does not run faster from a .pyc file. It only starts a little sooner." },
          { title: "You can switch it off", text: "python -B file.py stops Python writing these files. It is useful when you do not want clutter in a folder." },
        ] },
        { type: "internals", title: "Reading the bytecode with dis", blocks: [
          { type: "p", text: "The dis module shows the bytecode of code you give it. Try it on a one-line program:" },
          { type: "code", lang: "repl", code: `>>> import dis
>>> dis.dis("x = 1 + 2")`, verify: false, reason: "The bytecode listing differs between Python versions.", note: "Your output will differ, because the instruction names change between Python versions." },
          { type: "code", lang: "text", filename: "Output on Python 3.14", code: `  0           RESUME                   0

  1           LOAD_SMALL_INT           3
              STORE_NAME               0 (x)
              LOAD_CONST               1 (None)
              RETURN_VALUE`, note: "Notice that 1 + 2 is not there: the compiler worked out 3 while compiling, so the instruction loads 3 directly. The documentation is clear that bytecode is an implementation detail of CPython, with no promise that it stays the same between versions. Read it to learn, and never depend on it." },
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
          { title: "Thinking Python reads and runs one line at a time", text: "It compiles the whole file first. A syntax error on the last line stops everything." },
          { title: "Committing __pycache__ to a project", text: "These files are made automatically for your Python version. Leave them out of what you share." },
          { title: "Editing a .pyc file or relying on bytecode", text: "It is generated, version-specific and not meant for people." },
          { title: "Assuming interpreted means slow for every task", text: "Most of a program’s time goes to waiting and to fast built-in code, not to the virtual machine alone." },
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
          type: "exercise", id: "predict-exec", kind: "predict", title: "Run text as code",
          prompt: "What does this print?",
          code: `code = compile("print(3 + 4)", "<string>", "exec")
exec(code)`,
          filename: "e1.py", expected: "7",
          hints: ["compile builds a code object from the text without running it. exec then runs it."],
          solution: { code: `code = compile("print(3 + 4)", "<string>", "exec")
exec(code)`, output: "7", explanation: "The text print(3 + 4) is compiled and then executed, so the 7 comes from the print inside the text." },
        },
        {
          type: "exercise", id: "predict-syntax", kind: "predict", title: "Is anything printed?",
          prompt: "You run this file. Decide first what appears, then run it and compare.",
          code: `print("start")
print("oops"`,
          filename: "e2.py", verify: false, reason: "The program fails to compile on purpose.",
          expected: `SyntaxError
(and the word start is NOT printed)`,
          hints: ["The whole file is compiled before any of it runs.", "Is the second line complete?"],
          solution: { code: `print("start")
print("oops")`, output: `start
oops`, explanation: "The missing closing bracket is a compile-time error, so Python stops before running the first line. With the bracket added, both lines run." },
        },
        {
          type: "exercise", id: "predict-runtime", kind: "predict", title: "An error that comes late",
          prompt: "This file has no syntax errors. What happens when you run it?",
          code: `print("start")
print(1 / 0)
print("end")`,
          filename: "e3.py", verify: false, reason: "The program fails at run time on purpose.",
          expected: `start
(then a ZeroDivisionError, and end is NOT printed)`,
          hints: ["The file compiles fine. The problem is found only when the second line runs."],
          solution: { code: `print("start")
print("end")`, output: `start
end`, explanation: "start appears because the first line ran before the error. The error stops the program at the second line, so end never appears. Removing the division lets all three run." },
        },
        {
          type: "exercise", id: "fix-compile", kind: "fix", title: "Close the bracket",
          prompt: "Fix this file so that it prints both lines.",
          code: `print("first")
print("second"`,
          filename: "e4.py", verify: false, reason: "The starting code fails to compile on purpose.",
          expected: `first
second`,
          hints: ["Count the opening and closing brackets in each line."],
          solution: { code: `print("first")
print("second")`, output: `first
second`, explanation: "Every opening bracket needs a closing one. Python reports the problem at compile time, so the first line did not run either." },
        },
        {
          type: "exercise", id: "build-exec", kind: "build", title: "Run a string of your own",
          prompt: "Write a program that uses compile and exec to print 6. The text you compile should itself call print on the result of 10 - 4.",
          code: `# use compile and exec`,
          filename: "e5.py", expected: "6",
          hints: ["The text to compile is print(10 - 4).", "compile takes three things: the text, a name such as \"<string>\", and the word \"exec\"."],
          solution: { code: `code = compile("print(10 - 4)", "<string>", "exec")
exec(code)`, output: "6", explanation: "The two steps are separate: compile makes a code object, and exec runs it." },
        },
        {
          type: "exercise", id: "challenge-names", kind: "challenge", title: "Ask the compiler",
          prompt: "Compile the text  area = width * height  without running it, and print the names the compiler found, using the code object’s co_names. Predict the order before you run it.",
          code: `# compile the text, then print its co_names`,
          filename: "e6.py", expected: "('width', 'height', 'area')",
          hints: ["Use compile as in the lesson, and keep the result in a name.", "The names appear in the order the instructions use them. Which are read, and which is written last?"],
          solution: { code: `code = compile("area = width * height", "<string>", "exec")
print(code.co_names)`, output: "('width', 'height', 'area')", explanation: "width and height are read first to multiply them, and area is written last. Compiling never runs the code, so no NameError appears." },
        },
      ],
    },
  ],
  takeaways: [
    "CPython reads your file, compiles it to bytecode, and a virtual machine runs the bytecode.",
    "Bytecode is Python’s own internal form, not machine code, and it changes between versions.",
    "Syntax and indentation errors are found at compile time, before anything prints. Other errors happen when the statement runs.",
    "compile makes a code object from text, and exec runs it.",
    "Imported modules are saved as .pyc files in __pycache__ to load faster. The script you start is not saved.",
  ],
  next: { id: "m01-syntax-basics", connection: "You have seen what Python does with your text. Next you learn the rules the compiler checks: indentation, comments, names and keywords." },
  references: [
    { title: "Modules: compiled Python files", author: "Python Software Foundation", url: "https://docs.python.org/3/tutorial/modules.html#compiled-python-files", note: "How __pycache__ and .pyc files work." },
    { title: "Glossary: bytecode", author: "Python Software Foundation", url: "https://docs.python.org/3/glossary.html#term-bytecode", note: "What bytecode is and that it varies between releases." },
    { title: "dis: disassembler for Python bytecode", author: "Python Software Foundation", url: "https://docs.python.org/3/library/dis.html", note: "Reading bytecode, and the note that it is an implementation detail." },
    { title: "Command line and environment", author: "Python Software Foundation", url: "https://docs.python.org/3/using/cmdline.html", note: "The -B option." },
  ],
});
