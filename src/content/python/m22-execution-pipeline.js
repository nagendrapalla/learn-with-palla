// Module 22, Lesson 114: From source text to running code.
import { lesson, p, h3, ul, t, note, warn, analogy, code, repl, sh, table, under, part, ex } from "./_kit.js";

export default lesson({
  id: "m22-execution-pipeline", n: 114, module: 22,
  title: "From source text to running code: how CPython executes a program",
  subtitle: "CPython architecture, source compilation, the compile, exec and eval built-ins, and the stages between text and result",
  intro: "Module 1 told you that Python is compiled to bytecode and then run by a virtual machine. Now you open that box. When you run a file, CPython turns the text into tokens, the tokens into a tree, the tree into a code object full of bytecode, and a loop in C then carries out that bytecode one instruction at a time. Every one of those stages can be reached from Python itself, and in this lesson you reach them.",
  objectives: ["Name the stages from source text to a running program", "Use compile, exec and eval, and say how they differ", "Watch the tokenizer split a line into tokens", "Explain what a syntax error is, and when it is found", "Parse literals safely with ast.literal_eval, and say why eval is dangerous"],
  parts: [
    part("stages", "The stages", 3,
      p("CPython is the reference implementation of Python, written in C. Running a program takes five steps. The tokenizer cuts the text into tokens such as names, numbers and operators. The parser arranges the tokens into an abstract syntax tree, which is a tree of nodes that stands for the structure of the program. The compiler walks that tree and produces bytecode, small instructions for an imaginary machine, packed into a code object. The interpreter loop, often called the Python virtual machine, executes the bytecode. And for imported modules, the bytecode is saved in a .pyc file in __pycache__, so that the next import can skip the first four steps."),
      table(["Produces"], ["Tokenize", "A stream of tokens"], ["Parse", "An abstract syntax tree (the ast module)"], ["Compile", "A code object holding bytecode (the dis module)"], ["Execute", "The effects of the program, in frames on the call stack"]),
      p("A syntax error is found before anything runs. It comes from the first two stages, which is why a mistake on the last line of a file stops the first line from running."),
    ),
    part("compile", "compile, exec and eval", 4,
      p("The built-in compile does the first three stages for text that you give it, and returns a code object. exec runs a code object, or source text, for its effects. eval works out one expression and returns its value. The mode argument of compile says which kind of text to expect: exec for a whole program, eval for one expression, and single for one interactive statement."),
      code(`source = "total = 0\\nfor n in range(4):\\n    total += n\\nprint(total)"

program = compile(source, "<demo>", "exec")
print(type(program).__name__, program.co_filename, program.co_name)
exec(program)

namespace = {}
exec("y = 5", namespace)
print(namespace["y"], eval("2 * 21"))`, `code <demo> <module>
6
5 42`, { filename: "compile_demo.py", note: "The name <demo> is only a label for error messages, and co_name is <module> for the top level of a program. exec was given a dictionary to use as its global namespace, so the variable y ended up in it, and not in this program." }),
      p("A syntax error is raised by compile, and so it is raised before any of the text runs."),
      code(`try:
    compile("print(1)\\nx = 1 +", "<demo>", "exec")
except SyntaxError as error:
    print(type(error).__name__, error.lineno)`, "SyntaxError 2", { filename: "syntax_error.py", note: "The first line is fine, and was never run. The error report names the line that is wrong." }),
    ),
    part("tokens", "Looking at the tokens", 3,
      p("The tokenize module is the tokenizer of Python, written in Python. It shows how the first stage sees a line, including the new line and the end of the file, which are tokens too."),
      code(`import io
import tokenize

source = "x = 1 + 2\\n"
tokens = tokenize.generate_tokens(io.StringIO(source).readline)
print([token.string for token in tokens])`, "['x', '=', '1', '+', '2', '\\n', '']", { filename: "tokens_demo.py", note: "Spaces between tokens are thrown away. The last, empty token is the end of the file." }),
    ),
    part("safe", "eval and literal_eval", 3,
      p("eval and exec run whatever Python they are given, with all your program’s powers. Giving them text that came from a user lets that user run any code on your machine, so never do it. When you only need to read a Python literal, such as a list, a dictionary, a number or a string, ast.literal_eval parses the text and accepts nothing else."),
      code(`import ast

print(ast.literal_eval("[1, 2, {'a': 3}]"))

try:
    ast.literal_eval("__import__('os').getcwd()")
except ValueError:
    print("refused")`, `[1, 2, {'a': 3}]
refused`, { filename: "literal_eval_demo.py", note: "The second text is a function call, which is not a literal, so it is refused instead of run." }),
      under("The .pyc file", p("For an imported module, CPython saves the compiled code object, so that it does not have to compile again. importlib.util.cache_from_source shows where it goes."), code(`import importlib.util

path = importlib.util.cache_from_source("package/module.py")
print(path.endswith(".pyc"), "__pycache__" in path)`, "True True", { filename: "pyc_demo.py", note: "The file name includes the version of Python, such as module.cpython-312.pyc, so that two versions can share a folder. The script that you run directly is not cached." })),
    ),
  ],
  mistakes: [
    t("Using eval on text from outside", "It runs any code. Use ast.literal_eval for literals, or parse the input yourself."),
    t("Thinking that a syntax error depends on the line that runs", "The whole file is compiled first, so a mistake anywhere stops everything."),
    t("Forgetting the namespace of exec", "Without a dictionary, exec uses and changes the current globals. Give it a fresh dictionary for isolation."),
    t("Believing that a .pyc makes a program faster", "It only makes the loading of a module faster. The script itself is not cached."),
    t("Confusing the language with CPython", "Other implementations, such as PyPy, run the same language with a different design."),
  ],
  exercises: [
    ex("predict-modes", "predict", "What does exec leave behind?", "What does this print?",
      `ns = {}
exec("a = 2\\nb = a * 5", ns)
print(ns["b"], "a" in ns, eval("a + b", ns))`, "10 True 12", ["The names made by exec live in the dictionary."],
      `ns = {}
exec("a = 2\\nb = a * 5", ns)
print(ns["b"], "a" in ns, eval("a + b", ns))`, "exec stored a and b in ns, and eval used the same dictionary as its globals.", { filename: "e1.py" }),
    ex("predict-compile", "predict", "Where is the error found?", "What does this print?",
      `try:
    compile("print('start')\\nprint(", "<x>", "exec")
except SyntaxError:
    print("syntax error, nothing ran")`, "syntax error, nothing ran", ["compile reads the whole text first."],
      `try:
    compile("print('start')\\nprint(", "<x>", "exec")
except SyntaxError:
    print("syntax error, nothing ran")`, "The text was only compiled, never run, and the error stopped the compile. Even if it had been run, the whole text must compile first.", { filename: "e2.py" }),
    ex("fix-eval", "fix", "A safer way to read a list", "This reads a list from text with eval, which would run any code. Change it to the safe function, so that it prints [1, 2, 3].",
      `text = "[1, 2, 3]"
print(eval(text))`, "[1, 2, 3]", ["The ast module has a function for literals."],
      `import ast

text = "[1, 2, 3]"
print(ast.literal_eval(text))`, "literal_eval parses only literals, so a malicious text is refused, and an honest one is read just the same.", { filename: "e3.py", verify: false, reason: "Both versions print the same. The point is the safety." }),
    ex("complete-compile", "complete", "Compile one expression", "Replace the underscores with the compile mode for a single expression. It should print 42.",
      `code = compile("6 * 7", "<x>", "___")
print(eval(code))`, "42", ["It is also the name of the built-in that works out expressions."],
      `code = compile("6 * 7", "<x>", "eval")
print(eval(code))`, "Mode eval accepts one expression and no statements.", { filename: "e4.py" }),
    ex("build-run", "build", "Run a snippet in isolation", "Write run_snippet(source) that runs the text in a fresh namespace and returns the dictionary of the names that it made, leaving out names that start with two underscores. run_snippet(\"a = 1\\nb = a + 1\") is {'a': 1, 'b': 2}.",
      `def run_snippet(source):
    ...

print(run_snippet("a = 1\\nb = a + 1"))`, "{'a': 1, 'b': 2}", ["exec adds __builtins__ to the dictionary.", "Filter out the names that start with __."],
      `def run_snippet(source):
    """Run source in a fresh namespace, and return the names it made."""
    namespace = {}
    exec(source, namespace)
    return {name: value for name, value in namespace.items() if not name.startswith("__")}

print(run_snippet("a = 1\\nb = a + 1"))`, "exec puts a __builtins__ entry in the namespace, so the filter leaves only the names that the snippet created.", { filename: "e5.py", starter: `def run_snippet(source):\n    """Run source in a fresh namespace, and return the names it made."""\n    ...`, tests: `def test_names(self):\n    self.assertEqual(ex.run_snippet("a = 1\\nb = a + 1"), {"a": 1, "b": 2})\n\ndef test_empty(self):\n    self.assertEqual(ex.run_snippet(""), {})\n\ndef test_isolated(self):\n    ex.run_snippet("secret_name_for_test = 1")\n    self.assertNotIn("secret_name_for_test", globals())` }),
    ex("challenge-names", "challenge", "Count the names", "Write count_names(source) that uses the tokenize module to count how many tokens in the text are names (identifiers or keywords), which is the type tokenize.NAME. count_names(\"for x in y: print(x)\") is 6.",
      `import io
import tokenize

def count_names(source):
    ...

print(count_names("for x in y: print(x)"))`, "6", ["generate_tokens gives tokens with a type attribute.", "Compare it with tokenize.NAME."],
      `import io
import tokenize

def count_names(source):
    """Count the NAME tokens in source."""
    tokens = tokenize.generate_tokens(io.StringIO(source).readline)
    return sum(1 for token in tokens if token.type == tokenize.NAME)

print(count_names("for x in y: print(x)"))`, "Keywords such as for and in are NAME tokens too, because the tokenizer does not tell keywords from other names. The six are for, x, in, y, print and x.", { filename: "e6.py", starter: `import io\nimport tokenize\n\n\ndef count_names(source):\n    """Count the NAME tokens in source."""\n    ...`, tests: `def test_count(self):\n    self.assertEqual(ex.count_names("for x in y: print(x)"), 6)\n\ndef test_none(self):\n    self.assertEqual(ex.count_names("1 + 2"), 0)\n\ndef test_assignment(self):\n    self.assertEqual(ex.count_names("a = b"), 2)` }),
  ],
  takeaways: ["CPython tokenizes, parses to a tree, compiles to bytecode in a code object, and runs it in an interpreter loop.", "compile makes a code object, exec runs for effects, and eval returns the value of one expression.", "A syntax error is found while compiling, before any of the text runs.", "eval and exec run anything, so never give them text from outside. ast.literal_eval reads literals only.", "Imported modules are cached as .pyc files in __pycache__, and the script that you run is not."],
  next: { id: "m22-ast", connection: "The second stage, the tree, is something you can walk and rewrite. Next you work with it directly." },
  references: [{ title: "compile, exec and eval", author: "Python Software Foundation", url: "https://docs.python.org/3/library/functions.html#compile", note: "The built-in functions and their modes." }, { title: "tokenize: tokenizer for Python source", author: "Python Software Foundation", url: "https://docs.python.org/3/library/tokenize.html", note: "The tokenizer, written in Python." }, { title: "ast.literal_eval", author: "Python Software Foundation", url: "https://docs.python.org/3/library/ast.html#ast.literal_eval", note: "Safe evaluation of literals." }],
});
